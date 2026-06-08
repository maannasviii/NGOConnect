import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// ── Import models ─────────────────────────────────────────────────────────────
// Adjust paths if your structure differs
import User         from '../src/models/User.js';
import Organization from '../src/models/Organization.js';
import Event        from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import Donation     from '../src/models/Donation.js';
import Badge        from '../src/models/Badge.js';
import Notification from '../src/models/Notification.js';

const MONGO_URI = process.env.MONGO_URI;

// ── City coordinates ──────────────────────────────────────────────────────────
const CITIES = {
  Chennai:   { lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
  Bengaluru: { lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  Hyderabad: { lat: 17.3850, lng: 78.4867, state: 'Telangana' },
  Mumbai:    { lat: 19.0760, lng: 72.8777, state: 'Maharashtra' },
  Delhi:     { lat: 28.6139, lng: 77.2090, state: 'Delhi' },
  Pune:      { lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  Kolkata:   { lat: 22.5726, lng: 88.3639, state: 'West Bengal' },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const jitter = (base, range = 0.05) => base + (Math.random() - 0.5) * range * 2;
const pick   = (arr) => arr[Math.floor(Math.random() * arr.length)];
const range  = (n) => Array.from({ length: n }, (_, i) => i);
const futureDate = (daysFromNow) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d;
};
const pastDate = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d;
};

// ── Organisations ─────────────────────────────────────────────────────────────
const ORG_DATA = [
  { name: 'Green Earth India', slug: 'green-earth-india', founderName: 'Arjun Mehta', mission: 'Restoring ecosystems one tree at a time', category: ['Environment'], city: 'Chennai', isVerified: true },
  { name: 'Paani Foundation', slug: 'paani-foundation', founderName: 'Nandita Rao', mission: 'Water conservation for future generations', category: ['Environment', 'Awareness'], city: 'Pune', isVerified: true },
  { name: 'Smile Foundation', slug: 'smile-foundation', founderName: 'Priya Sharma', mission: 'Education and welfare for underprivileged children', category: ['Social'], city: 'Delhi', isVerified: true },
  { name: 'CRY India', slug: 'cry-india', founderName: 'Rippan Kapur', mission: "Protecting children's rights across India", category: ['Social', 'Awareness'], city: 'Mumbai', isVerified: true },
  { name: 'Swachh Nagar', slug: 'swachh-nagar', founderName: 'Vikram Iyer', mission: 'Making Indian cities cleaner every day', category: ['Cleanliness'], city: 'Bengaluru', isVerified: true },
  { name: 'Hyderabad Cares', slug: 'hyderabad-cares', founderName: 'Padma Reddy', mission: 'Community welfare in the city of Nizams', category: ['Social', 'Donation'], city: 'Hyderabad', isVerified: true },
  { name: 'Clean Chennai', slug: 'clean-chennai', founderName: 'Senthil Kumar', mission: 'Beach and lake restoration in Chennai', category: ['Cleanliness', 'Environment'], city: 'Chennai', isVerified: false },
  { name: 'Asha Kiran Trust', slug: 'asha-kiran-trust', founderName: 'Meera Pillai', mission: 'Hope and support for elderly citizens', category: ['Social', 'Donation'], city: 'Kolkata', isVerified: true },
  { name: 'Digital Literacy India', slug: 'digital-literacy-india', founderName: 'Rahul Gupta', mission: 'Bridging the digital divide in rural India', category: ['Awareness'], city: 'Delhi', isVerified: true },
  { name: 'Mumbai Green Warriors', slug: 'mumbai-green-warriors', founderName: 'Anjali Patil', mission: 'Urban greening and mangrove restoration', category: ['Environment'], city: 'Mumbai', isVerified: false },
];

// ── Event templates ───────────────────────────────────────────────────────────
const EVENT_TEMPLATES = [
  // Environment
  { title: 'Marina Beach Cleanup Drive', category: 'Environment', description: 'Join us to clean Marina Beach and restore it to its natural glory. Bring gloves and enthusiasm!', duration: 4 },
  { title: 'Tree Plantation Drive — Cubbon Park', category: 'Environment', description: 'Help us plant 500 saplings in Cubbon Park. All equipment provided.', duration: 6 },
  { title: 'Lake Restoration Workshop', category: 'Environment', description: 'Learn about urban lake ecosystems and participate in hands-on restoration activities.', duration: 5 },
  { title: 'Mangrove Plantation — Versova', category: 'Environment', description: 'Restore mangroves along the Mumbai coastline. One of the most impactful volunteer activities!', duration: 5 },
  { title: 'Rainwater Harvesting Awareness Walk', category: 'Environment', description: 'A community walk to spread awareness about rainwater harvesting techniques.', duration: 3 },
  { title: 'Urban Composting Workshop', category: 'Environment', description: 'Learn how to compost kitchen waste at home. Practical demonstration included.', duration: 2 },
  { title: 'River Thames Cleanup — Yamuna Edition', category: 'Environment', description: 'Join hundreds of volunteers to clean the banks of the Yamuna River.', duration: 6 },
  { title: 'Green Roof Initiative Workshop', category: 'Environment', description: 'Discover how green roofs can transform urban buildings and reduce heat.', duration: 3 },
  // Social
  { title: 'Orphanage Visit & Fun Day', category: 'Social', description: 'Spend a joyful day with children at our partner orphanage. Bring smiles and snacks!', duration: 4 },
  { title: 'Old Age Home Interaction Program', category: 'Social', description: 'Spend quality time with senior citizens. Activities include music, storytelling, and games.', duration: 3 },
  { title: 'Free Health Camp — Dharavi', category: 'Social', description: 'Volunteer at our free health screening camp for underprivileged communities.', duration: 8 },
  { title: 'School Stationery Distribution Drive', category: 'Social', description: 'Help distribute school supplies to children in government schools.', duration: 4 },
  { title: 'Skill Development Workshop for Youth', category: 'Social', description: 'Teach vocational skills to unemployed youth in urban slums.', duration: 6 },
  { title: 'Women Empowerment Seminar', category: 'Social', description: 'A seminar on financial literacy and entrepreneurship for women in need.', duration: 4 },
  // Cleanliness
  { title: 'Neighbourhood Cleanliness Drive', category: 'Cleanliness', description: 'Rally your neighbourhood for a comprehensive cleanliness and beautification drive.', duration: 3 },
  { title: 'Plastic-Free Market Campaign', category: 'Cleanliness', description: 'Visit local markets and distribute cloth bags. Help transition away from single-use plastic.', duration: 4 },
  { title: 'School Toilet Renovation & Hygiene Drive', category: 'Cleanliness', description: 'Volunteer to renovate school toilets and educate students on hygiene.', duration: 5 },
  { title: 'Juhu Beach Mega Cleanup', category: 'Cleanliness', description: 'The biggest annual beach cleanup event — thousands of volunteers expected.', duration: 6 },
  // Awareness
  { title: 'Mental Health Awareness Walk', category: 'Awareness', description: 'Walk with us to break the stigma around mental health. Every step counts.', duration: 2 },
  { title: 'Digital Safety Workshop for Children', category: 'Awareness', description: 'Teach children about online safety and responsible internet use.', duration: 3 },
  { title: 'Blood Donation Camp', category: 'Awareness', description: 'Organise and participate in our life-saving blood donation camp.', duration: 6 },
  { title: 'Voter Awareness Campaign', category: 'Awareness', description: 'Help register new voters and spread awareness about the importance of voting.', duration: 4 },
  { title: 'Nutrition Awareness Drive — Schools', category: 'Awareness', description: 'Educate school children about balanced nutrition and healthy eating habits.', duration: 3 },
  // Donation
  { title: 'Flood Relief Material Collection', category: 'Donation', description: 'Help collect and sort relief materials for flood-affected families.', duration: 5 },
  { title: 'Hunger Relief Food Drive', category: 'Donation', description: 'Collect and distribute food packets to homeless and underprivileged communities.', duration: 4 },
];

const INTERESTS = ['Environment', 'Social', 'Cleanliness', 'Awareness', 'Donation'];
const FIRST_NAMES = ['Aarav', 'Ananya', 'Arjun', 'Diya', 'Ishaan', 'Kavya', 'Kiran', 'Meera', 'Neha', 'Pranav', 'Priya', 'Rahul', 'Riya', 'Rohan', 'Sakshi', 'Sanya', 'Shreya', 'Sid', 'Tanvi', 'Vikram', 'Vivaan', 'Zoya', 'Aditya', 'Bhavna', 'Chetan', 'Deepa', 'Esha', 'Farhan', 'Gaurav', 'Harini'];
const LAST_NAMES  = ['Sharma', 'Patel', 'Kumar', 'Singh', 'Mehta', 'Iyer', 'Rao', 'Nair', 'Joshi', 'Gupta', 'Reddy', 'Pillai', 'Menon', 'Shah', 'Bose', 'Das', 'Verma', 'Pandey', 'Tiwari', 'Mishra'];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Organization.deleteMany({}),
    Event.deleteMany({}),
    Registration.deleteMany({}),
    Donation.deleteMany({}),
    Badge.deleteMany({}),
    Notification.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  // ── Badges ───────────────────────────────────────────────────────────────────
  const badges = await Badge.insertMany([
    { name: 'First Step',           description: 'Attended your first event',        iconUrl: '🌱', criteria: { type: 'events_attended',   threshold: 1 } },
    { name: 'Earth Guardian',       description: '5 environment events attended',     iconUrl: '🌍', criteria: { type: 'category_specific',  threshold: 5,  category: 'Environment' } },
    { name: 'Clean Warrior',        description: '3 cleanliness events attended',     iconUrl: '🧹', criteria: { type: 'category_specific',  threshold: 3,  category: 'Cleanliness' } },
    { name: 'Awareness Ambassador', description: '3 awareness events attended',       iconUrl: '📢', criteria: { type: 'category_specific',  threshold: 3,  category: 'Awareness' } },
    { name: 'Community Champion',   description: '10 events attended overall',        iconUrl: '🏆', criteria: { type: 'events_attended',   threshold: 10 } },
    { name: 'Generous Heart',       description: 'Made your first donation',          iconUrl: '💝', criteria: { type: 'donations_made',     threshold: 1 } },
    { name: '10 Hours',             description: 'Volunteered for 10 hours',          iconUrl: '⏱️', criteria: { type: 'hours_volunteered', threshold: 10 } },
    { name: '25 Hours',             description: 'Volunteered for 25 hours',          iconUrl: '⌚', criteria: { type: 'hours_volunteered', threshold: 25 } },
    { name: '50 Hours',             description: 'Volunteered for 50 hours',          iconUrl: '🕐', criteria: { type: 'hours_volunteered', threshold: 50 } },
    { name: 'Top Donor',            description: 'Donated over ₹10,000 in total',     iconUrl: '💰', criteria: { type: 'total_donated',     threshold: 10000 } },
    { name: 'Green Champion',       description: '10 environment events attended',    iconUrl: '🌳', criteria: { type: 'category_specific',  threshold: 10, category: 'Environment' } },
    { name: 'Community Hero',       description: '25 events attended overall',        iconUrl: '🦸', criteria: { type: 'events_attended',   threshold: 25 } },
  ]);
  console.log(`✅ Created ${badges.length} badges`);

  // ── Super Admin ───────────────────────────────────────────────────────────────
  const adminUser = await User.create({
    fullName: 'Super Admin',
    email: 'admin@ngoconnect.com',
    passwordHash: 'Admin@1234',
    role: 'admin',
    bio: 'Platform administrator for NGO Connect',
  });
  console.log('✅ Created Super Admin — admin@ngoconnect.com / Admin@1234');

  // ── Organisations ─────────────────────────────────────────────────────────────
  const orgs = await Organization.insertMany(
    ORG_DATA.map((o) => {
      const city = CITIES[o.city] || CITIES.Chennai;
      return {
        name: o.name,
        slug: o.slug,
        founderName: o.founderName,
        mission: o.mission,
        description: `${o.name} is a dedicated non-profit organisation working towards ${o.mission.toLowerCase()}. Founded by ${o.founderName}, we have been making a positive impact across communities in India.`,
        category: o.category,
        isVerified: o.isVerified,
        contactEmail: `contact@${o.slug}.org`,
        website: `https://www.${o.slug}.org`,
        location: `${o.city}, ${Object.values(CITIES).find((c) => c.lat === city.lat)?.state || 'India'}`,
        pastActivities: [
          { title: 'Annual Volunteer Day 2024', description: '500+ volunteers participated across 5 cities', date: pastDate(180) },
          { title: 'Impact Report 2023', description: 'Reached over 10,000 beneficiaries last year', date: pastDate(365) },
        ],
      };
    })
  );
  console.log(`✅ Created ${orgs.length} organisations`);

  // ── NGO user accounts (one per org) ──────────────────────────────────────────
  for (const org of orgs) {
    await User.create({
      fullName: `${org.name} Admin`,
      email: `ngo.${org.slug.replace(/-/g, '')}@ngoconnect.com`,
      passwordHash: 'Ngo@1234',
      role: 'ngo',
      linkedOrganization: org._id,
    });
  }
  console.log(`✅ Created ${orgs.length} NGO accounts (password: Ngo@1234)`);

  // ── Regular volunteers (50) ───────────────────────────────────────────────────
  const userPasswordHash = await bcrypt.hash('User@1234', 12);
  const volunteerData = range(50).map((i) => {
    const first = pick(FIRST_NAMES);
    const last  = pick(LAST_NAMES);
    const eventCount = Math.floor(Math.random() * 20);
    const hours      = eventCount * (2 + Math.floor(Math.random() * 4));
    const donated    = Math.floor(Math.random() * 5000);
    const earnedBadges = badges.slice(0, Math.min(eventCount > 0 ? 1 : 0, 3)).map((b) => b._id);
    return {
      fullName: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@example.com`,
      passwordHash: userPasswordHash,
      role: 'user',
      bio: `Passionate volunteer from ${pick(Object.keys(CITIES))}.`,
      interests: [pick(INTERESTS), pick(INTERESTS)].filter((v, i, a) => a.indexOf(v) === i),
      skills: pick([['Teaching', 'Communication'], ['Photography', 'Social Media'], ['First Aid', 'Healthcare'], ['Driving', 'Logistics'], ['Coding', 'Design']]),
      availability: pick(['Weekends', 'Weekdays', 'Evenings', 'Flexible']),
      totalEventsAttended:   eventCount,
      totalHoursVolunteered: hours,
      totalDonated:          donated,
      badges:                earnedBadges,
    };
  });
  const volunteers = await User.insertMany(volunteerData);
  console.log(`✅ Created ${volunteers.length} volunteers`);

  // ── Events (100+) ─────────────────────────────────────────────────────────────
  const eventData = [];
  const cities    = Object.entries(CITIES);

  // Generate ~4 events per template spread across cities + dates
  for (const template of EVENT_TEMPLATES) {
    const count = 4 + Math.floor(Math.random() * 2); // 4-5 per template
    for (let i = 0; i < count; i++) {
      const [cityName, coords]  = pick(cities);
      const org  = pick(orgs.filter((o) => o.category.includes(template.category)) || orgs);
      const days = Math.random() > 0.1
        ? Math.floor(Math.random() * 60) + 1     // future: 1-60 days
        : -(Math.floor(Math.random() * 10) + 1); // past: 1-10 days ago
      const isFuture     = days > 0;
      const capacity     = 20 + Math.floor(Math.random() * 80);
      const participants = isFuture ? Math.floor(Math.random() * (capacity * 0.6)) : capacity - Math.floor(Math.random() * 5);

      eventData.push({
        title:            `${template.title} — ${cityName}`,
        description:      template.description,
        category:         template.category,
        organizer:        org._id,
        date:             days > 0 ? futureDate(days) : pastDate(-days),
        time:             pick(['08:00 AM', '09:00 AM', '10:00 AM', '02:00 PM', '06:00 AM']),
        duration:         template.duration,
        location: {
          name:       `${pick(['Central Park', 'Community Hall', 'Town Square', 'Main Ground', 'Cultural Centre'])} — ${cityName}`,
          address:    `${Math.floor(Math.random() * 200) + 1} ${pick(['MG Road', 'Park Street', 'Gandhi Nagar', 'Lake View', 'Main Road'])}, ${cityName}`,
          city:       cityName,
          state:      coords.state,
          postalCode: String(600000 + Math.floor(Math.random() * 99999)),
          lat:        jitter(coords.lat, 0.04),
          lng:        jitter(coords.lng, 0.04),
        },
        capacity,
        spotsLeft:        Math.max(0, capacity - participants),
        participantCount: participants,
        ageGroup:         pick(['All Ages', '18+', '16+', 'Families Welcome']),
        ticketPrice:      pick([0, 0, 0, 50, 100, 200]), // most are free
        isHighlighted:    Math.random() > 0.8,
        isFeatured:       Math.random() > 0.85,
        imageUrl:         '',
      });
    }
  }

  const events = await Event.insertMany(eventData);
  console.log(`✅ Created ${events.length} events`);

  // ── Registrations (realistic history for volunteers) ──────────────────────────
  const pastEvents   = events.filter((e) => new Date(e.date) < new Date());
  const futureEvents = events.filter((e) => new Date(e.date) >= new Date());
  let regCount = 0;

  for (const vol of volunteers.slice(0, 30)) { // First 30 volunteers have history
    const attended = Math.min(vol.totalEventsAttended, pastEvents.length);
    const pickedEvents = pastEvents.sort(() => Math.random() - 0.5).slice(0, attended);
    for (const evt of pickedEvents) {
      try {
        await Registration.create({
          user: vol._id,
          event: evt._id,
          status: 'attended',
          numberOfPeople: 1,
          emergencyContactName: 'Family Member',
          emergencyContactPhone: '9876543210',
        });
        regCount++;
      } catch {}
    }
    // Some future registrations
    const futureRegs = futureEvents.sort(() => Math.random() - 0.5).slice(0, Math.floor(Math.random() * 3));
    for (const evt of futureRegs) {
      try {
        await Registration.create({
          user: vol._id,
          event: evt._id,
          status: pick(['pending', 'confirmed']),
          numberOfPeople: 1,
          emergencyContactName: 'Family Member',
          emergencyContactPhone: '9876543210',
        });
        regCount++;
      } catch {}
    }
  }
  console.log(`✅ Created ${regCount} registrations`);

  // ── Donations ─────────────────────────────────────────────────────────────────
  const donationAmounts = [100, 200, 500, 1000, 2000, 5000];
  let donCount = 0;
  for (const vol of volunteers.slice(0, 25)) {
    if (vol.totalDonated > 0) {
      const org = pick(orgs);
      await Donation.create({
        donor:          vol._id,
        organization:   org._id,
        amount:         pick(donationAmounts),
        currency:       'INR',
        paymentMethod:  pick(['card', 'digital_wallet']),
        transactionId:  `TXN${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        status:         'completed',
      });
      donCount++;
    }
  }
  console.log(`✅ Created ${donCount} donations`);

  // ── Notifications for first 10 volunteers ─────────────────────────────────────
  const notifData = [];
  for (const vol of volunteers.slice(0, 10)) {
    notifData.push(
      { recipient: vol._id, title: '🎉 Welcome to NGO Connect!', message: "You've taken your first step toward making a difference. Explore events near you!", type: 'general', read: false },
      { recipient: vol._id, title: '🌿 New events in your area', message: 'Several new volunteering opportunities have been added near you this week.', type: 'event_reminder', read: false }
    );
    if (vol.badges?.length > 0) {
      notifData.push({ recipient: vol._id, title: '🏅 Badge Earned!', message: "You've earned your first badge — First Step. Keep going!", type: 'badge_earned', read: true });
    }
  }
  await Notification.insertMany(notifData);
  console.log(`✅ Created ${notifData.length} notifications`);

  // ── Summary ───────────────────────────────────────────────────────────────────
  console.log('\n🌿 ─────────────────────────────────────────');
  console.log('   NGO Connect Seed Complete!');
  console.log('─────────────────────────────────────────────');
  console.log(`   👑 Admin:     admin@ngoconnect.com / Admin@1234`);
  console.log(`   🏢 NGO login: ngo.<orgslug>@ngoconnect.com / Ngo@1234`);
  console.log(`   👤 Users:     <name><n>@example.com / User@1234`);
  console.log(`   📦 Orgs:      ${orgs.length}`);
  console.log(`   🎪 Events:    ${events.length}`);
  console.log(`   👥 Volunteers:${volunteers.length}`);
  console.log(`   📋 Regs:      ${regCount}`);
  console.log('─────────────────────────────────────────────\n');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});