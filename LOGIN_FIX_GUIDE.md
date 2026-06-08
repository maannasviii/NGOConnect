# 🔐 NGO Connect Login Debugging & Fix Guide

## Test Credentials (After Running Seed Script)

### Super Admin
- **Email**: `admin@ngoconnect.com`
- **Password**: `Admin@1234`

### NGO Representatives (Examples)
- **Email**: `ngo.greenearthindia@ngoconnect.com`
- **Password**: `Ngo@1234`

### Regular Volunteers (Examples)
- **Email**: `aarav.sharma0@example.com`
- **Password**: `User@1234`

---

## Step 1: Seed the Database with Test Data

Run this to populate your database with test users and data:

```bash
cd backend
npm run seed
```

You should see output like:
```
✅ Connected to MongoDB
✅ Cleared existing data
✅ Created 12 badges
✅ Created Super Admin — admin@ngoconnect.com / Admin@1234
✅ Created 10 organisations
✅ Created 10 NGO accounts (password: Ngo@1234)
✅ Created 50 volunteers
✅ Created X events
...
```

---

## Step 2: Start the Backend Server

```bash
cd backend
npm run dev  # or npm start
```

Expected output:
```
🚀 NGO Connect API v2.1 running on port 5000
📡 http://localhost:5000/api
📱 Android Emulator: http://10.0.2.2:5000/api
```

---

## Step 3: Test Login with cURL

If backend is running, test the login endpoint directly:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@ngoconnect.com",
    "password": "Admin@1234"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "...",
    "fullName": "Super Admin",
    "email": "admin@ngoconnect.com",
    "role": "admin",
    "profileImage": "",
    "linkedOrganization": null,
    "totalEventsAttended": 0,
    "totalHoursVolunteered": 0,
    "totalDonated": 0
  }
}
```

---

## Step 4: Test Login in the App

### For React Native / Expo:
1. Ensure backend is running
2. Start the app:
   ```bash
   cd frontend
   npm start  # or expo start
   ```
3. Choose your device (Android/iOS/Web)
4. Use test credentials above
5. Check the login works

### For Android Emulator:
- Backend API URL is automatically set to `http://10.0.2.2:5000/api` (in `api.js`)
- This bridges the emulator to localhost on your machine

### For iOS Simulator:
- If using `http://10.0.2.2:5000/api` doesn't work, change to `http://localhost:5000/api`

---

## Troubleshooting

### ❌ "Invalid credentials" error
**Cause**: User doesn't exist or password is wrong

**Fix**:
1. Run the seed script: `npm run seed`
2. Use the test credentials provided above
3. Check if user was actually created in MongoDB

---

### ❌ Network error / Cannot connect to server
**Cause**: Backend not running or wrong API URL

**Fix**:
1. **Check backend is running**:
   ```bash
   cd backend
   npm run dev
   ```
   Should show: `🚀 NGO Connect API v2.1 running on port 5000`

2. **For Android Emulator** - already configured to use `http://10.0.2.2:5000/api`

3. **For iOS Simulator** - edit `/frontend/src/services/api.js`:
   ```javascript
   const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';
   ```

4. **For Web** - use `http://localhost:5000/api`

---

### ❌ Token not being saved / Cannot stay logged in
**Cause**: AsyncStorage not working or token not returned

**Fix**:
1. Check `/frontend/src/context/AuthContext.jsx` - the `login` method should receive and save the token
2. Verify AsyncStorage is installed: `npm list @react-native-async-storage/async-storage`
3. Clear AsyncStorage and try again:
   ```javascript
   // In DevTools Console (for React Native)
   AsyncStorage.multiRemove(['ngo_token', 'ngo_user']).then(() => console.log('Cleared'));
   ```

---

### ❌ CORS error
**Cause**: CORS headers not set correctly

**Fix**: Backend already has `app.use(cors())` but verify it's in correct order. Check `/backend/server.js` line 30.

---

### ❌ MongoDB connection fails
**Cause**: MongoDB URI in `.env` is wrong or MongoDB Atlas is down

**Fix**:
1. Check `/backend/.env` - verify `MONGO_URI` is correct
2. Test connection in MongoDB Compass:
   - Copy the connection string from `.env`
   - Try connecting with the credentials `blade_db_user` / `blade123`
3. If still failing, ensure you're connected to the internet and MongoDB Atlas cluster is running

---

## Quick Check Checklist

- [ ] Backend running on `http://localhost:5000`
- [ ] MongoDB connection successful (check logs)
- [ ] Database seeded with test data (`npm run seed`)
- [ ] Frontend API URL correct (see `api.js`)
- [ ] Test login with cURL works (step 3 above)
- [ ] Test credentials match seed data
- [ ] AsyncStorage working (React Native only)

---

## Files Modified in This Fix

- ✅ `/backend/.env` - Already configured with MongoDB URI and JWT_SECRET
- ✅ `/backend/server.js` - All routes registered correctly
- ✅ `/frontend/src/services/api.js` - API client configured
- ✅ `/frontend/src/context/AuthContext.jsx` - Auth flow correct

**No changes needed** - All configurations look correct! Just run the seed script and start the server.
