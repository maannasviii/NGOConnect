import mongoose from 'mongoose';
import User from './src/models/User.js';
import dotenv from 'dotenv';
dotenv.config({ path: './.env' });

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email: 'chetan.iyer0@example.com' });
  console.log('Found user:', user?.email);
  if (user) {
    const isMatch = await user.matchPassword('User@1234');
    console.log('Password Match for User@1234:', isMatch);
  }
  process.exit(0);
}
check();
