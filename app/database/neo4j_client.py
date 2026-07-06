import threading
from typing import Any, Dict, List, Optional
from neo4j import GraphDatabase, Driver
from neo4j.exceptions import ServiceUnavailable, AuthError
from app.config import settings
from app.logger import setup_logger

logger = setup_logger("database.neo4j_client")

class Neo4jManager:
    """
    Thread-safe Singleton connection pool manager for Neo4j.
    Features Graceful Degradation: Will not crash the server if Neo4j is offline.
    """
    _instance: Optional["Neo4jManager"] = None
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
            logger.info(f"Connecting to local Neo4j instance at: {settings.NEO4J_URI}")
            
            self.driver: Driver = GraphDatabase.driver(
                uri=settings.NEO4J_URI,
                auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD),
                max_connection_lifetime=3600, 
                max_connection_pool_size=50   
            )
            
            # Ping the database to verify credentials
            self.driver.verify_connectivity()
            
            self._initialized = True
            logger.info("Neo4j storage subsystem connection pooled and verified successfully.")
            
        except (AuthError, ServiceUnavailable, Exception) as e:
            logger.critical(f"Neo4j is offline or unreachable. Setting to Offline Mode. Error: {str(e)}")
            # 🛡️ FAULT TOLERANCE: Do not 'raise e'. Just set driver to None so the server stays alive!
            self.driver = None 
            self._initialized = True

    def close(self):
        """Gracefully shuts down the connection pool."""
        if hasattr(self, 'driver') and self.driver is not None:
            self.driver.close()
            logger.info("Neo4j connection pool closed gracefully.")

    def execute_write(self, cypher_query: str, parameters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Executes a data-mutating Cypher query securely."""
        # Instantly fail if offline so the extractor can fallback to Chroma
        if not self.driver:
            raise ServiceUnavailable("Graph Database is in Offline Mode.")
            
        parameters = parameters or {}
        try:
            with self.driver.session() as session:
                result = session.execute_write(self._transaction_function, cypher_query, parameters)
                logger.info(f"Graph write transaction committed successfully.")
                return result
        except Exception as e:
            logger.error(f"Neo4j write transaction failed. Query: {cypher_query} | Error: {str(e)}", exc_info=True)
            return []

    def execute_read(self, cypher_query: str, parameters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Executes a read-only Cypher query securely."""
        # Instantly fail if offline so the LangGraph tools can fallback to Chroma
        if not self.driver:
            raise ServiceUnavailable("Graph Database is in Offline Mode.")
            
        parameters = parameters or {}
        try:
            with self.driver.session() as session:
                result = session.execute_read(self._transaction_function, cypher_query, parameters)
                return result
        except Exception as e:
            logger.error(f"Neo4j read transaction failed. Error: {str(e)}", exc_info=True)
            raise e # Raise to ensure tools.py catches it for the vector fallback!

    @staticmethod
    def _transaction_function(tx, query: str, parameters: dict) -> List[Dict[str, Any]]:
        result = tx.run(query, parameters)
        return [record.data() for record in result]