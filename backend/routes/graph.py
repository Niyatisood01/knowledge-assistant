from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from pathlib import Path
import json

from backend.services.knowledge_graph import generate_knowledge_graph


router = APIRouter(
    prefix="/graph",
    tags=["Knowledge Graph"]
)


class GraphRequest(BaseModel):
    text: str


@router.post("")
def generate_graph(request: GraphRequest):
    graph = generate_knowledge_graph(request.text)
    return graph


@router.get("/{document_id}")
def get_graph(document_id: str):

    graph_path = Path("knowledge_graphs") / f"{document_id}.json"

    if not graph_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Knowledge graph not found"
        )

    with graph_path.open("r", encoding="utf-8") as file:
        graph = json.load(file)

    return graph