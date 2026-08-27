from pathlib import Path
from datetime import date
import uuid
import json

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from .vectordb import vector_store
from .knowledge_graph import generate_knowledge_graph


GRAPH_DIR = Path("knowledge_graphs")
GRAPH_DIR.mkdir(exist_ok=True)


def ingest_pdf(pdf_path: str):

    # -----------------------------
    # 1. Load PDF
    # -----------------------------

    loader = PyPDFLoader(pdf_path)
    documents = loader.load()

    # -----------------------------
    # 2. Create chunks
    # -----------------------------

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
    )

    chunks = splitter.split_documents(documents)

    # -----------------------------
    # 3. Create document ID
    # -----------------------------

    document_id = str(uuid.uuid4())

    # -----------------------------
    # 4. Add metadata
    # -----------------------------

    tag = Path(pdf_path).stem

    for i, chunk in enumerate(chunks):

        chunk.metadata["documentId"] = document_id
        chunk.metadata["filename"] = Path(pdf_path).name
        chunk.metadata["chunkId"] = i
        chunk.metadata["uploadedAt"] = str(date.today())
        chunk.metadata["page"] = chunk.metadata.get("page", 0)

        chunk.metadata["tags"] = [tag]

    # -----------------------------
    # 5. Store chunks in ChromaDB
    # -----------------------------

    vector_store.add_documents(chunks)

    # -----------------------------
    # 6. Create text for graph
    # -----------------------------

    full_text = "\n\n".join(
        document.page_content
        for document in documents
    )

    # -----------------------------
    # 7. Generate knowledge graph
    # -----------------------------

    graph = generate_knowledge_graph(full_text)

    # -----------------------------
    # 8. Save graph
    # -----------------------------

    graph_path = GRAPH_DIR / f"{document_id}.json"

    with graph_path.open("w", encoding="utf-8") as file:
        json.dump(
            graph.model_dump(),
            file,
            indent=2
        )

    # -----------------------------
    # 9. Return information
    # -----------------------------

    return {
        "chunks_created": len(chunks),
        "document_id": document_id,
        "graph_path": str(graph_path),
        "nodes_created": len(graph.nodes),
        "relationships_created": len(graph.relationships),
    }