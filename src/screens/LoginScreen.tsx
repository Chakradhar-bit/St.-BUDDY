import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, LockKeyhole, User } from "lucide-react";

export default function LoginScreen({ onLogin }: { onLogin: (name: string) => void }) {
  const [name, setName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    window.setTimeout(() => onLogin(name.trim()), 700);
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative min-h-screen overflow-hidden bg-charcoal-900 text-white"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(204,25,44,.22),transparent_28%),radial-gradient(circle_at_82%_82%,rgba(204,25,44,.2),transparent_32%)]" />
      <motion.div
        aria-hidden
        animate={{ y: [0, -18, 0], rotate: [0, 4, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-20 top-12 h-64 w-64 rounded-full border border-white/10 bg-white/[0.03] blur-sm"
      />

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center px-5 py-10 lg:px-12">
        <motion.section
          initial={{ x: -24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="hidden w-[55%] pr-12 lg:block"
        >
          <div className="mb-8 flex items-center gap-2">
            <div className="st-mark h-10 w-10 text-base">st.</div>
            <span className="text-xl font-bold tracking-tight">Student Tribe</span>
          </div>
          <h1 className="max-w-xl text-5xl font-extrabold leading-[1.05]">
            Find your people.<br />
            <span className="bg-gradient-to-r from-tribe-orange to-tribe-red bg-clip-text text-transparent">
              Go out together.
            </span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-gray-light">
            Discover events, meet event buddies, and build your campus circle.
          </p>
        </motion.section>

        <motion.section
          initial={{ y: 28, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ delay: 0.12, duration: 0.55, ease: "easeOut" }}
          className="glass-panel relative w-full max-w-md mx-auto p-6 sm:p-8"
        >
          <div className="mb-8 lg:hidden">
            <div className="mb-5 flex items-center gap-2">
              <div className="st-mark">st.</div>
              <span className="font-bold">Student Tribe</span>
            </div>
            <p className="text-sm uppercase tracking-[0.24em] text-tribe-orange">Welcome back</p>
          </div>

          <h2 className="hidden text-2xl font-bold lg:block">Welcome back</h2>
          <p className="mb-7 mt-2 text-sm text-gray-muted lg:mt-1">
            Sign in to continue to your events
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-xs font-semibold text-gray-light">Username</span>
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-muted" />
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="input-field pl-11"
                  placeholder="Your name"
                  required
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold text-gray-light">Password</span>
              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-muted" />
                <input
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type="password"
                  className="input-field pl-11"
                  placeholder="Enter password"
                  required
                  minLength={4}
                />
              </div>
            </label>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 flex h-12 w-full items-center justify-center gap-2"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        </motion.section>
      </div>
    </motion.main>
  );
}
