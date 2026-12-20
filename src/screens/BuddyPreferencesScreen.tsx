import React from "react";
import { AlertCircle } from "lucide-react";
import type { Navigate } from "@/App";
import { Button, Header } from "@/components/ui";
import { useApp } from "@/store/AppContext";
import { INTERESTS } from "@/data/mockData";
import { cn, getInterestLabel } from "@/lib/utils";

export default function BuddyPreferencesScreen({ navigate, goBack, params }: { navigate: Navigate; goBack: () => void; params: Record<string, string> }) {
  const { state } = useApp();
  const eventId = params.eventId!;
  const event = state.data.events.find((e) => e.id === eventId);
  const [selectedInterests, setSelectedInterests] = React.useState<string[]>(state.data.profile.interests);
  const [groupSize, setGroupSize] = React.useState("3");
  const [intro, setIntro] = React.useState("");
  const [shareInterests, setShareInterests] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const groupOptions = ["3", "4", "5"];

  const handleToggleInterest = (id: string) => {
    setError(null);
    setSelectedInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (selectedInterests.length === 0) {
      setError("Select at least one interest to find compatible buddies.");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      navigate("buddy-matches", { eventId, interests: selectedInterests.join(","), groupSize });
    }, 700);
  };

  if (!event) return <div className="min-h-screen p-4 text-white">Event not found</div>;

  return (
    <div className="min-h-screen bg-charcoal-900 safe-top pb-24 px-4">
      <Header title="Find buddies" onBack={goBack} />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="text-sm font-bold text-white mb-3 tracking-wider uppercase">Your preferences</h2>
          <p className="text-xs text-gray-muted mb-4">Tell us what you're into so we can match you with compatible students.</p>

          <div className="glass-panel p-5">
            <label className="text-xs font-bold text-white mb-3 block tracking-wider uppercase">Interests</label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest: { id: string; label: string }) => {
                const selected = selectedInterests.includes(interest.id);
                return (
                  <button
                    key={interest.id}
                    type="button"
                    onClick={() => handleToggleInterest(interest.id)}
                    className={cn(
                      "chip transition-all",
                      selected ? "chip-active" : ""
                    )}
                    aria-pressed={selected}
                  >
                    {getInterestLabel(interest.id)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="glass-panel p-5">
          <label className="text-xs font-bold text-white mb-3 block tracking-wider uppercase">Preferred group size</label>
          <div className="flex gap-2">
            {groupOptions.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setGroupSize(size)}
                className={`flex-1 py-3 rounded-button text-sm font-semibold transition-all border ${
                  groupSize === size
                    ? "bg-tribe-orange text-white border-transparent shadow-orange-glow"
                    : "border-white/10 text-white hover:bg-white/10 hover:border-white/20"
                }`}
              >
                {size} people
              </button>
            ))}
          </div>
        </div>

        <div className="glass-panel p-5">
          <label className="text-xs font-bold text-white mb-3 block tracking-wider uppercase">Short introduction (optional)</label>
          <textarea
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            placeholder="e.g. I play guitar and love discovering new bands"
            className="input-field h-24"
            rows={3}
          />
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center gap-3">
            <input
              id="share-interests"
              type="checkbox"
              checked={shareInterests}
              onChange={(e) => setShareInterests(e.target.checked)}
              className="w-4 h-4 rounded bg-white/5 border border-white/10 text-tribe-orange focus:ring-tribe-orange"
            />
            <div>
              <label htmlFor="share-interests" className="text-sm text-white font-medium">
                Share my interests with matched attendees
              </label>
              <p className="text-xs text-gray-muted mt-0.5">Only visible to students you're matched with.</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-3 p-3 rounded-button bg-red-500/10 border border-red-500/20">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-300 leading-relaxed">{error}</p>
          </div>
        )}

        <Button variant="primary" className="w-full mt-2" disabled={submitting} type="submit">
          {submitting ? "Finding buddies…" : "Find My Buddies"}
        </Button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-xs text-gray-muted">Preferences are opt-in and only shared with matched attendees.</p>
      </div>
    </div>
  );
}
