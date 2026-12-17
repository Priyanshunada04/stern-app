# Stern: find housing near campus and roommates you can trust

Stern is a mobile-first web app that helps students and interns find housing near their campus or workplace, and compatible roommates to share it with. It brings listings, roommate matching, messaging and commute distance into one place.

This repository is the **Phase 5 working prototype** for our HCI project. It implements the flows from our final high-fidelity Figma prototype as a working React app that runs on mock data.

<p>
  <img src="docs/screenshots/signin.png" width="160" alt="Sign in" />
  <img src="docs/screenshots/housing.png" width="160" alt="Housing results" />
  <img src="docs/screenshots/listing.png" width="160" alt="Listing detail" />
  <img src="docs/screenshots/roommates.png" width="160" alt="Roommate match card" />
  <img src="docs/screenshots/chat_listing.png" width="160" alt="Messages" />
</p>

---

## Setup instructions

**Requirements:** [Node.js](https://nodejs.org/) 18 or newer (includes npm). Check with `node -v`.

```bash
# 1. Get the code
git clone <this-repository-url>
cd <repository-folder>        # the folder git just created

# 2. Install dependencies (about 30 seconds)
npm install

# 3. Start the app
npm run dev
```

Then open **http://localhost:5173** in Chrome, Safari, Edge or Firefox. On a laptop the app appears inside a phone frame. On a phone (same Wi-Fi, run `npm run dev -- --host`) it fills the screen.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Builds a production version into `dist/` |
| `npm run preview` | Serves the production build at http://localhost:4173 |

No database, API keys or accounts are needed. All data is mock data, and your progress (account, preferences, saved homes, tours, messages) is saved in your browser's localStorage. To start over, go to **Profile → Settings → Reset demo data**.

---

## Quick demo path (about 5 minutes)

1. **Sign up:** tap *Create an account*, fill in any name, email and a 6+ character password. Leave a field empty first to see the validation messages.
2. **Setup (6 steps):** choose student or intern and search your school; pick a gender and answer the same-gender pop-up; swipe or drag the age wheel; drag the budget sliders; search an anchor location and drag the radius slider (the map circle grows); toggle living preferences; tap *Save preferences*.
3. **Find housing:** tap *Find housing*, toggle filters and change the sort, switch to *Map* view, tap ♡ to save a home, open **Sunlit 2BR near Astor Place**.
4. **Request a tour:** browse photos, switch commute modes, change the rent split, tap *Request a tour*, pick a date and time, turn on *Bring Maya along*, add a quick question, send. On the confirmation, tick checklist items or download the calendar file.
5. **Find a roommate:** open the Roommates tab, drag a card left (pass) or right (save), or use ✕ / ♡. Open the filter (top right) and choose *Yes, same gender only* to see the list change.
6. **Message:** tap *Message*, send a message and watch the reply arrive, use **+** to share a saved listing or your location.
7. **Profile:** tap *Edit profile*, change your budget or preferences, save, and see match scores update in Roommates.

---

## Implemented features

### 1. Account and onboarding
- **Sign in, create account and reset password** with inline validation (email format, required fields, password length) and a password-strength meter.
- **6-step setup** with a progress bar, Back and Save & exit:
  - **Status:** student or intern; the field switches between schools and workplaces, with searchable suggestions.
  - **Gender:** single choice with a **same-gender match pop-up** that controls who appears in Roommates.
  - **Age:** a scrollable number wheel (drag, swipe, arrow buttons or keyboard).
  - **Budget:** minimum and maximum sliders in $50 steps plus editable number boxes; shows how many listings fit the range.
  - **Location:** searchable anchor point and a radius slider; the map circle resizes and the count of homes within the radius updates.
  - **Preferences:** 8 multi-select living preferences used in the match score.

### 2. Housing search and tour requests
- Results filtered by your budget, plus filter chips (under $3,000, 2+ beds, pet friendly, furnished, available now), text search and sort (best commute, price, newest).
- List and **map view** with price pins.
- **Save / unsave homes** (♡), shown on your profile and shareable in chat.
- **Listing detail:** photo gallery (arrows, thumbnails, swipe), commute by walk / subway / bike, expandable description and amenities, roommate matches who saved the home, a **rent calculator** that splits cost between 1–3 people and checks it against your budget, landlord and lease details, copy-link sharing.
- **Tour request:** in-person or video, a date strip (Saturdays fully booked), time slots with unavailable times, bring a roommate match, a note with a 300-character counter and quick-question chips. Sending without a time shows an error.
- **Tour confirmation:** summary, an interactive "get ready" checklist, an **Add to calendar** (.ics) download, and message-the-landlord.

### 3. Roommate matching
- **Swipeable match cards** (drag right to save, left to pass) with Best fit / New sorting.
- A **match score calculated live** from your preferences (50%), budget overlap (30%) and shared area (20%); the ring turns green, orange or red.
- A shared-area map, budget overlap bars, and lifestyle tags coloured by whether they match or clash with your preferences.
- **Same-gender filter** (from setup, the filter button or Settings) changes which people appear.
- **Roommate request sent** screen, plus an "all caught up" screen with *Show all genders* and *See people you passed again*.

### 4. Messaging
- Conversations with roommate matches and landlords; unread badges.
- Send messages and get a **simulated reply** with a typing indicator.
- Attachment menu: **share a saved listing** (opens the listing when tapped), share location, attach an image or file from your device.

### 5. Profile and settings
- Profile built from your setup answers, plus your saved homes, tours and roommate requests.
- **Edit profile** with validation (age 18–99, minimum budget below maximum) and a profile photo upload; changes update match scores.
- Settings: same-gender toggle, notifications toggle, redo setup, reset demo data, sign out.

---

## Tech stack

| Tool | Why we used it |
| --- | --- |
| [React 18](https://react.dev/) | Component model maps directly to our Figma components; state changes re-render the UI instantly |
| [Vite 5](https://vitejs.dev/) | Fast dev server and one-command setup for the TA |
| [React Router 6](https://reactrouter.com/) (HashRouter) | Real screen-to-screen navigation and a working back button, with no server configuration |
| [lucide-react](https://lucide.dev/) | The same icon set style used in our Figma file |
| [@fontsource/inter](https://fontsource.org/fonts/inter) | Inter, the typeface from our design, bundled so it works offline |
| Plain CSS with design tokens | Colours, radii and spacing taken from the Figma file |
| localStorage | Keeps the demo state between reloads without needing a database |

### Project structure

```
src/
  App.jsx            routes and sign-in / onboarding guards
  store.jsx          app state (React context + localStorage) and toasts
  styles.css         all styling and design tokens
  components/ui.jsx  status bar, tab bar, maps, match ring, modal, toggle
  data/              mock listings, roommates (+ match score logic), places
  screens/           Auth, Onboarding, Home, Housing, Listing, TourRequest,
                     TourConfirmed, Roommates, Messages, Profile
public/photos/       listing photos exported from our Figma file
docs/screenshots/    screenshots used in this README
```

---

## Limitations

- **Mock data only:** 5 listings near NYU Stern and 5 roommate profiles. Search, filters and maps work on this data, not real listings or real geolocation.
- **No real backend or accounts:** any email and a 6+ character password signs in. Data lives only in this browser, so it is not shared between devices or users.
- **Simulated people:** roommates and landlords reply with canned messages; roommate requests stay "pending"; tours are never actually confirmed.
- **Maps are illustrations,** not a real map service. Commute times are fixed per listing.
- **Attachments are local:** images and files you attach are shown in the chat but are not uploaded, and images disappear after a page reload.
- **Password reset** shows a confirmation but sends no email.
- Designed for a phone-sized screen; on a laptop it runs inside a phone frame.

---

## Team and contributions

<!-- Replace with your team's details before submitting -->

| Member | Contributions |
| --- | --- |
| Name 1 | … |
| Name 2 | … |
| Name 3 | … |

## Project Documentation

| Document | Link |
| :--- | :--- |
| Final Presentation | [View Google Slides](https://docs.google.com/presentation/d/1-ZgMYKIqtz-3wMEARs1FBFqzf-HQVgx1i1i0zoEQCdk/edit?usp=sharing) |
| Final Report | [View Google Docs](https://docs.google.com/document/d/1aXezz9llyziZfVLHDbbYCK8xP3z3KqiE/edit?usp=sharing&ouid=104634499926435198888&rtpof=true&sd=true) |

The final report was also submitted on Canvas.
