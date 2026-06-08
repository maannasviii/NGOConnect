import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Organization from '../models/Organization.js';

const generateToken = (user) =>
  jwt.sign(
    { userId: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// ─── POST /api/auth/signup ────────────────────────────────────────────────────
export const signup = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    // Public signup always creates a 'user' role account.
    // NGO and admin accounts are created by the Super Admin only.
    const user = await User.create({ fullName, email, passwordHash: password, role: 'user' });
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        joinedAt: user.joinedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/register-ngo ──────────────────────────────────────────────
export const registerNgo = async (req, res, next) => {
  try {
    const { orgName, mission, fullName, email, password } = req.body;
    if (!orgName || !fullName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Required fields are missing' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    // Create the organization with isVerified: false
    const orgSlug = orgName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const organization = await Organization.create({
      name: orgName,
      slug: orgSlug,
      mission: mission || '',
      founderName: fullName,
      isVerified: false,
    });

    // Create the NGO admin user linked to the organization
    await User.create({
      fullName,
      email,
      passwordHash: password,
      role: 'ngo',
      linkedOrganization: organization._id,
    });

    res.status(201).json({
      success: true,
      message: 'NGO registered successfully and is pending admin approval.',
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).populate('linkedOrganization', 'name slug logoUrl isVerified');
    
    // ── DEBUG LOGGING (remove after fixing) ──
    console.log('[LOGIN DEBUG] Email received:', JSON.stringify(email));
    console.log('[LOGIN DEBUG] Password received:', JSON.stringify(password));
    console.log('[LOGIN DEBUG] User found:', !!user);
    if (user) {
      console.log('[LOGIN DEBUG] User email in DB:', user.email);
      console.log('[LOGIN DEBUG] User role:', user.role);
      console.log('[LOGIN DEBUG] PasswordHash exists:', !!user.passwordHash);
      console.log('[LOGIN DEBUG] PasswordHash is bcrypt:', user.passwordHash?.startsWith('$2'));
      const passwordMatch = await user.matchPassword(password);
      console.log('[LOGIN DEBUG] matchPassword result:', passwordMatch);
      if (!passwordMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
    } else {
      console.log('[LOGIN DEBUG] No user found with that email!');
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if NGO is verified
    if (user.role === 'ngo') {
      if (!user.linkedOrganization || !user.linkedOrganization.isVerified) {
        return res.status(403).json({ success: false, message: 'Your NGO account is pending approval by the super admin.' });
      }
    }

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        linkedOrganization: user.linkedOrganization,
        totalEventsAttended: user.totalEventsAttended,
        totalHoursVolunteered: user.totalHoursVolunteered,
        totalDonated: user.totalDonated,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('linkedOrganization', 'name slug logoUrl isVerified')
      .populate('badges');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
export const logout = async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};