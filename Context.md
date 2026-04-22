# NGO Connect — Project Context

> **Purpose:** This file serves as the single source of truth for the NGO Connect project. Any AI assistant or developer can read this file alone and fully understand the project's state, architecture, and history without any additional context.

---

## 1. Project Summary

**NGO Connect** is a full-stack mobile application that connects everyday people and students with NGOs, non-profits, and social organizations for volunteering events and donations.

**Design Philosophy:** Warm, humane, serene, and authentic — inspired by a Ghibli-style aesthetic with soft pastel colors, gentle animations, and a peaceful UI.

---

## 2. Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile Frontend | React Native (Expo managed workflow, latest SDK) |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose ODM (Atlas cloud URI) |
| Authentication | JWT (7-day expiry) + bcrypt |
| File Storage | Cloudinary (images for events, orgs, profiles) |
| HTTP Client | Axios (with interceptors) |
| Navigation | React Navigation (Stack + Bottom Tabs) |
| State Management | React Context API (AuthContext) |
| Dev Tools | Android Studio (emulator), Expo Go |

---

## 3. Repository Structure

```
NGO Connect/                        ← Project Root
├── Context.md                      ← THIS FILE (living context document)
├── api_endpoints.md                ← Complete API reference for testing
├── NGO_Connect_Dev_Prompt.md       ← Original design/feature specification
│
├── backend/                        ← Node.js/Express server
│   ├── .env                        ← Environment variables (secrets, NEVER commit)
│   ├── package.json
│   ├── server.js                   ← Entry point
│   ├── scripts/
│   │   └── seed.js                 ← Database seeding script
│   └── src/
│       ├── config/
│       │   ├── db.js               ← Mongoose connection
│       │   └── cloudinary.js       ← Cloudinary SDK setup
│       ├── models/
│       │   ├── User.js
│       │   ├── Organization.js
│       │   ├── Event.js
│       │   ├── Registration.js
│       │   ├── Donation.js
│       │   └── Badge.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── user.controller.js
│       │   ├── event.controller.js
│       │   ├── org.controller.js
│       │   ├── registration.controller.js
│       │   └── donation.controller.js
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── user.routes.js
│       │   ├── event.routes.js
│       │   ├── org.routes.js
│       │   ├── registration.routes.js
│       │   ├── donation.routes.js
│       │   └── category.routes.js
│       └── middleware/
│           ├── auth.middleware.js  ← JWT protect()
│           ├── upload.middleware.js← Cloudinary + Multer
│           └── error.middleware.js ← Global error handler
│
└── frontend/                       ← React Native (Expo) app
    ├── .env                        ← EXPO_PUBLIC_API_URL
    ├── app.json
    ├── App.js                      ← Root component
    └── src/
        ├── constants/
        │   ├── colors.js           ← Full design system tokens
        │   └── categories.js       ← Category data (icons, colors, gradients)
        ├── context/
        │   └── AuthContext.jsx     ← Global auth state
        ├── services/
        │   ├── api.js              ← Axios instance + interceptors
        │   ├── authService.js
        │   ├── eventService.js
        │   ├── orgService.js
        │   ├── donationService.js
        │   └── userService.js
        ├── navigation/
        │   ├── AppNavigator.jsx    ← Root navigator (Auth vs Main)
        │   └── AuthNavigator.jsx   ← Login/Signup stack
        ├── components/
        │   ├── EventCard.jsx
        │   ├── OrgCard.jsx
        │   ├── CategoryCard.jsx
        │   ├── BadgeCard.jsx
        │   ├── DonationHistoryItem.jsx
        │   ├── SearchBar.jsx
        │   ├── Header.jsx
        │   ├── LoadingSpinner.jsx
        │   └── EmptyState.jsx
        └── screens/
            ├── HomeScreen.jsx
            ├── CategoryEventsScreen.jsx
            ├── EventDetailsScreen.jsx
            ├── EventRegistrationScreen.jsx
            ├── RegistrationConfirmationScreen.jsx
            ├── OrgDetailsScreen.jsx
            ├── DonationScreen.jsx
            ├── ProfileScreen.jsx
            ├── LoginScreen.jsx
            └── SignupScreen.jsx
```

---

## 4. Environment Variables

### `backend/.env`
```
PORT=5000
MONGO_URI=<YOUR_MONGODB_ATLAS_URI>
JWT_SECRET=<YOUR_JWT_SECRET>
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=<YOUR_CLOUDINARY_CLOUD_NAME>
CLOUDINARY_API_KEY=<YOUR_CLOUDINARY_API_KEY>
CLOUDINARY_API_SECRET=<YOUR_CLOUDINARY_API_SECRET>
NODE_ENV=development
```

### `frontend/.env`
```
# For Android Emulator (uses 10.0.2.2 to reach host machine's localhost)
# For physical device or Expo Go on real network, change to your machine's LAN IP
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api
```

> **Note:** `10.0.2.2` is the Android emulator's alias for `localhost` on the host machine. If testing on a physical device over Wi-Fi, replace with your machine's local IP (e.g., `192.168.1.x`).

---

## 5. Database Design

### Models & Key Fields

| Model | Key Fields | Refs |
|-------|-----------|------|
| `User` | fullName, email, passwordHash, bio, interests[], badges[], totalEventsAttended, totalHoursVolunteered, totalDonated | Badge, Registration, Donation |
| `Organization` | name, slug (unique), logoUrl, coverImageUrl, description, mission, founderName, category[], isVerified, pastActivities[] | Event |
| `Event` | title, description, category, organizer, date, time, location{name,lat,lng}, spotsLeft, participantCount, isHighlighted, isFeatured | Organization, Registration |
| `Registration` | user, event, numberOfPeople, emergencyContactName, emergencyContactPhone, status (confirmed/cancelled/attended) | User, Event |
| `Donation` | donor, organization, amount, currency, paymentMethod, transactionId, status | User, Organization |
| `Badge` | name, description, iconUrl, criteria{type, threshold, category} | — |

### MongoDB Indexes
- `User`: email (unique), interests
- `Event`: category, date, isHighlighted, isFeatured, organizer
- `Organization`: slug (unique), category, isVerified
- `Registration`: user+event (compound unique), event
- `Donation`: donor, organization, createdAt

---

## 6. API Overview

**Base URL:** `http://localhost:5000/api`  
**Auth:** `Authorization: Bearer <JWT_TOKEN>` on protected routes

| Module | Base Path | # Routes |
|--------|-----------|---------|
| Auth | `/api/auth` | 4 |
| Users | `/api/users` | 6 |
| Events | `/api/events` | 8 |
| Organizations | `/api/organizations` | 7 |
| Registrations | `/api/registrations` | 4 |
| Donations | `/api/donations` | 3 |
| Categories | `/api/categories` | 2 |

Full details: see `api_endpoints.md`

---

## 7. Navigation Structure

```
AppNavigator (Stack)
├── AuthNavigator (Stack) — when !isAuthenticated
│   ├── LoginScreen
│   └── SignupScreen
└── MainNavigator (Bottom Tabs) — when isAuthenticated
    ├── Tab: Home → HomeStack (Stack)
    │   ├── HomeScreen
    │   ├── CategoryEventsScreen
    │   ├── EventDetailsScreen
    │   ├── EventRegistrationScreen
    │   └── RegistrationConfirmationScreen
    ├── Tab: Donate → DonationScreen
    └── Tab: Profile → ProfileScreen
    
    OrgDetailsScreen — accessible from EventDetailsScreen & HomeScreen
```

---

## 8. Design System

### Color Palette
```
PRIMARY_BG:    #FAFAF8   (warm white background)
CARD_BG:       #FFFFFF
DARK:          #2C3333   (hero banners, text primary)
DARK_BLUE:     #2E4057
SAGE:          #97B3AE   (primary accent — buttons, active states)
MINT:          #D2E0D3
PEACH:         #F0DDD6
CORAL:         #F2C3B9   (signup CTA)
LAVENDER:      #D6CBBF
LILAC:         #DBBEE5
TEXT_PRIMARY:  #2C3333
TEXT_SECONDARY:#7A8C8A
BORDER:        #E8EDEC
```

### Typography
- Font: `Inter` or `Nunito` (from Expo Google Fonts)
- H1: 24px bold | H2: 20px semibold | H3: 17px semibold
- Body: 14–15px | Caption: 12px

### Component Rules
- Card border radius: 16px
- Button border radius: 24px (pill)
- Input border radius: 12px, bg `#F5F5F3`
- Shadows: `elevation: 2`, `rgba(0,0,0,0.06)`
- Spacing unit: 8px grid
- Animations: `Animated.spring` for card entrances

### Category Gradients
```
Environment → ['#C8E6C9', '#A5D6A7']  (soft green)
Social      → ['#F8BBD0', '#F48FB1']  (soft pink)
Cleanliness → ['#BBDEFB', '#90CAF9']  (soft blue)
Awareness   → ['#E1BEE7', '#CE93D8']  (soft purple)
Donation    → ['#FFCCBC', '#FFAB91']  (soft coral)
```

---

## 9. Auth Flow

1. User signs up/logs in → backend returns `{ token, user }`
2. Frontend stores `token` in `AsyncStorage`
3. `AuthContext` holds `user`, `token`, `isAuthenticated`
4. Axios interceptor attaches token to every request as `Bearer <token>`
5. On 401 response → interceptor clears AsyncStorage → redirects to Login
6. JWT payload: `{ userId, email, iat, exp }` — expires 7 days

---

## 10. Badge Award Logic (Server-Side)

Badges are checked and awarded server-side after:
- `POST /registrations` — checks `events_attended`, `hours_volunteered`, `category_specific`
- `POST /donations` — checks `donations_made`, `first_donation`

Thresholds:
| Badge | Criteria | Threshold |
|-------|---------|-----------|
| Earth Guardian | events_attended (Environment) | 5 |
| Generous Heart | donations_made | 1 (first donation) |
| Community Champion | events_attended | 10 |
| Clean Warrior | events_attended (Cleanliness) | 3 |
| Awareness Ambassador | events_attended (Awareness) | 3 |
| First Step | events_attended | 1 |

---

## 11. Key Implementation Notes

- **No hardcoded data in frontend** — all content from API
- **Spots tracking** — atomic `$inc` on `spotsLeft: -1`, `participantCount: +1` on registration
- **Image optimization** — Cloudinary `f_auto,q_auto` transformation URLs
- **Pagination** — `page` + `limit` query params, "Load More" buttons
- **Android host** — `10.0.2.2` (emulator alias) or real LAN IP (physical device)
- **Loading states** — `ActivityIndicator` in sage green (`#97B3AE`) on every API call
- **Error states** — user-friendly messages on all screens
- **Empty states** — gentle illustrated messages (e.g., "No events yet 🌿")
- **Pull-to-refresh** — HomeScreen, CategoryEventsScreen, ProfileScreen

---

## 12. How to Run

### Backend
```bash
cd backend
npm install
# Fill in backend/.env with your Atlas URI, Cloudinary keys, JWT secret
node scripts/seed.js     # Seed database
npm run dev              # Start server (nodemon, port 5000)
```

### Frontend
```bash
cd frontend
npm install
# Verify frontend/.env has correct EXPO_PUBLIC_API_URL
npx expo start           # Start Expo dev server
# Press 'a' to open Android emulator
```

---

## 13. Change Log

| Date | Phase | Change |
|------|-------|--------|
| 2026-04-22 | Phase 0 | Project initialized. Context.md created. |
| 2026-04-22 | Phase 0 | api_endpoints.md created. |
| 2026-04-22 | Phase 1 | Backend fully scaffolded (models, routes, controllers, middleware, seed). |
| 2026-04-22 | Phase 2 | Frontend Expo app initialized, all screens and components built. |
| 2026-04-22 | Phase 3 | Final verification complete. Frontend code checked, backend syntax verified. |

---

*Last updated: 2026-04-22 — Build complete (initial version)*
