# NGO Connect — API Endpoints Reference

> **Base URL:** `http://localhost:5000/api`  
> **Auth Header:** `Authorization: Bearer <JWT_TOKEN>`  
> **Content-Type:** `application/json` (except file uploads: `multipart/form-data`)

---

## Table of Contents
1. [Auth Routes](#1-auth-routes-apiauth)
2. [User Routes](#2-user-routes-apiusers)
3. [Event Routes](#3-event-routes-apievents)
4. [Organization Routes](#4-organization-routes-apiorganizations)
5. [Registration Routes](#5-registration-routes-apiregistrations)
6. [Donation Routes](#6-donation-routes-apidonations)
7. [Category Routes](#7-category-routes-apicategories)

---

## 1. Auth Routes `/api/auth`

---

### POST `/api/auth/signup`
Register a new user.

**Auth Required:** ❌ No

**Request Body:**
```json
{
  "fullName": "Alex Rivera",
  "email": "alex@example.com",
  "password": "SecurePass123"
}
```

**Success Response `201`:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "fullName": "Alex Rivera",
    "email": "alex@example.com",
    "joinedAt": "2026-04-22T14:00:00.000Z"
  }
}
```

**Error Responses:**
- `400` — Validation error (missing fields, invalid email)
- `409` — Email already registered

---

### POST `/api/auth/login`
Login with email and password.

**Auth Required:** ❌ No

**Request Body:**
```json
{
  "email": "alex@example.com",
  "password": "SecurePass123"
}
```

**Success Response `200`:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "fullName": "Alex Rivera",
    "email": "alex@example.com",
    "profileImage": "https://res.cloudinary.com/...",
    "totalEventsAttended": 3,
    "totalDonated": 75
  }
}
```

**Error Responses:**
- `400` — Missing fields
- `401` — Invalid credentials

---

### POST `/api/auth/logout`
Logout (client should delete the token; this route is a no-op confirmation).

**Auth Required:** ✅ Yes

**Request Body:** *(none)*

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### GET `/api/auth/me`
Get the currently authenticated user from token.

**Auth Required:** ✅ Yes

**Success Response `200`:**
```json
{
  "success": true,
  "user": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "fullName": "Alex Rivera",
    "email": "alex@example.com",
    "profileImage": "https://res.cloudinary.com/...",
    "bio": "Passionate about the environment.",
    "interests": ["Environment", "Social"],
    "totalEventsAttended": 3,
    "totalHoursVolunteered": 12,
    "totalDonated": 75,
    "joinedAt": "2026-04-22T14:00:00.000Z"
  }
}
```

---

## 2. User Routes `/api/users`

---

### GET `/api/users/profile`
Get the authenticated user's full profile.

**Auth Required:** ✅ Yes

**Success Response `200`:**
```json
{
  "success": true,
  "user": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "fullName": "Alex Rivera",
    "email": "alex@example.com",
    "profileImage": "https://res.cloudinary.com/...",
    "bio": "Passionate volunteer.",
    "interests": ["Environment", "Social"],
    "totalEventsAttended": 3,
    "totalHoursVolunteered": 12,
    "totalDonated": 75,
    "joinedAt": "2026-01-15T08:00:00.000Z"
  }
}
```

---

### PUT `/api/users/profile`
Update the authenticated user's profile.

**Auth Required:** ✅ Yes

**Request Body:** *(all fields optional)*
```json
{
  "fullName": "Alex Rivera",
  "bio": "I love volunteering for environmental causes.",
  "interests": ["Environment", "Cleanliness", "Awareness"]
}
```

**Success Response `200`:**
```json
{
  "success": true,
  "user": { "...updated user object..." }
}
```

---

### POST `/api/users/profile/image`
Upload or update profile image.

**Auth Required:** ✅ Yes  
**Content-Type:** `multipart/form-data`

**Form Data:**
- `image` — image file (JPEG/PNG, max 5MB)

**Success Response `200`:**
```json
{
  "success": true,
  "profileImage": "https://res.cloudinary.com/your-cloud/image/upload/f_auto,q_auto/v1234567890/profiles/alex.jpg"
}
```

---

### GET `/api/users/profile/badges`
Get the authenticated user's earned badges.

**Auth Required:** ✅ Yes

**Success Response `200`:**
```json
{
  "success": true,
  "badges": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
      "name": "First Step",
      "description": "Attended your first event",
      "iconUrl": "https://res.cloudinary.com/...",
      "earnedAt": "2026-02-10T10:00:00.000Z"
    }
  ]
}
```

---

### GET `/api/users/profile/events`
Get events the authenticated user has attended.

**Auth Required:** ✅ Yes

**Success Response `200`:**
```json
{
  "success": true,
  "events": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d3",
      "title": "Cubbon Park Tree Care Drive",
      "category": "Environment",
      "date": "2026-03-15T07:00:00.000Z",
      "location": { "name": "Cubbon Park, Bangalore" },
      "imageUrl": "https://res.cloudinary.com/..."
    }
  ]
}
```

---

### GET `/api/users/profile/donations`
Get the authenticated user's donation history.

**Auth Required:** ✅ Yes

**Success Response `200`:**
```json
{
  "success": true,
  "donations": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d4",
      "organization": {
        "name": "Bengaluru Green Earth Foundation",
        "logoUrl": "https://res.cloudinary.com/..."
      },
      "amount": 50,
      "currency": "USD",
      "status": "completed",
      "createdAt": "2026-02-20T12:00:00.000Z"
    }
  ]
}
```

---

## 3. Event Routes `/api/events`

---

### GET `/api/events`
List all events with pagination and filters.

**Auth Required:** ❌ No

**Query Parameters:**
| Param | Type | Description | Example |
|-------|------|-------------|---------|
| `page` | number | Page number (default: 1) | `?page=2` |
| `limit` | number | Results per page (default: 10) | `?limit=5` |
| `category` | string | Filter by category | `?category=Environment` |
| `search` | string | Search in title/description | `?search=cleanup` |
| `date` | string | Filter by month (YYYY-MM) | `?date=2026-04` |

**Success Response `200`:**
```json
{
  "success": true,
  "count": 6,
  "page": 1,
  "totalPages": 1,
  "events": [
    {
      "_id": "...",
      "title": "Cubbon Park Tree Care Drive",
      "shortDescription": "Join us to plant 200 native trees.",
      "imageUrl": "https://res.cloudinary.com/...",
      "category": "Environment",
      "date": "2026-05-10T07:00:00.000Z",
      "location": { "name": "Cubbon Park, Bangalore" },
      "spotsLeft": 45,
      "participantCount": 55,
      "ticketPrice": 0,
      "organizer": {
        "_id": "...",
        "name": "Bengaluru Green Earth Foundation",
        "logoUrl": "https://res.cloudinary.com/..."
      }
    }
  ]
}
```

---

### GET `/api/events/highlighted`
Get highlighted events for the homepage banner carousel.

**Auth Required:** ❌ No

**Success Response `200`:**
```json
{
  "success": true,
  "events": [ "...array of isHighlighted: true events..." ]
}
```

---

### GET `/api/events/upcoming`
Get upcoming events (this month and onwards).

**Auth Required:** ❌ No

**Query Parameters:**
- `limit` — number of events (default: 6)

**Success Response `200`:**
```json
{
  "success": true,
  "events": [ "...array of upcoming events..." ]
}
```

---

### GET `/api/events/:id`
Get full details of a single event (organizer populated).

**Auth Required:** ❌ No

**URL Params:**
- `id` — MongoDB ObjectId of the event

**Success Response `200`:**
```json
{
  "success": true,
  "event": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d5",
    "title": "Cubbon Park Tree Care Drive",
    "description": "Join us for a transformative day...",
    "shortDescription": "Plant 200 native trees.",
    "imageUrl": "https://res.cloudinary.com/...",
    "category": "Environment",
    "tags": ["trees", "nature", "planting"],
    "date": "2026-05-10T07:00:00.000Z",
    "time": "07:00 AM",
    "location": {
      "name": "Cubbon Park, Bangalore",
      "coordinates": { "lat": 12.9759, "lng": 77.5920 }
    },
    "ageGroup": "16+",
    "ticketPrice": 0,
    "capacity": 100,
    "spotsLeft": 45,
    "participantCount": 55,
    "organizer": {
      "_id": "...",
      "name": "Bengaluru Green Earth Foundation",
      "logoUrl": "https://res.cloudinary.com/...",
      "description": "Protecting nature since 2010."
    }
  }
}
```

---

### GET `/api/events/category/:category`
Get all events filtered by category.

**Auth Required:** ❌ No

**URL Params:**
- `category` — one of: `Environment`, `Social`, `Cleanliness`, `Awareness`, `Donation`

**Success Response `200`:**
```json
{
  "success": true,
  "category": "Environment",
  "count": 2,
  "events": [ "...filtered events..." ]
}
```

---

### POST `/api/events`
Create a new event. *(Admin only)*

**Auth Required:** ✅ Yes (Admin)

**Request Body:**
```json
{
  "title": "Ulsoor Lake Cleanup Drive",
  "description": "Let's clean up Ulsoor Lake together.",
  "shortDescription": "Community lake cleanup event.",
  "imageUrl": "https://res.cloudinary.com/...",
  "category": "Cleanliness",
  "tags": ["lake", "cleanup", "ulsoor lake"],
  "organizer": "64f1a2b3c4d5e6f7a8b9c0d6",
  "date": "2026-06-05T06:00:00.000Z",
  "time": "06:00 AM",
  "location": {
    "name": "Ulsoor Lake, Bangalore",
    "coordinates": { "lat": 12.9754, "lng": 77.6300 }
  },
  "ageGroup": "All ages",
  "ticketPrice": 0,
  "capacity": 200,
  "isHighlighted": false,
  "isFeatured": true
}
```

**Success Response `201`:**
```json
{
  "success": true,
  "event": { "...created event object..." }
}
```

---

### PUT `/api/events/:id`
Update an existing event. *(Admin only)*

**Auth Required:** ✅ Yes (Admin)

**Request Body:** *(any event fields to update)*

**Success Response `200`:**
```json
{
  "success": true,
  "event": { "...updated event object..." }
}
```

---

### DELETE `/api/events/:id`
Delete an event. *(Admin only)*

**Auth Required:** ✅ Yes (Admin)

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Event deleted successfully"
}
```

---

## 4. Organization Routes `/api/organizations`

---

### GET `/api/organizations`
List all organizations (paginated).

**Auth Required:** ❌ No

**Query Parameters:**
- `page` — Page number (default: 1)
- `limit` — Results per page (default: 10)
- `category` — Filter by category

**Success Response `200`:**
```json
{
  "success": true,
  "count": 3,
  "organizations": [
    {
      "_id": "...",
      "name": "Bengaluru Green Earth Foundation",
      "slug": "green-earth-foundation",
      "logoUrl": "https://res.cloudinary.com/...",
      "description": "Protecting nature since 2010.",
      "category": ["Environment"],
      "totalEvents": 12,
      "totalVolunteers": 340,
      "isVerified": true
    }
  ]
}
```

---

### GET `/api/organizations/featured`
Get featured organizations for the homepage.

**Auth Required:** ❌ No

**Success Response `200`:**
```json
{
  "success": true,
  "organizations": [ "...array of featured orgs..." ]
}
```

---

### GET `/api/organizations/:id`
Get full details of a single organization.

**Auth Required:** ❌ No

**Success Response `200`:**
```json
{
  "success": true,
  "organization": {
    "_id": "...",
    "name": "Bengaluru Green Earth Foundation",
    "slug": "green-earth-foundation",
    "logoUrl": "https://res.cloudinary.com/...",
    "coverImageUrl": "https://res.cloudinary.com/...",
    "description": "We are dedicated to protecting forests...",
    "mission": "Plant 1 million trees by 2030.",
    "founderName": "Dr. Priya Sharma",
    "founderAvatarUrl": "https://res.cloudinary.com/...",
    "foundedYear": 2010,
    "location": "Bangalore, India",
    "category": ["Environment"],
    "contactEmail": "hello@greenearth.org",
    "contactPhone": "+91-9876543210",
    "website": "https://greenearth.org",
    "totalEvents": 12,
    "totalVolunteers": 340,
    "isVerified": true
  }
}
```

---

### GET `/api/organizations/:id/events`
Get all events organized by this organization.

**Auth Required:** ❌ No

**Success Response `200`:**
```json
{
  "success": true,
  "events": [ "...array of events..." ]
}
```

---

### GET `/api/organizations/:id/past-activities`
Get the past activities feed for an organization.

**Auth Required:** ❌ No

**Success Response `200`:**
```json
{
  "success": true,
  "pastActivities": [
    {
      "title": "Mangrove Restoration 2025",
      "description": "We restored 2 acres of mangrove forest.",
      "imageUrl": "https://res.cloudinary.com/...",
      "impactMetric": "2,000 mangrove saplings planted",
      "date": "2025-11-20T00:00:00.000Z"
    }
  ]
}
```

---

### POST `/api/organizations`
Create a new organization. *(Admin only)*

**Auth Required:** ✅ Yes (Admin)

**Request Body:**
```json
{
  "name": "Namma Lakes Initiative",
  "slug": "namma-lakes-initiative",
  "logoUrl": "https://res.cloudinary.com/...",
  "coverImageUrl": "https://res.cloudinary.com/...",
  "description": "Protecting Bengaluru’s lakes and wetland habitats through cleanup drives and citizen science.",
  "mission": "Bring Bengaluru communities together to restore and nurture the city’s lakes, wetlands, and riverfronts.",
  "founderName": "Aditi Rao",
  "foundedYear": 2015,
  "location": "Bengaluru, India",
  "category": ["Environment", "Awareness"],
  "contactEmail": "info@nammalakes.org"
}
```

**Success Response `201`:**
```json
{
  "success": true,
  "organization": { "...created org object..." }
}
```

---

### PUT `/api/organizations/:id`
Update an organization. *(Admin only)*

**Auth Required:** ✅ Yes (Admin)

**Request Body:** *(any organization fields to update)*

**Success Response `200`:**
```json
{
  "success": true,
  "organization": { "...updated org object..." }
}
```

---

## 5. Registration Routes `/api/registrations`

---

### POST `/api/registrations`
Register the authenticated user for an event.

**Auth Required:** ✅ Yes

**Request Body:**
```json
{
  "eventId": "64f1a2b3c4d5e6f7a8b9c0d5",
  "numberOfPeople": 2,
  "emergencyContactName": "Maria Rivera",
  "emergencyContactPhone": "+91-9876543210",
  "notes": "I am bringing my own gloves."
}
```

**Success Response `201`:**
```json
{
  "success": true,
  "registration": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d7",
    "user": "64f1a2b3c4d5e6f7a8b9c0d1",
    "event": {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d5",
      "title": "Cubbon Park Tree Care Drive",
      "date": "2026-05-10T07:00:00.000Z"
    },
    "numberOfPeople": 2,
    "status": "confirmed",
    "registeredAt": "2026-04-22T14:00:00.000Z"
  },
  "badgesAwarded": ["First Step"]
}
```

**Error Responses:**
- `400` — Already registered for this event
- `400` — Event is full (spotsLeft = 0)
- `404` — Event not found

---

### DELETE `/api/registrations/:id`
Cancel a registration.

**Auth Required:** ✅ Yes

**URL Params:**
- `id` — Registration ObjectId

**Success Response `200`:**
```json
{
  "success": true,
  "message": "Registration cancelled successfully"
}
```

**Error Responses:**
- `403` — Not your registration
- `404` — Registration not found

---

### GET `/api/registrations/my`
Get all registrations for the authenticated user.

**Auth Required:** ✅ Yes

**Success Response `200`:**
```json
{
  "success": true,
  "registrations": [
    {
      "_id": "...",
      "event": {
        "title": "Cubbon Park Tree Care Drive",
        "date": "2026-05-10T07:00:00.000Z",
        "imageUrl": "https://res.cloudinary.com/...",
        "location": { "name": "Cubbon Park, Bangalore" }
      },
      "numberOfPeople": 2,
      "status": "confirmed",
      "registeredAt": "2026-04-22T14:00:00.000Z"
    }
  ]
}
```

---

### GET `/api/registrations/event/:eventId`
Get all registrations for a specific event. *(Admin only)*

**Auth Required:** ✅ Yes (Admin)

**Success Response `200`:**
```json
{
  "success": true,
  "count": 55,
  "registrations": [
    {
      "_id": "...",
      "user": {
        "fullName": "Alex Rivera",
        "email": "alex@example.com"
      },
      "numberOfPeople": 2,
      "emergencyContactName": "Maria Rivera",
      "status": "confirmed",
      "registeredAt": "2026-04-22T14:00:00.000Z"
    }
  ]
}
```

---

## 6. Donation Routes `/api/donations`

---

### POST `/api/donations`
Make a donation to an organization.

**Auth Required:** ✅ Yes

**Request Body:**
```json
{
  "organizationId": "64f1a2b3c4d5e6f7a8b9c0d6",
  "amount": 50,
  "paymentMethod": "card",
  "donorEmail": "alex@example.com",
  "message": "Keep up the amazing work!",
  "cardDetails": {
    "number": "4242424242424242",
    "expiry": "12/27",
    "cvv": "123",
    "name": "Alex Rivera"
  }
}
```

**Success Response `201`:**
```json
{
  "success": true,
  "donation": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d4",
    "organization": {
      "name": "Bengaluru Green Earth Foundation",
      "logoUrl": "https://res.cloudinary.com/..."
    },
    "amount": 50,
    "currency": "USD",
    "paymentMethod": "card",
    "transactionId": "txn_mock_1713792000000",
    "status": "completed",
    "createdAt": "2026-04-22T14:00:00.000Z"
  },
  "badgesAwarded": ["Generous Heart"]
}
```

**Error Responses:**
- `404` — Organization not found
- `400` — Invalid amount

---

### GET `/api/donations/my`
Get authenticated user's donation history.

**Auth Required:** ✅ Yes

**Success Response `200`:**
```json
{
  "success": true,
  "donations": [
    {
      "_id": "...",
      "organization": {
        "name": "Bengaluru Green Earth Foundation",
        "logoUrl": "https://res.cloudinary.com/..."
      },
      "amount": 50,
      "currency": "USD",
      "status": "completed",
      "message": "Keep up the amazing work!",
      "createdAt": "2026-04-22T14:00:00.000Z"
    }
  ]
}
```

---

### GET `/api/donations/organization/:orgId`
Get public donation statistics for an organization.

**Auth Required:** ❌ No

**Success Response `200`:**
```json
{
  "success": true,
  "organizationId": "64f1a2b3c4d5e6f7a8b9c0d6",
  "totalDonations": 142,
  "totalAmountRaised": 12450,
  "currency": "USD"
}
```

---

## 7. Category Routes `/api/categories`

---

### GET `/api/categories`
List all categories with their event counts.

**Auth Required:** ❌ No

**Success Response `200`:**
```json
{
  "success": true,
  "categories": [
    {
      "name": "Environment",
      "icon": "🌿",
      "eventCount": 3,
      "description": "Protect our planet through tree planting, conservation, and eco-drives."
    },
    {
      "name": "Social",
      "icon": "🤝",
      "eventCount": 2,
      "description": "Build stronger communities through social welfare and outreach."
    },
    {
      "name": "Cleanliness",
      "icon": "✨",
      "eventCount": 1,
      "description": "Keep our cities and nature clean through organized drives."
    },
    {
      "name": "Awareness",
      "icon": "💡",
      "eventCount": 1,
      "description": "Spread knowledge and awareness about critical social issues."
    },
    {
      "name": "Donation",
      "icon": "💝",
      "eventCount": 1,
      "description": "Support NGOs directly through monetary contributions."
    }
  ]
}
```

---

### GET `/api/categories/:name`
Get info and events for a specific category.

**Auth Required:** ❌ No

**URL Params:**
- `name` — Category name (e.g., `Environment`)

**Success Response `200`:**
```json
{
  "success": true,
  "category": {
    "name": "Environment",
    "icon": "🌿",
    "description": "Protect our planet through tree planting, conservation, and eco-drives.",
    "eventCount": 3,
    "events": [ "...array of events in this category..." ]
  }
}
```

---

## Common Error Responses

| Status | Meaning | Example Body |
|--------|---------|-------------|
| `400` | Bad Request / Validation | `{ "success": false, "message": "Email is required" }` |
| `401` | Unauthorized (no/invalid token) | `{ "success": false, "message": "Not authorized, token failed" }` |
| `403` | Forbidden | `{ "success": false, "message": "Access denied" }` |
| `404` | Resource Not Found | `{ "success": false, "message": "Event not found" }` |
| `409` | Conflict | `{ "success": false, "message": "Already registered for this event" }` |
| `500` | Internal Server Error | `{ "success": false, "message": "Server error" }` |

---

## Testing Notes

### Quick Start Testing Sequence
1. `POST /api/auth/signup` — Create account → save the returned token
2. `GET /api/events` — View all seeded events
3. `GET /api/organizations` — View all seeded organizations
4. `GET /api/categories` — View category list
5. `POST /api/registrations` — Register for event (use token from step 1)
6. `POST /api/donations` — Make a donation (use token from step 1)
7. `GET /api/users/profile/badges` — Check if badges were awarded

### Android Emulator Note
When testing from the Android emulator, replace `localhost` in the URL with `10.0.2.2`:
```
http://10.0.2.2:5000/api/auth/login
```

### Recommended Testing Tool
Use **Postman**, **Insomnia**, or **Thunder Client (VS Code extension)**.  
Set a collection variable `base_url = http://localhost:5000/api` and `token = <your JWT>`.
