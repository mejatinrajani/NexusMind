import threading
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings as ChromaSettings
from langchain_huggingface import HuggingFaceEmbeddings
from app.config import settings
from app.logger import setup_logger

logger = setup_logger("database.chroma_client")


class ChromaManager:
    """
    Thread-safe, multi-tenant wrapper around local persistent ChromaDB.
    """
    _instance: Optional["ChromaManager"] = None
    _lock = threading.Lock()

    def __new__(cls, *args, **kwargs):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super().__new__(cls)
                cls._instance._initialized = False
            return cls._instance

    def __init__(self):
        if self._initialized:
            return

        try:
            chroma_path = settings.DATA_DIR / "chroma"
            logger.info(f"Initializing persistent local ChromaDB client at: {chroma_path}")

            self.client = chromadb.PersistentClient(
                path=str(chroma_path),
                settings=ChromaSettings(anonymized_telemetry=False),
            )

            logger.info(f"Loading local embedding model: {settings.EMBEDDING_MODEL_NAME}")
            self.embedding_function = HuggingFaceEmbeddings(
                model_name=settings.EMBEDDING_MODEL_NAME,
                model_kwargs={"device": "cpu"},
                encode_kwargs={"normalize_embeddings": True},
            )

            self._write_lock = threading.Lock()
            self._initialized = True
            logger.info("ChromaManager storage subsystem initialized successfully.")
        except Exception as e:
            logger.critical(f"Failed to initialize ChromaDB vector engine: {str(e)}", exc_info=True)
            raise e

    def _get_clean_collection_name(self, chatbot_id: str) -> str:
        clean_name = "".join(c if c.isalnum() or c in ["-", "_"] else "_" for c in chatbot_id).lower()
        if len(clean_name) < 3:
            clean_name = f"bot_{clean_name}"
        return clean_name[:63]

    def get_or_create_collection(self, chatbot_id: str) -> chromadb.Collection:
        collection_name = self._get_clean_collection_name(chatbot_id)
        with self._write_lock:
            return self.client.get_or_create_collection(name=collection_name)

    def add_documents(
        self,
        chatbot_id: str,
        texts: List[str],
        metadatas: List[Dict[str, Any]],
        ids: List[str],
        batch_size: int = 256,
    ) -> bool:
        """
        Batch-embeds and upserts document chunks into a specific chatbot's workspace.
        Uses upsert so re-uploading a file updates existing IDs instead of crashing.
        """
        if not texts:
            return False

        collection = self.get_or_create_collection(chatbot_id)

        try:
            logger.info(f"Generating local semantic embeddings for {len(texts)} chunks (chatbot: {chatbot_id})")
            embeddings_list = self.embedding_function.embed_documents(texts)

            with self._write_lock:
                for start in range(0, len(texts), batch_size):
                    end = start + batch_size
                    collection.upsert(
                        documents=texts[start:end],
                        embeddings=embeddings_list[start:end],
                        metadatas=metadatas[start:end],
                        ids=ids[start:end],
                    )

            logger.info(f"Successfully upserted {len(texts)} vector records to collection: {collection.name}")
            return True
        except Exception as e:
            logger.error(
                f"Write operation failure during Chroma vector indexing for chatbot '{chatbot_id}': {str(e)}",
                exc_info=True,
            )
            return False

    def similarity_search(self, chatbot_id: str, query: str, limit: int = 4) -> List[Dict[str, Any]]:
        collection_name = self._get_clean_collection_name(chatbot_id)
        try:
            collection = self.client.get_collection(name=collection_name)
        except Exception:
            logger.warning(f"Vector space collection '{collection_name}' queried before ingestion.")
            return []

        try:
            query_embedding = self.embedding_function.embed_query(query)
            results = collection.query(query_embeddings=[query_embedding], n_results=limit)

            formatted_results = []
            if results and results.get("documents") and results["documents"][0]:
                for idx in range(len(results["documents"][0])):
                    formatted_results.append({
                        "content": results["documents"][0][idx],
                        "metadata": results["metadatas"][0][idx] if results.get("metadatas") else {},
                        "distance": results["distances"][0][idx] if results.get("distances") else 0.0,
                    })

            logger.info(f"Vector search returned {len(formatted_results)} matches from namespace: {collection_name}")
            return formatted_results
        except Exception as e:
            logger.error(f"Vector lookup failure in workspace '{collection_name}': {str(e)}")
            return []