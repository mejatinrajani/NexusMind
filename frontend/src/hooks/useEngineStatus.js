import { useState, useEffect, useRef } from 'react';

export function useEngineStatus(activeBotId, BACKEND_URL) {
  const [engineStatus, setEngineStatus] = useState('checking');
  const [vectorStatus, setVectorStatus] = useState('offline');
  const [graphStatus, setGraphStatus] = useState('offline');
  const [isSyncing, setIsSyncing] = useState(false);

  const previousSyncStatus = useRef(false);

  useEffect(() => {
    if (!activeBotId) return;
    let intervalId;

    const checkStatus = async () => {
      try {
        const [botRes, healthRes] = await Promise.all([
          fetch(`${BACKEND_URL}/bots/${activeBotId}/status`),
          fetch(`${BACKEND_URL}/health`)
        ]);

        if (!botRes.ok) throw new Error("Backend returned error status");
        
        const botData = await botRes.json();
        
        if (healthRes.ok) {
          const healthData = await healthRes.json();
          setEngineStatus(healthData.engine);
          setVectorStatus(healthData.vector); 
          setGraphStatus(healthData.graph);
        } else {
          setEngineStatus('offline');
          setVectorStatus('offline');
          setGraphStatus('offline');
        }

        const processing = botData.status === 'processing' || botData.status === 'ingesting';
        setIsSyncing(processing);
        previousSyncStatus.current = processing;
      } catch (err) {
        setEngineStatus('offline');
        setVectorStatus('offline');
        setGraphStatus('offline');
        setIsSyncing(false);
      }
    };

    checkStatus();
    intervalId = setInterval(checkStatus, 3000);
    return () => clearInterval(intervalId);
  }, [activeBotId, BACKEND_URL]);

  return { engineStatus, vectorStatus, graphStatus, isSyncing, setIsSyncing };
}