import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Event, UserProfile } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency: string = "INR") {
  return currency === "INR" ? `₹${price}` : `$${price}`;
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
}

export function getEventStartDate(event: Pick<Event, "date" | "time">, now = new Date()): Date {
  const dateText = event.date.split(" - ")[0].replace(/^[A-Za-z]{3},\s*/, "");
  const start = new Date(`${dateText} ${now.getFullYear()}`);
  if (Number.isNaN(start.getTime())) {
    const fallback = new Date(now);
    fallback.setDate(fallback.getDate() + 7);
    return fallback;
  }
  if (start.getTime() < now.getTime()) start.setFullYear(start.getFullYear() + 1);
  const timeMatch = event.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (timeMatch) {
    let hours = Number(timeMatch[1]) % 12;
    if (timeMatch[3].toUpperCase() === "PM") hours += 12;
    start.setHours(hours, Number(timeMatch[2]), 0, 0);
  }
  return start;
}

export function getSmartReminderMessage(event: Pick<Event, "title" | "date" | "time" | "buddiesAvailable">, now = new Date()) {
  const start = getEventStartDate(event, now);
  const daysUntil = Math.ceil((start.getTime() - now.getTime()) / 86400000);
  const timing = daysUntil <= 1 ? "is coming up tomorrow" : `is coming up in ${daysUntil} days`;
  const buddyTip = event.buddiesAvailable > 0
    ? ` There are ${event.buddiesAvailable} potential buddies to meet.`
    : "";
  return `${event.title} ${timing} (${event.date}, ${event.time}).${buddyTip}`;
}

export const INTEREST_LABELS: Record<string, string> = {
  "indie-music": "Indie Music",
  "live-events": "Live Events",
  design: "Design",
  tech: "Tech",
  photography: "Photography",
  gaming: "Gaming",
  film: "Film & Video",
  art: "Art",
  literature: "Literature",
  sports: "Sports",
  food: "Food",
  dance: "Dance",
};

export function getInterestLabel(id: string) {
  return INTEREST_LABELS[id] || id;
}

export function calculateMatches(
  currentUserId: string,
  selectedInterests: string[],
  eventId: string,
  users: UserProfile[],
  circles: { id: string; eventId: string; members: string[]; capacity: number }[],
  myJoinedCircleIds: string[]
) {
  const myCircle = circles.find((c) => c.eventId === eventId && c.members.includes(currentUserId));
  const alreadyInCircle = myJoinedCircleIds.some(
    (cid) => circles.find((c) => c.id === cid)?.eventId === eventId
  );

  const matches = users
    .filter((u) => u.id !== currentUserId)
    .map((user) => {
      const shared = user.interests.filter((i) => selectedInterests.includes(i));
      const score = selectedInterests.length ? (shared.length / selectedInterests.length) * 100 : 0;
      const reasons: { label: string; score: number }[] = shared.map((i) => ({
        label: `You both enjoy ${getInterestLabel(i)}`,
        score: Math.round((100 / selectedInterests.length) * 10) / 10,
      }));
      return { user, sharedInterests: shared, matchScore: Math.round(score), reasons };
    })
    .filter((m) => m.sharedInterests.length > 0)
    .sort((a, b) => b.matchScore - a.matchScore);

  return { matches, myCircle, alreadyInCircle };
}

export function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}
