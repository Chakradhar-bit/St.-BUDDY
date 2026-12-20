import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Star } from "lucide-react";
import { Button, Avatar, Header } from "@/components/ui";
import { useApp } from "@/store/AppContext";

export default function ConnectionsScreen({ goBack, params }: { goBack: () => void; params: Record<string, string> }) {
  const {
    state,
    connections,
    addConnection,
    setConnectionStatus,
    setFeedback,
    showToast,
  } = useApp();
  const [feedbackRating, setFeedbackRating] = React.useState(0);
  const [feedbackComment, setFeedbackComment] = React.useState("");
  const [submittingFeedback, setSubmittingFeedback] = React.useState(false);

  const eventId = params.eventId!;
  const event = state.data.events.find((e) => e.id === eventId);
  const circle = state.data.circles.find((c) => c.eventId === eventId);
  const members: { id: string; firstName: string; college: string; avatar: string }[] = circle
    ? circle.members
        .map((id) => state.data.users.find((u: { id: string }) => u.id === id))
        .filter((m): m is Extract<typeof m, { id: string; firstName: string; college: string; avatar: string }> => Boolean(m))
        .map((m) => ({ id: m.id, firstName: m.firstName, college: m.college, avatar: m.avatar }))
    : [];

  const handleConnect = (userId: string) => {
    const existing = connections.find((c: { userId: string }) => c.userId === userId);
    if (existing) return;
    const conn = {
      id: crypto.randomUUID(),
      userId,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };
    addConnection(conn);
    showToast("Request sent", "success");
    setTimeout(() => {
      setConnectionStatus(conn.id, "accepted");
      showToast("Connection accepted!", "success");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-charcoal-900 safe-top pb-24 px-4">
      <Header title="Connections" onBack={goBack} />

      <div className="space-y-5">
        <section className="glass-panel p-5">
          <h2 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Circle members</h2>
          {members.length === 0 ? (
            <p className="text-sm text-gray-muted">No circle members yet.</p>
          ) : (
            <div className="space-y-3">
              {members.map((m) => (
                <MemberRow
                  key={m.id}
                  user={m}
                  onConnect={() => handleConnect(m.id)}
                  connections={connections}
                />
              ))}
            </div>
          )}
        </section>

        <section className="glass-panel p-5">
          <h2 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Event feedback</h2>
          <p className="text-sm text-gray-light mb-4">How was your experience at {event?.title}?</p>
          <div className="flex items-center gap-1 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setFeedbackRating(star)}
                className={`w-8 h-8 rounded-button transition-all ${star <= feedbackRating ? "text-tribe-gold" : "text-white/30 hover:text-white"}`}
              >
                <Star className="w-5 h-5" />
              </button>
            ))}
          </div>
          <textarea
            value={feedbackComment}
            onChange={(e) => setFeedbackComment(e.target.value)}
            placeholder="Share your thoughts..."
            className="input-field h-24 mb-4"
            rows={3}
          />
          <Button
            variant="outline"
            className="w-full"
            disabled={submittingFeedback || feedbackRating === 0}
            onClick={() => {
              setSubmittingFeedback(true);
              setFeedback({ eventId, rating: feedbackRating, comment: feedbackComment });
              setTimeout(() => {
                setSubmittingFeedback(false);
                showToast("Feedback submitted", "success");
              }, 600);
            }}
          >
            {submittingFeedback ? "Submitting…" : "Submit feedback"}
          </Button>
        </section>
      </div>
    </div>
  );
}

function MemberRow({
  user,
  onConnect,
  connections,
}: {
  user: { id: string; firstName: string; college: string; avatar: string };
  onConnect: () => void;
  connections: { userId: string; status: string; id: string }[];
}) {
  const conn = connections.find((c: { userId: string }) => c.userId === user.id);
  const status = conn?.status;

  return (
    <motion.div
      whileHover={{ x: -5 }}
      className="glass-panel p-4 flex items-center justify-between"
    >
      <div className="flex items-center gap-3">
        <Avatar src={user.avatar} />
        <div>
          <h4 className="font-bold text-white">{user.firstName}</h4>
          <p className="text-xs text-gray-muted">{user.college}</p>
        </div>
      </div>
      <div className="text-right">
        {status === "pending" ? (
          <div className="flex items-center gap-2 text-xs text-tribe-orange font-medium animate-pulse">
            Request sent<span className="h-3 w-px bg-tribe-orange mx-1" />
            <span className="flex -space-x-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-1 h-1 rounded-full bg-tribe-orange animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </span>
          </div>
        ) : status === "accepted" ? (
          <div className="flex items-center gap-2 text-xs text-green-400 font-medium">
            <CheckCircle2 className="w-3 h-3" />
            Connected
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" size="small" onClick={onConnect} className="flex-1">
              Connect
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
