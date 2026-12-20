export type EventId = string;
export type UserId = string;
export type CircleId = string;

export type Interest = {
  id: string;
  label: string;
  icon: string;
};

export type Event = {
  id: EventId;
  title: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  price: number;
  currency: string;
  coverImage: string;
  description: string;
  organizer: string;
  capacity: number;
  attendingCount: number;
  buddiesAvailable: number;
  isBookmarked: boolean;
  isRegistered: boolean;
  isCheckedIn: boolean;
  feedback?: { rating: number; comment: string };
};

export type UserProfile = {
  id: UserId;
  firstName: string;
  college: string;
  year: string;
  interests: string[];
  avatar: string;
  bio?: string;
  lookingForBuddies: boolean;
  wantsToAttend: EventId[];
  companionsLookingFor: number;
};

export type Circle = {
  id: CircleId;
  eventId: EventId;
  name: string;
  members: UserId[];
  capacity: number;
  sharedInterests: string[];
  meetupLocation: string;
  meetupTime: string;
  createdBy: UserId;
};

export type Connection = {
  id: string;
  userId: UserId;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
};

export type AppData = {
  events: Event[];
  users: UserProfile[];
  profile: UserProfile;
  circles: Circle[];
  connections: Connection[];
  registeredEventIds: EventId[];
  bookmarkedEventIds: EventId[];
  joinedCircleIds: CircleId[];
  checkedInEventIds: EventId[];
  reminderEventIds: EventId[];
  blockedUserIds: UserId[];
  reportedUserIds: UserId[];
};

export type MatchReason = {
  label: string;
  score: number;
};

export type BuddyMatch = {
  user: UserProfile;
  sharedInterests: string[];
  matchScore: number;
  reasons: MatchReason[];
};
