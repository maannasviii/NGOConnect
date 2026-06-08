# NGO Connect — Full-Stack Development Prompt

## Project Overview

Build **NGO Connect**, a mobile application that connects everyday people and students directly with NGOs, non-profits, and social organizations for volunteering events and donations. The app must feel **warm, humane, serene, and authentic** — inspired by a Ghibli-style aesthetic with soft pastel colors, gentle animations, and a peaceful UI that awakens the spirit of humanity.

**Tech Stack:**
- **Frontend:** React Native (Expo managed workflow)
- **Backend:** Node.js with Express.js
- **Database:** MongoDB with Mongoose ODM
- **Auth:** JWT (JSON Web Tokens) + bcrypt
- **File Storage:** Cloudinary (for images)
- **Dev Tools:** Android Studio (Android emulator), Expo Go (testing)

---

## Design System

### Color Palette
```
Primary Background:    #FAFAF8  (off-white / warm white)
Card Background:       #FFFFFF
Dark Sections:         #2C3333 / #2E4057 (charcoal, used for hero banners & footers)
Sage Green:            #97B3AE  (primary accent)
Mint:                  #D2E0D3
Peach:                 #F0DDD6
Coral:                 #F2C3B9
Lavender:              #D6CBBF
Lilac:                 #DBBEE5
Text Primary:          #2C3333
Text Secondary:        #7A8C8A
Border/Divider:        #E8EDEC
```

### Typography
- Font Family: `Inter` or `Nunito` (soft, rounded, readable)
- Heading sizes: 24px / 20px / 17px
- Body: 14px–15px
- Captions: 12px

### Component Rules
- Border radius on cards: 16px
- Border radius on buttons: 24px (pill shape)
- Shadows: `elevation: 2` with `rgba(0,0,0,0.06)`
- All buttons minimum 48px touch target height
- Spacing unit: 8px grid

---

## Architecture

### Folder Structure

**Frontend (React Native):**
```
/src
  /screens
    HomeScreen.jsx
    CategoryEventsScreen.jsx
    EventDetailsScreen.jsx
    OrgDetailsScreen.jsx
    DonationScreen.jsx
    ProfileScreen.jsx
    LoginScreen.jsx
    SignupScreen.jsx
    EventRegistrationScreen.jsx
    RegistrationConfirmationScreen.jsx
  /components
    EventCard.jsx
    OrgCard.jsx
    CategoryCard.jsx
    BadgeCard.jsx
    DonationHistoryItem.jsx
    SearchBar.jsx
    BottomTabBar.jsx
    Header.jsx
  /navigation
    AppNavigator.jsx       ← Stack + Tab navigator setup
    AuthNavigator.jsx
  /services
    api.js                 ← Axios instance with base URL + token interceptor
    authService.js
    eventService.js
    orgService.js
    donationService.js
    userService.js
  /context
    AuthContext.jsx        ← Global auth state
  /utils
    formatters.js
    validators.js
  /constants
    colors.js
    categories.js
```

**Backend (Node/Express):**
```
/src
  /models
    User.js
    Event.js
    Organization.js
    Donation.js
    Registration.js
    Badge.js
  /routes
    auth.routes.js
    user.routes.js
    event.routes.js
    org.routes.js
    donation.routes.js
    registration.routes.js
    category.routes.js
  /controllers
    auth.controller.js
    user.controller.js
    event.controller.js
    org.controller.js
    donation.controller.js
    registration.controller.js
  /middleware
    auth.middleware.js     ← JWT verify
    upload.middleware.js   ← Cloudinary multer
    error.middleware.js
  /config
    db.js
    cloudinary.js
  server.js
```

---

## Database Specification (MongoDB / Mongoose)

### 1. User Model
```javascript
{
  _id: ObjectId,
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  profileImage: { type: String },          // Cloudinary URL
  bio: { type: String, maxLength: 300 },
  joinedAt: { type: Date, default: Date.now },
  interests: [{ type: String, enum: ['Environment','Social','Cleanliness','Awareness','Donation'] }],
  totalEventsAttended: { type: Number, default: 0 },
  totalHoursVolunteered: { type: Number, default: 0 },
  totalDonated: { type: Number, default: 0 },
  badges: [{ type: ObjectId, ref: 'Badge' }],
  registeredEvents: [{ type: ObjectId, ref: 'Registration' }],
  donationHistory: [{ type: ObjectId, ref: 'Donation' }]
}
```

### 2. Organization Model
```javascript
{
  _id: ObjectId,
  name: { type: String, required: true },
  slug: { type: String, unique: true },     // URL-friendly name
  logoUrl: { type: String },
  coverImageUrl: { type: String },
  description: { type: String },
  mission: { type: String },
  founderName: { type: String },
  founderAvatarUrl: { type: String },
  foundedYear: { type: Number },
  location: { type: String },
  category: [{ type: String, enum: ['Environment','Social','Cleanliness','Awareness','Donation'] }],
  contactEmail: { type: String },
  contactPhone: { type: String },
  website: { type: String },
  totalEvents: { type: Number, default: 0 },
  totalVolunteers: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  events: [{ type: ObjectId, ref: 'Event' }],
  pastActivities: [
    {
      title: String,
      description: String,
      imageUrl: String,
      impactMetric: String,   // e.g. "500 families helped"
      date: Date
    }
  ],
  createdAt: { type: Date, default: Date.now }
}
```

### 3. Event Model
```javascript
{
  _id: ObjectId,
  title: { type: String, required: true },
  description: { type: String, required: true },
  shortDescription: { type: String, maxLength: 150 },
  imageUrl: { type: String },
  category: { type: String, enum: ['Environment','Social','Cleanliness','Awareness','Donation'], required: true },
  tags: [{ type: String }],                 // e.g. ["cleanup","nature","community"]
  organizer: { type: ObjectId, ref: 'Organization', required: true },
  date: { type: Date, required: true },
  time: { type: String },                   // "07:00 AM"
  location: {
    name: { type: String },                 // "Cubbon Park, Bangalore"
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  ageGroup: { type: String },              // "16+" or "All ages"
  ticketPrice: { type: Number, default: 0 }, // 0 = Free
  capacity: { type: Number },
  spotsLeft: { type: Number },
  participantCount: { type: Number, default: 0 },
  isHighlighted: { type: Boolean, default: false }, // for homepage banner
  isFeatured: { type: Boolean, default: false },
  registrations: [{ type: ObjectId, ref: 'Registration' }],
  createdAt: { type: Date, default: Date.now }
}
```

### 4. Registration Model
```javascript
{
  _id: ObjectId,
  user: { type: ObjectId, ref: 'User', required: true },
  event: { type: ObjectId, ref: 'Event', required: true },
  numberOfPeople: { type: Number, default: 1 },
  emergencyContactName: { type: String },
  emergencyContactPhone: { type: String },
  notes: { type: String },
  status: { type: String, enum: ['confirmed','cancelled','attended'], default: 'confirmed' },
  registeredAt: { type: Date, default: Date.now }
}
```

### 5. Donation Model
```javascript
{
  _id: ObjectId,
  donor: { type: ObjectId, ref: 'User', required: true },
  organization: { type: ObjectId, ref: 'Organization', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  paymentMethod: { type: String, enum: ['card','digital_wallet'] },
  transactionId: { type: String },        // from payment gateway
  donorEmail: { type: String },
  status: { type: String, enum: ['pending','completed','failed'], default: 'completed' },
  message: { type: String },
  createdAt: { type: Date, default: Date.now }
}
```

### 6. Badge Model
```javascript
{
  _id: ObjectId,
  name: { type: String, required: true },  // "Earth Guardian"
  description: { type: String },           // "Attended 5 environmental events"
  iconUrl: { type: String },
  criteria: {
    type: { type: String, enum: ['events_attended','hours_volunteered','donations_made','first_donation','category_specific'] },
    threshold: Number,
    category: String
  },
  createdAt: { type: Date, default: Date.now }
}
```

### MongoDB Indexes
```javascript
// Performance indexes
User: email (unique), interests
Event: category, date, isHighlighted, isFeatured, organizer
Organization: slug (unique), category, isVerified
Registration: user + event (compound unique), event
Donation: donor, organization, createdAt
```

---

## Backend API Specification

**Base URL:** `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <JWT_TOKEN>`

---

### Auth Routes `/api/auth`

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/auth/signup` | ❌ | Register new user |
| POST | `/auth/login` | ❌ | Login, returns JWT |
| POST | `/auth/logout` | ✅ | Invalidate session |
| GET | `/auth/me` | ✅ | Get current user from token |

**POST /auth/signup body:**
```json
{ "fullName": "", "email": "", "password": "" }
```
**POST /auth/login response:**
```json
{ "token": "jwt...", "user": { "_id": "", "fullName": "", "email": "" } }
```

---

### User Routes `/api/users`

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/users/profile` | ✅ | Get own full profile |
| PUT | `/users/profile` | ✅ | Update bio, name, interests |
| POST | `/users/profile/image` | ✅ | Upload profile image (multipart) |
| GET | `/users/profile/badges` | ✅ | Get earned badges |
| GET | `/users/profile/events` | ✅ | Get attended events history |
| GET | `/users/profile/donations` | ✅ | Get donation history |

---

### Event Routes `/api/events`

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/events` | ❌ | List all events (paginated, filterable) |
| GET | `/events/highlighted` | ❌ | Homepage banner events |
| GET | `/events/upcoming` | ❌ | This month's upcoming events |
| GET | `/events/:id` | ❌ | Single event detail |
| GET | `/events/category/:category` | ❌ | Events by category |
| POST | `/events` | ✅ (admin) | Create new event |
| PUT | `/events/:id` | ✅ (admin) | Update event |
| DELETE | `/events/:id` | ✅ (admin) | Delete event |

**Query params for GET /events:**
`?category=Environment&page=1&limit=10&search=cleanup&date=2026-04`

---

### Organization Routes `/api/organizations`

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/organizations` | ❌ | List all orgs (paginated) |
| GET | `/organizations/featured` | ❌ | Featured orgs for homepage |
| GET | `/organizations/:id` | ❌ | Single org detail |
| GET | `/organizations/:id/events` | ❌ | All events by org |
| GET | `/organizations/:id/past-activities` | ❌ | Past activities feed |
| POST | `/organizations` | ✅ (admin) | Create org |
| PUT | `/organizations/:id` | ✅ (admin) | Update org |

---

### Registration Routes `/api/registrations`

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/registrations` | ✅ | Register for an event |
| DELETE | `/registrations/:id` | ✅ | Cancel registration |
| GET | `/registrations/my` | ✅ | Get my registrations |
| GET | `/registrations/event/:eventId` | ✅ (admin) | All registrations for event |

**POST /registrations body:**
```json
{
  "eventId": "",
  "numberOfPeople": 1,
  "emergencyContactName": "",
  "emergencyContactPhone": "",
  "notes": ""
}
```

---

### Donation Routes `/api/donations`

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/donations` | ✅ | Make a donation |
| GET | `/donations/my` | ✅ | Get my donation history |
| GET | `/donations/organization/:orgId` | ❌ | Public donation stats for org |

**POST /donations body:**
```json
{
  "organizationId": "",
  "amount": 50,
  "paymentMethod": "card",
  "donorEmail": "",
  "cardDetails": { "number": "", "expiry": "", "cvv": "", "name": "" }
}
```

---

### Category Routes `/api/categories`

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/categories` | ❌ | List all categories with event counts |
| GET | `/categories/:name` | ❌ | Category info + events |

---

## Frontend Screen Specifications

### Navigation Structure
```
AppNavigator (Stack)
├── AuthNavigator (Stack) — when not logged in
│   ├── LoginScreen
│   └── SignupScreen
└── MainNavigator (Bottom Tabs) — when logged in
    ├── HomeScreen (Tab: Home)
    ├── [Stack within Home tab]
    │   ├── CategoryEventsScreen
    │   ├── EventDetailsScreen
    │   ├── EventRegistrationScreen
    │   └── RegistrationConfirmationScreen
    ├── OrgDetailsScreen (accessible from events)
    ├── DonationScreen (Tab: Donate)
    └── ProfileScreen (Tab: Profile)
```

---

### Screen 1: HomeScreen

**API calls:**
- `GET /events/highlighted` → banner carousel
- `GET /categories` → category grid
- `GET /events/upcoming?limit=6` → upcoming events list
- `GET /organizations/featured` → featured orgs section

**UI Sections (top to bottom):**
1. **Header:** NGO Connect logo (❤️) + Search bar + Profile icon
2. **This Month's Highlights:** Horizontal scroll carousel of featured events (full-width cards with image overlay, category badge, title, date, org name)
3. **Explore by Cause:** 2-column grid of category cards — Environment 🌿, Social 🤝, Cleanliness ✨, Awareness 💡, Donation 💝 — each with unique soft color background
4. **Upcoming Events:** Vertical list of EventCards (image, title, short desc, date, spots joined, org name, Free badge)
5. **Featured Organizations:** Horizontal scroll of OrgCards (logo, name, event count, volunteer count)
6. **Donation CTA Banner:** Soft gradient banner with "Make a Difference Today" + Donate Now button

---

### Screen 2: CategoryEventsScreen

**Route param:** `category` (string)

**API call:** `GET /events/category/:category`

**UI:**
1. Colored hero header with category icon + name + description + event count badge
2. Scrollable list of EventCards filtered by category

---

### Screen 3: EventDetailsScreen

**Route param:** `eventId`

**API call:** `GET /events/:id` (with populated `organizer`)

**UI Sections:**
1. Full-bleed hero image with back button + category badge
2. Event title (bold, 22px)
3. Info rows: 📅 Date | ⏰ Time | 📍 Location | 👥 Age Group
4. "About This Event" text body
5. Tags (cleanup · nature · community)
6. Stats card: People Joined + Spots Left
7. Organized By card: org logo, name, description, "View Organization →" link
8. Price display (Free / $X)
9. Sticky bottom bar: "♥ Register for Event" button (navigates to EventRegistrationScreen)

---

### Screen 4: EventRegistrationScreen

**Route param:** `eventId`

**API call:** `POST /registrations` on submit

**UI:**
1. Event summary (image, title, date, location)
2. Number of People (dropdown: 1–10)
3. Emergency Contact Name (text input)
4. Emergency Contact Phone (text input)
5. Notes / Special Requirements (optional textarea)
6. "Confirm Registration" button
7. "By registering, you agree to the event guidelines" caption

**On success:** Navigate to RegistrationConfirmationScreen

---

### Screen 5: RegistrationConfirmationScreen

**UI:**
- Large checkmark / success animation (Lottie)
- "You're All Set" heading
- "See you at [Event Name] on [Date]. A confirmation has been sent to your email."
- "Back to Home" button (primary)
- "View Event Details" button (secondary)

---

### Screen 6: OrgDetailsScreen

**Route param:** `orgId`

**API calls:**
- `GET /organizations/:id`
- `GET /organizations/:id/events`
- `GET /organizations/:id/past-activities`

**UI Sections:**
1. Cover image with gradient overlay + back button
2. Org logo (overlapping cover) + name + location
3. Stats bar: Events | Volunteers | Founded Year
4. Our Mission section (highlighted text card)
5. Founder card (avatar, name, title)
6. Featured Events horizontal carousel
7. Past Activities feed (Instagram-style cards with image, title, impact metric, date)
8. Get in Touch section (email, phone)
9. "♥ Support This Organization" button → DonationScreen

---

### Screen 7: DonationScreen

**API calls:**
- `GET /organizations` → org selector
- `POST /donations` → submit donation

**UI Sections:**
1. Hero gradient banner "Every Gift Creates Change"
2. Choose an Organization (selectable cards: logo, name, description)
3. Choose an Amount grid: $10 / $25 / $50 / $100 / $250 / $500 + custom input
4. Payment Method toggle: Credit/Debit Card | Digital Wallet
5. Card form: Card Number, Expiry, CVV, Name, Email
6. Donation Summary card (org, amount, total)
7. "♥ Complete Donation" button
8. "How Your Donation Helps" info box
9. "All donations are tax-deductible and 100% secure" footer note

---

### Screen 8: ProfileScreen

**API calls:**
- `GET /users/profile`
- `GET /users/profile/badges`
- `GET /users/profile/events`
- `GET /users/profile/donations`

**UI Sections:**
1. Header "My Profile" + back arrow
2. Avatar + Name + Email + "Joined [Month Year]"
3. Bio text
4. Stats row: Events | Hours | $ Donated
5. Badges & Achievements (list of BadgeCards with icon, name, description, earned date)
6. My Interests (tag chips: Environment, Social, Awareness, etc.)
7. Events Attended list (icon, title, location, date)
8. Donation History list (amount, org name, campaign, date)

---

### Screen 9: LoginScreen

**API call:** `POST /auth/login`

**UI:**
- Centered layout, white background
- Soft heart logo icon at top
- "Welcome Back" heading + subtitle
- Email field
- Password field + "Forgot?" link
- "Sign In" button (sage green, pill shape)
- "New to NGO Connect? Create account" link

---

### Screen 10: SignupScreen

**API call:** `POST /auth/signup`

**UI:**
- "Join NGO Connect" heading + subtitle
- Full Name field
- Email field
- Password field
- "I agree to terms of service and privacy policy" checkbox
- "Create Account" button (coral, pill shape)
- "Already have an account? Sign in" link

---

## Frontend Service Layer (Axios)

```javascript
// services/api.js
const api = axios.create({ baseURL: 'http://localhost:5000/api' });

// Attach token to every request
api.interceptors.request.use(config => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

Each service file wraps API calls:
```javascript
// services/eventService.js
export const getHighlightedEvents = () => api.get('/events/highlighted');
export const getEventById = (id) => api.get(`/events/${id}`);
export const getEventsByCategory = (category) => api.get(`/events/category/${category}`);
```

---

## JWT & Auth Flow

1. On signup/login, backend returns `{ token, user }`
2. Frontend stores `token` in `AsyncStorage`
3. `AuthContext` holds user state and `isAuthenticated` boolean
4. All API requests attach token via Axios interceptor
5. On 401 response, interceptor clears storage and redirects to login
6. Token payload: `{ userId, email, iat, exp }` — expires in 7 days

---

## Backend Middleware

```javascript
// middleware/auth.middleware.js
export const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized' });
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = decoded;
  next();
};
```

---

## Environment Variables

**Backend `.env`:**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/ngoconnect
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

**Frontend `.env`:**
```
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Seeding the Database

Create a `/scripts/seed.js` file that populates:
- 3 Organizations (Bengaluru Green Earth Foundation, Namma Lakes Initiative, Youth For Clean Bengaluru)
- 6+ Events across all categories with real descriptions, images (Cloudinary URLs), dates, capacities
- 2+ Past Activities per organization
- 6 Badges (Earth Guardian, Generous Heart, Community Champion, Clean Warrior, Awareness Ambassador, First Step)
- 1 sample user (Alex Rivera) with registration and donation history

Run with: `node scripts/seed.js`

> **No event, organization, or badge data should be hardcoded in the frontend.** All data must come from API calls.

---

## Key Implementation Notes

1. **Every major screen must have its own route/file** — no inline screen components
2. **No hardcoded data in frontend** — all content from API
3. **Loading states** on every API call using `ActivityIndicator` with the sage green color
4. **Error handling** on all screens — show user-friendly error messages
5. **Pull-to-refresh** on HomeScreen, CategoryEventsScreen, ProfileScreen
6. **Image optimization** — use Cloudinary `f_auto,q_auto` transformations
7. **Pagination** — use `page` and `limit` query params, implement "Load More" buttons
8. **Badge logic** — runs server-side after registration/donation: check thresholds, award badges, update user
9. **Spots tracking** — on registration, atomically decrement `event.spotsLeft` and increment `participantCount`
10. **Android Studio setup** — configure `10.0.2.2` as the backend host for Android emulator (instead of `localhost`)

---

## Aesthetic Rules (Must Follow Throughout)

- No harsh borders — use soft shadows instead
- All input fields: `borderRadius: 12`, `backgroundColor: '#F5F5F3'`, no visible border by default
- Active/selected states: soft sage green tint
- Category cards: each has a unique soft gradient (green for Environment, pink for Social, blue for Cleanliness, purple for Awareness, coral for Donation)
- Transitions: use `Animated.spring` for card entrance animations
- Empty states: gentle illustrated messages (e.g., "No events yet — something beautiful is coming 🌿")
- The overall feel should evoke calm, purpose, and warmth — like a quiet morning in a Ghibli film

---

*End of NGO Connect Development Prompt*
