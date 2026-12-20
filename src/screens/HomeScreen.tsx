import React from "react";
import { motion } from "framer-motion";
import { Bell, Bot, CalendarDays, MessageCircle, Search, SlidersHorizontal, UserRound, Users } from "lucide-react";
import type { Navigate } from "@/App";
import { useApp } from "@/store/AppContext";
import {
  EventCard,
  Header,
  SearchBar,
  CategoryFilters,
  UserProfileCard,
  EmptyState,
} from "@/components/ui";

export default function HomeScreen({ navigate }: { navigate: Navigate }) {
  const {
    state,
    toggleBookmark,
    isBookmarked,
    showToast,
    usersLookingForBuddies,
    connections,
    addConnection,
    setConnectionStatus,
    blockUser,
    reportUser,
  } = useApp();
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState("All");
  const [maxPrice, setMaxPrice] = React.useState(1000);
  const [buddiesOnly, setBuddiesOnly] = React.useState(false);
  const categories = ["All", "Music", "Design", "Tech", "Film & Video"];

  const filtered = state.data.events.filter(
    (e) =>
      e.title.toLowerCase().includes(query.toLowerCase()) &&
      (activeCategory === "All" || e.category === activeCategory) &&
      e.price <= maxPrice &&
      (!buddiesOnly || e.buddiesAvailable > 0)
  );
  const interestCategory: Record<string, string> = {
    "indie-music": "Music",
    "live-events": "Music",
    design: "Design",
    tech: "Tech",
    film: "Film & Video",
  };
  const preferredCategories = new Set(state.data.profile.interests.map((interest) => interestCategory[interest]).filter(Boolean));
  const recommended = [...state.data.events]
    .sort((a, b) =>
      (Number(preferredCategories.has(b.category)) * 100 + b.buddiesAvailable * 2 + b.attendingCount) -
      (Number(preferredCategories.has(a.category)) * 100 + a.buddiesAvailable * 2 + a.attendingCount)
    )
    .slice(0, 3);

  const buddyCandidates = usersLookingForBuddies();

  const handleBookmark = (id: string) => {
    const event = state.data.events.find((e) => e.id === id)!;
    toggleBookmark(id);
    showToast(event.isBookmarked ? "Bookmark removed" : "Bookmarked", "success");
  };

  const handleConnectBuddy = (userId: string) => {
    const existing = connections.find((connection) => connection.userId === userId);
    if (existing) return;

    const connection = {
      id: crypto.randomUUID(),
      userId,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };
    addConnection(connection);
    showToast("Connection request sent", "success");
    window.setTimeout(() => {
      setConnectionStatus(connection.id, "accepted");
    }, 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="relative min-h-screen overflow-hidden bg-charcoal-900 safe-top pb-24"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_20%_0%,rgba(204,25,44,.16),transparent_38%),radial-gradient(circle_at_86%_10%,rgba(204,25,44,.13),transparent_34%)]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Header title="Events" />
        <p className="mb-4 text-sm text-gray-muted">Welcome back, <span className="font-semibold text-white">{state.data.profile.firstName}</span></p>
        <div className="mb-5 flex flex-wrap items-center justify-end gap-2">
          <QuickAction icon={<Bell className="h-4 w-4" />} label="Community & alerts" onClick={() => navigate("community")} />
          <QuickAction icon={<Bot className="h-4 w-4" />} label="AI assistant" onClick={() => navigate("community", { section: "assistant" })} />
          <QuickAction icon={<CalendarDays className="h-4 w-4" />} label="My events" onClick={() => navigate("my-events")} />
          <QuickAction icon={<Users className="h-4 w-4" />} label="Connections" onClick={() => navigate("connections", { eventId: state.data.events[0]?.id || "" })} />
          <QuickAction icon={<MessageCircle className="h-4 w-4" />} label="Messages" onClick={() => navigate("messages")} />
          <QuickAction icon={<UserRound className="h-4 w-4" />} label="Profile" onClick={() => navigate("profile")} />
        </div>

        <SearchBar
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events"
        />

        <div className="mt-4">
          <CategoryFilters
            categories={categories}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
          />
        </div>

        <section className="mb-6 mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-light">
            <SlidersHorizontal className="h-4 w-4 text-tribe-orange" /> Refine
          </div>
          <label className="flex items-center gap-2 text-xs text-gray-muted">
            Max price
            <select className="rounded-lg border border-white/10 bg-charcoal-800 px-2 py-1.5 text-white" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}>
              <option value={1000}>Any</option>
              <option value={300}>₹300</option>
              <option value={500}>₹500</option>
            </select>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-muted">
            <input type="checkbox" checked={buddiesOnly} onChange={(e) => setBuddiesOnly(e.target.checked)} className="accent-tribe-red" />
            Has buddies available
          </label>
          {(buddiesOnly || maxPrice !== 1000) && (
            <button className="text-xs text-tribe-orange" onClick={() => { setBuddiesOnly(false); setMaxPrice(1000); }}>Clear filters</button>
          )}
        </section>

        <section className="mb-8">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-tribe-orange">Picked for you</p>
              <h2 className="mt-1 text-lg font-bold text-white">Events with a crowd to meet</h2>
            </div>
            <span className="hidden text-xs text-gray-muted sm:inline">Personalized by interests, popularity & buddy availability</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {recommended.map((event) => (
              <button key={event.id} onClick={() => navigate("event-detail", { eventId: event.id })} className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-tribe-orange/30 hover:bg-white/[0.06]">
                <img src={event.coverImage} alt="" className="h-14 w-16 rounded-lg object-cover" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-white">{event.title}</span>
                  <span className="mt-1 block text-xs text-gray-muted">{event.buddiesAvailable} buddies · ₹{event.price}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <FeaturedSection
          events={state.data.events}
          onPress={(eventId) => navigate("event-detail", { eventId })}
          activeCategory={activeCategory}
        />

        <EventsNearYouSection
          filteredEvents={filtered}
          onBookmark={(id) => handleBookmark(id)}
          isBookmarked={(id) => isBookmarked(id)}
          navigate={(path, params) => navigate(path, params)}
        />

        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-white tracking-wider uppercase">
                Find your event people
              </h2>
              <p className="text-xs text-gray-muted mt-1">
                Students looking for companions to attend events with
              </p>
            </div>
            <ButtonLink onClick={() => navigate("my-events")}>See all</ButtonLink>
          </div>

          {buddyCandidates.length === 0 ? (
            <EmptyState
              message="No one looking for buddies yet"
              hint="Be the first to opt into buddy discovery."
              icon={<UsersIcon className="w-6 h-6 text-gray-muted" />}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {buddyCandidates.slice(0, 3).map((user) => {
                const eventId = user.wantsToAttend[0] || "";
                const connection = connections.find((item) => item.userId === user.id);
                const status = connection?.status === "accepted"
                  ? "accepted"
                  : connection
                    ? "pending"
                    : "idle";
                return (
                  <UserProfileCard
                    key={user.id}
                    user={user}
                    eventId={eventId}
                    connectionStatus={status}
                    onConnect={() => handleConnectBuddy(user.id)}
                    onReport={(userId) => {
                      reportUser(userId);
                      showToast("Report saved for review", "info");
                    }}
                    onBlock={(userId) => {
                      blockUser(userId);
                      showToast("Profile blocked and removed from discovery", "success");
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function QuickAction({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-gray-light transition hover:border-tribe-orange/40 hover:text-white">
      <span className="text-tribe-orange">{icon}</span>{label}
    </button>
  );
}

function FeaturedBanner({ event, onPress }: { event: any; onPress: () => void }) {
  return (
    <motion.article
      whileHover={{ x: -10 }}
      whileTap={{ scale: 0.98 }}
      className="relative h-52 w-full rounded-glass overflow-hidden shadow-glass group cursor-pointer"
      onClick={onPress}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onPress()}
    >
      <img
        src={event.coverImage}
        alt={event.title}
        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/40 to-transparent" />
      <div className="absolute bottom-4 left-4 right-4">
        <div className="flex items-center gap-1 mb-1">
          <span className="badge bg-tribe-orange/10 text-tribe-orange border border-tribe-orange/20">
            {event.category}
          </span>
          <span className="w-1 h-1 rounded-full bg-white" />
          <span className="text-[10px] text-gray-muted">{event.date}</span>
        </div>
        <h3 className="font-bold text-lg leading-tight">{event.title}</h3>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs font-bold text-white">₹{event.price}</span>
          <span className="text-xs text-gray-muted">{event.attendingCount} going</span>
        </div>
      </div>
    </motion.article>
  );
}

function UsersIcon({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth={2} />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}

function ButtonLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="text-xs font-bold text-tribe-orange hover:text-white transition-colors"
    >
      {children}
    </button>
  );
}

function FeaturedSection({
  events,
  onPress,
  activeCategory,
}: {
  events: any[];
  onPress: (eventId: string) => void;
  activeCategory: string;
}) {
  const filtered = events.filter(
    (e) => e.category === activeCategory || activeCategory === "All"
  );

  return (
    <div className="mb-8">
      <h2 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Featured</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.slice(0, 4).map((event) => (
          <FeaturedBanner key={event.id} event={event} onPress={() => onPress(event.id)} />
        ))}
      </div>
    </div>
  );
}

function EventsNearYouSection({
  filteredEvents,
  onBookmark,
  isBookmarked,
  navigate,
}: {
  filteredEvents: any[];
  onBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  navigate: Navigate;
}) {
  return (
    <div className="mb-10">
      <h2 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Events near you</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredEvents.length === 0 ? (
          <EmptyState
            message="No events found"
            hint="Try adjusting your search or category."
            icon={<Search className="w-6 h-6 text-gray-muted" />}
          />
        ) : (
          filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onPress={() => navigate("event-detail", { eventId: event.id })}
              isBookmarked={isBookmarked(event.id)}
              onBookmark={() => onBookmark(event.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
