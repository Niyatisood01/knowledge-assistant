"use client";

import { useEffect, useRef, useState } from "react";

import ChatMessage from "@/components/ChatMessage";
import UploadPDF from "@/components/UploadPDF";
import SearchBox from "@/components/SearchBox";
import KnowledgeGraph from "@/components/KnowledgeGraph";

import {
  askQuestion,
  createConversation,
  getConversations,
  getMessages,
  addMessage,
  deleteConversation,
} from "@/services/api";


type Message = {
  role: "user" | "assistant";
  content: string;
};


type Conversation = {
  id: number;
  title: string;
  created_at: string;
};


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


export default function Home() {

  // ==========================================
  // Chat
  // ==========================================

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! Ask me anything.",
    },
  ]);

  const [question, setQuestion] = useState("");

  const [loading, setLoading] = useState(false);


  // ==========================================
  // Conversations
  // ==========================================

  const [conversations, setConversations] =
    useState<Conversation[]>([]);

  const [currentConversationId, setCurrentConversationId] =
    useState<number | null>(null);

  const [historyLoading, setHistoryLoading] =
    useState(false);


  // ==========================================
  // Knowledge Graph
  // ==========================================

  const [graph, setGraph] =
    useState<KnowledgeGraphData | null>(null);

  const [graphLoading, setGraphLoading] =
    useState(false);

  const [documentId, setDocumentId] =
    useState("");


  // ==========================================
  // Auto scroll
  // ==========================================

  const messagesEndRef =
    useRef<HTMLDivElement>(null);


  // ==========================================
  // Load conversations
  // ==========================================

  const loadConversations = async () => {

    const token =
      localStorage.getItem("token");

    if (!token) {
      return;
    }

    try {

      setHistoryLoading(true);

      const data =
        await getConversations();

      setConversations(data);

    } catch (error) {

      console.error(
        "Could not load conversations:",
        error
      );

    } finally {

      setHistoryLoading(false);

    }
  };


  // ==========================================
  // Load messages
  // ==========================================

  const loadConversation = async (
    conversationId: number
  ) => {

    try {

      setHistoryLoading(true);

      const data =
        await getMessages(
          conversationId
        );

      setMessages(data);

      setCurrentConversationId(
        conversationId
      );

    } catch (error) {

      console.error(
        "Could not load messages:",
        error
      );

    } finally {

      setHistoryLoading(false);

    }
  };


  // ==========================================
  // Create new conversation
  // ==========================================

  const startNewConversation =
    async () => {

      try {

        const conversation =
          await createConversation();

        setCurrentConversationId(
          conversation.id
        );

        setMessages([
          {
            role: "assistant",
            content:
              "Hello! Ask me anything.",
          },
        ]);

        await loadConversations();

      } catch (error) {

        console.error(
          "Could not create conversation:",
          error
        );

      }
    };


  // ==========================================
  // Load history when page opens
  // ==========================================

  useEffect(() => {

    loadConversations();

  }, []);


  // ==========================================
  // Auto scroll
  // ==========================================

  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });

  }, [messages]);


  // ==========================================
  // Send message
  // ==========================================

  const sendMessage = async () => {

    if (
      !question.trim() ||
      loading
    ) {
      return;
    }

    const currentQuestion =
      question.trim();

    setQuestion("");

    setLoading(true);


    try {

      // --------------------------------------
      // Create conversation if needed
      // --------------------------------------

      let conversationId =
        currentConversationId;

      if (!conversationId) {

        const conversation =
          await createConversation();

        conversationId =
          conversation.id;

        setCurrentConversationId(
          conversationId
        );
      }


      // --------------------------------------
      // Show user message
      // --------------------------------------

      const userMessage: Message = {
        role: "user",
        content: currentQuestion,
      };

      setMessages((prev) => [
        ...prev,
        userMessage,
      ]);


      // --------------------------------------
      // Save user message
      // --------------------------------------

      await addMessage(
        conversationId,
        "user",
        currentQuestion
      );


      // --------------------------------------
      // Ask AI
      // --------------------------------------

      const data =
        await askQuestion(
          currentQuestion
        );


      const assistantMessage: Message = {
        role: "assistant",
        content: data.answer,
      };


      // --------------------------------------
      // Show AI message
      // --------------------------------------

      setMessages((prev) => [
        ...prev,
        assistantMessage,
      ]);


      // --------------------------------------
      // Save AI message
      // --------------------------------------

      await addMessage(
        conversationId,
        "assistant",
        data.answer
      );


      // --------------------------------------
      // Refresh history
      // --------------------------------------

      await loadConversations();

    } catch (error) {

      console.error(
        "Chat error:",
        error
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error connecting to backend.",
        },
      ]);

    } finally {

      setLoading(false);

    }
  };


  // ==========================================
  // Clear current chat
  // ==========================================

  const clearChat = () => {

    setMessages([
      {
        role: "assistant",
        content:
          "Hello! Ask me anything.",
      },
    ]);

    setCurrentConversationId(null);

  };


  // ==========================================
  // Delete conversation
  // ==========================================

  const handleDeleteConversation =
    async (
      conversationId: number
    ) => {

      try {

        await deleteConversation(
          conversationId
        );

        if (
          currentConversationId ===
          conversationId
        ) {

          setCurrentConversationId(
            null
          );

          setMessages([
            {
              role: "assistant",
              content:
                "Hello! Ask me anything.",
            },
          ]);

        }

        await loadConversations();

      } catch (error) {

        console.error(
          "Delete conversation error:",
          error
        );

      }
    };


  // ==========================================
  // Load document ID
  // ==========================================

  useEffect(() => {

    const loadDocumentId = () => {

      const savedDocumentId =
        localStorage.getItem(
          "document_id"
        );

      if (savedDocumentId) {

        setDocumentId(
          savedDocumentId
        );

      }

    };


    loadDocumentId();


    window.addEventListener(
      "documentUploaded",
      loadDocumentId
    );


    return () => {

      window.removeEventListener(
        "documentUploaded",
        loadDocumentId
      );

    };

  }, []);


  // ==========================================
  // Load Knowledge Graph
  // ==========================================

  const loadGraph = async (
    id: string
  ) => {

    const cleanId =
      id.trim();

    if (!cleanId) {

      alert(
        "No document ID found. Please upload a PDF first."
      );

      return;
    }

    setGraphLoading(true);

    try {

      const url =
        `http://127.0.0.1:8000/graph/${cleanId}`;


      console.log(
        "Loading graph from:",
        url
      );


      const response =
        await fetch(url);


      const responseText =
        await response.text();


      if (!response.ok) {

        throw new Error(
          `Backend returned ${response.status}: ${responseText}`
        );

      }


      const data: KnowledgeGraphData =
        JSON.parse(
          responseText
        );


      setGraph(data);

    } catch (error) {

      console.error(
        "Graph error:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Could not load knowledge graph."
      );

    } finally {

      setGraphLoading(false);

    }

  };


  // ==========================================
  // Refresh document ID
  // ==========================================

  const refreshDocumentId = () => {

    const savedDocumentId =
      localStorage.getItem(
        "document_id"
      );


    if (savedDocumentId) {

      setDocumentId(
        savedDocumentId
      );

    } else {

      setDocumentId("");

      alert(
        "No document ID found. Please upload a PDF first."
      );

    }

  };


  // ==========================================
  // Render
  // ==========================================

  return (

    <main className="min-h-screen bg-gray-100 p-10">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-4xl font-bold mb-8">
          Knowledge Assistant
        </h1>


        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">


          {/* ================================= */}
          {/* CHAT HISTORY SIDEBAR */}
          {/* ================================= */}

          <aside className="md:col-span-1">

            <div className="bg-white rounded-lg shadow p-4">

              <div className="flex justify-between items-center mb-4">

                <h2 className="text-lg font-semibold">
                  Chat History
                </h2>

                <button
                  onClick={
                    startNewConversation
                  }
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                >
                  + New
                </button>

              </div>


              {historyLoading && (
                <p className="text-sm text-gray-500 mb-3">
                  Loading...
                </p>
              )}


              {!historyLoading &&
                conversations.length === 0 && (
                  <p className="text-sm text-gray-500">
                    No conversations yet.
                  </p>
                )}


              <div className="space-y-2">

                {conversations.map(
                  (conversation) => (

                    <div
                      key={
                        conversation.id
                      }
                      className={`p-3 rounded border cursor-pointer hover:bg-gray-100 ${
                        currentConversationId ===
                        conversation.id
                          ? "bg-gray-100"
                          : ""
                      }`}
                    >

                      <div
                        onClick={() =>
                          loadConversation(
                            conversation.id
                          )
                        }
                      >

                        <p className="font-medium text-sm">
                          {conversation.title}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">

                          {new Date(
                            conversation.created_at
                          ).toLocaleDateString()}

                        </p>

                      </div>


                      <button
                        onClick={() =>
                          handleDeleteConversation(
                            conversation.id
                          )
                        }
                        className="text-xs text-red-500 mt-2 hover:text-red-700"
                      >
                        Delete
                      </button>

                    </div>

                  )
                )}

              </div>

            </div>

          </aside>


          {/* ================================= */}
          {/* MAIN CONTENT */}
          {/* ================================= */}

          <div className="md:col-span-3">

            <div className="bg-white rounded-lg shadow p-6">


              {/* CHAT */}

              <h2 className="text-2xl font-semibold mb-4">
                Chat
              </h2>


              <div className="h-96 overflow-y-auto border rounded p-4 mb-4">

                {messages.map(
                  (msg, index) => (

                    <ChatMessage
                      key={index}
                      role={msg.role}
                      content={msg.content}
                    />

                  )
                )}


                {loading && (

                  <ChatMessage
                    role="assistant"
                    content="Thinking..."
                  />

                )}


                <div
                  ref={
                    messagesEndRef
                  }
                />

              </div>


              {/* INPUT */}

              <input
                value={question}
                onChange={(e) =>
                  setQuestion(
                    e.target.value
                  )
                }
                onKeyDown={(e) => {

                  if (
                    e.key === "Enter" &&
                    !loading
                  ) {

                    sendMessage();

                  }

                }}
                disabled={loading}
                className="w-full border rounded p-3 disabled:bg-gray-100"
                placeholder="Ask anything..."
              />


              {/* BUTTONS */}

              <div className="flex gap-3 mt-4">

                <button
                  onClick={
                    sendMessage
                  }
                  disabled={loading}
                  className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading
                    ? "Thinking..."
                    : "Send"}
                </button>


                <button
                  onClick={
                    clearChat
                  }
                  className="bg-red-500 text-white px-5 py-2 rounded hover:bg-red-600"
                >
                  Clear Chat
                </button>

              </div>


              {/* ================================= */}
              {/* PDF UPLOAD */}
              {/* ================================= */}

              <div className="mt-8">

                <h2 className="text-2xl font-semibold mb-4">
                  Upload PDF
                </h2>

                <UploadPDF />

              </div>


              {/* ================================= */}
              {/* SEARCH */}
              {/* ================================= */}

              <div className="mt-8">

                <h2 className="text-2xl font-semibold mb-4">
                  Search Notes
                </h2>

                <SearchBox />

              </div>


              {/* ================================= */}
              {/* KNOWLEDGE GRAPH */}
              {/* ================================= */}

              <div className="mt-8">

                <h2 className="text-2xl font-semibold mb-4">
                  Knowledge Graph
                </h2>


                <p className="text-gray-600 mb-4">
                  Upload a PDF first. The
                  document ID will be saved
                  automatically.
                </p>


                <input
                  value={documentId}
                  onChange={(e) =>
                    setDocumentId(
                      e.target.value
                    )
                  }
                  type="text"
                  placeholder="Document ID"
                  className="w-full border rounded p-3 mb-3"
                />


                <div className="flex gap-3">

                  <button
                    onClick={() =>
                      loadGraph(
                        documentId
                      )
                    }
                    disabled={
                      graphLoading ||
                      !documentId
                    }
                    className="bg-purple-600 text-white px-5 py-2 rounded hover:bg-purple-700 disabled:bg-gray-400"
                  >
                    {graphLoading
                      ? "Loading Graph..."
                      : "Show Knowledge Graph"}
                  </button>


                  <button
                    onClick={
                      refreshDocumentId
                    }
                    className="bg-gray-600 text-white px-5 py-2 rounded hover:bg-gray-700"
                  >
                    Refresh ID
                  </button>

                </div>


                {documentId && (

                  <div className="mt-3 p-3 bg-gray-100 rounded">

                    <p className="text-sm text-gray-600">
                      Current Document ID:
                    </p>

                    <p className="text-sm font-mono break-all">
                      {documentId}
                    </p>

                  </div>

                )}


                {graph && (

                  <div className="mt-6">

                    <div className="mb-3">

                      <p className="text-sm text-gray-600">
                        Nodes:{" "}
                        {graph.nodes.length}
                      </p>

                      <p className="text-sm text-gray-600">
                        Relationships:{" "}
                        {
                          graph.relationships
                            .length
                        }
                      </p>

                    </div>


                    <KnowledgeGraph
                      graph={graph}
                    />

                  </div>

                )}

              </div>

            </div>

          </div>

        </div>

      </div>

    </main>

  );
}