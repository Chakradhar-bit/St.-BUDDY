# st. Buddy

Student Tribe Product Hackathon 2026 — Challenge 03: st. EVENTS

A mobile-first web prototype that helps students who want to attend an event but have nobody to go with. Find compatible attendees, join a small circle, plan a public meetup, check in, and connect afterward.

## Visual identity

Inspired by the attached Student Tribe screenshots:
- Dark charcoal background (`#1C1C1C`)
- Slightly lighter charcoal cards (`#24282D`)
- White primary / muted gray secondary text
- Student Tribe red (`#CC192C`) brand accents
- Orange (`#FF7000`) primary action buttons
- Gold accents for premium highlights
- Rounded cards, pill-shaped buttons, outlined icons
- Bold sans-serif typography (Inter)
- Floating bottom navigation (Home, Opportunities, Network, Earnings)

## Tech stack

- React + Vite + TypeScript
- Tailwind CSS
- Lucide React icons
- Local storage for persistence
- Realistic mock data (Hyderabad events, fictional student profiles)

## Getting started

```bash
cd st-buddy
npm install
npm run dev      # starts dev server (mobile-friendly, ~390px)
npm run build    # production build
```

Open `http://localhost:5173` and resize your browser to ~390px width for the intended mobile experience. On desktop the mobile UI is centered on a dark background.

## Demo scenario (under 2 minutes)

1. Open **Hyderabad Indie Music Night** from the Home screen.
2. Tap **Find Event Buddies**.
3. Select interests: **Indie Music**, **Live Events**.
4. View compatible students (Ananya → Rohan, Sneha, Karthik…).
5. Tap **Join Circle** on a match (e.g. "Indie Night Crew").
6. Set a public meetup point (e.g. "Outside main entrance").
7. Go to the event detail → **Check in** → **Check in now**.
8. Send a connection request to a circle member (simulated acceptance).

## Key features

- **Events discovery** — search, category chips, featured banner, event cards with buddies-available indicator, bookmark.
- **Event details** — cover image, date/venue/price, description, attendees, register, check-in, find buddies.
- **Buddy preferences** — interest multi-select, group size, optional intro, share toggle, inline validation.
- **Buddy matches** — dynamic match scoring from shared interests (no hardcoded percentages), loading skeletons, empty state.
- **Event circle** — members, capacity, shared interests, public meetup location/time, edit meetup, leave circle.
- **Messages & circle chat** — local chat history with simulated AI replies and typing indicators; no real users are contacted.
- **My events** — registered, saved, joined circles with Open Circle action.
- **Check-in** — success confirmation, attendance status, optional mutual connection requests with pending/accepted states.
- **Post-event connections** — connect → request sent → accepted, event feedback.
- **Persistence** — registrations, bookmarks, circle membership, connections, feedback saved to local storage.
- **Reset demo data** — available via the app to restore the seed state.

## Safety & privacy

- First names and college names only.
- No phone numbers or private locations.
- Public meetup points suggested.
- Report / Leave action for circles.
- Chat history and simulated replies stay on this device; there is no live messaging or AI service.
- All profile data is fictional and opt-in.

## Project structure

```
src/
  types/          # TypeScript types
  data/           # Mock data (events, users, circles)
  lib/            # Storage (localStorage), utils (matching, formatting)
  store/          # App context / state
  components/     # Shared UI components
  screens/        # Route screens (page-stack navigation)
```

## License

MIT — built for the Student Tribe Product Hackathon 2026.
