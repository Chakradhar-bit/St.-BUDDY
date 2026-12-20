import React from "react";
import { motion } from "framer-motion";
import { MapPin, Clock, Users, Edit2, Send, Sparkles } from "lucide-react";
import { Button, Avatar, Header } from "@/components/ui";
import { useApp } from "@/store/AppContext";
import { getInterestLabel } from "@/lib/utils";
import {
  appendChatMessage,
  createLocalChatReply,
  readChatHistory,
  type ChatMessage,
} from "@/lib/chatAssistant";

export default function EventCircleScreen({ goBack, params }: { goBack: () => void; params: Record<string, string> }) {
  const { state, leaveCircle, updateCircle, showToast } = useApp();
  const [editing, setEditing] = React.useState(false);
  const [location, setLocation] = React.useState("");
  const [time, setTime] = React.useState("");
  const [message, setMessage] = React.useState("");

  const circle = state.data.circles.find((c) => c.id === params.circleId!);
  const [messages, setMessages] = React.useState<ChatMessage[]>(() =>
    readChatHistory(`st-buddy-circle-chat-${params.circleId}`)
  );
  const [pendingReplies, setPendingReplies] = React.useState(0);
  const activeCircleIdRef = React.useRef(params.circleId);
  const replyTimersRef = React.useRef(new Set<number>());
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    activeCircleIdRef.current = params.circleId;
    setPendingReplies(0);
    setMessages(readChatHistory(`st-buddy-circle-chat-${params.circleId}`));
    const replyTimers = replyTimersRef.current;
    return () => {
      replyTimers.forEach((timerId) => window.clearTimeout(timerId));
      replyTimers.clear();
    };
  }, [params.circleId]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pendingReplies]);

  React.useEffect(() => {
    if (circle) {
      setLocation(circle.meetupLocation);
      setTime(circle.meetupTime);
    }
  }, [circle?.id, circle?.meetupLocation, circle?.meetupTime]);

  const handleSendMessage = (event: React.FormEvent) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || !circle) return;

    const circleId = circle.id;
    const storageKey = `st-buddy-circle-chat-${circleId}`;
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
      console.error("Unable to save circle message.", error);
      showToast("Message is visible but could not be saved on this device.", "error");
    }
    setMessages(next);
    setMessage("");

    const eventDetails = state.data.events.find((item) => item.id === circle.eventId);
    const responderId = circle.members.find((memberId) => memberId !== "me");
    const responder = state.data.users.find((user) => user.id === responderId);
    setPendingReplies((count) => count + 1);
    const replyTimerId = window.setTimeout(() => {
      const reply: ChatMessage = {
        id: crypto.randomUUID(),
        text: createLocalChatReply(text, {
          type: "circle",
          eventTitle: eventDetails?.title,
          meetupLocation: circle.meetupLocation,
          meetupTime: circle.meetupTime,
        }),
        sentAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        senderId: responder?.id ?? "buddy-ai",
        senderName: responder?.firstName ?? "Buddy AI",
        aiGenerated: true,
      };
      let updated = [...readChatHistory(storageKey), reply];
      try {
        updated = appendChatMessage(storageKey, reply);
      } catch (error) {
        console.error("Unable to save generated circle reply.", error);
        showToast("AI reply is visible but could not be saved on this device.", "error");
      }
      if (activeCircleIdRef.current === circleId) setMessages(updated);
      setPendingReplies((count) => Math.max(0, count - 1));
      replyTimersRef.current.delete(replyTimerId);
    }, 950);
    replyTimersRef.current.add(replyTimerId);
  };

  if (!circle) return <div className="min-h-screen p-4 text-white">Circle not found</div>;

  const members: { id: string; avatar: string }[] = circle.members
    .map((id) => state.data.users.find((u) => u.id === id))
    .filter((m): m is NonNullable<typeof m> => !!m)
    .map((m) => ({ id: m.id, avatar: m.avatar }));

  const handleLeave = () => {
    leaveCircle(circle.id);
    showToast("Left the circle", "info");
    goBack();
  };

  const handleSaveMeetup = () => {
    updateCircle({ ...circle, meetupLocation: location, meetupTime: time });
    setEditing(false);
    showToast("Meetup details updated", "success");
  };

  return (
    <div className="min-h-screen bg-charcoal-900 safe-top pb-24 px-4">
      <Header title="Event circle" onBack={goBack} />

      <div className="space-y-5">
        <motion.section
          whileHover={{ scale: 1.01 }}
          className="glass-panel p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="st-mark">st.</div>
              <h2 className="font-bold text-lg">{circle.name}</h2>
            </div>
            <span className="badge bg-tribe-orange/10 text-tribe-orange border border-tribe-orange/20 px-2 py-0.5">
              {circle.members.length}/{circle.capacity}
            </span>
          </div>
          <p className="text-sm text-gray-light mb-4">
            A small group attending the same event together. {circle.members.length} of {circle.capacity} spots filled.
          </p>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Users className="w-4 h-4 text-tribe-orange shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-gray-muted">Members</p>
                <div className="flex gap-2 mt-1">
                  {members.map((m) => (
                    <Avatar key={m.id} src={m.avatar} size={32} />
                  ))}
                  {circle.members.length < circle.capacity && (
                    <div className="w-8 h-8 rounded-full bg-charcoal-700 flex items-center justify-center text-[10px] font-bold text-gray-muted">
                      +
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-4 h-4 text-tribe-gold shrink-0 mt-0.5">★</span>
              <div>
                <p className="text-xs text-gray-muted">Shared interests</p>
                <p className="text-sm text-white">{circle.sharedInterests.map(getInterestLabel).join(", ")}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-tribe-orange shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-gray-muted">Public meetup point</p>
                <p className="text-sm text-white">{circle.meetupLocation}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-tribe-orange shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-gray-muted">Meetup time</p>
                <p className="text-sm text-white">{circle.meetupTime}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setEditing(true)}>
              <Edit2 className="w-3 h-3 mr-1" /> Edit meetup
            </Button>
            <Button variant="ghost" className="flex-1" onClick={handleLeave}>
              Leave Circle
            </Button>
          </div>
        </motion.section>

        {editing && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="glass-panel p-5"
          >
            <h3 className="text-xs font-bold text-white mb-3 tracking-wider uppercase">Edit meetup details</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-white block mb-1">Meetup location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocation(e.target.value)}
                  className="input-field"
                  placeholder="e.g. Outside main entrance"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-white block mb-1">Meetup time</label>
                <input
                  type="text"
                  value={time}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTime(e.target.value)}
                  className="input-field"
                  placeholder="e.g. 6:30 PM"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="primary" className="flex-1" onClick={handleSaveMeetup}>
                  Save
                </Button>
                <Button variant="ghost" className="flex-1" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </motion.section>
        )}

        <section className="glass-panel p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Circle chat</h3>
            <span className="flex items-center gap-1 rounded-full border border-tribe-red/20 bg-tribe-red/10 px-2 py-1 text-[10px] font-medium text-red-200">
              <Sparkles className="h-3 w-3" /> AI demo
            </span>
          </div>
          <div className="mb-4 max-h-64 space-y-2 overflow-y-auto rounded-xl bg-black/10 p-3">
            {messages.length === 0 ? (
              <p className="py-5 text-center text-sm text-gray-muted">Start coordinating your meetup with the group.</p>
            ) : messages.map((item) => (
              <div key={item.id} className={`w-fit max-w-[85%] rounded-xl px-3 py-2 ${item.senderId && item.senderId !== "me" ? "mr-auto rounded-bl-sm border border-white/10 bg-white/[0.06]" : "ml-auto rounded-br-sm bg-tribe-red/20"}`}>
                {item.senderId && item.senderId !== "me" && (
                  <div className="mb-1 flex items-center gap-2 text-[10px] font-medium text-gray-muted">
                    <span>{item.senderName ?? "Circle member"}</span>
                    {item.aiGenerated && <span className="flex items-center gap-1 text-red-200"><Sparkles className="h-2.5 w-2.5" /> AI reply</span>}
                  </div>
                )}
                <p className="text-sm text-white">{item.text}</p>
                <p className="mt-1 text-right text-[10px] text-gray-muted">{item.sentAt}</p>
              </div>
            ))}
            {pendingReplies > 0 && (
              <div className="mr-auto flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-gray-muted" role="status">
                <Sparkles className="h-3.5 w-3.5 animate-pulse text-red-200" />
                A circle member is typing…
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input value={message} onChange={(event) => setMessage(event.target.value)} className="input-field" placeholder="Message your circle..." aria-label="Message your circle" />
            <Button type="submit" className="shrink-0 px-3" disabled={!message.trim()} aria-label="Send message"><Send className="h-4 w-4" /></Button>
          </form>
          <p className="mt-3 text-center text-[11px] text-gray-muted">AI replies are simulated locally for this demo. No real members are contacted.</p>
        </section>

        <section className="glass-panel p-5">
          <h3 className="text-xs font-bold text-white mb-3 tracking-wider uppercase">Stay safe</h3>
          <p className="text-sm text-gray-light">
            Meet in public places only. Don't share phone numbers or private addresses. Use{" "}
            <span className="text-tribe-red font-medium">Report / Leave</span> if anything feels off.
          </p>
        </section>
      </div>
    </div>
  );
}
