import {
  User,
  Calendar,
  MapPin,
  Ticket,
  Bookmark,
  ChevronLeft,
  X,
  Search,
  Users,
  CheckCircle2,
  Play,
} from "lucide-react";
import type { Event } from "@/types";
import { cn, formatPrice, getInterestLabel } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export { cn };

const REPLAY_INTRO_EVENT = "st-buddy:replay-intro";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost" | "glass";
  size?: "default" | "small";
  children: React.ReactNode;
}

export function Button({
  className,
  variant = "primary",
  size = "default",
  disabled,
  children,
  ...props
}: ButtonProps) {
  const base =
    "flex items-center justify-center gap-2 rounded-button font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none";
  const sizes: Record<string, string> = {
    default: "px-4 py-3.5 text-sm",
    small: "px-3 py-2 text-xs",
  };
  const variants: Record<string, string> = {
    primary: "bg-tribe-orange text-white shadow-orange-glow hover:shadow-orange-glow",
    outline: "border border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20",
    ghost: "bg-white/5 text-white hover:bg-white/10",
    glass: "bg-white/10 border border-white/10 text-white backdrop-blur-sm hover:bg-white/15 hover:border-white/20",
  };
  return (
    <button className={cn(base, sizes[size], variants[variant], className)} disabled={disabled} {...props}>
      {children}
    </button>
  );
}

export interface ConnectionButtonProps {
  status: "idle" | "pending" | "accepted" | "declined";
  onConnect: () => void;
  onCancel?: () => void;
  className?: string;
  size?: "default" | "small";
}

export function ConnectionButton({
  status,
  onConnect,
  onCancel,
  className,
  size = "default",
}: ConnectionButtonProps) {
  const base = `rounded-button font-semibold transition-all active:scale-95 ${size === "default" ? "px-4 py-3 text-sm" : "px-3 py-2 text-xs"}`;

  if (status === "pending") {
    return (
      <button
        className={cn(base, "bg-white/5 border border-white/10 text-white", className)}
        onClick={onCancel}
        disabled={false}
      >
        <span className="flex items-center gap-1">
          Request Sent
          <span className="flex -space-x-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-tribe-orange animate-bounce"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </span>
        </span>
      </button>
    );
  }

  if (status === "accepted") {
    return (
      <button
        className={cn(base, "bg-tribe-green/20 border border-tribe-green/40 text-tribe-green", className)}
        disabled
      >
        <CheckCircle2 className={`w-3 h-3 ${size === "default" ? "mr-1.5" : "mr-1"}`} />
        Connected
      </button>
    );
  }

  return (
    <Button
      variant="outline"
      size={size}
      className={className}
      onClick={onConnect}
    >
      Connect
    </Button>
  );
}

export function Avatar({
  src,
  size = 36,
  className,
  alt = "avatar",
}: {
  src: string;
  size?: number;
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      className={cn(
        "block rounded-full bg-charcoal-700 object-cover",
        size === 36 ? "w-9 h-9" : size === 32 ? "w-8 h-8" : size === 48 ? "w-12 h-12" : size === 40 ? "w-10 h-10" : "w-9 h-9",
        className
      )}
      onError={(e) => {
        (e.target as HTMLImageElement).src =
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377f7d?q=80&w=400&auto=format&fit=crop";
      }}
    />
  );
}

export function AvatarStack({
  avatars,
  count = 3,
  size = 28,
}: {
  avatars: string[];
  count?: number;
  size?: number;
}) {
  const visible = avatars.slice(0, count);
  const rest = avatars.length - count;
  return (
    <div className="flex items-center -space-x-2">
      {visible.map((src, i) => (
        <img
          key={i}
          src={src}
          alt="avatar"
          className={cn(
            "rounded-full object-cover border-2 border-charcoal-900",
            size === 28 ? "w-7 h-7" : size === 32 ? "w-8 h-8" : "w-7 h-7"
          )}
        />
      ))}
      {rest > 0 && (
        <div className="w-7 h-7 rounded-full bg-charcoal-800 border-2 border-charcoal-900 flex items-center justify-center text-[10px] font-bold text-gray-muted">
          +{rest}
        </div>
      )}
    </div>
  );
}

export function EventCard({
  event,
  onPress,
  isBookmarked,
  onBookmark,
}: {
  event: Event;
  onPress: (id: string) => void;
  isBookmarked?: boolean;
  onBookmark?: () => void;
}) {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="glass-card overflow-hidden cursor-pointer group rounded-xl"
      onClick={() => onPress(event.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onPress(event.id)}
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={event.coverImage}
          alt={event.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-linear group-hover:scale-105 group-hover:opacity-95"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "/images/music.svg";
          }}
        />
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-lg border-b border-white/10 border-t border-white/10"
        />
        <div className="absolute top-3 left-3 right-3">
          <div className="flex items-center justify-between">
            <span className="badge bg-tribe-orange/10 text-tribe-orange border border-tribe-orange/20">
              {event.category}
            </span>
            <button
              className="btn-icon hover:bg-white/10 rounded-lg"
              onClick={(e) => {
                e.stopPropagation();
                onBookmark?.();
              }}
              aria-label="Bookmark"
            >
              {isBookmarked ? (
                <Bookmark className="w-4 h-4 fill-tribe-red" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-gray-muted" />
            <span className="text-xs font-medium text-white">{event.date}</span>
          </div>
        </div>
        {/* Specular reflection strip */}
        <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-t from-white/5 to-transparent opacity-group-hover:100" />
      </div>
      <div className="p-5 bg-white/5 border border-white/10 rounded-lg">
        <h3 className="font-bold text-base leading-tight line-clamp-2">{event.title}</h3>
        <div className="mt-2 flex items-center gap-2">
          <MapPin className="w-3 h-3 text-gray-muted" />
          <span className="text-xs text-gray-muted truncate">{event.venue}</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white">{formatPrice(event.price, event.currency)}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="text-xs text-gray-muted">• {event.buddiesAvailable} buddies</span>
          </div>
          <Ticket className="w-3 h-3 text-tribe-red" />
        </div>
      </div>
    </motion.article>
  );
}

export function UserProfileCard({
  user,
  eventId,
  connectionStatus,
  onConnect,
  onCancel,
  onReport,
  onBlock,
}: {
  user: any;
  eventId: string;
  connectionStatus: "idle" | "pending" | "accepted" | "declined";
  onConnect: (userId: string) => void;
  onCancel?: (userId: string) => void;
  onReport?: (userId: string) => void;
  onBlock?: (userId: string) => void;
}) {

  return (
    <motion.article
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="glass-panel p-5"
    >
      <div className="flex items-center gap-3 mb-4">
        <Avatar src={user.avatar} size={40} />
        <div className="flex-1">
          <h3 className="font-bold text-white text-base">{user.firstName}</h3>
          <p className="text-xs text-gray-muted">{user.college} • {user.year}</p>
        </div>
        <span className="text-xs font-bold text-tribe-orange bg-tribe-orange/10 border border-tribe-orange/20 px-2 py-0.5">
          Looking
        </span>
      </div>

      {user.bio && (
        <p className="text-sm text-gray-light mb-4 leading-relaxed">{user.bio}</p>
      )}

      <div className="mb-4">
        <p className="text-xs font-bold text-white mb-2 tracking-wider uppercase">Interests</p>
        <div className="flex flex-wrap gap-2">
          {user.interests.map((id: string) => (
            <span key={id} className="px-2 py-1 rounded-button bg-white/5 text-[10px] font-medium text-white border border-white/10">
              {getInterestLabel(id)}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-muted flex items-center gap-1">
            <Users className="w-3 h-3 text-gray-muted" />
            {user.companionsLookingFor} companions
          </span>
        </div>
        <ConnectionButton
          status={connectionStatus}
          onConnect={() => onConnect(user.id)}
          onCancel={() => onCancel?.(user.id)}
          size="small"
        />
      </div>

      {user.wantsToAttend.includes(eventId) && (
        <div className="flex items-center gap-2 p-2 rounded-button bg-white/5 border border-white/10">
          <Ticket className="w-3 h-3 text-tribe-orange" />
          <span className="text-xs text-tribe-orange font-medium">Going to this event</span>
        </div>
      )}
      {(onReport || onBlock) && (
        <div className="mt-4 flex justify-end gap-3 border-t border-white/5 pt-3">
          {onReport && (
            <button type="button" className="text-xs text-gray-muted transition-colors hover:text-tribe-orange" onClick={() => onReport(user.id)}>
              Report
            </button>
          )}
          {onBlock && (
            <button type="button" className="text-xs text-gray-muted transition-colors hover:text-red-300" onClick={() => onBlock(user.id)}>
              Block
            </button>
          )}
        </div>
      )}
    </motion.article>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse rounded-button bg-charcoal-700", className)} />
  );
}

export function Chip({
  selected,
  onToggle,
  label,
}: {
  selected: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "chip transition-all",
        selected ? "chip-active" : ""
      )}
      aria-pressed={selected}
    >
      {label}
    </button>
  );
}

export function Toast({
  message,
  variant,
  onClose,
}: {
  message: string;
  variant: "success" | "error" | "info";
  onClose: () => void;
}) {
  const colors: Record<string, string> = {
    success: "bg-green-500/90 border-green-500/30",
    error: "bg-red-500/90 border-red-500/30",
    info: "bg-tribe-red/90 border-tribe-red/30",
  };
  const icons: Record<string, React.ReactNode> = {
    success: <CircleCheck className="w-4 h-4" />,
    error: <AlertCircle className="w-4 h-4" />,
    info: <Info className="w-4 h-4" />,
  };
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
      className="fixed bottom-[110px] left-1/2 -translate-x-1/2 z-50"
    >
      <div className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-button shadow-lg border",
        colors[variant]
      )}>
        {icons[variant]}
        <span className="text-sm font-medium text-white">{message}</span>
        <button onClick={onClose} className="p-1 text-white/70 hover:text-white">
          <X className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  );
}

function CircleCheck({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  );
}
function AlertCircle({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
function Info({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

export function BottomNav({ active, onSelect }: { active: string; onSelect: (key: string) => void }) {
  const items = [
    { key: "home", label: "Home", icon: <HomeIcon className="w-5 h-5" /> },
    { key: "opportunities", label: "Opportunities", icon: <Ticket className="w-5 h-5" /> },
    { key: "network", label: "Network", icon: <UsersIcon className="w-5 h-5" /> },
    { key: "earnings", label: "Earnings", icon: <WalletIcon className="w-5 h-5" /> },
  ];
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] z-50 safe-bottom">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        data-ambient-glass
        className="flex items-center justify-around px-4 py-3 bg-charcoal-900/80 border-t border-white/10 rounded-t-glass shadow-sm backdrop-blur-lg border-b border-white/5"
      >
        {items.map((item) => {
          const isActive = active === item.key;
          return (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              key={item.key}
              onClick={() => onSelect(item.key)}
              className={cn(
                "flex flex-col items-center gap-1 text-xs transition-all",
                isActive ? "nav-item-active" : "text-gray-muted"
              )}
              aria-pressed={isActive}
            >
              <span className={cn(isActive ? "text-charcoal-900" : "text-gray-muted")}>{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </motion.button>
          );
        })}
      </motion.div>
    </nav>
  );
}

function HomeIcon({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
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
function WalletIcon({ className }: { className: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

export function Header({
  title,
  onBack,
  onProfile,
}: {
  title: string;
  onBack?: () => void;
  onProfile?: () => void;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-4">
      {onBack ? (
        <Button variant="ghost" size="small" onClick={onBack}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
      ) : (
        <div className="w-9 h-9" />
      )}
      <div className="flex items-center gap-2 flex-1">
        <div className="flex items-center gap-1.5 text-white font-bold tracking-wider text-xs">
          <div className="st-mark">st.</div>
          <span>Buddy</span>
        </div>
        {title && <span className="text-xs text-gray-muted ml-2">{title}</span>}
        {onProfile && (
          <Button variant="ghost" size="small" onClick={onProfile}>
            <User className="w-4 h-4" />
          </Button>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="small"
        className="h-9 w-9 p-0 text-gray-muted"
        aria-label="Replay opening animation"
        title="Replay opening animation"
        onClick={() => window.dispatchEvent(new Event(REPLAY_INTRO_EVENT))}
      >
        <Play className="w-4 h-4" />
      </Button>
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Search events",
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-muted" />
      <input
        type="text"
        placeholder={placeholder}
        className="input-field pl-10"
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

export function CategoryFilters({
  categories,
  activeCategory,
  onSelect,
}: {
  categories: string[];
  activeCategory: string;
  onSelect: (cat: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
      {categories.map((cat) => (
        <Chip
          key={cat}
          selected={activeCategory === cat}
          onToggle={() => onSelect(cat)}
          label={cat}
        />
      ))}
    </div>
  );
}

export function EmptyState({
  message,
  hint,
  icon,
  onPrimary,
  primaryLabel,
  onSecondary,
  secondaryLabel,
}: {
  message: string;
  hint: string;
  icon: React.ReactNode;
  onPrimary?: () => void;
  primaryLabel?: string;
  onSecondary?: () => void;
  secondaryLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-charcoal-800 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-white text-lg">{message}</h3>
      <p className="text-sm text-gray-muted mt-2">{hint}</p>
      {onPrimary && primaryLabel && (
        <Button
          variant="outline"
          className="w-auto px-5 mt-6"
          onClick={onPrimary}
        >
          {primaryLabel}
        </Button>
      )}
      {onSecondary && secondaryLabel && (
        <Button
          variant="ghost"
          className="w-auto px-5 mt-3"
          onClick={onSecondary}
        >
          {secondaryLabel}
        </Button>
      )}
    </div>
  );
}

export function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-gray-muted">{label}</p>
        <p className="text-sm text-white">{value}</p>
      </div>
    </div>
  );
}

export function PageTransition({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        className={cn("min-h-screen bg-charcoal-900 safe-top pb-24 px-4", className)}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function ScrollReveal({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay }}
      className={""}
    >
      {children}
    </motion.div>
  );
}
