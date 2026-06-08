const mongoose = require('mongoose');
const User = require('./backend/src/models/User.js').default;
require('dotenv').config({ path: './backend/.env' });

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ email: 'aarav.sharma0@example.com' });
  console.log('Found user:', user);
  if (!user) {
    const allUsers = await User.find({ role: 'user' }).limit(5);
    console.log('Some volunteer emails:', allUsers.map(u => u.email));
  }
  process.exit(0);
}
check();
