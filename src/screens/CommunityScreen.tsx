import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Bell, Bot, Check, Compass, Send, Shield, Sparkles, Users } from "lucide-react";
import type { Navigate } from "@/App";
import { Button, Header } from "@/components/ui";
import { useApp } from "@/store/AppContext";
import { getSmartReminderMessage } from "@/lib/utils";
import { getEventAssistantReply, readEventAssistantHistory, type AssistantMessage } from "@/lib/eventAssistant";

const COMMUNITIES = [
  { id: "indie-circle", name: "Hyderabad Indie Circle", topic: "Live music · gigs · new bands", members: 128 },
  { id: "design-builders", name: "Design Builders", topic: "Product design · portfolios · meetups", members: 94 },
  { id: "campus-makers", name: "Campus Makers", topic: "Hackathons · startups · side projects", members: 216 },
  { id: "film-society", name: "Student Film Society", topic: "Screenings · filmmaking · workshops", members: 73 },
];

const COMMUNITY_STORAGE_KEY = "st-buddy-joined-communities";
const NOTIFICATION_STORAGE_KEY = "st-buddy-read-notifications";

function readSet(key: string): Set<string> {
  try {
    const stored = localStorage.getItem(key);
    const values: unknown = stored ? JSON.parse(stored) : [];
    return new Set(Array.isArray(values) ? values.filter((value): value is string => typeof value === "string") : []);
  } catch {
    return new Set();
  }
}

export default function CommunityScreen({ navigate, goBack, focusAssistant = false }: { navigate: Navigate; goBack: () => void; focusAssistant?: boolean }) {
  const { state, blockUser, reportUser, showToast } = useApp();
  const [joined, setJoined] = React.useState(() => readSet(COMMUNITY_STORAGE_KEY));
  const [readNotifications, setReadNotifications] = React.useState(() => readSet(NOTIFICATION_STORAGE_KEY));
  const [chatMessages, setChatMessages] = React.useState<AssistantMessage[]>(() => readEventAssistantHistory());
  const [draft, setDraft] = React.useState("");
  const assistantRef = React.useRef<HTMLElement | null>(null);
  const chatEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!focusAssistant) return;
    const timer = window.setTimeout(() => {
      assistantRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focusAssistant]);
  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chatMessages]);

  const notifications = [
    ...state.data.events.filter((event) => state.data.registeredEventIds.includes(event.id)).map((event) => ({
      id: `registered-${event.id}`,
      title: `Your ticket for ${event.title} is ready`,
      detail: `${event.date} · ${event.venue}`,
      eventId: event.id,
    })),
    ...state.data.connections.map((connection) => {
      const user = state.data.users.find((item) => item.id === connection.userId);
      return {
        id: `connection-${connection.id}`,
        title: connection.status === "accepted" ? `${user?.firstName || "A student"} accepted your request` : `Connection request sent to ${user?.firstName || "a student"}`,
        detail: connection.status === "accepted" ? "You can now plan your next event together." : "We’ll let you know when they respond.",
        eventId: state.data.events[0]?.id || "",
      };
    }),
    ...state.data.reminderEventIds.flatMap((eventId) => {
      const event = state.data.events.find((item) => item.id === eventId);
      return event ? [{
        id: `reminder-${event.id}`,
        title: `Smart reminder set: ${event.title}`,
        detail: getSmartReminderMessage(event),
        eventId: event.id,
      }] : [];
    }),
    {
      id: "welcome-community",
      title: "Welcome to your campus community",
      detail: "Discover groups and find people to attend events with.",
      eventId: state.data.events[0]?.id || "",
    },
  ];

  const toggleCommunity = (id: string) => {
    const next = new Set(joined);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setJoined(next);
    localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify([...next]));
  };

  const markRead = (id: string) => {
    const next = new Set(readNotifications).add(id);
    setReadNotifications(next);
    localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify([...next]));
  };

  const sendAssistantMessage = (prompt: string) => {
    const text = prompt.trim();
    if (!text) return;
    const userMessage: AssistantMessage = { id: crypto.randomUUID(), role: "user", text };
    const reply = getEventAssistantReply(text, state.data.events);
    const assistantMessage: AssistantMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      ...reply,
    };
    const next = [...chatMessages, userMessage, assistantMessage].slice(-30);
    setChatMessages(next);
    localStorage.setItem("st-buddy-assistant-chat", JSON.stringify(next));
    setDraft("");
  };

  const askAssistant = (event: React.FormEvent) => {
    event.preventDefault();
    sendAssistantMessage(draft);
  };

  return (
    <main className="min-h-screen bg-charcoal-900 safe-top px-4 pb-24">
      <div className="mx-auto max-w-5xl">
        <Header title="Community" onBack={goBack} />
        <div className="mb-6 rounded-2xl border border-white/10 bg-gradient-to-br from-tribe-red/20 via-charcoal-800/80 to-tribe-orange/10 p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-white/10 p-3 text-tribe-orange"><Compass className="h-5 w-5" /></div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-tribe-orange">Your student network</p>
              <h1 className="mt-1 text-2xl font-bold text-white">Find your next plan</h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-light">Campus groups, helpful event suggestions, and your activity—all together. This demo stores activity on this device.</p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
          <section className="glass-panel p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2"><Bell className="h-4 w-4 text-tribe-orange" /><h2 className="text-sm font-bold uppercase tracking-wider text-white">Notifications</h2></div>
              <button onClick={() => {
                const next = new Set([...readNotifications, ...notifications.map((item) => item.id)]);
                setReadNotifications(next);
                localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify([...next]));
              }} className="text-xs text-gray-muted hover:text-white">Mark all read</button>
            </div>
            <div className="space-y-2">
              {notifications.map((item) => (
                <article key={item.id} className={`flex items-start gap-3 rounded-xl border p-3 ${readNotifications.has(item.id) ? "border-white/5 bg-white/[0.02]" : "border-tribe-orange/20 bg-tribe-orange/[0.06]"}`}>
                  <div className="mt-0.5 rounded-full bg-white/5 p-2 text-tribe-orange"><Bell className="h-3.5 w-3.5" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-xs text-gray-muted">{item.detail}</p>
                    <button onClick={() => { markRead(item.id); if (item.eventId) navigate("event-detail", { eventId: item.eventId }); }} className="mt-2 inline-flex items-center gap-1 text-xs text-tribe-orange hover:text-white">View details <ArrowRight className="h-3 w-3" /></button>
                  </div>
                  {readNotifications.has(item.id) && <Check className="h-4 w-4 text-green-400" />}
                </article>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-gray-muted">In-app demo notifications only; push delivery is not connected.</p>
          </section>

          <section ref={assistantRef} id="event-assistant" className="glass-panel scroll-mt-5 p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2"><Bot className="h-4 w-4 text-tribe-orange" /><h2 className="text-sm font-bold uppercase tracking-wider text-white">AI event buddy</h2></div>
              <span className="inline-flex items-center gap-1 rounded-full bg-tribe-red/10 px-2 py-1 text-[10px] font-semibold text-tribe-red"><Sparkles className="h-3 w-3" />Event chat</span>
            </div>
            <div className="mb-3 flex flex-wrap gap-2">
              {["Music under ₹300", "Find events with buddies", "What’s happening in Tech?"].map((prompt) => (
                <button key={prompt} type="button" onClick={() => sendAssistantMessage(prompt)} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] text-gray-light transition hover:border-tribe-red/40 hover:text-white">{prompt}</button>
              ))}
            </div>
            <div className="mb-3 max-h-[360px] space-y-3 overflow-y-auto rounded-xl border border-white/5 bg-black/10 p-3" role="log" aria-live="polite" aria-label="AI event chat">
              {chatMessages.map((message) => (
                <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[92%] rounded-2xl px-3 py-2 ${message.role === "user" ? "rounded-br-sm bg-tribe-red/25 text-white" : "rounded-bl-sm border border-white/10 bg-white/[0.05] text-gray-light"}`}>
                    {message.role === "assistant" && <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-tribe-red"><Bot className="h-3 w-3" /> Event Buddy</p>}
                    <p className="whitespace-pre-line text-sm leading-relaxed">{message.text}</p>
                    {message.eventIds?.map((eventId) => {
                      const event = state.data.events.find((item) => item.id === eventId);
                      if (!event) return null;
                      return (
                        <button key={event.id} onClick={() => navigate("event-detail", { eventId: event.id })} className="mt-2 flex w-full items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/10 p-2 text-left transition hover:bg-white/[0.06]">
                          <span className="min-w-0"><span className="block truncate text-xs font-semibold text-white">{event.title}</span><span className="block text-[10px] text-gray-muted">{event.date} · ₹{event.price} · {event.buddiesAvailable} buddies</span></span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-tribe-red" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={askAssistant} className="flex gap-2">
              <input value={draft} onChange={(event) => setDraft(event.target.value)} className="input-field" placeholder="Ask about events, dates, budget..." aria-label="Message the AI event buddy" />
              <Button type="submit" className="shrink-0 px-3" disabled={!draft.trim()} aria-label="Send message"><Send className="h-4 w-4" /></Button>
            </form>
            <p className="mt-3 text-[11px] text-gray-muted">Demo chatbot uses local event data and smart matching; connect an AI service for open-ended answers.</p>
          </section>
        </div>

        <section className="glass-panel mt-5 p-5">
          <div className="mb-4 flex items-center gap-2"><Users className="h-4 w-4 text-tribe-orange" /><h2 className="text-sm font-bold uppercase tracking-wider text-white">Campus communities</h2></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {COMMUNITIES.map((community) => {
              const isJoined = joined.has(community.id);
              return (
                <motion.article key={community.id} whileHover={{ y: -2 }} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-white">{community.name}</h3>
                    <p className="mt-1 text-xs text-gray-muted">{community.topic}</p>
                    <p className="mt-2 text-[11px] text-tribe-orange">{community.members + Number(isJoined)} members</p>
                  </div>
                  <Button size="small" variant={isJoined ? "outline" : "primary"} onClick={() => toggleCommunity(community.id)}>{isJoined ? "Joined" : "Join"}</Button>
                </motion.article>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-gray-muted">Community membership is a local demo state; no group messaging server is connected.</p>
        </section>

        <section className="glass-panel mt-5 p-5">
          <div className="mb-4 flex items-center gap-2"><Shield className="h-4 w-4 text-tribe-orange" /><h2 className="text-sm font-bold uppercase tracking-wider text-white">Safety & trust</h2></div>
          <p className="mb-4 text-sm text-gray-light">Only connect with people you’re comfortable meeting. Report behavior that concerns you; blocked profiles are removed from buddy discovery on this device.</p>
          <div className="space-y-2">
            {state.data.users.filter((user) => user.id !== "me" && !state.data.blockedUserIds.includes(user.id)).slice(0, 4).map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-white/[0.02] p-3">
                <div className="flex items-center gap-3"><img src={user.avatar} alt="" className="h-9 w-9 rounded-full object-cover" /><div><p className="text-sm font-semibold text-white">{user.firstName}</p><p className="text-xs text-gray-muted">{user.college}</p></div></div>
                <div className="flex gap-3">
                  <button onClick={() => { reportUser(user.id); showToast("Report saved for review", "info"); }} className="text-xs text-gray-muted hover:text-tribe-orange">Report</button>
                  <button onClick={() => { blockUser(user.id); showToast("Profile blocked", "success"); }} className="text-xs text-gray-muted hover:text-red-300">Block</button>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-gray-muted">Reports are stored locally for this prototype and are not sent to a moderation team.</p>
        </section>
      </div>
    </main>
  );
}
