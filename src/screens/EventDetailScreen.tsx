import React from "react";
import { motion } from "framer-motion";
import { Bookmark, Ticket, MapPin, Users, Clock, CalendarPlus, Star, Bell, BellOff } from "lucide-react";
import type { Navigate } from "@/App";
import { Button, AvatarStack, Header, DetailRow } from "@/components/ui";
import { useApp } from "@/store/AppContext";

export default function EventDetailScreen({ navigate, goBack, params }: { navigate: Navigate; goBack: () => void; params: Record<string, string> }) {
  const {
    state,
    toggleBookmark,
    toggleRegister,
    isRegistered,
    isCheckedIn,
    isReminderSet,
    toggleReminder,
    setFeedback,
    showToast,
  } = useApp();
  const eventId = params.eventId!;
  const event = state.data.events.find((e) => e.id === eventId);
  const [bookmarkPending, setBookmarkPending] = React.useState(false);
  const [checkoutOpen, setCheckoutOpen] = React.useState(false);
  const [reviewRating, setReviewRating] = React.useState(event?.feedback?.rating ?? 0);
  const [reviewComment, setReviewComment] = React.useState(event?.feedback?.comment ?? "");

  if (!event) return <div className="min-h-screen p-4 text-white">Event not found</div>;

  const handleBookmark = () => {
    setBookmarkPending(true);
    toggleBookmark(event.id);
    showToast(event.isBookmarked ? "Bookmark removed" : "Bookmarked", "success");
    setTimeout(() => setBookmarkPending(false), 400);
  };

  const handleBuddies = () => navigate("buddy-preferences", { eventId: event.id });
  const handleCircle = () => {
    const circle = state.data.circles.find((c) => c.eventId === event.id);
    if (circle) navigate("event-circle", { circleId: circle.id });
    else showToast("No circle available for this event yet", "info");
  };

  const handleAddToCalendar = () => {
    const currentYear = new Date().getFullYear();
    const dateText = event.date.split(" - ")[0].replace(/^[A-Za-z]{3},\s*/, "");
    let start = new Date(`${dateText} ${currentYear}`);
    if (Number.isNaN(start.getTime())) start = new Date(Date.now() + 7 * 86400000);
    if (start.getTime() < Date.now()) start.setFullYear(start.getFullYear() + 1);
    const timeMatch = event.time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (timeMatch) {
      let hours = Number(timeMatch[1]) % 12;
      if (timeMatch[3].toUpperCase() === "PM") hours += 12;
      start.setHours(hours, Number(timeMatch[2]), 0, 0);
    }
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const formatDate = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const escapeText = (value: string) => value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    const calendar = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Student Tribe//ST Buddy//EN",
      "BEGIN:VEVENT",
      `UID:${event.id}@st-buddy`,
      `DTSTAMP:${formatDate(new Date())}`,
      `DTSTART:${formatDate(start)}`,
      `DTEND:${formatDate(end)}`,
      `SUMMARY:${escapeText(event.title)}`,
      `LOCATION:${escapeText(event.venue)}`,
      `DESCRIPTION:${escapeText(event.description)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${event.id}.ics`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Calendar file downloaded", "success");
  };

  const handleBooking = () => {
    if (!isRegistered(event.id)) toggleRegister(event.id);
    setCheckoutOpen(false);
    showToast("Demo ticket reserved — no payment was taken", "success");
  };

  const handleSmartReminder = async () => {
    if (!isReminderSet(event.id) && "Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    toggleReminder(event.id);
    const enabled = !isReminderSet(event.id);
    showToast(
      enabled && (!("Notification" in window) || Notification.permission !== "granted")
        ? "In-app reminder enabled; browser notifications are unavailable"
        : enabled
          ? "Smart reminder set for 24 hours before the event"
          : "Event reminder removed",
      enabled ? "success" : "info"
    );
  };

  return (
    <div className="min-h-screen bg-charcoal-900 safe-top pb-24 px-4">
      <Header title={event.title} onBack={goBack} />

      <div className="relative h-60 overflow-hidden rounded-glass shadow-glass">
        <motion.img
          src={event.coverImage}
          alt={event.title}
          className="w-full h-full object-cover"
          initial={{ scale: 1 }}
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.5 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/95 via-charcoal-900/60 to-transparent" />
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
          <div className="flex items-center gap-2">
            <div className="st-mark">st.</div>
            <span className="badge bg-tribe-orange/10 text-tribe-orange border border-tribe-orange/20">
              {event.category}
            </span>
          </div>
          <Button
            variant="outline"
            size="small"
            onClick={handleBookmark}
            disabled={bookmarkPending}
            className="w-auto px-3 py-2"
          >
            {bookmarkPending ? (
              <motion.div
                animate={{ rotate: 360 }}
                className="w-4 h-4 rounded-full border border-white/40 border-t-transparent animate-spin"
              />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </Button>
        </div>
        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center gap-1">
            <span className="badge bg-tribe-orange/10 text-tribe-orange border border-tribe-orange/20">
              {event.category}
            </span>
            <span className="w-1 h-1 rounded-full bg-white" />
            <span className="text-[10px] text-gray-muted">{event.date} • {event.time}</span>
          </div>
          <h1 className="font-bold text-2xl mt-2 leading-tight">{event.title}</h1>
          <div className="mt-3 flex items-center gap-2">
            <Ticket className="w-3 h-3 text-white" />
            <span className="text-xs font-bold text-white">₹{event.price}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="text-xs text-gray-muted">{event.attendingCount} going</span>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <section className="glass-panel p-5">
          <h2 className="text-sm font-bold text-white mb-3 tracking-wider uppercase">About</h2>
          <p className="text-sm text-gray-light leading-relaxed">{event.description}</p>
        </section>

        <div className="grid gap-3 sm:grid-cols-3">
          <Button variant="outline" className="w-full" onClick={handleAddToCalendar}>
            <CalendarPlus className="h-4 w-4" /> Add to calendar
          </Button>
          <Button variant="outline" className="w-full" onClick={() => navigate("ticket", { eventId: event.id })}>
            <Ticket className="h-4 w-4" /> View ticket QR
          </Button>
          <Button variant="outline" className="w-full" onClick={handleSmartReminder}>
            {isReminderSet(event.id) ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
            {isReminderSet(event.id) ? "Reminder on" : "Smart reminder"}
          </Button>
        </div>

        <section className="glass-panel p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-white tracking-wider uppercase">Who's going</h2>
            <span className="text-xs text-gray-muted">{event.attendingCount} attendees</span>
          </div>
          <div className="flex gap-2">
            <AvatarStack avatars={["u1", "u2", "u3", "u4"].map((id) => state.data.users.find((u) => u.id === id)?.avatar || "")} />
          </div>
        </section>

        <section className="glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white tracking-wider uppercase">Details</h2>
          </div>
          <div className="space-y-3">
            <DetailRow icon={<MapPin className="w-4 h-4 text-tribe-orange shrink-0" />} label="Venue" value={event.venue} />
            <DetailRow icon={<Clock className="w-4 h-4 text-tribe-orange shrink-0" />} label="Date & time" value={`${event.date} • ${event.time}`} />
            <DetailRow icon={<Users className="w-4 h-4 text-tribe-orange shrink-0" />} label="Organizer" value={event.organizer} />
          </div>
        </section>

        <section className="glass-panel p-5">
          <h2 className="text-sm font-bold text-white mb-3 tracking-wider uppercase">Attend together</h2>
          <p className="text-sm text-gray-light mb-4">
            Going alone? Find 2–4 other students attending this event and form a small circle so you
            always have someone to sit with.
          </p>
          <Button variant="primary" className="w-full" onClick={handleBuddies}>
            Find Event Buddies
          </Button>
        </section>

        <div className="flex gap-3">
          <Button variant="primary" className="flex-1" onClick={() => setCheckoutOpen(true)}>
            {isRegistered(event.id) ? "View ticket" : `Get ticket · ₹${event.price}`}
          </Button>
          <Button variant="ghost" className="flex-1" onClick={() => navigate("check-in", { eventId: event.id })}>
            {isCheckedIn(event.id) ? "Checked in" : "Check in"}
          </Button>
        </div>

        <div className="mt-4">
          <Button variant="outline" className="w-full" onClick={handleCircle}>
            Join Event Circle
          </Button>
        </div>

        {(isRegistered(event.id) || isCheckedIn(event.id)) && (
          <section className="glass-panel p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Rate this event</h2>
            <p className="mb-3 mt-1 text-xs text-gray-muted">Your review is saved locally in this demo.</p>
            <div className="mb-3 flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setReviewRating(star)} aria-label={`${star} stars`} className={star <= reviewRating ? "text-tribe-gold" : "text-white/30"}>
                  <Star className="h-5 w-5" fill={star <= reviewRating ? "currentColor" : "none"} />
                </button>
              ))}
            </div>
            <textarea value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} className="input-field mb-3 min-h-20" placeholder="Share a helpful note for other students" />
            <Button variant="outline" disabled={!reviewRating} onClick={() => {
              setFeedback({ eventId: event.id, rating: reviewRating, comment: reviewComment.trim() });
              showToast("Review saved", "success");
            }}>{event.feedback ? "Update review" : "Submit review"}</Button>
          </section>
        )}
      </div>

      {checkoutOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
          <div className="glass-panel w-full max-w-md p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-tribe-orange">Secure your spot</p>
            <h2 id="checkout-title" className="mt-2 text-xl font-bold text-white">{isRegistered(event.id) ? "Your event ticket" : "Review your booking"}</h2>
            <div className="my-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <img src={event.coverImage} alt="" className="h-14 w-16 rounded-lg object-cover" />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-white">{event.title}</p><p className="text-xs text-gray-muted">{event.date}</p></div>
              <span className="font-bold text-white">₹{event.price}</span>
            </div>
            <p className="text-xs leading-relaxed text-gray-muted">Demo checkout only—no payment details are collected and no charge is made.</p>
            <div className="mt-5 flex gap-2">
              <Button variant="ghost" className="flex-1" onClick={() => setCheckoutOpen(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleBooking}>{isRegistered(event.id) ? "Done" : "Confirm demo booking"}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
