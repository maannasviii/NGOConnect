# NGO Connect - Project Report

## i) Abstract
NGO Connect is a full-stack mobile application designed to bridge the gap between everyday individuals, students, and non-profit organizations (NGOs). The platform facilitates a seamless connection for volunteering events (such as lake cleanups and orphanage visits) and charitable donations. Driven by a warm, humane, and inviting design philosophy inspired by the serene Ghibli aesthetic, the app encourages user engagement in environmental, social, cleanliness, and awareness causes. The platform features an intuitive interface with comprehensive user profiles, dynamic event discovery banners, categorized interests, and dedicated pages for NGOs highlighting their mission, past activities, and upcoming events.

## ii) Frontend Tech Stack
*   **Framework:** React Native (managed by Expo)
*   **Navigation:** React Navigation (Stack + Bottom Tabs)
*   **HTTP Client:** Axios (configured with interceptors for seamless API calls)
*   **State Management:** React Context API (`AuthContext` for global authentication state)
*   **Local Storage:** `AsyncStorage` (for secure JWT token persistence)
*   **UI/Styling:** Custom design system with soft pastel colors, Expo Google Fonts (Inter/Nunito), Vector Icons, and responsive component architecture.
*   **Development Tools:** Expo Go, Android Studio Emulator

## iii) Backend Tech Stack
*   **Runtime & Framework:** Node.js with Express.js
*   **Database:** MongoDB hosted on MongoDB Atlas
*   **ODM (Object Data Modeling):** Mongoose (handling complex schemas like Users, Events, Organizations, Registrations, and Donations)
*   **Authentication & Security:** JSON Web Tokens (JWT) for secure, stateless sessions, and `bcrypt` for robust password hashing.
*   **File Storage & Media:** Cloudinary (for handling image uploads such as event covers and organization logos), integrated seamlessly with Multer middleware.
*   **Architecture:** MVC-inspired structure with distinct models, routes, controllers, and custom middleware (authentication, global error handling, upload processing).

## iv) Flow of Project
1.  **Authentication Flow:** Users begin at the **Login/Register Page**. New users can sign up by providing their details, while returning users log in. Successful authentication grants access to the main app.
2.  **Main Navigation (Home):** Upon entry, users land on the **Home Page**. This page features dynamic banners for the hottest or newest events and different thematic sections (Environment, Social, Cleanliness, Awareness, Donation).
3.  **Discovery & Exploration:**
    *   **Category View:** Tapping a category opens the **Category Events Screen**, displaying specific, filtered events.
    *   **Event Details:** Selecting an event opens the **Event Details Screen**, showing crucial information such as date, time, location, available spots, and the organizing NGO.
    *   **Organization Profiles:** Users can explore an **Organization Details Screen** to view an Instagram-feed-style history of the NGO's past activities, founder info, and overarching mission.
4.  **Action Flow:**
    *   **Registration:** From an event page, users proceed to the **Event Registration Screen**, fill in required details (like emergency contacts), and land on the **Registration Confirmation Screen**.
    *   **Donations:** Users can navigate to the dedicated **Donate Tab** to make financial contributions directly to verified NGOs.
5.  **Profile & Gamification:** The **Profile Tab** allows users to view their history, accumulated volunteering hours, badges earned dynamically through backend logic (e.g., Earth Guardian, Generous Heart), and total donations.

## v) Integration of Backend and Frontend
The integration between the React Native frontend and the Node.js/Express backend is achieved through a robust and secure RESTful API architecture.
*   **Communication:** The frontend utilizes `Axios` to make asynchronous HTTP requests to the backend endpoints (e.g., `/api/auth`, `/api/events`, `/api/organizations`).
*   **Authentication State:** Upon successful login or registration, the backend issues a JWT. The frontend stores this token in `AsyncStorage` and manages the global user state via the `AuthContext`.
*   **Axios Interceptors:** A custom Axios interceptor automatically attaches the `Authorization: Bearer <token>` header to all outgoing protected requests. If a `401 Unauthorized` response is received (e.g., token expiration), the interceptor automatically clears the local storage and gracefully redirects the user back to the Login screen.
*   **Data Fetching:** The frontend dynamically fetches real-time data without relying on hardcoded information. Actions like event registration utilize atomic operations (e.g., MongoDB `$inc`) on the backend to ensure data consistency (like updating `spotsLeft`).
*   **Media Handling:** Images selected in the frontend using Expo Image Picker are sent via `multipart/form-data` to the backend. The backend's Multer middleware processes these files, uploads them to Cloudinary, and saves the resulting secure, optimized URL in the MongoDB database.

## vi) Conclusion
NGO Connect successfully implements a comprehensive, end-to-end platform for promoting social engagement and charitable activities. By combining a modern, scalable backend built on Node.js and MongoDB with a cross-platform, aesthetically pleasing frontend utilizing React Native and Expo, the application delivers a seamless user experience. The secure authentication system, real-time database updates, dynamic gamification (badges), and thoughtful UI design directly fulfill the project's vision: creating a peaceful, inviting space that awakens the spirit of humanity and makes social contribution accessible to everyone.
