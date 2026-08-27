from langchain_ollama import ChatOllama

from .vectordb import vector_store

llm = ChatOllama(model="llama3")


def ask_question(
    question: str,
    filename: str | None = None,
    tag: str | None = None,
    uploaded_after: str | None = None,
):
    # Build filters
    filters = {}

    if filename:
        filters["filename"] = filename

    if tag:
        filters["tag"] = tag

    if uploaded_after:
        filters["uploadedAt"] = {
            "$gte": uploaded_after
        }

    # Search vector database
    if filters:
        results = vector_store.similarity_search(
            question,
            k=5,
            filter=filters
        )
    else:
        results = vector_store.similarity_search(
            question,
            k=5
        )

    if not results:
        return {
            "answer": "I don't know based on the provided documents.",
            "sources": []
        }

    # Build context
    context_parts = []

    for i, doc in enumerate(results, start=1):
        file = doc.metadata.get("filename", "Unknown")
        page = doc.metadata.get("page", 0) + 1

        context_parts.append(
            f"""Chunk {i}
{file} (Page {page})

{doc.page_content}

------------------
"""
        )

    context = "\n".join(context_parts)

    prompt = f"""
You are a helpful assistant.

Answer ONLY using the context below.

If the answer is not present in the context, say:
"I don't know based on the provided documents."

Context:
{context}

Question:
{question}
"""

    response = llm.invoke(prompt)

    # Collect unique sources
    sources = []
    seen = set()

    for doc in results:
        source = (
            doc.metadata.get("filename", "Unknown"),
            doc.metadata.get("page", 0) + 1
        )

        if source not in seen:
            seen.add(source)
            sources.append({
                "filename": source[0],
                "page": source[1]
            })

    return {
        "answer": response.content,
        "sources": sources
    }