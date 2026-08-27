"use client";

import { useEffect, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
} from "reactflow";
import "reactflow/dist/style.css";

export default function Graph() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  useEffect(() => {
    async function loadGraph() {
      const documentId = localStorage.getItem("document_id");

      if (!documentId) {
        console.error("No document ID found.");
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:8000/graph/${documentId}`
      );

      if (!response.ok) {
        console.error("Failed to fetch graph");
        return;
      }

      const data = await response.json();

      const rfNodes: Node[] = data.nodes.map(
        (node: any, index: number) => ({
          id: node.id,
          data: { label: node.label },
          position: {
            x: Math.floor(index / 4) * 220,
            y: (index % 4) * 180,
          },
        })
      );

      const rfEdges: Edge[] = data.relationships.map(
        (rel: any, index: number) => ({
          id: `e${index}`,
          source: rel.source,
          target: rel.target,
          label: rel.label,
        })
      );

      setNodes(rfNodes);
      setEdges(rfEdges);
    }

    loadGraph();
  }, []);

  return (
    <div style={{ width: "100%", height: "700px" }}>
      <ReactFlow nodes={nodes} edges={edges} fitView>
        <MiniMap />
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}