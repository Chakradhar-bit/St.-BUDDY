import type { AppData } from "@/types";
import { MOCK_EVENTS, MOCK_USERS, SEED_CIRCLES } from "@/data/mockData";

const STORAGE_KEY = "st-buddy-data";
const DEMO_RESET_KEY = "st-buddy-demo-version";

const DEMO_VERSION = 6;

function getSeedData(): AppData {
  const events: AppData["events"] = MOCK_EVENTS.map((e) => ({
    ...e,
    isBookmarked: false,
    isRegistered: false,
    isCheckedIn: false,
  }));
  const users: AppData["users"] = MOCK_USERS;
  const profile: AppData["profile"] = {
    id: "me",
    firstName: typeof window === "undefined" ? "Student" : window.sessionStorage.getItem("st-buddy-name") || "Student",
    college: "Your campus",
    year: "Student",
    interests: [],
    avatar: "/images/avatar-1.svg",
    bio: "",
    lookingForBuddies: false,
    wantsToAttend: [],
    companionsLookingFor: 1,
  };
  const circles: AppData["circles"] = SEED_CIRCLES.map((c) => ({
    ...c,
    members: [c.createdBy],
  }));

  return {
    events,
    users,
    profile,
    circles,
    connections: [],
    registeredEventIds: [],
    bookmarkedEventIds: [],
    joinedCircleIds: [],
    checkedInEventIds: [],
    reminderEventIds: [],
    blockedUserIds: [],
    reportedUserIds: [],
  };
}

export function loadData(): AppData {
  if (typeof window === "undefined") return getSeedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const version = localStorage.getItem(DEMO_RESET_KEY);
    if (!raw || Number(version) !== DEMO_VERSION) {
      const seed = getSeedData();
      saveData(seed);
      return seed;
    }
    return JSON.parse(raw) as AppData;
  } catch (e: any) {
    const seed = getSeedData();
    saveData(seed);
    return seed;
  }
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  localStorage.setItem(DEMO_RESET_KEY, String(DEMO_VERSION));
}

export function resetDemoData(): AppData {
  const seed = getSeedData();
  saveData(seed);
  return seed;
}
