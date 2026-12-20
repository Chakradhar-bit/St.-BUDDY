import React from "react";
import { motion } from "framer-motion";
import { Check, ShieldCheck, UserRound } from "lucide-react";
import { Button, Header } from "@/components/ui";
import { INTERESTS } from "@/data/mockData";
import { useApp } from "@/store/AppContext";
import type { UserProfile } from "@/types";

const AVATARS = ["/images/avatar-1.svg", "/images/avatar-2.svg", "/images/avatar-3.svg"];
const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate", "Other"];

export default function ProfileScreen({ goBack }: { goBack: () => void }) {
  const { state, updateProfile, showToast } = useApp();
  const profile = state.data.profile;
  const [firstName, setFirstName] = React.useState(profile.firstName);
  const [college, setCollege] = React.useState(profile.college);
  const [year, setYear] = React.useState(profile.year);
  const [bio, setBio] = React.useState(profile.bio || "");
  const [avatar, setAvatar] = React.useState(profile.avatar);
  const [interests, setInterests] = React.useState(profile.interests);
  const [lookingForBuddies, setLookingForBuddies] = React.useState(profile.lookingForBuddies);

  React.useEffect(() => {
    setFirstName(profile.firstName);
    setCollege(profile.college);
    setYear(profile.year);
    setBio(profile.bio || "");
    setAvatar(profile.avatar);
    setInterests(profile.interests);
    setLookingForBuddies(profile.lookingForBuddies);
  }, [profile]);

  const completionFields = [firstName.trim(), college.trim(), year, bio.trim(), interests.length > 0];
  const completion = Math.round((completionFields.filter(Boolean).length / completionFields.length) * 100);

  const toggleInterest = (id: string) => {
    setInterests((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const updatedProfile: UserProfile = {
      ...profile,
      firstName: firstName.trim(),
      college: college.trim(),
      year,
      bio: bio.trim(),
      avatar,
      interests,
      lookingForBuddies,
    };
    updateProfile(updatedProfile);
    showToast("Profile saved", "success");
  };

  return (
    <main className="min-h-screen bg-charcoal-900 safe-top px-4 pb-24">
      <div className="mx-auto max-w-3xl">
        <Header title="My profile" onBack={goBack} />
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel mb-5 overflow-hidden"
        >
          <div className="h-28 bg-gradient-to-r from-tribe-red/50 via-tribe-orange/30 to-white/10" />
          <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="-mt-10 flex items-end gap-3">
              <img src={avatar} alt={`${firstName} profile`} className="h-20 w-20 rounded-2xl border-4 border-charcoal-900 bg-charcoal-800 object-cover shadow-glass" />
              <div className="pb-1">
                <h1 className="text-xl font-bold text-white">{firstName || "Your name"}</h1>
                <p className="text-sm text-gray-muted">{college || "Add your campus"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 pb-1 text-xs text-gray-muted">
              <ShieldCheck className="h-4 w-4 text-tribe-orange" /> Profile stored on this device
            </div>
          </div>
        </motion.section>

        <form onSubmit={handleSave} className="space-y-5">
          <section className="glass-panel p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">About you</h2>
                <p className="mt-1 text-xs text-gray-muted">Help other students know who they’ll meet.</p>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-tribe-orange">{completion}%</span>
                <p className="text-[10px] text-gray-muted">complete</p>
              </div>
            </div>
            <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-tribe-red to-tribe-orange transition-all" style={{ width: `${completion}%` }} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-gray-light">
                Display name
                <input required maxLength={40} value={firstName} onChange={(event) => setFirstName(event.target.value)} className="input-field mt-2" placeholder="Your name" />
              </label>
              <label className="text-xs font-semibold text-gray-light">
                College / campus
                <input required maxLength={80} value={college} onChange={(event) => setCollege(event.target.value)} className="input-field mt-2" placeholder="Your college" />
              </label>
              <fieldset className="sm:col-span-2">
                <legend className="mb-2 text-xs font-semibold text-gray-light">Year of study</legend>
                <div className="flex flex-wrap gap-2">
                  {YEARS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setYear(option)}
                      aria-pressed={year === option}
                      className={`rounded-full border px-3 py-2 text-xs font-medium transition ${
                        year === option
                          ? "border-tribe-red bg-tribe-red text-white shadow-glow"
                          : "border-white/10 bg-white/[0.03] text-gray-muted hover:border-tribe-red/50 hover:text-white"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="text-xs font-semibold text-gray-light sm:col-span-2">
                Short bio
                <textarea maxLength={160} value={bio} onChange={(event) => setBio(event.target.value)} className="input-field mt-2 min-h-24" placeholder="What are you into? What are you excited to attend?" />
                <span className="mt-1 block text-right font-normal text-gray-muted">{bio.length}/160</span>
              </label>
            </div>
          </section>

          <section className="glass-panel p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Choose an avatar</h2>
            <div className="mt-4 flex gap-3">
              {AVATARS.map((option, index) => (
                <button key={option} type="button" onClick={() => setAvatar(option)} aria-label={`Choose avatar ${index + 1}`} aria-pressed={avatar === option} className={`relative rounded-full p-1 transition ${avatar === option ? "ring-2 ring-tribe-orange ring-offset-2 ring-offset-charcoal-900" : "opacity-70 hover:opacity-100"}`}>
                  <img src={option} alt="" className="h-14 w-14 rounded-full object-cover" />
                  {avatar === option && <span className="absolute bottom-0 right-0 rounded-full bg-tribe-orange p-1 text-white"><Check className="h-3 w-3" /></span>}
                </button>
              ))}
            </div>
          </section>

          <section className="glass-panel p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Your interests</h2>
            <p className="mb-4 mt-1 text-xs text-gray-muted">Use these to personalize buddy matches.</p>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => {
                const selected = interests.includes(interest.id);
                return (
                  <button key={interest.id} type="button" onClick={() => toggleInterest(interest.id)} aria-pressed={selected} className={`rounded-full border px-3 py-2 text-xs transition ${selected ? "border-tribe-orange bg-tribe-orange/15 text-white" : "border-white/10 bg-white/[0.03] text-gray-muted hover:text-white"}`}>
                    {interest.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="glass-panel flex items-start gap-3 p-5">
            <input id="looking-for-buddies" type="checkbox" checked={lookingForBuddies} onChange={(event) => setLookingForBuddies(event.target.checked)} className="mt-1 h-4 w-4 accent-tribe-red" />
            <div>
              <label htmlFor="looking-for-buddies" className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-white"><UserRound className="h-4 w-4 text-tribe-orange" /> Show me in buddy discovery</label>
              <p className="mt-1 text-xs leading-relaxed text-gray-muted">When enabled, your name and selected interests can appear to students looking for event companions. You can turn this off anytime.</p>
            </div>
          </section>

          <div className="flex gap-3">
            <Button type="button" variant="ghost" className="flex-1" onClick={goBack}>Cancel</Button>
            <Button type="submit" className="flex-1">Save profile</Button>
          </div>
        </form>
      </div>
    </main>
  );
}
