const API_URL = "http://127.0.0.1:8000";


// ==========================================
// Get authentication token
// ==========================================

function getToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("token");
}


// ==========================================
// Ask a question
// ==========================================

export async function askQuestion(
  question: string
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/chat`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",

        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },

      body: JSON.stringify({
        question,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Chat request failed: ${response.status}`
    );
  }

  return response.json();
}


// ==========================================
// Create conversation
// ==========================================

export async function createConversation() {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/conversations/`,
    {
      method: "POST",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Could not create conversation: ${response.status}`
    );
  }

  return response.json();
}


// ==========================================
// Get conversations
// ==========================================

export async function getConversations() {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/conversations/`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Could not load conversations: ${response.status}`
    );
  }

  return response.json();
}


// ==========================================
// Add message
// ==========================================

export async function addMessage(
  conversationId: number,
  role: "user" | "assistant",
  content: string
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/conversations/${conversationId}/messages`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",

        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        role,
        content,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      `Could not save message: ${response.status}`
    );
  }

  return response.json();
}


// ==========================================
// Get messages
// ==========================================

export async function getMessages(
  conversationId: number
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/conversations/${conversationId}/messages`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Could not load messages: ${response.status}`
    );
  }

  return response.json();
}


// ==========================================
// Delete conversation
// ==========================================

export async function deleteConversation(
  conversationId: number
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/conversations/${conversationId}`,
    {
      method: "DELETE",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Could not delete conversation: ${response.status}`
    );
  }

  return response.json();
}