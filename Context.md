# NGO Connect — Project Context

> **Purpose:** This file serves as the single source of truth for the NGO Connect project. Any AI assistant or developer can read this file alone and fully understand the project's state, architecture, and history without any additional context.

---

## 1. Project Summary

**NGO Connect** is a full-stack mobile application that connects everyday people and students with NGOs, non-profits, and social organizations for volunteering events and donations.

**Design Philosophy:** Warm, humane, serene, and authentic — inspired by a Ghibli-style aesthetic with soft pastel colors, gentle animations, and a peaceful UI.

---


## 1.1 Project Objective

To build a warm, humane, and serene platform (inspired by Ghibli-style aesthetics) connecting everyday people and students directly with NGOs and non-profits for volunteering events, social work, and donations. The goal is to awaken the spirit of humanity and make contributing to society an accessible, rewarding, and peaceful experience.

## 1.2 Software and Hardware Requirements

### Software Requirements
- **Frontend Development:** React Native (Expo CLI), Node.js (v18+).
- **Backend Development:** Node.js, Express.js.
- **Database:** MongoDB (MongoDB Atlas).
- **Tools:** VS Code, Git, Postman (for API testing).
- **Mobile Testing:** Expo Go app (iOS/Android), Android Studio (Emulator) or Xcode (Simulator).

### Hardware Requirements
- **Development Machine:** Minimum 8GB RAM (16GB recommended for running emulators), Multi-core CPU.
- **Testing Device:** Any modern Android or iOS smartphone for running the Expo Go client.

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


## 2.5 Working and Features by Role

### 👤 Volunteer (Standard User)
- **Authentication:** Secure signup and login.
- **Discovery:** Browse events categorized by interests (Environment, Social, Cleanliness, Awareness).
- **Engagement:** View detailed NGO profiles and past activities. Apply to participate in events.
- **Donation:** Contribute financially to NGOs with transparent tracking.
- **Gamification:** Earn badges based on participation and view standing on the Leaderboard and Impact Dashboard.
- **Communication:** Receive real-time notifications for application updates and chat directly with NGOs.

### 🏢 NGO Representative
- **Profile Management:** Maintain an engaging, Instagram-style feed of past activities and organization details.
- **Event Management:** Create, edit, and manage upcoming volunteering events.
- **Volunteer Coordination:** Review volunteer applications (Accept/Reject) and mark attendance to issue credit/badges.
- **Communication:** Chat with volunteers and applicants directly via the Messages tab.

### 👑 Super Admin
- **Platform Moderation:** Full control over platform content.
- **Verification:** Verify NGO accounts to ensure authenticity before they can receive donations or host public events.
- **Global Management:** Manage global categories, badges, and monitor platform health.
- **User Moderation:** Suspend or remove malicious users or organizations.

## 2.6 Core Workflows

- **Volunteer Event Workflow:** 
  Login/Register -> Home Page (Browse Events) -> Event Details -> Apply -> Await NGO Confirmation -> Attend Event -> NGO Marks Attendance -> User Earns Badge/Hours.
- **Donation Workflow:** 
  Login -> Navigate to NGO Profile or Donate Tab -> Select Amount & Payment Method -> Confirm -> Record appears in Impact Dashboard.
- **NGO Event Workflow:** 
  Login -> Dashboard -> Create Event -> Review Applicant List -> Accept Applicants -> Conduct Event -> Mark Attendance.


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
│   ├── server.js                   ← Entry point (v2.0 — Phase 2 routes registered)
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
│       │   ├── Registration.js     ← Extended: new statuses (pending/accepted/rejected/attended/cancelled)
│       │   ├── Donation.js
│       │   ├── Badge.js
│       │   ├── Notification.js     ← [NEW Phase 2] Notification center model
│       │   ├── Conversation.js     ← [NEW Phase 2] Messaging: conversation thread model
│       │   └── Message.js          ← [NEW Phase 2] Messaging: individual message model
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── user.controller.js
│       │   ├── event.controller.js
│       │   ├── org.controller.js
│       │   ├── registration.controller.js
│       │   ├── donation.controller.js
│       │   ├── notification.controller.js  ← [NEW Phase 2] + exports createNotification() helper
│       │   ├── application.controller.js   ← [NEW Phase 2] Volunteer application management
│       │   ├── message.controller.js        ← [NEW Phase 2] Messaging CRUD
│       │   └── leaderboard.controller.js    ← [NEW Phase 2] Leaderboard + Impact Dashboard
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── user.routes.js
│       │   ├── event.routes.js
│       │   ├── org.routes.js
│       │   ├── registration.routes.js
│       │   ├── donation.routes.js
│       │   ├── category.routes.js
│       │   ├── notification.routes.js  ← [NEW Phase 2]
│       │   ├── application.routes.js   ← [NEW Phase 2]
│       │   ├── message.routes.js       ← [NEW Phase 2]
│       │   └── leaderboard.routes.js   ← [NEW Phase 2] mounts /leaderboard and /impact
│       └── middleware/
│           ├── auth.middleware.js
│           ├── upload.middleware.js
│           └── error.middleware.js
│
└── frontend/                       ← React Native (Expo) app
    ├── .env                        ← EXPO_PUBLIC_API_URL
    ├── app.json
    ├── App.js                      ← Root component
    └── src/
        ├── constants/
        │   ├── colors.js
        │   └── categories.js
        ├── context/
        │   └── AuthContext.jsx
        ├── services/
        │   ├── api.js
        │   ├── authService.js
        │   ├── eventService.js
        │   ├── orgService.js
        │   ├── donationService.js
        │   ├── userService.js
        │   ├── notificationService.js  ← [NEW Phase 2]
        │   ├── applicationService.js   ← [NEW Phase 2]
        │   ├── messageService.js       ← [NEW Phase 2]
        │   └── leaderboardService.js   ← [NEW Phase 2]
        ├── navigation/
        │   ├── AppNavigator.jsx    ← [UPDATED Phase 2] New tabs + screens registered
        │   └── AuthNavigator.jsx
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
            ├── SignupScreen.jsx
            ├── NotificationsScreen.jsx   ← [NEW Phase 2]
            ├── ApplicationsScreen.jsx    ← [NEW Phase 2]
            ├── MessagesScreen.jsx        ← [NEW Phase 2]
            ├── ChatScreen.jsx            ← [NEW Phase 2]
            ├── LeaderboardScreen.jsx     ← [NEW Phase 2]
            └── ImpactDashboardScreen.jsx ← [NEW Phase 2]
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
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api
```

> **Note:** `10.0.2.2` is the Android emulator alias for `localhost`. Use your LAN IP for physical devices.

---

## 5. Database Design


### Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ REGISTRATION : "applies to"
    USER ||--o{ DONATION : "makes"
    USER ||--o{ MESSAGE : "sends/receives"
    USER ||--o{ NOTIFICATION : "receives"
    USER }|--o{ BADGE : "earns"
    USER ||--o| ORGANIZATION : "linked (if NGO)"
    
    ORGANIZATION ||--o{ EVENT : "hosts"
    ORGANIZATION ||--o{ DONATION : "receives"
    
    EVENT ||--o{ REGISTRATION : "has"
    
    CONVERSATION ||--o{ MESSAGE : "contains"
    CONVERSATION }|--|{ USER : "participants"
```

*You can view and edit this diagram using the [Mermaid Live Editor](https://mermaid.live/edit#base64:eyJjb2RlIjoiZXJEaWFncmFtXG4gICAgVVNFUiB8fC0tb3sgUkVHSVNUUkFUSU9OIDogXCJhcHBsaWVzIHRvXCJcbiAgICBVU0VSIHx8LS1veyBET05BVElPTiA6IFwibWFrZXNcIlxuICAgIFVTRVIgfHwtLW97IE1FU1NBR0UgOiBcInNlbmRzL3JlY2VpdmVzXCJcbiAgICBVU0VSIHx8LS1veyBOT1RJRklDQVRJT04gOiBcInJlY2VpdmVzXCJcbiAgICBVU0VSIH18LS1veyBCQURHRSA6IFwiZWFybnNcIlxuICAgIFVTRVIgfHwtLW98IE9SR0FOSVpBVElPTiA6IFwibGlua2VkIChpZiBOR08pXCJcbiAgICBcbiAgICBPUkdBTklaQVRJT04gfHwtLW97IEVWRU5UIDogXCJob3N0c1wiXG4gICAgT1JHQU5JWkFUSU9OIHx8LS1veyBET05BVElPTiA6IFwicmVjZWl2ZXNcIlxuICAgIFxuICAgIEVWRU5UIHx8LS1veyBSRUdJU1RSQVRJT04gOiBcImhhc1wiXG4gICAgXG4gICAgQ09OVkVSU0FUSU9OIHx8LS1veyBNRVNTQUdFIDogXCJjb250YWluc1wiXG4gICAgQ09OVkVSU0FUSU9OIH18LS18eyBVU0VSIDogXCJwYXJ0aWNpcGFudHNcIiIsIm1lcm1haWQiOiJ7XG4gIFwidGhlbWVcIjogXCJkZWZhdWx0XCJcbn0iLCJhdXRvU3luYyI6dHJ1ZSwidXBkYXRlRWRpdG9yIjpmYWxzZSwiZWRpdG9yTW9kZSI6ImNvZGUifQ==).*

### Phase 1 Models (unchanged)

| Model | Key Fields | Refs |
|-------|-----------|------|
| `User` | fullName, email, passwordHash, bio, interests[], badges[], totalEventsAttended, totalHoursVolunteered, totalDonated | Badge, Registration, Donation |
| `Organization` | name, slug (unique), logoUrl, coverImageUrl, description, mission, founderName, category[], isVerified, pastActivities[] | Event |
| `Event` | title, description, category, organizer, date, time, location{name,lat,lng}, spotsLeft, participantCount, isHighlighted, isFeatured | Organization, Registration |
| `Badge` | name, description, iconUrl, criteria{type, threshold, category} | — |
| `Donation` | donor, organization, amount, currency, paymentMethod, transactionId, status | User, Organization |

### Phase 1 Model — Extended

| Model | Change |
|-------|--------|
| `Registration` | Status enum extended: `pending`, `confirmed`, `attended`, `cancelled`, `rejected`. Added optional `rejectionReason` field. |

### Phase 2 New Models

| Model | Key Fields | Purpose |
|-------|-----------|---------|
| `Notification` | recipient, title, message, type, read, refModel, refId, createdAt | In-app notification center |
| `Conversation` | participants[], lastMessage, lastMessageText, lastMessageAt, unreadCounts{Map} | Messaging thread between two users |
| `Message` | conversation, sender, content, read, readAt, createdAt | Individual message in a conversation |

### Notification Types
```
application_accepted | application_rejected | event_reminder |
badge_earned | certificate_issued | ngo_verified | new_message | general
```

### MongoDB Indexes (Phase 2 additions)
- `Notification`: recipient (index), recipient+read (compound), recipient+createdAt
- `Conversation`: participants+lastMessageAt
- `Message`: conversation (index), conversation+createdAt

---

## 6. API Overview

**Base URL:** `http://localhost:5000/api`
**Auth:** `Authorization: Bearer <JWT_TOKEN>` on protected routes

### Phase 1 Routes (unchanged)

| Module | Base Path | # Routes |
|--------|-----------|---------|
| Auth | `/api/auth` | 4 |
| Users | `/api/users` | 6 |
| Events | `/api/events` | 8 |
| Organizations | `/api/organizations` | 7 |
| Registrations | `/api/registrations` | 4 |
| Donations | `/api/donations` | 3 |
| Categories | `/api/categories` | 2 |

### Phase 2 New Routes

| Module | Base Path | Endpoints |
|--------|-----------|----------|
| Notifications | `/api/notifications` | GET / (list), GET /unread-count, PUT /read-all, DELETE / (clear all), PUT /:id/read, DELETE /:id |
| Applications | `/api/applications` | GET /my, PUT /:id/withdraw, GET /event/:eventId, PUT /:id/accept, PUT /:id/reject, PUT /:id/mark-attended |
| Messages | `/api/messages` | GET /unread-count, GET /conversations, POST /conversations, GET /conversations/:id, POST /conversations/:id/messages |
| Leaderboard | `/api/leaderboard` | GET /?type=hours\|events\|donations&limit=N |
| Impact | `/api/impact` | GET / (personal dashboard — auth required) |

---

## 7. Navigation Structure

```
AppNavigator (Stack)
├── AuthNavigator (Stack) — when !isAuthenticated
│   ├── LoginScreen
│   └── SignupScreen
└── MainNavigator (Bottom Tabs) — when isAuthenticated  [UPDATED Phase 2]
    ├── Tab: Home → HomeStack (Stack)
    │   ├── HomeScreen
    │   ├── CategoryEventsScreen
    │   ├── EventDetailsScreen
    │   ├── EventRegistrationScreen
    │   ├── RegistrationConfirmationScreen
    │   ├── OrgDetailsScreen
    │   ├── NotificationsScreen          ← [NEW]
    │   ├── LeaderboardScreen            ← [NEW]
    │   └── ImpactDashboardScreen        ← [NEW]
    ├── Tab: Applied → ApplicationsStack  ← [NEW TAB]
    │   ├── ApplicationsScreen
    │   └── EventDetailsScreen
    ├── Tab: Messages → MessagesStack     ← [NEW TAB]
    │   ├── MessagesScreen
    │   └── ChatScreen
    ├── Tab: Donate → DonationScreen
    └── Tab: Profile → ProfileScreen
```

**Tab bar badge:** Messages tab shows unread message count. Notification bell accessible from HomeStack.

---

## 8. Design System

### Color Palette
```
PRIMARY_BG:    #FAFAF8
CARD_BG:       #FFFFFF
DARK:          #2C3333
DARK_BLUE:     #2E4057
SAGE:          #97B3AE   ← primary accent
MINT:          #D2E0D3
PEACH:         #F0DDD6
CORAL:         #F2C3B9
LAVENDER:      #D6CBBF
LILAC:         #DBBEE5
TEXT_PRIMARY:  #2C3333
TEXT_SECONDARY:#7A8C8A
BORDER:        #E8EDEC
```

### Typography
- Font: `Inter` or `Nunito`
- H1: 24px bold | H2: 20px semibold | H3: 17px semibold
- Body: 14–15px | Caption: 12px

### Component Rules
- Card border radius: 16px | Button: 24px (pill) | Input: 12px
- Shadows: `elevation: 2`, `rgba(0,0,0,0.06)`
- Spacing: 8px grid
- Animations: `Animated.spring`

---

## 9. Auth Flow (unchanged)

1. User signs up/logs in → backend returns `{ token, user }`
2. Frontend stores token in `AsyncStorage`
3. `AuthContext` holds `user`, `token`, `isAuthenticated`
4. Axios interceptor attaches `Bearer <token>` to every request
5. On 401 → interceptor clears storage → redirects to Login
6. JWT expires in 7 days

---

## 10. Badge Award Logic (unchanged)

| Badge | Criteria | Threshold |
|-------|---------|-----------|
| Earth Guardian | events_attended (Environment) | 5 |
| Generous Heart | donations_made | 1 |
| Community Champion | events_attended | 10 |
| Clean Warrior | events_attended (Cleanliness) | 3 |
| Awareness Ambassador | events_attended (Awareness) | 3 |
| First Step | events_attended | 1 |

---

## 11. Phase 2 Feature Notes

### Notifications
- `createNotification()` is a shared helper exported from `notification.controller.js`
- Called internally by: `application.controller.js` (accept/reject/attend), `message.controller.js` (new message)
- Non-blocking: notification failures never break the primary action
- Frontend polls unread count every 30s via `AppNavigator`

### Applications (Registration Extension)
- Registration model status extended to: `pending | confirmed | attended | cancelled | rejected`
- New optional field: `rejectionReason`
- `acceptApplication` atomically deducts spots (same as original registration flow)
- `markAttended` triggers notification; certificate generation to be added in next phase

### Messaging
- Simple polling architecture (no WebSocket — uses 5s polling in ChatScreen, 15s in MessagesScreen)
- `unreadCounts` stored as Map on Conversation for O(1) badge count lookup
- Optimistic UI in ChatScreen: message appears immediately, replaced by server response
- `getOrCreateConversation` is idempotent — safe to call multiple times

### Leaderboard
- Sortable by: `hours` (totalHoursVolunteered), `events` (totalEventsAttended), `donations` (totalDonated)
- Impact score formula: `(hours × 10) + (events × 5) + (donations × 0.5)`
- Impact levels: Seedling (<50), Sprout (<200), Tree (<500), Forest (500+)

### Navigation Changes
- Added 2 new bottom tabs: **Applied** and **Messages**
- Messages tab shows unread badge (auto-refreshed every 30s)
- Notification bell accessible from HomeStack screens (not a tab — accessed via header)
- All existing routes preserved — no breaking changes

---

## 12. How to Run

### Backend
```bash
cd backend
npm install
# Fill in backend/.env
node scripts/seed.js     # Seed database
npm run dev              # Port 5000
```

### Frontend
```bash
cd frontend
npm install
npx expo start
# Press 'a' for Android emulator
```

---

## 13. Future Scopes

The following features are scoped for future updates:

| Feature | Status |
|---------|--------|
| Volunteer Passport (PDF export) | ⏳ Pending |
| Certificate System | ⏳ Pending |
| Payment Integration | ⏳ Pending |

---


## 13.5 Conclusion

NGO Connect successfully bridges the gap between willing volunteers and organizations needing support. By wrapping robust functionality (event coordination, real-time messaging, gamified impact tracking, and donations) in a peaceful, encouraging UI, it lowers the barrier to entry for social work and fosters a genuine sense of community.

## 14. Change Log

| Date | Phase | Change |
|------|-------|--------|
| 2026-04-22 | Phase 0 | Project initialized. Context.md created. |
| 2026-04-22 | Phase 0 | api_endpoints.md created. |
| 2026-04-22 | Phase 1 | Backend fully scaffolded (models, routes, controllers, middleware, seed). |
| 2026-04-22 | Phase 1 | Frontend Expo app initialized, all screens and components built. |
| 2026-04-22 | Phase 1 | Final verification complete. |
| 2026-06-03 | Phase 2 | Notification model, controller, routes added. |
| 2026-06-03 | Phase 2 | Application management controller + routes added (extends Registration). |
| 2026-06-03 | Phase 2 | Conversation + Message models added. Messaging controller + routes added. |
| 2026-06-03 | Phase 2 | Leaderboard + Impact Dashboard controller + routes added. |
| 2026-06-03 | Phase 2 | server.js updated to v2.0 — all Phase 2 routes registered. |
| 2026-06-03 | Phase 2 | Frontend: 4 new services (notification, application, message, leaderboard). |
| 2026-06-03 | Phase 2 | Frontend: 6 new screens (Notifications, Applications, Messages, Chat, Leaderboard, ImpactDashboard). |
| 2026-06-03 | Phase 2 | AppNavigator updated — new tabs (Applied, Messages), new stack screens, tab badges. |

---

*Last updated: 2026-06-03 — Phase 2 partial build (Notifications, Applications, Messaging, Leaderboard, Impact Dashboard)*