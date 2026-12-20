# st. Buddy — Product Documentation

Student Tribe Product Hackathon 2026 — Challenge 03: st. EVENTS

## A. Problem definition

Students often want to attend campus events (gigs, meetups, hackathons, workshops) but their friends are unavailable. Going alone to an unfamiliar event is intimidating, so many skip it entirely. There is a gap between *discovering* an event and actually *belonging* at it — students need a lightweight way to find compatible peers, form small groups, and show up together.

**Target user:** First- and second-year college students (e.g., Ananya, a first-year student) who want to attend events but lack a companion.

**Core jobs-to-be-done:**
- Find an event worth attending.
- Find 2–4 other students going to the same event with shared interests.
- Form a small, event-specific circle.
- Agree on a safe, public meetup point.
- Check in at the event.
- Stay connected after the event.

## B. User journey

1. **Discover** — Browse events on the Home screen with search and category chips.
2. **Open event** — View details: cover image, date, venue, price, description, who's going.
3. **Find buddies** — Tap "Find Event Buddies" to open preferences.
4. **Set preferences** — Multi-select interests, choose group size (3–5), optional intro, opt-in sharing.
5. **View matches** — See compatible students with dynamic match scores based on shared interests (e.g. "You both enjoy indie music").
6. **Join circle** — Join a small event-specific group with capacity and members.
7. **Set meetup** — Edit public meetup location and time.
8. **Check in** — Confirm attendance; optionally send mutual connection requests.
9. **Connect** — Send connection requests (simulated pending → accepted).
10. **Feedback** — Rate the event and leave a comment post-event.

The complete flow takes under two minutes.

## C. UI/UX design decisions

- **Mobile-first (390px)**, centered on desktop within a dark background.
- **Student Tribe visual identity:** charcoal `#1C1C1C` background, `#24282D` cards, red `#CC192C` accents, orange `#FF7000` primary buttons, gold `#D4AF37` highlights, rounded cards, pill-shaped buttons, bold Inter typography.
- **Floating bottom navigation** with Home, Opportunities, Network, Earnings; active item shown as a white pill with dark icon/text.
- **st. brand mark** — small red circle with "st." text.
- **Dark gradient overlays** on large event banners.
- **Page-stack navigation** with back support instead of a traditional router, mimicking native mobile behavior.
- **Touch targets:** generous button sizes, clear focus states, accessible contrast.
- **States:** loading skeletons, empty states, success/error toasts, inline validation.
- **No dead buttons** — every action has a defined effect with persistence.

## D. Functional prototype capabilities

| Capability | Description |
|---|---|
| Events discovery | Search, category chips, featured banner, event cards, buddies-available indicator, bookmark toggle |
| Event details | Cover image, back, bookmark, title/date/venue/price, description, attendees, register, check-in, find buddies |
| Buddy preferences | Interest multi-select, group size (3–5), optional intro, share toggle, inline validation |
| Buddy matches | Dynamic match scoring from shared interests (not hardcoded), loading skeletons, empty state |
| Event circle | Members/avatars, capacity, shared interests, public meetup location/time, edit meetup, leave circle |
| Messages & circle chat | Local chat history, simulated AI replies, typing indicators; no real users are contacted |
| My events | Registered, saved, joined circles, Open Circle action |
| Check-in | Success confirmation, attendance status, mutual connection requests (pending/accepted) |
| Post-event connections | Connect → request sent → accepted, event feedback |
| Persistence | Local storage for registrations, bookmarks, circle membership, connections, feedback |
| Reset demo data | Restores seed state |

## E. Product explanation and future improvements

**How it works:** st. Buddy connects students attending the same event by matching on shared interests. After selecting interests on the event detail screen, the app computes compatibility dynamically (shared interests ÷ selected interests) and renders compatible student profiles. Students join small event-specific circles (3–5 people), agree on a public meetup point, check in, and can exchange mutual connection requests — all persisted locally for the demo.

**Why this matters:** It turns event attendance from a solitary activity into a shared social experience, increasing event turnout and helping students build genuine connections on campus.

**Future improvements:**
- Real backend with authentication and websockets for live matching.
- Verified student email / college domain sign-up.
- Real-time chat across devices; the current chat and AI reply demo are stored only on this device.
- Push notifications for meetup reminders and check-in prompts.
- Event organizer tools and analytics.
- Moderation and reporting backend for circle safety.
- Calendar integration and reminders.
- Accessibility audit and screen-reader optimization.
