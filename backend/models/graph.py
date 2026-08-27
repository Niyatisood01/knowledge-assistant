from pydantic import BaseModel
from typing import List


class GraphNode(BaseModel):
    id: str
    label: str


class GraphRelationship(BaseModel):
    source: str
    target: str
    label: str


class KnowledgeGraph(BaseModel):
    nodes: List[GraphNode]
    relationships: List[GraphRelationship]