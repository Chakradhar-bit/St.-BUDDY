import type { Event } from "@/types";

export type AssistantMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  eventIds?: string[];
};

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "can", "find", "for", "give", "help", "i", "in", "is",
  "happening", "me", "near", "nearby", "of", "on", "please", "recommend", "show",
  "some", "the", "to", "what", "whats", "where", "which", "with", "you",
]);

export function getEventAssistantReply(prompt: string, events: Event[]): Omit<AssistantMessage, "id" | "role"> {
  const query = prompt.trim().toLowerCase();
  if (!query) return { text: "Ask me about events by interest, date, budget, or available buddies." };
  if (/\b(hi|hello|hey)\b/.test(query)) {
    return { text: "Hey! Tell me what you’re into, your budget, or whether you want to find event buddies." };
  }
  if (/\b(help|what can you do|how do you work)\b/.test(query)) {
    return { text: "I can recommend events by category, find options under a price, share event dates and venues, and show events with buddies available. Try “music under ₹300” or “find a tech event with buddies”." };
  }
  if (/\b(distance|nearby|nearest|kilomet|miles)\b/.test(query)) {
    return { text: "I don’t have live location or distance data yet. I can still filter events by venue, category, budget, and buddy availability." };
  }

  const budgetMatch = query.match(/(?:under|below|less than)\s*₹?\s*(\d+)|₹\s*(\d+)/);
  const budget = budgetMatch ? Number(budgetMatch[1] || budgetMatch[2]) : null;
  const wantsBuddies = /\b(buddy|buddies|friend|friends|people|together|group)\b/.test(query);
  const category = events
    .map((event) => event.category)
    .find((value) => query.includes(value.toLowerCase()));
  const eventTerms = query
    .replace(/(?:under|below|less than)\s*₹?\s*\d+|₹\s*\d+/g, " ")
    .replace(/\b(buddy|buddies|friend|friends|people|together|group|event|events|date|time|when|where|price|cost|cheap|free|available|attending)\b/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9]/g, ""))
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));

  let matches = events.filter((event) => {
    if (budget !== null && event.price > budget) return false;
    if (wantsBuddies && event.buddiesAvailable < 1) return false;
    if (category && event.category.toLowerCase() !== category.toLowerCase()) return false;
    if (eventTerms.length) {
      const searchable = `${event.title} ${event.category} ${event.venue} ${event.description}`.toLowerCase();
      if (!eventTerms.some((term) => searchable.includes(term))) return false;
    }
    return true;
  });

  matches = matches.sort((a, b) => (b.buddiesAvailable * 2 + b.attendingCount) - (a.buddiesAvailable * 2 + a.attendingCount));
  if (!matches.length) {
    return {
      text: "I couldn’t find an exact match in the current event list. Try a category like music, design, tech, or film, or loosen your budget/buddy filters.",
    };
  }

  const criteria: string[] = [];
  if (category) criteria.push(category);
  if (budget !== null) criteria.push(`under ₹${budget}`);
  if (wantsBuddies) criteria.push("with buddies available");
  const heading = criteria.length
    ? `I found ${matches.length} event${matches.length === 1 ? "" : "s"} matching ${criteria.join(", ")}:`
    : `Here are ${matches.length} event ideas:`;
  const eventIds = matches.slice(0, 3).map((event) => event.id);
  const dateQuery = /\b(date|when|time|schedule)\b/.test(query);
  const schedule = dateQuery
    ? ` ${matches.slice(0, 2).map((event) => `${event.title}: ${event.date}, ${event.time}`).join(" · ")}.`
    : "";
  return { text: `${heading}${schedule}`, eventIds };
}

export function readEventAssistantHistory(): AssistantMessage[] {
  try {
    const stored = localStorage.getItem("st-buddy-assistant-chat");
    const parsed: unknown = stored ? JSON.parse(stored) : null;
    if (
      Array.isArray(parsed) &&
      parsed.every((message) =>
        message &&
        typeof message.id === "string" &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.text === "string" &&
        (message.eventIds === undefined || Array.isArray(message.eventIds))
      )
    ) {
      return parsed as AssistantMessage[];
    }
  } catch {
    return [];
  }
  return [{
    id: "welcome",
    role: "assistant",
    text: "Hi! I’m your event buddy. Ask me to find something you’ll enjoy—try a category, budget, date, or “events with buddies.”",
  }];
}
