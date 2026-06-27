# 🌿 NGO Connect

NGO Connect is a full-stack mobile application built to connect everyday people and students with NGOs, non-profits, and social organizations for volunteering events and donations.

The app features a warm, serene Ghibli-style design aesthetic with soft pastel colors, gentle animations, and a peaceful UI to make social contribution an inviting and accessible experience.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Mobile Frontend** | React Native (Expo managed workflow) |
| **Backend** | Node.js + Express.js |
| **Database** | MongoDB + Mongoose ODM |
| **File Storage** | Cloudinary (for events, orgs, and profiles) |
| **Authentication** | JWT + bcrypt |
| **State Management** | React Context API |

---

## 📁 Repository Structure

```text
NGO-Connect/
├── backend/                  # Node.js/Express server & API
│   ├── src/                  # Controllers, models, routes, middlewares
│   ├── scripts/seed.js       # Database seeding script
│   └── server.js             # Server entry point
├── frontend/                 # React Native / Expo application
│   ├── src/                  # Navigation, context, services, screens, components
│   ├── App.js                # App entry point
│   └── app.json              # Expo configuration
├── README.md                 # Project documentation
└── .gitignore                # Git ignored files
```

---

## 🚀 Setup & Running Instructions

### Prerequisites
* **Node.js** (v18+)
* **MongoDB** (Local instance running on port `27017` or a MongoDB Atlas URI)
* **Cocoapods** & **Xcode** (for iOS simulator development, optional)
* **Android Studio** (for Android emulator development, optional)
* **Expo Go App** (for testing on physical mobile devices)

---

### 1. Backend Setup & Run

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. The dependencies are already installed. Start the database seeding script to populate test data:
   ```bash
   npm run seed
   ```
3. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend runs on `http://localhost:5000` by default.

#### Backend `.env` configuration template:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ngoconnect
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=dummy_name
CLOUDINARY_API_KEY=dummy_key
CLOUDINARY_API_SECRET=dummy_secret
NODE_ENV=development
```

---

### 2. Frontend Setup & Run

1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Start the Expo development server:
   ```bash
   npx expo start
   ```
3. Run the client on your preferred environment:
   * Press **`i`** to open in the **iOS Simulator**.
   * Press **`a`** to open in the **Android Emulator**.
   * Scan the QR code using the **Expo Go** app on your physical device (must be on the same Wi-Fi network).

#### Frontend `.env` configuration:
```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```
> ⚠️ **Note for Emulators & Devices:**
> * For **Android Emulator**, use: `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api`
> * For **Physical Devices**, replace `localhost` with your machine's local LAN IP (e.g., `http://192.168.1.X:5000/api`).

---

## 🔐 Test Credentials (After Seeding)

* **Super Admin:**
  * **Email:** `admin@ngoconnect.com`
  * **Password:** `Admin@1234`
* **NGO Representative (Example):**
  * **Email:** `ngo.greenearthindia@ngoconnect.com`
  * **Password:** `Ngo@1234`
* **Regular Volunteer / User (Example):**
  * **Email:** `aarav.sharma0@example.com`
  * **Password:** `User@1234`

---

## 📡 Key API Routes Overview

* **Auth**: `/api/auth` (`/register`, `/login`, `/logout`, `/me`)
* **Events**: `/api/events` (get all, create, get by category, register)
* **Organizations**: `/api/organizations` (list, details, verification)
* **Applications**: `/api/applications` (volunteer status, accept/reject, mark attendance)
* **Messages**: `/api/messages` (conversations, send message, unread counts)
* **Gamification & Impact**: `/api/leaderboard`, `/api/impact` (personal dashboard)
