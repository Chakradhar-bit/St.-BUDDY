import { useState, useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import AmbientLighting from "@/components/AmbientLighting";
import { AppProvider } from "@/store/AppContext";
import HomeScreen from "@/screens/HomeScreen";
import EventDetailScreen from "@/screens/EventDetailScreen";
import BuddyPreferencesScreen from "@/screens/BuddyPreferencesScreen";
import BuddyMatchesScreen from "@/screens/BuddyMatchesScreen";
import EventCircleScreen from "@/screens/EventCircleScreen";
import MyEventsScreen from "@/screens/MyEventsScreen";
import CheckInScreen from "@/screens/CheckInScreen";
import ConnectionsScreen from "@/screens/ConnectionsScreen";
import LoginScreen from "@/screens/LoginScreen";
import CommunityScreen from "@/screens/CommunityScreen";
import ProfileScreen from "@/screens/ProfileScreen";
import MessagesScreen from "@/screens/MessagesScreen";
import TicketScreen from "@/screens/TicketScreen";

type PageKey =
  | "home"
  | "event-detail"
  | "buddy-preferences"
  | "buddy-matches"
  | "event-circle"
  | "my-events"
  | "check-in"
  | "connections"
  | "community"
  | "profile"
  | "messages"
  | "ticket";

interface PageStackEntry {
  key: PageKey;
  params: Record<string, string>;
}

export type Navigate = (key: PageKey, params?: Record<string, string>) => void;

export function Router() {
  const [stack, setStack] = useState<PageStackEntry[]>([{ key: "home", params: {} }]);
  const appUrl = useRef(typeof window === "undefined" ? "" : window.location.href);
  const [loggedIn, setLoggedIn] = useState(false);
  const [entering, setEntering] = useState(false);
  const current = stack[stack.length - 1] ?? { key: "home" as const, params: {} };

  useEffect(() => {
    sessionStorage.removeItem("st-buddy-session");
    const rootHistoryState = { stBuddyIndex: 0 };
    const currentHistoryIndex = (window.history.state as { stBuddyIndex?: unknown } | null)?.stBuddyIndex;
    if (currentHistoryIndex !== 0) {
      window.history.replaceState({ stBuddyIndex: -1, stBuddySentinel: true }, "", appUrl.current);
      window.history.pushState(rootHistoryState, "", appUrl.current);
    }

    const handlePopState = (event: PopStateEvent) => {
      const historyIndex = (event.state as { stBuddyIndex?: unknown } | null)?.stBuddyIndex;
      if (typeof historyIndex === "number" && historyIndex >= 0) {
        setStack((previous) => previous.slice(0, Math.min(historyIndex + 1, previous.length)));
        return;
      }

      setStack([{ key: "home", params: {} }]);
      window.history.pushState(rootHistoryState, "", appUrl.current);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleLogin = useCallback((name: string) => {
    setEntering(true);
    window.setTimeout(() => {
      sessionStorage.setItem("st-buddy-name", name);
      setLoggedIn(true);
    }, 350);
  }, []);

  const navigate = useCallback((key: PageKey, params: Record<string, string> = {}) => {
    const currentIndex = (window.history.state as { stBuddyIndex?: number } | null)?.stBuddyIndex ?? 0;
    window.history.pushState({ stBuddyIndex: currentIndex + 1 }, "", appUrl.current);
    setStack((prev) => [...prev, { key, params }]);
  }, []);

  const goBack = useCallback(() => {
    if (stack.length > 1 && typeof (window.history.state as { stBuddyIndex?: unknown } | null)?.stBuddyIndex === "number") {
      window.history.back();
      return;
    }
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, [stack.length]);

  if (!loggedIn) {
    return (
      <motion.div
        animate={entering ? { opacity: 0, scale: 1.03 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
      >
        <LoginScreen onLogin={handleLogin} />
      </motion.div>
    );
  }

  return (
    <AppProvider>
      <div className="min-h-screen bg-charcoal-900">
        {current.key === "home" && <HomeScreen navigate={navigate} />}
        {current.key === "event-detail" && (
          <EventDetailScreen navigate={navigate} goBack={goBack} params={current.params} />
        )}
        {current.key === "buddy-preferences" && (
          <BuddyPreferencesScreen navigate={navigate} goBack={goBack} params={current.params} />
        )}
        {current.key === "buddy-matches" && (
          <BuddyMatchesScreen navigate={navigate} goBack={goBack} params={current.params} />
        )}
        {current.key === "event-circle" && (
          <EventCircleScreen goBack={goBack} params={current.params} />
        )}
        {current.key === "my-events" && <MyEventsScreen navigate={navigate} goBack={goBack} />}
        {current.key === "check-in" && <CheckInScreen goBack={goBack} params={current.params} />}
        {current.key === "connections" && (
          <ConnectionsScreen goBack={goBack} params={current.params} />
        )}
        {current.key === "community" && (
          <CommunityScreen
            navigate={navigate}
            goBack={goBack}
            focusAssistant={current.params.section === "assistant"}
          />
        )}
        {current.key === "profile" && <ProfileScreen goBack={goBack} />}
        {current.key === "messages" && <MessagesScreen goBack={goBack} navigate={navigate} />}
        {current.key === "ticket" && <TicketScreen goBack={goBack} navigate={navigate} params={current.params} />}
      </div>
    </AppProvider>
  );
}

function App() {
  return (
    <>
      <Router />
      <AmbientLighting />
    </>
  );
}

export default App;
