import React from "react";
import { CheckCircle2, Clock } from "lucide-react";
import { Button, Avatar, Header } from "@/components/ui";
import { useApp } from "@/store/AppContext";

export default function CheckInScreen({ goBack, params }: { goBack: () => void; params: Record<string, string> }) {
  const {
    state,
    toggleCheckIn,
    isCheckedIn,
    addConnection,
    setConnectionStatus,
    connections,
    showToast,
  } = useApp();
  const eventId = params.eventId!;
  const [checkedIn, setCheckedIn] = React.useState(isCheckedIn(eventId));
  const [connectionStatus, setConnectionStatusLocal] = React.useState<"idle" | "pending" | "accepted" | null>(null);
  const [showConnection, setShowConnection] = React.useState(false);

  const event = state.data.events.find((e) => e.id === eventId);

  React.useEffect(() => {
    setCheckedIn(isCheckedIn(eventId));
  }, [eventId, isCheckedIn]);

  const handleCheckIn = () => {
    toggleCheckIn(eventId);
    setCheckedIn(true);
    setShowConnection(true);
    showToast("Checked in successfully!", "success");
  };

  const handleSendRequest = () => {
    setConnectionStatusLocal("pending");
    const existing = connections.find((c: { userId: string }) => c.userId === "u1");
    if (!existing) {
      const conn = {
        id: crypto.randomUUID(),
        userId: "u1",
        status: "pending" as const,
        createdAt: new Date().toISOString(),
      };
      addConnection(conn);
    }
    setTimeout(() => {
      setConnectionStatusLocal("accepted");
      const target = connections.find((c: { userId: string; id: string }) => c.userId === "u1");
      if (target) setConnectionStatus(target.id, "accepted");
      showToast("Connection accepted!", "success");
    }, 2200);
  };

  return (
    <div className="min-h-screen bg-charcoal-900 safe-top pb-24 px-4">
      <Header title="Check-in" onBack={goBack} />

      {checkedIn ? (
        <CheckedInView
          event={event}
          onSendRequest={handleSendRequest}
          connectionStatus={connectionStatus}
          showConnection={showConnection}
          setShowConnection={setShowConnection}
        />
      ) : (
        <CheckInView event={event} onCheckIn={handleCheckIn} disabled={checkedIn} />
      )}
    </div>
  );
}

function CheckInView({ event, onCheckIn, disabled }: { event: any; onCheckIn: () => void; disabled: boolean }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-charcoal-800 flex items-center justify-center border border-white/10">
            <Clock className="w-10 h-10 text-white" />
          </div>
          <div className="absolute -right-2 -bottom-2 w-6 h-6 rounded-full bg-tribe-orange flex items-center justify-center text-[10px] font-bold text-white">
            ✓
          </div>
        </div>
      </div>
      <h2 className="text-center font-bold text-xl text-white">Ready to check in?</h2>
      <p className="text-center text-gray-light text-sm">
        Mark your attendance for <span className="font-medium text-white">{event?.title}</span>. You'll be able to connect with other attendees.
      </p>
      <Button variant="primary" className="w-full" onClick={onCheckIn} disabled={disabled}>
        Check in now
      </Button>
    </div>
  );
}

function CheckedInView({ event, onSendRequest, connectionStatus, showConnection, setShowConnection }: { event: any; onSendRequest: () => void; connectionStatus: "idle" | "pending" | "accepted" | null; showConnection: boolean; setShowConnection: (v: boolean) => void }) {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-button bg-green-500/10 border border-green-500/20 flex items-center gap-3">
        <CheckCircle2 className="w-5 h-5 text-green-400" />
        <div>
          <h3 className="font-bold text-white">Checked in!</h3>
          <p className="text-xs text-green-300">Attendance confirmed for {event?.title}</p>
        </div>
      </div>

      <h3 className="text-sm font-bold text-white mb-3 tracking-wider uppercase">Connect with attendees</h3>
      <p className="text-sm text-gray-light mb-4">
        Send a mutual connection request to someone in your circle. They can accept to become connections.
      </p>

      {showConnection && (
        <div className="space-y-3">
          <div className="glass-panel p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar src="/images/avatar-1.svg" alt="Rohan" />
              <div>
                <h4 className="font-bold text-white">Rohan</h4>
                <p className="text-xs text-gray-muted">IIIT Hyderabad • In your circle</p>
              </div>
            </div>
            <div className="text-right">
              {connectionStatus === "pending" ? (
                <div className="flex items-center gap-2 text-xs text-tribe-orange font-medium animate-pulse">
                  Request sent<span className="h-3 w-px bg-tribe-orange mx-1" />
                  <span className="flex -space-x-1">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-1 h-1 rounded-full bg-tribe-orange animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </span>
                </div>
              ) : connectionStatus === "accepted" ? (
                <div className="flex items-center gap-2 text-xs text-green-400 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  Connection established
                </div>
              ) : (
                <Button variant="outline" className="w-auto px-3 py-1.5 text-xs" onClick={onSendRequest}>
                  Send connection request
                </Button>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-muted text-center">
            Connection requests are mutual and simulated for this demo.
          </p>
        </div>
      )}

      <Button variant="outline" className="w-full" onClick={() => setShowConnection(!showConnection)}>
        {showConnection ? "Hide connections" : "Show connections"}
      </Button>
    </div>
  );
}
