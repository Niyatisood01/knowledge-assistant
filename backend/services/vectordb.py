from langchain_chroma import Chroma
from .embeddings import embeddings

vector_store = Chroma(
    collection_name="knowledge_assistant",
    embedding_function=embeddings,
    persist_directory="database/chroma_db",
)