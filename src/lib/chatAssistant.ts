export type ChatMessage = {
  id: string;
  text: string;
  sentAt: string;
  senderId?: string;
  senderName?: string;
  aiGenerated?: boolean;
};

export type ChatReplyContext = {
  type: "direct" | "circle";
  eventTitle?: string;
  meetupLocation?: string;
  meetupTime?: string;
};

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Record<string, unknown>;
  return (
    typeof message.id === "string" &&
    typeof message.text === "string" &&
    typeof message.sentAt === "string" &&
    (message.senderId === undefined || typeof message.senderId === "string") &&
    (message.senderName === undefined || typeof message.senderName === "string") &&
    (message.aiGenerated === undefined || typeof message.aiGenerated === "boolean")
  );
}

export function readChatHistory(storageKey: string): ChatMessage[] {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.filter(isChatMessage) : [];
  } catch (error) {
    console.error("Unable to read local chat history.", error);
    return [];
  }
}

export function appendChatMessage(storageKey: string, message: ChatMessage): ChatMessage[] {
  const next = [...readChatHistory(storageKey), message];
  localStorage.setItem(storageKey, JSON.stringify(next));
  return next;
}

export function createLocalChatReply(prompt: string, context: ChatReplyContext): string {
  const query = prompt.trim().toLowerCase();
  const meetup = [context.meetupLocation, context.meetupTime ? `around ${context.meetupTime}` : ""]
    .filter(Boolean)
    .join(" ");

  if (/\b(hi|hello|hey|hii)\b/.test(query)) {
    return context.type === "circle"
      ? `Hey everyone! 😊 Excited to meet up${context.eventTitle ? ` for ${context.eventTitle}` : ""}.`
      : `Hey! 😊 Great to hear from you. What are you thinking?`;
  }

  if (/\b(thanks|thank you|thx)\b/.test(query)) {
    return "Of course! Looking forward to it 🙌";
  }

  if (/\b(where|meet|meeting|location|place)\b/.test(query)) {
    if (meetup) return `Let's meet at ${meetup}. Does that work for everyone?`;
    return "Let's pick a public meetup spot at the venue. Any ideas?";
  }

  if (/\b(when|time|what time|late|schedule)\b/.test(query)) {
    if (context.meetupTime) return `The plan is around ${context.meetupTime}. Let me know if that works!`;
    return "I'm flexible on timing. What time works best for you?";
  }

  if (/\b(event|ticket|show|concert|meetup)\b/.test(query) && context.eventTitle) {
    return `I'm excited for ${context.eventTitle}! We should coordinate a meetup before it starts.`;
  }

  if (/\b(yes|yep|sure|sounds good|perfect|okay|ok)\b/.test(query)) {
    return context.type === "circle"
      ? `Perfect! See you${meetup ? ` at ${meetup}` : " there"} 🎉`
      : "Perfect! 😊 Let's lock in a time and meetup spot.";
  }

  return context.type === "circle"
    ? `Sounds good, everyone!${meetup ? ` We can meet at ${meetup}.` : " Let's pick a public meetup spot."}`
    : "That sounds good! Want to pick a time and meetup spot?";
}
