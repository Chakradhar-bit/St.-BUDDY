import React from "react";
import { motion } from "framer-motion";
import { Calendar, Bookmark, Users, Ticket } from "lucide-react";
import type { Navigate } from "@/App";
import { Button, Header } from "@/components/ui";
import { useApp } from "@/store/AppContext";

export default function MyEventsScreen({ navigate, goBack }: { navigate: Navigate; goBack: () => void }) {
  const { state, eventById, resetDemoData, showToast } = useApp();

  const registered = state.data.events.filter((e) => state.data.registeredEventIds.includes(e.id));
  const bookmarked = state.data.events.filter((e) => state.data.bookmarkedEventIds.includes(e.id));
  const joinedCircles = state.data.circles.filter((c) => state.data.joinedCircleIds.includes(c.id));

  return (
    <div className="min-h-screen bg-charcoal-900 safe-top pb-24 px-4">
      <Header title="My events" onBack={goBack} />

      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar mb-6">
        <Tab selected onPress={undefined}>Registered</Tab>
        <Tab onPress={undefined}>Saved</Tab>
        <Tab onPress={undefined}>Circles</Tab>
      </div>

      <motion.div
        whileInView={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h2 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Registered events</h2>
        {registered.length === 0 ? (
          <EmptySection
            icon={<Calendar className="w-5 h-5 text-gray-muted" />}
            text="No registered events yet"
            hint="Register for events from the Home screen."
          />
        ) : (
          <div className="space-y-3">
            {registered.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                onPress={() => navigate("event-detail", { eventId: event.id })}
                status="registered"
              />
            ))}
          </div>
        )}
      </motion.div>

      <motion.div
        whileInView={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mb-8"
      >
        <h2 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Saved events</h2>
        {bookmarked.length === 0 ? (
          <EmptySection
            icon={<Bookmark className="w-5 h-5 text-gray-muted" />}
            text="No saved events"
            hint="Bookmark events you're interested in."
          />
        ) : (
          <div className="space-y-3">
            {bookmarked.map((event) => (
              <EventRow
                key={event.id}
                event={event}
                onPress={() => navigate("event-detail", { eventId: event.id })}
                status="saved"
              />
            ))}
          </div>
        )}
      </motion.div>

      <motion.div
        whileInView={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Joined circles</h2>
        {joinedCircles.length === 0 ? (
          <EmptySection
            icon={<Users className="w-5 h-5 text-gray-muted" />}
            text="No circles joined"
            hint="Find buddies and join a circle for an event."
          />
        ) : (
          <div className="space-y-3">
            {joinedCircles.map((circle) => {
              const event = eventById(circle.eventId);
              return (
                <CircleRow
                  key={circle.id}
                  circle={circle}
                  event={event}
                  onPress={() => navigate("event-circle", { circleId: circle.id })}
                />
              );
            })}
          </div>
        )}
      </motion.div>

      <div className="mt-8 flex items-center justify-center">
        <Button variant="outline" className="w-auto px-4 py-2 text-xs" onClick={() => { resetDemoData(); showToast("Demo data reset", "info"); }}>
          Reset demo data
        </Button>
      </div>
    </div>
  );
}

function Tab({ selected, onPress, children }: { selected?: boolean; onPress?: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onPress}
      className={`px-4 py-2 rounded-button text-sm font-medium transition-all ${selected ? "bg-white text-charcoal-900 shadow-card" : "border border-white/10 text-white hover:bg-white/10"}`}
    >
      {children}
    </button>
  );
}

function EmptySection({ icon, text, hint }: { icon: React.ReactNode; text: string; hint: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-12 h-12 rounded-full bg-charcoal-800 flex items-center justify-center mb-3">{icon}</div>
      <p className="font-bold text-white">{text}</p>
      <p className="text-sm text-gray-muted mt-2">{hint}</p>
    </div>
  );
}

function EventRow({ event, onPress, status }: { event: any; onPress: () => void; status: string }) {
  return (
    <motion.article
      whileHover={{ x: -5 }}
      whileTap={{ scale: 0.98 }}
      className="glass-panel p-4 flex items-center justify-between cursor-pointer"
      onClick={onPress}
      role="button"
      tabIndex={0}
      onKeyDown={(e: React.KeyboardEvent) => e.key === "Enter" && onPress()}
    >
      <div>
        <h3 className="font-bold text-white">{event.title}</h3>
        <p className="text-xs text-gray-muted">{event.date} • {event.time}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="badge bg-tribe-orange/10 text-tribe-orange border border-tribe-orange/20 px-2 py-0.5">
          {status}
        </span>
        <Ticket className="w-4 h-4 text-white" />
      </div>
    </motion.article>
  );
}

function CircleRow({ circle, event, onPress }: { circle: any; event: any; onPress: () => void }) {
  return (
    <motion.article
      whileHover={{ x: -5 }}
      whileTap={{ scale: 0.98 }}
      className="glass-panel p-4 flex items-center justify-between cursor-pointer"
      onClick={onPress}
      role="button"
      tabIndex={0}
      onKeyDown={(e: React.KeyboardEvent) => e.key === "Enter" && onPress()}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-charcoal-700 flex items-center justify-center">
          <Users className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-white">{circle.name}</h3>
          <p className="text-xs text-gray-muted">{event?.title || "Event"} • {circle.members.length}/{circle.capacity}</p>
        </div>
      </div>
      <Button variant="ghost" size="small" onClick={(e) => { e.stopPropagation(); onPress(); }}>
        Open Circle
      </Button>
    </motion.article>
  );
}
