"use client";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

type GraphNode = {
  id: string;
  label: string;
};

type GraphRelationship = {
  source: string;
  target: string;
  label: string;
};

type KnowledgeGraphData = {
  nodes: GraphNode[];
  relationships: GraphRelationship[];
};

type KnowledgeGraphProps = {
  graph: KnowledgeGraphData;
};

export default function KnowledgeGraph({
  graph,
}: KnowledgeGraphProps) {

  const nodes: Node[] = graph.nodes.map((node, index) => ({
    id: node.id,

    data: {
      label: node.label,
    },

    position: {
      x: (index % 3) * 250,
      y: Math.floor(index / 3) * 150,
    },
  }));

  const edges: Edge[] = graph.relationships
    .filter(
      (relationship) =>
        graph.nodes.some((node) => node.id === relationship.source) &&
        graph.nodes.some((node) => node.id === relationship.target)
    )
    .map((relationship, index) => ({
      id: `edge-${index}`,
      source: relationship.source,
      target: relationship.target,
      label: relationship.label,
    }));

  return (
    <div className="w-full h-[600px] border rounded-lg">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}