import React, { useEffect, useRef, useState } from 'react';
import ForceGraph2D from 'force-graph';

export default function GraphVisualizerModal({ isOpen, onClose, chatbotId }) {
  const containerRef = useRef(null);
  const graphInstanceRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [graphStats, setGraphStats] = useState({ nodes: 0, links: 0 });

  const BACKEND_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '');

  // Safe teardown: don't rely on the private _destructor(); just stop it from
  // being referenced and clear the DOM. Some versions expose pauseAnimation(),
  // which we use if available to kill the RAF loop before removing the canvas.
  const safeTeardown = (graph, container) => {
    try {
      if (graph && typeof graph.pauseAnimation === 'function') {
        graph.pauseAnimation();
      }
    } catch (e) {
      /* ignore */
    }
    if (container) container.innerHTML = '';
  };

  useEffect(() => {
    if (!isOpen || !chatbotId) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    const fetchGraphData = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/bots/${chatbotId}/graph`);

        let data;
        if (res.ok) {
          data = await res.json();
        } else {
          throw new Error('Backend returned a non-200 response.');
        }

        if (!isMounted) return;

        // --- 1. Strict Data Sanitization ---
        const uniqueNodes = new Map();
        (data.nodes || []).forEach(n => {
          if (n && n.id != null) {
            uniqueNodes.set(String(n.id), { ...n, id: String(n.id) });
          }
        });

        const validNodes = Array.from(uniqueNodes.values());
        const validLinks = (data.links || []).filter(l =>
          l && l.source != null && l.target != null &&
          uniqueNodes.has(String(l.source)) &&
          uniqueNodes.has(String(l.target))
        ).map(l => ({
          ...l,
          source: String(l.source),
          target: String(l.target)
        }));

        const safeData = { nodes: validNodes, links: validLinks };
        setGraphStats({ nodes: safeData.nodes.length, links: safeData.links.length });

        if (safeData.nodes.length === 0) {
          if (isMounted) {
            setError('No graph data found for this workspace yet.');
            setLoading(false);
          }
          return;
        }

        // --- 2. Safe Graph Initialization ---
        if (containerRef.current) {
          safeTeardown(graphInstanceRef.current, containerRef.current);

          const containerWidth = containerRef.current.clientWidth || 800;
          const containerHeight = containerRef.current.clientHeight || 480;

          const Graph = ForceGraph2D()(containerRef.current);

          Graph.nodeId('id')
            .width(containerWidth)
            .height(containerHeight)
            .backgroundColor('#0B0F19')
            .nodeVal(8)
            .nodeColor(node => {
              const groups = { Person: '#3B82F6', Organization: '#10B981', Project: '#8B5CF6', Skill: '#F59E0B', Database: '#EC4899' };
              return groups[node.group] || '#6366F1';
            })
            .nodeLabel(node => `<div style="background: rgba(15, 23, 42, 0.9); color: white; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-family: monospace;">${node.id} (${node.group || 'Entity'})</div>`)
            .nodeCanvasObject((node, ctx, globalScale) => {
              if (!node || typeof node.x !== 'number' || typeof node.y !== 'number') return;
              if (isNaN(node.x) || isNaN(node.y)) return;

              const label = String(node.id || 'Unknown');
              const safeScale = (globalScale && globalScale > 0) ? globalScale : 1;

              const fontSize = Math.min(Math.max(Math.round(12 / safeScale), 3), 24);

              ctx.font = `600 ${fontSize}px Inter, sans-serif`;

              ctx.beginPath();
              ctx.arc(node.x, node.y, 7, 0, 2 * Math.PI, false);
              ctx.fillStyle = node.color || '#6366F1';
              ctx.fill();

              ctx.beginPath();
              ctx.arc(node.x, node.y, 4, 0, 2 * Math.PI, false);
              ctx.fillStyle = '#FFFFFF';
              ctx.fill();

              const textWidth = ctx.measureText(label).width;
              const bkgDimensions = [textWidth + 8, fontSize + 4];

              ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
              ctx.fillRect(node.x - bkgDimensions[0] / 2, node.y + 10, bkgDimensions[0], bkgDimensions[1]);

              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              ctx.fillStyle = '#F8FAFC';
              ctx.fillText(label, node.x, node.y + 12);
            })
            .linkColor(() => 'rgba(148, 163, 184, 0.3)')
            .linkWidth(1.5)
            .linkDirectionalArrowLength(5)
            .linkDirectionalArrowRelPos(0.9)
            .linkLabel(link => `<span style="color: #94A3B8; font-size: 10px; font-family: monospace;">${link.label || ''}</span>`);

          Graph.graphData(safeData);

          const chargeForce = Graph.d3Force('charge');
          if (chargeForce) chargeForce.strength(-150);

          const linkForce = Graph.d3Force('link');
          if (linkForce) linkForce.distance(80);

          // Frame all nodes once the simulation has had a moment to run.
          // IMPORTANT: don't call this synchronously right after graphData() —
          // at that point every node's x/y is still undefined (no ticks have
          // run yet), so the bounding-box math produces NaN, which some
          // versions of d3-zoom throw on when applying the transform. Wait
          // for ticks, and guard with try/catch regardless so a fit failure
          // never takes down the whole render.
          setTimeout(() => {
            if (!isMounted || graphInstanceRef.current !== Graph) return;
            try {
              Graph.zoomToFit(400, 40);
            } catch (fitErr) {
              console.warn('zoomToFit failed (non-fatal):', fitErr);
            }
          }, 500);

          graphInstanceRef.current = Graph;
        }
      } catch (err) {
        console.error('Failed to render graph topology:', err);
        if (isMounted) setError('Failed to load Neo4j graph cluster.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchGraphData();

    return () => {
      isMounted = false;
      safeTeardown(graphInstanceRef.current, containerRef.current);
      graphInstanceRef.current = null;
    };
  }, [isOpen, chatbotId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden border border-gray-100 flex flex-col">

        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Knowledge Graph Explorer</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Active Workspace ID: <code className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded font-mono">{chatbotId}</code>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200/60 font-mono">
              <span>Nodes: <strong className="text-gray-900">{graphStats.nodes}</strong></span>
              <span>•</span>
              <span>Relations: <strong className="text-gray-900">{graphStats.links}</strong></span>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition-colors">
              ✕
            </button>
          </div>
        </div>

        {/* Canvas Body */}
        <div className="relative w-full h-[480px] bg-[#0B0F19] flex items-center justify-center overflow-hidden">
          <div
            ref={containerRef}
            className="w-full h-full cursor-grab active:cursor-grabbing"
            style={{ opacity: loading || error ? 0 : 1, transition: 'opacity 0.3s' }}
          />

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400 bg-[#0B0F19]">
              <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium tracking-wide">Querying Neo4j Graph Topology...</span>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center text-rose-400 text-sm font-medium bg-[#0B0F19]">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 px-6">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Interactive Physics Simulation Active — Drag nodes to isolate clusters
          </span>
          <span className="font-semibold text-emerald-700 font-mono">Neo4j Cypher Engine Connected</span>
        </div>
      </div>
    </div>
  );
}