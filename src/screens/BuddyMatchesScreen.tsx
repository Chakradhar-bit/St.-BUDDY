import React from "react";
import { MapPin } from "lucide-react";
import type { Navigate } from "@/App";
import {
  Button,
  Header,
  EmptyState,
  UserProfileCard,
} from "@/components/ui";
import { useApp } from "@/store/AppContext";
import { calculateMatches } from "@/lib/utils";

export default function BuddyMatchesScreen({ navigate, goBack, params }: { navigate: Navigate; goBack: () => void; params: Record<string, string> }) {
  const {
    state,
    joinCircle,
    showToast,
    addConnection,
    setConnectionStatus,
    connections,
    removeConnection,
    createCircle,
    blockUser,
    reportUser,
  } = useApp();
  const eventId = params.eventId!;
  const selectedInterests = React.useMemo(
    () => (params.interests || "").split(",").filter(Boolean),
    [params.interests]
  );
  const [loading, setLoading] = React.useState(true);
  const [matches, setMatches] = React.useState<Array<{
    user: any;
    sharedInterests: string[];
    matchScore: number;
    reasons: Array<{ label: string; score: number }>;
  }>>([]);
  const [myCircle, setMyCircle] = React.useState<{ id: string; members: string[]; capacity: number } | null>(null);
  const [alreadyInCircle, setAlreadyInCircle] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const result = calculateMatches(
        "me",
        selectedInterests,
        eventId,
        state.data.users.filter(
          (user) => user.lookingForBuddies && !state.data.blockedUserIds.includes(user.id)
        ),
        state.data.circles,
        state.data.joinedCircleIds
      );
      setMatches(result.matches);
      setMyCircle(result.myCircle ?? null);
      setAlreadyInCircle(result.alreadyInCircle);
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [eventId, selectedInterests, state.data.users, state.data.blockedUserIds, state.data.circles, state.data.joinedCircleIds]);

  const handleJoinCircle = (circleId: string) => {
    const circle = state.data.circles.find((c) => c.id === circleId);
    if (!circle) return;
    if (circle.members.includes("me")) {
      showToast("Already in this circle", "info");
      return;
    }
    if (circle.members.length >= circle.capacity) {
      showToast("This circle is full", "error");
      return;
    }
    joinCircle(circle.id);
    showToast("Joined the circle", "success");
    navigate("event-circle", { circleId });
  };

  const handleConnectBuddy = (userId: string) => {
    const existing = connections.find((c) => c.userId === userId);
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

  const handleCancelRequest = (userId: string) => {
    const existing = connections.find((c) => c.userId === userId);
    if (existing) {
      removeConnection(existing.id);
      showToast("Request cancelled", "info");
    }
  };

  const handleCreateCircle = () => {
    const event = state.data.events.find((item) => item.id === eventId);
    if (!event) {
      showToast("Could not find this event", "error");
      return;
    }
    const circle = {
      id: crypto.randomUUID(),
      eventId,
      name: `${event.title} crew`,
      members: ["me"],
      capacity: 4,
      sharedInterests: selectedInterests,
      meetupLocation: event.venue,
      meetupTime: event.time.split("-")[0].trim(),
      createdBy: "me",
    };
    createCircle(circle);
    showToast("Your circle is ready", "success");
    navigate("event-circle", { circleId: circle.id });
  };

  const getConnectionStatus = (userId: string): "idle" | "pending" | "accepted" | "declined" => {
    const conn = connections.find((c) => c.userId === userId);
    return conn?.status || "idle";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-charcoal-900 safe-top pb-24 px-4">
        <Header title="Buddy matches" onBack={goBack} />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-24 h-12 rounded-button bg-charcoal-700 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-charcoal-900 safe-top pb-24 px-4">
      <Header title="Buddy matches" onBack={goBack} />

      {alreadyInCircle && (
        <div className="mb-4 p-3 rounded-button bg-tribe-orange/10 border border-tribe-orange/20 flex items-center gap-2">
          <span className="w-4 h-4 text-tribe-orange">★</span>
          <span className="text-sm text-white">You're already in a circle for this event</span>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-sm font-bold text-white tracking-wider uppercase">Compatible students</h2>
          <span className="text-xs text-gray-muted">{matches.length} match{matches.length !== 1 ? "es" : ""}</span>
        </div>
      </div>

      {matches.length === 0 ? (
        <EmptyState
          message="No compatible buddies found"
          hint="Try selecting more interests or adjust your preferences."
          icon={<MapPin className="w-6 h-6 text-gray-muted" />}
          onPrimary={() => goBack()}
          primaryLabel="Adjust preferences"
          onSecondary={handleCreateCircle}
          secondaryLabel="Create a circle"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {matches.map((m) => (
            <UserProfileCard
              key={m.user.id}
              user={m.user}
              eventId={eventId}
              connectionStatus={getConnectionStatus(m.user.id)}
              onConnect={(uid) => handleConnectBuddy(uid)}
              onCancel={(uid) => handleCancelRequest(uid)}
              onReport={(userId) => {
                reportUser(userId);
                showToast("Report saved for review", "info");
              }}
              onBlock={(userId) => {
                blockUser(userId);
                showToast("Profile blocked", "success");
              }}
            />
          ))}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between">
        {myCircle && !alreadyInCircle && (
          <Button
            variant="outline"
            className="flex-1"
            disabled={myCircle.members.length >= myCircle.capacity || myCircle.members.includes("me")}
            onClick={() => handleJoinCircle(myCircle.id)}
          >
            {myCircle.members.length >= myCircle.capacity ? "Circle full" : "Join circle"}
          </Button>
        )}
        <Button variant="ghost" className="flex-1" onClick={handleCreateCircle}>
          Create circle
        </Button>
      </div>
    </div>
  );
}
