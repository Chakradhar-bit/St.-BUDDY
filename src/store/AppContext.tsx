import React, { createContext, useContext, useEffect, useReducer, useCallback } from "react";
import type { AppData, Event, UserProfile, Circle, Connection } from "@/types";
import { loadData, saveData, resetDemoData } from "@/lib/storage";
import { getEventStartDate, getSmartReminderMessage } from "@/lib/utils";

type Action =
  | { type: "INIT"; payload: AppData }
  | { type: "TOGGLE_BOOKMARK"; payload: string }
  | { type: "TOGGLE_REGISTER"; payload: string }
  | { type: "TOGGLE_CHECKIN"; payload: string }
  | { type: "TOGGLE_REMINDER"; payload: string }
  | { type: "JOIN_CIRCLE"; payload: string }
  | { type: "LEAVE_CIRCLE"; payload: string }
  | { type: "UPDATE_CIRCLE"; payload: Circle }
  | { type: "CREATE_CIRCLE"; payload: Circle }
  | { type: "ADD_CONNECTION"; payload: Connection }
  | { type: "SET_CONNECTION_STATUS"; payload: { id: string; status: Connection["status"] } }
  | { type: "REMOVE_CONNECTION"; payload: string }
  | { type: "SET_FEEDBACK"; payload: { eventId: string; rating: number; comment: string } }
  | { type: "TOGGLE_LOOKING_FOR_BUDDIES"; payload: { userId: string; lookingForBuddies: boolean } }
  | { type: "BLOCK_USER"; payload: string }
  | { type: "REPORT_USER"; payload: string }
  | { type: "UPDATE_PROFILE"; payload: UserProfile };

interface AppState {
  data: AppData;
  loading: boolean;
  initialized: boolean;
  toast: { message: string; variant: "success" | "error" | "info" } | null;
}

const initialState: AppState = {
  data: {
    events: [],
    users: [],
    profile: {
      id: "me",
      firstName: "Student",
      college: "Your campus",
      year: "Student",
      interests: [],
      avatar: "/images/avatar-1.svg",
      bio: "",
      lookingForBuddies: false,
      wantsToAttend: [],
      companionsLookingFor: 1,
    },
    circles: [],
    connections: [],
    registeredEventIds: [],
    bookmarkedEventIds: [],
    joinedCircleIds: [],
    checkedInEventIds: [],
    reminderEventIds: [],
    blockedUserIds: [],
    reportedUserIds: [],
  },
  loading: true,
  initialized: false,
  toast: null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "INIT":
      return { ...state, data: action.payload, loading: false, initialized: true };
    case "TOGGLE_BOOKMARK": {
      const id = action.payload;
      const ids = state.data.bookmarkedEventIds;
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      const data = { ...state.data, bookmarkedEventIds: next };
      saveData(data);
      return { ...state, data };
    }
    case "TOGGLE_REMINDER": {
      const ids = state.data.reminderEventIds;
      const reminderEventIds = ids.includes(action.payload)
        ? ids.filter((id) => id !== action.payload)
        : [...ids, action.payload];
      const data = { ...state.data, reminderEventIds };
      saveData(data);
      return { ...state, data };
    }
    case "TOGGLE_REGISTER": {
      const id = action.payload;
      const ids = state.data.registeredEventIds;
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      const data = { ...state.data, registeredEventIds: next };
      saveData(data);
      return { ...state, data };
    }
    case "TOGGLE_CHECKIN": {
      const id = action.payload;
      const ids = state.data.checkedInEventIds;
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      const data = { ...state.data, checkedInEventIds: next };
      saveData(data);
      return { ...state, data };
    }
    case "JOIN_CIRCLE": {
      const circleId = action.payload;
      const circle = state.data.circles.find((c) => c.id === circleId);
      if (!circle || circle.members.includes("me") || circle.members.length >= circle.capacity)
        return state;
      const data = {
        ...state.data,
        circles: state.data.circles.map((c) =>
          c.id === circleId ? { ...c, members: [...c.members, "me"] } : c
        ),
        joinedCircleIds: [...state.data.joinedCircleIds, circleId],
      };
      saveData(data);
      return { ...state, data };
    }
    case "LEAVE_CIRCLE": {
      const circleId = action.payload;
      const data = {
        ...state.data,
        circles: state.data.circles.map((c) =>
          c.id === circleId ? { ...c, members: c.members.filter((m) => m !== "me") } : c
        ),
        joinedCircleIds: state.data.joinedCircleIds.filter((id) => id !== circleId),
      };
      saveData(data);
      return { ...state, data };
    }
    case "UPDATE_CIRCLE": {
      const data = {
        ...state.data,
        circles: state.data.circles.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
      saveData(data);
      return { ...state, data };
    }
    case "CREATE_CIRCLE": {
      if (state.data.circles.some((circle) => circle.id === action.payload.id)) return state;
      const data = {
        ...state.data,
        circles: [...state.data.circles, action.payload],
        joinedCircleIds: [...state.data.joinedCircleIds, action.payload.id],
      };
      saveData(data);
      return { ...state, data };
    }
    case "ADD_CONNECTION": {
      const data = { ...state.data, connections: [...state.data.connections, action.payload] };
      saveData(data);
      return { ...state, data };
    }
    case "SET_CONNECTION_STATUS": {
      const data = {
        ...state.data,
        connections: state.data.connections.map((c) =>
          c.id === action.payload.id ? { ...c, status: action.payload.status } : c
        ),
      };
      saveData(data);
      return { ...state, data };
    }
    case "REMOVE_CONNECTION": {
      const data = {
        ...state.data,
        connections: state.data.connections.filter((c) => c.id !== action.payload),
      };
      saveData(data);
      return { ...state, data };
    }
    case "SET_FEEDBACK": {
      const data = {
        ...state.data,
        events: state.data.events.map((event) =>
          event.id === action.payload.eventId
            ? { ...event, feedback: { rating: action.payload.rating, comment: action.payload.comment } }
            : event
        ),
      };
      saveData(data);
      return { ...state, data };
    }
    case "BLOCK_USER": {
      if (state.data.blockedUserIds.includes(action.payload)) return state;
      const data = { ...state.data, blockedUserIds: [...state.data.blockedUserIds, action.payload] };
      saveData(data);
      return { ...state, data };
    }
    case "REPORT_USER": {
      if (state.data.reportedUserIds.includes(action.payload)) return state;
      const data = { ...state.data, reportedUserIds: [...state.data.reportedUserIds, action.payload] };
      saveData(data);
      return { ...state, data };
    }
    case "UPDATE_PROFILE": {
      const data = { ...state.data, profile: action.payload };
      saveData(data);
      return { ...state, data };
    }
    case "TOGGLE_LOOKING_FOR_BUDDIES": {
      const { userId, lookingForBuddies } = action.payload;
      const data = {
        ...state.data,
        profile: userId === state.data.profile.id
          ? { ...state.data.profile, lookingForBuddies }
          : state.data.profile,
        users: state.data.users.map((u) =>
          u.id === userId ? { ...u, lookingForBuddies } : u
        ),
      };
      saveData(data);
      return { ...state, data };
    }
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
  eventById: (id: string) => Event | undefined;
  userById: (id: string) => UserProfile | undefined;
  circleById: (id: string) => Circle | undefined;
  connections: Connection[];
  isBookmarked: (id: string) => boolean;
  isRegistered: (id: string) => boolean;
  isCheckedIn: (id: string) => boolean;
  isReminderSet: (id: string) => boolean;
  isJoinedCircle: (id: string) => boolean;
  toggleBookmark: (id: string) => void;
  toggleRegister: (id: string) => void;
  toggleCheckIn: (id: string) => void;
  toggleReminder: (id: string) => void;
  joinCircle: (id: string) => void;
  leaveCircle: (id: string) => void;
  updateCircle: (circle: Circle) => void;
  createCircle: (circle: Circle) => void;
  addConnection: (conn: Connection) => void;
  setConnectionStatus: (id: string, status: Connection["status"]) => void;
  removeConnection: (id: string) => void;
  setFeedback: (payload: { eventId: string; rating: number; comment: string }) => void;
  showToast: (message: string, variant: "success" | "error" | "info") => void;
  hideToast: () => void;
  resetDemoData: () => void;
  toggleLookingForBuddies: (userId: string, lookingForBuddies: boolean) => void;
  usersLookingForBuddies: () => UserProfile[];
  usersLookingForEvent: (eventId: string) => UserProfile[];
  blockUser: (userId: string) => void;
  reportUser: (userId: string) => void;
  updateProfile: (profile: UserProfile) => void;
} | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const data = loadData();
    dispatch({ type: "INIT", payload: data });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window) || Notification.permission !== "granted") return;
    const timers = state.data.reminderEventIds.flatMap((eventId) => {
      const event = state.data.events.find((item) => item.id === eventId);
      if (!event) return [];
      const start = getEventStartDate(event);
      const scheduledAt = start.getTime() - 24 * 60 * 60 * 1000;
      const delay = Math.max(0, scheduledAt - Date.now());
      if (delay > 2_147_000_000) return [];
      const sentKey = `st-buddy-reminder-sent-${eventId}-${start.toISOString().slice(0, 10)}`;
      if (localStorage.getItem(sentKey)) return [];
      const timer = window.setTimeout(() => {
        localStorage.setItem(sentKey, "1");
        const notification = new Notification(`Event reminder: ${event.title}`, {
          body: getSmartReminderMessage(event),
          icon: "/favicon.svg",
        });
        notification.onclick = () => window.focus();
      }, delay);
      return [timer];
    });
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [state.data.reminderEventIds, state.data.events]);

  const eventById = useCallback(
    (id: string) => state.data.events.find((e) => e.id === id),
    [state.data.events]
  );
  const isReminderSet = useCallback(
    (id: string) => state.data.reminderEventIds.includes(id),
    [state.data.reminderEventIds]
  );
  const userById = useCallback(
    (id: string) => state.data.users.find((u) => u.id === id),
    [state.data.users]
  );
  const circleById = useCallback(
    (id: string) => state.data.circles.find((c) => c.id === id),
    [state.data.circles]
  );
  const isBookmarked = useCallback(
    (id: string) => state.data.bookmarkedEventIds.includes(id),
    [state.data.bookmarkedEventIds]
  );
  const isRegistered = useCallback(
    (id: string) => state.data.registeredEventIds.includes(id),
    [state.data.registeredEventIds]
  );
  const isCheckedIn = useCallback(
    (id: string) => state.data.checkedInEventIds.includes(id),
    [state.data.checkedInEventIds]
  );
  const isJoinedCircle = useCallback(
    (id: string) => state.data.joinedCircleIds.includes(id),
    [state.data.joinedCircleIds]
  );

  const toggleBookmark = useCallback((id: string) => dispatch({ type: "TOGGLE_BOOKMARK", payload: id }), []);
  const toggleRegister = useCallback((id: string) => dispatch({ type: "TOGGLE_REGISTER", payload: id }), []);
  const toggleCheckIn = useCallback((id: string) => dispatch({ type: "TOGGLE_CHECKIN", payload: id }), []);
  const toggleReminder = useCallback((id: string) => dispatch({ type: "TOGGLE_REMINDER", payload: id }), []);
  const joinCircle = useCallback((id: string) => dispatch({ type: "JOIN_CIRCLE", payload: id }), []);
  const leaveCircle = useCallback((id: string) => dispatch({ type: "LEAVE_CIRCLE", payload: id }), []);
  const updateCircle = useCallback((circle: Circle) => dispatch({ type: "UPDATE_CIRCLE", payload: circle }), []);
  const createCircle = useCallback((circle: Circle) => dispatch({ type: "CREATE_CIRCLE", payload: circle }), []);
  const addConnection = useCallback((conn: Connection) => dispatch({ type: "ADD_CONNECTION", payload: conn }), []);
  const setConnectionStatus = useCallback(
    (id: string, status: Connection["status"]) => dispatch({ type: "SET_CONNECTION_STATUS", payload: { id, status } }),
    []
  );
  const removeConnection = useCallback((id: string) => dispatch({ type: "REMOVE_CONNECTION", payload: id }), []);
  const setFeedback = useCallback(
    (payload: { eventId: string; rating: number; comment: string }) => dispatch({ type: "SET_FEEDBACK", payload }),
    []
  );
  const toggleLookingForBuddies = useCallback(
    (userId: string, lookingForBuddies: boolean) =>
      dispatch({ type: "TOGGLE_LOOKING_FOR_BUDDIES", payload: { userId, lookingForBuddies } }),
    []
  );
  const blockUser = useCallback((userId: string) => dispatch({ type: "BLOCK_USER", payload: userId }), []);
  const reportUser = useCallback((userId: string) => dispatch({ type: "REPORT_USER", payload: userId }), []);
  const updateProfile = useCallback((profile: UserProfile) => dispatch({ type: "UPDATE_PROFILE", payload: profile }), []);

  const usersLookingForBuddies = useCallback((): UserProfile[] => {
    return state.data.users.filter(
      (u) => u.lookingForBuddies && u.id !== "me" && !state.data.blockedUserIds.includes(u.id)
    );
  }, [state.data.users, state.data.blockedUserIds]);

  const usersLookingForEvent = useCallback(
    (eventId: string): UserProfile[] => {
      return state.data.users.filter(
        (u) => u.lookingForBuddies && u.id !== "me" && !state.data.blockedUserIds.includes(u.id) && u.wantsToAttend.includes(eventId)
      );
    },
    [state.data.users, state.data.blockedUserIds]
  );

  const setToast = React.useState<{ message: string; variant: "success" | "error" | "info" } | null>(
    null
  )[1];
  const showToast = useCallback((message: string, variant: "success" | "error" | "info") => {
    setToast({ message, variant });
  }, []);
  const hideToast = useCallback(() => setToast(null), []);

  const resetDemoDataFn = useCallback(() => {
    const seed = resetDemoData();
    dispatch({ type: "INIT", payload: seed });
    showToast("Demo data reset", "info");
  }, [showToast]);

  const value = {
    state,
    dispatch,
    eventById,
    userById,
    circleById,
    connections: state.data.connections,
    isBookmarked,
    isRegistered,
    isCheckedIn,
    isReminderSet,
    isJoinedCircle,
    toggleBookmark,
    toggleRegister,
    toggleCheckIn,
    toggleReminder,
    joinCircle,
    leaveCircle,
    updateCircle,
    createCircle,
    addConnection,
    setConnectionStatus,
    removeConnection,
    setFeedback,
    showToast,
    hideToast,
    resetDemoData: resetDemoDataFn,
    toggleLookingForBuddies,
    usersLookingForBuddies,
    usersLookingForEvent,
    blockUser,
    reportUser,
    updateProfile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
