import { QRCodeSVG } from "qrcode.react";
import { CalendarDays, CheckCircle2, Ticket as TicketIcon } from "lucide-react";
import type { Navigate } from "@/App";
import { Button, Header } from "@/components/ui";
import { useApp } from "@/store/AppContext";

export default function TicketScreen({
  goBack,
  navigate,
  params,
}: {
  goBack: () => void;
  navigate: Navigate;
  params: Record<string, string>;
}) {
  const { state, isRegistered } = useApp();
  const event = state.data.events.find((item) => item.id === params.eventId);

  if (!event) return <div className="min-h-screen p-4 text-white">Event not found</div>;
  if (!isRegistered(event.id)) {
    return (
      <main className="min-h-screen bg-charcoal-900 safe-top px-4 pb-24">
        <div className="mx-auto max-w-xl">
          <Header title="Ticket" onBack={goBack} />
          <section className="glass-panel p-6 text-center">
            <TicketIcon className="mx-auto h-10 w-10 text-tribe-red" />
            <h1 className="mt-4 text-xl font-bold text-white">No ticket yet</h1>
            <p className="mt-2 text-sm text-gray-muted">Reserve your spot for {event.title} to generate its demo QR ticket.</p>
            <Button className="mt-5 w-full" onClick={() => navigate("event-detail", { eventId: event.id })}>View event booking</Button>
          </section>
        </div>
      </main>
    );
  }

  const ticketId = `STB-${event.id.toUpperCase()}-001`;
  const qrValue = JSON.stringify({
    issuer: "ST Buddy demo",
    ticketId,
    eventId: event.id,
    attendeeId: state.data.profile.id,
    date: event.date,
  });

  return (
    <main className="min-h-screen bg-charcoal-900 safe-top px-4 pb-24">
      <div className="mx-auto max-w-xl">
        <Header title="Your ticket" onBack={goBack} />
        <section className="glass-panel overflow-hidden">
          <div className="bg-gradient-to-r from-tribe-red/40 to-tribe-red/10 p-5">
            <div className="flex items-center gap-2 text-tribe-red"><TicketIcon className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-wider">Digital ticket</span></div>
            <h1 className="mt-3 text-2xl font-bold text-white">{event.title}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-gray-light"><CalendarDays className="h-4 w-4" />{event.date} · {event.time}</p>
          </div>
          <div className="p-6 text-center">
            <div className="mx-auto inline-block rounded-2xl bg-white p-3 shadow-glass">
              <QRCodeSVG value={qrValue} size={220} level="M" includeMargin />
            </div>
            <p className="mt-4 text-sm font-semibold text-white">{ticketId}</p>
            <p className="mt-1 text-xs text-gray-muted">Show this QR at check-in</p>
            {event.isCheckedIn && <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-2 text-xs text-green-300"><CheckCircle2 className="h-4 w-4" /> Checked in</p>}
            <p className="mt-5 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-left text-xs leading-relaxed text-gray-muted">
              Demo ticket only. The QR encodes local sample data and is not validated by an event organizer or payment provider.
            </p>
            {!event.isCheckedIn && <Button className="mt-4 w-full" onClick={() => navigate("check-in", { eventId: event.id })}>Continue to check-in</Button>}
          </div>
        </section>
      </div>
    </main>
  );
}
