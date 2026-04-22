import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import connectDB from '../src/config/db.js';
import User from '../src/models/User.js';
import Organization from '../src/models/Organization.js';
import Event from '../src/models/Event.js';
import Badge from '../src/models/Badge.js';
import Registration from '../src/models/Registration.js';
import Donation from '../src/models/Donation.js';

const seed = async () => {
  await connectDB();
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Organization.deleteMany({}),
    Event.deleteMany({}),
    Badge.deleteMany({}),
    Registration.deleteMany({}),
    Donation.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // --- BADGES ---
  const badges = await Badge.insertMany([
    { name: 'First Step', description: 'Attended your very first event', iconUrl: 'https://img.icons8.com/fluency/96/star.png', criteria: { type: 'events_attended', threshold: 1 } },
    { name: 'Earth Guardian', description: 'Attended 5 environmental events', iconUrl: 'https://img.icons8.com/fluency/96/leaf.png', criteria: { type: 'category_specific', threshold: 5, category: 'Environment' } },
    { name: 'Generous Heart', description: 'Made your first donation', iconUrl: 'https://img.icons8.com/fluency/96/like.png', criteria: { type: 'first_donation', threshold: 1 } },
    { name: 'Community Champion', description: 'Attended 10 events', iconUrl: 'https://img.icons8.com/fluency/96/trophy.png', criteria: { type: 'events_attended', threshold: 10 } },
    { name: 'Clean Warrior', description: 'Attended 3 cleanliness drives', iconUrl: 'https://img.icons8.com/fluency/96/broom.png', criteria: { type: 'category_specific', threshold: 3, category: 'Cleanliness' } },
    { name: 'Awareness Ambassador', description: 'Participated in 3 awareness campaigns', iconUrl: 'https://img.icons8.com/fluency/96/megaphone.png', criteria: { type: 'category_specific', threshold: 3, category: 'Awareness' } },
  ]);
  console.log(`✅ Created ${badges.length} badges`);

  // --- ORGANIZATIONS ---
  const orgs = await Organization.insertMany([
    {
      name: 'Green Earth Foundation',
      slug: 'green-earth-foundation',
      logoUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=200&h=200&fit=crop&auto=format',
      coverImageUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=400&fit=crop&auto=format',
      description: 'We are dedicated to protecting forests, planting trees, and advocating for a greener tomorrow.',
      mission: 'Plant 1 million trees across India by 2030 and restore 500 acres of degraded forest land.',
      founderName: 'Dr. Priya Sharma',
      founderAvatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      foundedYear: 2010,
      location: 'Bangalore, India',
      category: ['Environment'],
      contactEmail: 'hello@greenearth.org',
      contactPhone: '+91-9876543210',
      website: 'https://greenearth.org',
      totalEvents: 12,
      totalVolunteers: 340,
      isVerified: true,
      isFeatured: true,
      pastActivities: [
        {
          title: 'Mangrove Restoration 2025',
          description: 'We restored 2 acres of mangrove forest along the Karnataka coast.',
          imageUrl: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=400&h=300&fit=crop&auto=format',
          impactMetric: '2,000 mangrove saplings planted',
          date: new Date('2025-11-20'),
        },
        {
          title: 'Urban Miyawaki Initiative',
          description: 'Converted 3 vacant plots in Bangalore into thriving mini-forests.',
          imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&h=300&fit=crop&auto=format',
          impactMetric: '5,000 sq ft of urban forest created',
          date: new Date('2025-08-15'),
        },
      ],
    },
    {
      name: 'Hearts Together',
      slug: 'hearts-together',
      logoUrl: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=200&h=200&fit=crop&auto=format',
      coverImageUrl: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&h=400&fit=crop&auto=format',
      description: 'Building stronger communities through love, care, and social welfare programs.',
      mission: 'Touch 10,000 lives through community welfare, education, and mental health support by 2027.',
      founderName: 'Rahul Mehta',
      founderAvatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      foundedYear: 2015,
      location: 'Mumbai, India',
      category: ['Social', 'Awareness'],
      contactEmail: 'info@heartstogether.org',
      contactPhone: '+91-9765432109',
      website: 'https://heartstogether.org',
      totalEvents: 8,
      totalVolunteers: 215,
      isVerified: true,
      isFeatured: true,
      pastActivities: [
        {
          title: 'Mental Health Awareness Walk 2025',
          description: 'Over 500 people walked together to break the stigma around mental health.',
          imageUrl: 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=400&h=300&fit=crop&auto=format',
          impactMetric: '500+ participants, 12 counselors engaged',
          date: new Date('2025-10-10'),
        },
        {
          title: 'Slum Education Drive',
          description: 'Distributed 1,000 school supply kits to children in underprivileged communities.',
          imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=300&fit=crop&auto=format',
          impactMetric: '1,000 children supported',
          date: new Date('2025-06-01'),
        },
      ],
    },
    {
      name: 'Mindful Souls',
      slug: 'mindful-souls',
      logoUrl: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=200&h=200&fit=crop&auto=format',
      coverImageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=400&fit=crop&auto=format',
      description: 'Promoting mindfulness, cleanliness, and conscious living for a better world.',
      mission: 'Inspire 50,000 people to adopt mindful, eco-conscious lifestyles by 2028.',
      founderName: 'Ananya Krishnan',
      founderAvatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
      foundedYear: 2018,
      location: 'Pune, India',
      category: ['Cleanliness', 'Awareness', 'Donation'],
      contactEmail: 'contact@mindfulsoul.in',
      contactPhone: '+91-9654321098',
      website: 'https://mindfulsoul.in',
      totalEvents: 15,
      totalVolunteers: 480,
      isVerified: true,
      isFeatured: true,
      pastActivities: [
        {
          title: 'Juhu Beach Mega Cleanup 2025',
          description: 'Over 800 volunteers cleaned 3km of Juhu Beach in a single morning.',
          imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop&auto=format',
          impactMetric: '2.5 tonnes of plastic waste removed',
          date: new Date('2025-09-22'),
        },
        {
          title: 'Zero Waste Festival 2025',
          description: 'A 2-day festival celebrating sustainable living with zero single-use plastics.',
          imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop&auto=format',
          impactMetric: '3,000 attendees, zero landfill waste',
          date: new Date('2025-03-15'),
        },
      ],
    },
  ]);
  console.log(`✅ Created ${orgs.length} organizations`);

  const [greenEarth, heartsTogether, mindfulSouls] = orgs;

  // --- EVENTS ---
  const events = await Event.insertMany([
    {
      title: 'Miyawaki Forest Planting Drive',
      description: 'Join us for a transformative morning of planting 200 native tree saplings using the Miyawaki method — a technique that creates dense, fast-growing forests. No experience needed. Gloves and saplings provided. Come prepared to get your hands dirty and your heart full.',
      shortDescription: 'Plant 200 native trees using the Miyawaki method.',
      imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&h=500&fit=crop&auto=format',
      category: 'Environment',
      tags: ['trees', 'nature', 'planting', 'miyawaki', 'community'],
      organizer: greenEarth._id,
      date: new Date('2026-05-10T07:00:00'),
      time: '07:00 AM',
      location: { name: 'Green Valley Community Forest, Bangalore', coordinates: { lat: 12.9716, lng: 77.5946 } },
      ageGroup: '16+',
      ticketPrice: 0,
      capacity: 100,
      spotsLeft: 45,
      participantCount: 55,
      isHighlighted: true,
      isFeatured: true,
    },
    {
      title: 'River Cleaning & Awareness March',
      description: 'Help us restore the Mula-Mutha river to its former glory. We will pick up plastic waste along a 2km stretch, plant riparian vegetation, and participate in an awareness march about water conservation. Refreshments provided.',
      shortDescription: 'Clean 2km of river bank and march for water conservation.',
      imageUrl: 'https://images.unsplash.com/photo-1517825738774-7de9363ef735?w=800&h=500&fit=crop&auto=format',
      category: 'Environment',
      tags: ['river', 'cleanup', 'water', 'conservation'],
      organizer: greenEarth._id,
      date: new Date('2026-05-22T06:30:00'),
      time: '06:30 AM',
      location: { name: 'Mula-Mutha River Bank, Pune', coordinates: { lat: 18.5204, lng: 73.8567 } },
      ageGroup: 'All ages',
      ticketPrice: 0,
      capacity: 200,
      spotsLeft: 120,
      participantCount: 80,
      isHighlighted: true,
      isFeatured: false,
    },
    {
      title: 'Community Kitchen & Food Drive',
      description: 'Volunteer at our monthly community kitchen where we prepare and serve hot meals to over 300 underprivileged families. You can also bring non-perishable food donations. Every meal cooked is a story of hope.',
      shortDescription: 'Cook and serve meals to 300+ underprivileged families.',
      imageUrl: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&h=500&fit=crop&auto=format',
      category: 'Social',
      tags: ['food', 'community', 'welfare', 'meals', 'volunteer'],
      organizer: heartsTogether._id,
      date: new Date('2026-05-18T09:00:00'),
      time: '09:00 AM',
      location: { name: 'Hearts Together Community Center, Mumbai', coordinates: { lat: 19.0760, lng: 72.8777 } },
      ageGroup: 'All ages',
      ticketPrice: 0,
      capacity: 80,
      spotsLeft: 32,
      participantCount: 48,
      isHighlighted: true,
      isFeatured: true,
    },
    {
      title: 'Juhu Beach Mega Cleanup',
      description: 'Armed with gloves, bags, and love for the ocean — join hundreds of volunteers for our biggest beach cleanup of the year. Teams will cover a 3km stretch of Juhu Beach. Plastic waste data will be recorded for marine research.',
      shortDescription: 'Clean 3km of Juhu Beach with 500+ volunteers.',
      imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=500&fit=crop&auto=format',
      category: 'Cleanliness',
      tags: ['beach', 'cleanup', 'ocean', 'plastic', 'environment'],
      organizer: mindfulSouls._id,
      date: new Date('2026-06-05T06:00:00'),
      time: '06:00 AM',
      location: { name: 'Juhu Beach, Mumbai', coordinates: { lat: 19.0990, lng: 72.8265 } },
      ageGroup: 'All ages',
      ticketPrice: 0,
      capacity: 500,
      spotsLeft: 287,
      participantCount: 213,
      isHighlighted: false,
      isFeatured: true,
    },
    {
      title: 'Mental Health Open Mic & Talk',
      description: 'A safe, warm space to share your story. Join poets, storytellers, and mental health professionals for an evening of honest conversation about anxiety, stress, and healing. No judgment. Only love.',
      shortDescription: 'Open mic and talk focused on mental health and healing.',
      imageUrl: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&h=500&fit=crop&auto=format',
      category: 'Awareness',
      tags: ['mental health', 'awareness', 'healing', 'open mic', 'storytelling'],
      organizer: heartsTogether._id,
      date: new Date('2026-05-25T17:00:00'),
      time: '05:00 PM',
      location: { name: 'The Blue Door Cafe, Bandra, Mumbai', coordinates: { lat: 19.0596, lng: 72.8295 } },
      ageGroup: '15+',
      ticketPrice: 0,
      capacity: 60,
      spotsLeft: 18,
      participantCount: 42,
      isHighlighted: false,
      isFeatured: false,
    },
    {
      title: 'Fundraising Gala for Clean Water Wells',
      description: 'Join us for a beautiful evening of music, art, and generosity. All proceeds go towards building clean water wells in 5 drought-affected villages in Rajasthan. Tables available for groups of 4–8.',
      shortDescription: 'Gala fundraiser to build clean water wells in rural India.',
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=500&fit=crop&auto=format',
      category: 'Donation',
      tags: ['fundraiser', 'water', 'rural', 'gala', 'charity'],
      organizer: mindfulSouls._id,
      date: new Date('2026-06-14T18:00:00'),
      time: '06:00 PM',
      location: { name: 'The Grand Hyatt, Pune', coordinates: { lat: 18.5543, lng: 73.9131 } },
      ageGroup: '18+',
      ticketPrice: 500,
      capacity: 120,
      spotsLeft: 67,
      participantCount: 53,
      isHighlighted: true,
      isFeatured: true,
    },
  ]);
  console.log(`✅ Created ${events.length} events`);

  // Update org event refs
  await Organization.findByIdAndUpdate(greenEarth._id, { $push: { events: { $each: [events[0]._id, events[1]._id] } } });
  await Organization.findByIdAndUpdate(heartsTogether._id, { $push: { events: { $each: [events[2]._id, events[4]._id] } } });
  await Organization.findByIdAndUpdate(mindfulSouls._id, { $push: { events: { $each: [events[3]._id, events[5]._id] } } });

  // --- SAMPLE USER ---
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  const user = await User.create({
    fullName: 'Alex Rivera',
    email: 'alex@example.com',
    passwordHash,
    bio: 'Passionate volunteer and environmental advocate. Believe small actions create big change 🌿',
    interests: ['Environment', 'Social', 'Cleanliness'],
    profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    totalEventsAttended: 2,
    totalHoursVolunteered: 8,
    totalDonated: 75,
    badges: [badges[0]._id, badges[2]._id], // First Step + Generous Heart
  });

  // Registration for Alex
  const reg = await Registration.create({
    user: user._id,
    event: events[0]._id,
    numberOfPeople: 1,
    emergencyContactName: 'Maria Rivera',
    emergencyContactPhone: '+91-9876543210',
    status: 'attended',
  });

  // Donation by Alex
  const donation = await Donation.create({
    donor: user._id,
    organization: greenEarth._id,
    amount: 75,
    currency: 'USD',
    paymentMethod: 'card',
    transactionId: 'txn_mock_seed_001',
    donorEmail: 'alex@example.com',
    message: 'Keep planting! 🌱',
    status: 'completed',
  });

  await User.findByIdAndUpdate(user._id, {
    $push: { registeredEvents: reg._id, donationHistory: donation._id },
  });

  // Admin user
  await User.create({
    fullName: 'NGO Admin',
    email: 'admin@ngoconnect.com',
    passwordHash: await bcrypt.hash('admin123', salt),
    isAdmin: true,
    bio: 'Platform administrator.',
  });

  console.log(`✅ Created sample user: alex@example.com (password: password123)`);
  console.log(`✅ Created admin user: admin@ngoconnect.com (password: admin123)`);

  console.log('\n🎉 Database seeded successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Organizations: 3');
  console.log('  Events:        6');
  console.log('  Badges:        6');
  console.log('  Users:         2 (alex + admin)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
