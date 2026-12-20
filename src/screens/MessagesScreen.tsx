import React from "react";
import { MessageCircle, Send, Sparkles } from "lucide-react";
import type { Navigate } from "@/App";
import { Button, Header } from "@/components/ui";
import {
  appendChatMessage,
  createLocalChatReply,
  readChatHistory,
  type ChatMessage,
} from "@/lib/chatAssistant";
import { useApp } from "@/store/AppContext";

export default function MessagesScreen({ goBack, navigate }: { goBack: () => void; navigate: Navigate }) {
  const { state, showToast } = useApp();
  const acceptedConnections = state.data.connections.filter((connection) => connection.status === "accepted");
  const [activeUserId, setActiveUserId] = React.useState<string | null>(acceptedConnections[0]?.userId ?? null);
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [draft, setDraft] = React.useState("");
  const [pendingReplies, setPendingReplies] = React.useState<Map<string, number>>(new Map());
  const activeUserIdRef = React.useRef(activeUserId);
  const replyTimersRef = React.useRef(new Set<number>());
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const activeUser = state.data.users.find((user) => user.id === activeUserId);

  React.useEffect(() => {
    activeUserIdRef.current = activeUserId;
    setMessages(activeUserId ? readChatHistory(`st-buddy-direct-message-${activeUserId}`) : []);
  }, [activeUserId]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pendingReplies]);

  React.useEffect(() => () => {
    replyTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
  }, []);

  const sendMessage = (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    const userId = activeUserId;
    if (!userId || !activeUser || !text) return;

    const storageKey = `st-buddy-direct-message-${userId}`;
    const outgoing: ChatMessage = {
      id: crypto.randomUUID(),
      text,
      sentAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      senderId: "me",
    };
    let next = [...messages, outgoing];
    try {
      next = appendChatMessage(storageKey, outgoing);
    } catch (error) {
      console.error("Unable to save direct message.", error);
      showToast("Message is visible but could not be saved on this device.", "error");
    }
    setMessages(next);
    setDraft("");

    setPendingReplies((previous) => {
      const updated = new Map(previous);
      updated.set(userId, (updated.get(userId) ?? 0) + 1);
      return updated;
    });
    const replyTimerId = window.setTimeout(() => {
      const reply: ChatMessage = {
        id: crypto.randomUUID(),
        text: createLocalChatReply(text, { type: "direct" }),
        sentAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        senderId: userId,
        senderName: activeUser.firstName,
        aiGenerated: true,
      };
      let updated = [...readChatHistory(storageKey), reply];
      try {
        updated = appendChatMessage(storageKey, reply);
      } catch (error) {
        console.error("Unable to save generated direct reply.", error);
        showToast("AI reply is visible but could not be saved on this device.", "error");
      }
      if (activeUserIdRef.current === userId) setMessages(updated);
      setPendingReplies((previous) => {
        const remaining = new Map(previous);
        const count = remaining.get(userId) ?? 0;
        if (count <= 1) remaining.delete(userId);
        else remaining.set(userId, count - 1);
        return remaining;
      });
      replyTimersRef.current.delete(replyTimerId);
    }, 850);
    replyTimersRef.current.add(replyTimerId);
  };

  return (
    <main className="min-h-screen bg-charcoal-900 safe-top px-4 pb-24">
      <div className="mx-auto max-w-5xl">
        <Header title="Messages" onBack={goBack} />
        <div className="grid min-h-[65vh] gap-4 md:grid-cols-[280px_1fr]">
          <section className="glass-panel p-4">
            <h1 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Connected people</h1>
            {acceptedConnections.length === 0 ? (
              <div className="py-8 text-center">
                <MessageCircle className="mx-auto h-8 w-8 text-gray-muted" />
                <p className="mt-3 text-sm font-semibold text-white">No connections yet</p>
                <p className="mt-1 text-xs text-gray-muted">Connect with a buddy before starting a chat.</p>
                <Button className="mt-4 w-full" size="small" onClick={() => {
                  const event = state.data.events[0];
                  if (event) navigate("buddy-preferences", { eventId: event.id });
                }}>Find a buddy</Button>
              </div>
            ) : acceptedConnections.map((connection) => {
              const person = state.data.users.find((user) => user.id === connection.userId);
              if (!person) return null;
              return (
                <button key={connection.id} onClick={() => {
                  activeUserIdRef.current = person.id;
                  setActiveUserId(person.id);
                }} className={`mb-2 flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${activeUserId === person.id ? "border-tribe-red/50 bg-tribe-red/10" : "border-white/5 bg-white/[0.02] hover:bg-white/[0.06]"}`}>
                  <img src={person.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                  <span><span className="block text-sm font-semibold text-white">{person.firstName}</span><span className="text-xs text-gray-muted">{person.college}</span></span>
                </button>
              );
            })}
          </section>
          <section className="glass-panel flex min-h-[420px] flex-col p-4">
            {activeUser ? (
              <>
                <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                  <img src={activeUser.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
                  <div><h2 className="font-semibold text-white">{activeUser.firstName}</h2><p className="text-xs text-gray-muted">{activeUser.college}</p></div>
                  <span className="ml-auto flex items-center gap-1 rounded-full border border-tribe-red/20 bg-tribe-red/10 px-2 py-1 text-[10px] font-medium text-red-200">
                    <Sparkles className="h-3 w-3" /> AI demo
                  </span>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto py-4">
                  {messages.length === 0 ? <p className="py-10 text-center text-sm text-gray-muted">Say hello and plan an event together.</p> : messages.map((message) => (
                    <div key={message.id} className={`w-fit max-w-[85%] rounded-2xl px-3 py-2 ${message.senderId && message.senderId !== "me" ? "mr-auto rounded-bl-sm border border-white/10 bg-white/[0.06]" : "ml-auto rounded-br-sm bg-tribe-red/20"}`}>
                      {message.senderId && message.senderId !== "me" && (
                        <div className="mb-1 flex items-center gap-2 text-[10px] font-medium text-gray-muted">
                          <span>{message.senderName ?? activeUser.firstName}</span>
                          {message.aiGenerated && <span className="flex items-center gap-1 text-red-200"><Sparkles className="h-2.5 w-2.5" /> AI reply</span>}
                        </div>
                      )}
                      <p className="text-sm text-white">{message.text}</p><p className="mt-1 text-right text-[10px] text-gray-muted">{message.sentAt}</p>
                    </div>
                  ))}
                  {activeUserId && pendingReplies.has(activeUserId) && (
                    <div className="mr-auto flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-gray-muted" role="status">
                      <Sparkles className="h-3.5 w-3.5 animate-pulse text-red-200" />
                      {activeUser.firstName} is typing…
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
                <form onSubmit={sendMessage} className="flex gap-2 border-t border-white/10 pt-3">
                  <input value={draft} onChange={(event) => setDraft(event.target.value)} className="input-field" placeholder={`Message ${activeUser.firstName}...`} aria-label="Message" />
                  <Button type="submit" className="shrink-0 px-3" disabled={!draft.trim()} aria-label="Send message"><Send className="h-4 w-4" /></Button>
                </form>
              </>
            ) : <p className="m-auto text-sm text-gray-muted">Select an accepted connection to chat.</p>}
            <p className="mt-3 text-center text-[11px] text-gray-muted">AI replies are simulated locally for this demo. No real people are contacted.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
