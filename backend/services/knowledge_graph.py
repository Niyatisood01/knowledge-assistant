import json

from backend.models.graph import (
    GraphNode,
    GraphRelationship,
    KnowledgeGraph
)

from langchain_ollama import ChatOllama


llm = ChatOllama(
    model="llama3",
    temperature=0,
    format="json"
)


def generate_knowledge_graph(text: str) -> KnowledgeGraph:

    prompt = f"""
Extract a knowledge graph from the following text.

TEXT:
{text}

Return ONLY a JSON object with exactly these two fields:

{{
  "nodes": [
    {{
      "id": "unique_id",
      "label": "Concept name"
    }}
  ],
  "relationships": [
    {{
      "source": "source_node_id",
      "target": "target_node_id",
      "label": "relationship"
    }}
  ]
}}

Rules:

1. Extract important concepts from the text.
2. Do not create a node for every word.
3. Every relationship source must match a node id.
4. Every relationship target must match a node id.
5. Keep relationship labels short.
6. Use lowercase IDs with underscores.
7. Return JSON only.
"""

    response = llm.invoke(prompt)

    content = response.content.strip()

    print("LLM GRAPH RESPONSE:")
    print(content)

    try:
        data = json.loads(content)

        return KnowledgeGraph(
            nodes=[
                GraphNode(**node)
                for node in data.get("nodes", [])
            ],
            relationships=[
                GraphRelationship(**relationship)
                for relationship in data.get("relationships", [])
            ]
        )

    except Exception as e:
        print("GRAPH JSON ERROR:")
        print(e)

        raise ValueError(
            f"Could not parse knowledge graph: {e}"
        )