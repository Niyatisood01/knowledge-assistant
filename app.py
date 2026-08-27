from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings, ChatOllama

# Embedding model
embeddings = OllamaEmbeddings(
    model="nomic-embed-text"
)

# Load ChromaDB
vector_db = Chroma(
    persist_directory="database/chroma_db",
    embedding_function=embeddings
)

# Load LLM
llm = ChatOllama(
    model="llama3"
)


def ask_question(question: str):
    print("1. Starting search...")

    results = vector_db.similarity_search(question, k=3)

    print("2. Search complete.")

    context = "\n\n".join(doc.page_content for doc in results)

    print("3. Context created.")

    prompt = f"""
You are a helpful assistant.

Answer only using the context below.

If the answer is not present in the context, say:
"I don't know based on the provided documents."

Context:
{context}

Question:
{question}
"""

    print("4. Calling Llama3...")

    response = llm.invoke(prompt)

    print("5. Llama3 finished.")

    return response.content