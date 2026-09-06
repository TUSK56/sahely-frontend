import { apiFetch } from "./client";

export interface SafeMessageSender {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
}

export interface ChatbotMessage {
  id: string;
  createdAt: string;
  conversationId: string;
  senderId: string;
  senderRole: "RENTER" | "OWNER" | "BROKER" | "AI" | "ADMIN";
  message: string;
  attachmentUrl: string | null;
  isRead: boolean;
  isDeleted: boolean;
  aiIntent: string | null;
  aiConfidence: string | null;
  sender: SafeMessageSender | null;
}

export interface ChatbotConversation {
  id: string;
  status: string;
  createdAt: string;
  userUnreadCount?: number;
  adminUnreadCount?: number;
  resolvedByAi?: boolean;
  title?: string;
  lastMessage?: string;
  [key: string]: unknown;
}

export interface ApiResponseEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedData<T> {
  data: T[];
  total: number;
}

/**
 * Strips sensitive fields (like password bcrypt hash) from raw sender objects immediately
 * before any message touches component state or memory structures.
 */
export function sanitizeMessage(raw: any): ChatbotMessage {
  let safeSender: SafeMessageSender | null = null;
  if (raw.sender && typeof raw.sender === "object") {
    safeSender = {
      id: String(raw.sender.id || raw.sender._id || ""),
      firstName: String(raw.sender.firstName || raw.sender.first_name || ""),
      lastName: String(raw.sender.lastName || raw.sender.last_name || ""),
      avatarUrl: raw.sender.avatarUrl || raw.sender.avatar_url ? String(raw.sender.avatarUrl || raw.sender.avatar_url) : null,
    };
  }

  const rawRole =
    raw.senderRole ||
    raw.sender_role ||
    raw.role ||
    raw.senderType ||
    raw.sender_type ||
    raw.type ||
    (raw.sender && typeof raw.sender === "object"
      ? raw.sender.role || raw.sender.senderRole || raw.sender.type
      : typeof raw.sender === "string"
      ? raw.sender
      : null);

  // Prefer an explicit role from the API. When role is missing, default to AI —
  // previously any message with a senderId and no aiIntent yet became "USER", so
  // freshly generated bot replies were misclassified until a later refetch
  // (often with aiIntent populated) made them look like AI after refresh.
  const normalizedRole = rawRole ? String(rawRole).toUpperCase() : null;
  const senderRole = (normalizedRole || "AI") as ChatbotMessage["senderRole"];

  const rawDateStr = raw.createdAt || raw.created_at;
  const parsedDate = rawDateStr && !isNaN(new Date(rawDateStr).getTime())
    ? new Date(rawDateStr).toISOString()
    : new Date().toISOString();

  return {
    id: String(raw.id || raw._id || crypto.randomUUID()),
    createdAt: parsedDate,
    conversationId: String(raw.conversationId || raw.conversation_id || ""),
    senderId: String(raw.senderId || raw.sender_id || raw.userId || raw.user_id || safeSender?.id || ""),
    senderRole,
    message: String(raw.message || raw.text || raw.content || ""),
    attachmentUrl: raw.attachmentUrl || raw.attachment_url ? String(raw.attachmentUrl || raw.attachment_url) : null,
    isRead: Boolean(raw.isRead ?? raw.is_read),
    isDeleted: Boolean(raw.isDeleted ?? raw.is_deleted),
    aiIntent: raw.aiIntent || raw.ai_intent ? String(raw.aiIntent || raw.ai_intent) : null,
    aiConfidence: raw.aiConfidence || raw.ai_confidence ? String(raw.aiConfidence || raw.ai_confidence) : null,
    sender: safeSender,
  };
}

/**
 * Normalize conversation id from heterogeneous API payloads.
 */
export function resolveChatbotConversationId(raw: unknown): string | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const nestedData = obj.data && typeof obj.data === "object" ? (obj.data as Record<string, unknown>) : null;
  const nestedConv =
    obj.conversation && typeof obj.conversation === "object"
      ? (obj.conversation as Record<string, unknown>)
      : null;
  const id =
    obj.id ??
    obj._id ??
    obj.conversationId ??
    obj.conversation_id ??
    nestedData?.id ??
    nestedData?._id ??
    nestedConv?.id ??
    nestedConv?._id;
  if (id == null || String(id).trim() === "") return null;
  return String(id);
}

/**
 * POST /chatbot/conversations
 * Body: { initialMessage?: string }
 * Creates a new chatbot conversation shell. Prefer creating without a message,
 * then POST /messages — the messages endpoint is what triggers AI generation.
 */
export async function createChatbotConversation(
  initialMessage?: string
): Promise<ChatbotConversation> {
  const payload: Record<string, string> = {};
  if (initialMessage != null && initialMessage.trim() !== "") {
    payload.initialMessage = initialMessage.trim();
  }

  const response = await apiFetch<ApiResponseEnvelope<ChatbotConversation>>(
    "/chatbot/conversations",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  const data = (response?.data ?? response) as ChatbotConversation;
  const id = resolveChatbotConversationId(data) ?? resolveChatbotConversationId(response);
  if (!id) {
    throw new Error("Create conversation succeeded but returned no conversation id");
  }
  return { ...data, id };
}

/**
 * GET /chatbot/conversations?page=1&limit=20
 * List conversations for the logged in user.
 */
export async function listChatbotConversations(
  page: number = 1,
  limit: number = 20
): Promise<PaginatedData<ChatbotConversation>> {
  const response = await apiFetch<any>(
    `/chatbot/conversations?page=${page}&limit=${limit}`
  );

  const rawList: any[] = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response?.data?.data)
    ? response.data.data
    : Array.isArray(response?.data?.conversations)
    ? response.data.conversations
    : Array.isArray(response?.conversations)
    ? response.conversations
    : [];

  const normalized = rawList.map((conv: any) => ({
    ...conv,
    id: resolveChatbotConversationId(conv) || String(conv.id || conv._id || ""),
  }));

  const total =
    response?.data?.total ??
    response?.total ??
    normalized.length;

  return {
    data: normalized,
    total,
  };
}

/**
 * GET /chatbot/conversations/{conversation_id}
 * Retrieve single conversation details.
 */
export async function getChatbotConversation(
  conversationId: string
): Promise<ChatbotConversation> {
  const response = await apiFetch<ApiResponseEnvelope<ChatbotConversation>>(
    `/chatbot/conversations/${encodeURIComponent(conversationId)}`
  );
  return response.data;
}

/**
 * GET /chatbot/conversations/{conversation_id}/messages?page=1&limit=20
 * Messages returned newest-first by API; we reverse here so oldest is on top, and sanitize each.
 */
export async function listChatbotMessages(
  conversationId: string,
  page: number = 1,
  limit: number = 20
): Promise<PaginatedData<ChatbotMessage>> {
  const response = await apiFetch<any>(
    `/chatbot/conversations/${encodeURIComponent(
      conversationId
    )}/messages?page=${page}&limit=${limit}`
  );

  // Handle various payload structures: direct array, data: [...], data.data: [...], data.messages: [...]
  const rawList: any[] = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response?.data?.data)
    ? response.data.data
    : Array.isArray(response?.data?.messages)
    ? response.data.messages
    : Array.isArray(response?.messages)
    ? response.messages
    : [];

  // Messages from API are returned newest-first — reverse so oldest is first
  const sanitized = [...rawList].reverse().map(sanitizeMessage);

  return {
    data: sanitized,
    total: response?.data?.total ?? response?.total ?? sanitized.length,
  };
}

/**
 * POST /chatbot/conversations/{conversation_id}/messages
 * Body: { message: string }
 * Creates user message. NOTE: response 'message' field is encrypted ciphertext, caller must re-fetch.
 */
export async function sendChatbotMessage(
  conversationId: string,
  message: string
): Promise<any> {
  const response = await apiFetch<ApiResponseEnvelope<any>>(
    `/chatbot/conversations/${encodeURIComponent(conversationId)}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ message }),
    }
  );
  return response.data;
}

/**
 * PUT /chatbot/conversations/{conversation_id}/read
 * Marks conversation as read.
 */
export async function markChatbotConversationRead(
  conversationId: string
): Promise<void> {
  await apiFetch(
    `/chatbot/conversations/${encodeURIComponent(conversationId)}/read`,
    {
      method: "PUT",
    }
  );
}

/**
 * GET /chatbot/unread-count
 * Returns unread count for badges.
 */
export async function getChatbotUnreadCount(): Promise<number> {
  const response = await apiFetch<ApiResponseEnvelope<{ count?: number } | number>>(
    "/chatbot/unread-count"
  );
  if (typeof response.data === "number") {
    return response.data;
  }
  return response.data?.count ?? 0;
}

/**
 * DELETE /chatbot/messages/{message_id}
 * Deletes a message.
 */
export async function deleteChatbotMessage(
  messageId: string
): Promise<void> {
  await apiFetch(`/chatbot/messages/${encodeURIComponent(messageId)}`, {
    method: "DELETE",
  });
}
