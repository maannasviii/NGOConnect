# Login Debugging Guide

## Quick Tests

### 1. Test Backend Directly
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 2. Check if Backend is Running
```bash
# Navigate to backend folder
cd backend
npm start  # or npm run dev
```

### 3. Check Database Connection
- Verify MongoDB URI in `.env` is correct
- Test connection in MongoDB Compass with the credentials in `.env`

## Common Login Issues & Solutions

### ❌ "Invalid credentials" 
- **Likely cause**: User doesn't exist OR password doesn't match
- **Solution**: 
  1. Check if user exists: Query MongoDB directly
  2. Try creating a new user with signup first
  3. Verify bcrypt hashing is working

### ❌ Network Error / Cannot reach server
- **Likely cause**: Backend not running or wrong API_URL
- **Solution**:
  1. Ensure backend is running on port 5000
  2. For Android Emulator: API should use `http://10.0.2.2:5000/api`
  3. For iOS Simulator: API should use `http://localhost:5000/api`
  4. Check `EXPO_PUBLIC_API_URL` in frontend `.env` or hardcoded in `api.js`

### ❌ Token not being saved
- **Likely cause**: AsyncStorage failing or not implemented correctly
- **Solution**: 
  1. Check that AuthContext properly saves token to AsyncStorage
  2. Verify AsyncStorage is working in your environment

### ❌ CORS Error
- **Likely cause**: CORS headers not being set correctly
- **Solution**: Backend already has `app.use(cors())` but verify it's working

## Files to Check

- Backend: `/backend/.env` - Ensure `MONGO_URI` and `JWT_SECRET` are set
- Backend: `/backend/src/models/User.js` - Check password hashing logic
- Frontend: `/frontend/src/services/api.js` - Verify API_URL and interceptors
- Frontend: `/frontend/src/context/AuthContext.jsx` - Check login method
