import User from '../models/User.js';
import Friendship from '../models/Friendship.js';
import Registration from '../models/Registration.js';
import Badge from '../models/Badge.js';

// Get leaderboard with new Impact Score formula
export const getLeaderboard = async (req, res, next) => {
  try {
    const { city } = req.query;
    const filter = { role: 'user' };
    if (city) {
      // Search by either city or fullName (case insensitive)
      filter.$or = [
        { city: new RegExp(`^${city}$`, 'i') },
        { fullName: new RegExp(city, 'i') }
      ];
    }

    const users = await User.find(filter)
      .populate('badges', 'name emoji iconUrl')
      .lean();

    // Calculate Impact Score
    // Formula: (Hours * 10) + (Events * 5) + (Donations * 0.5)
    const rankedUsers = users.map(u => {
      const hours = u.totalHoursVolunteered || 0;
      const events = u.totalEventsAttended || 0;
      const donations = u.totalDonated || 0;
      const impactScore = (hours * 10) + (events * 5) + (donations * 0.5);

      // Level
      let level = '🌱 Seedling';
      if (impactScore >= 500) level = '🌲 Forest';
      else if (impactScore >= 200) level = '🌳 Tree';
      else if (impactScore >= 50) level = '🌿 Sprout';

      return {
        ...u,
        impactScore,
        level,
      };
    }).sort((a, b) => b.impactScore - a.impactScore);

    // Assign ranks
    rankedUsers.forEach((u, i) => u.rank = i + 1);

    res.json({ success: true, leaderboard: rankedUsers.slice(0, 50) });
  } catch (err) {
    next(err);
  }
};

// Send friend request
export const sendFriendRequest = async (req, res, next) => {
  try {
    const { id } = req.params; // ID of the user to friend
    const requesterId = req.user._id;

    if (id === requesterId.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot friend yourself' });
    }

    const targetUser = await User.findById(id);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

    // Check if already friends or requested
    const existing = await Friendship.findOne({
      $or: [
        { requester: requesterId, recipient: id },
        { requester: id, recipient: requesterId },
      ]
    });

    if (existing) {
      return res.status(400).json({ success: false, message: `Friendship status is already: ${existing.status}` });
    }

    const friendship = await Friendship.create({
      requester: requesterId,
      recipient: id,
      status: 'pending'
    });

    res.status(201).json({ success: true, message: 'Friend request sent', friendship });
  } catch (err) {
    next(err);
  }
};

// Accept friend request
export const acceptFriendRequest = async (req, res, next) => {
  try {
    const { id } = req.params; // ID of the requester
    const recipientId = req.user._id;

    const friendship = await Friendship.findOneAndUpdate(
      { requester: id, recipient: recipientId, status: 'pending' },
      { status: 'accepted' },
      { new: true }
    );

    if (!friendship) {
      return res.status(404).json({ success: false, message: 'Friend request not found or already processed' });
    }

    res.json({ success: true, message: 'Friend request accepted', friendship });
  } catch (err) {
    next(err);
  }
};

// Reject friend request
export const rejectFriendRequest = async (req, res, next) => {
  try {
    const { id } = req.params; // ID of the requester
    const recipientId = req.user._id;

    const friendship = await Friendship.findOneAndDelete({
      requester: id,
      recipient: recipientId,
      status: 'pending'
    });

    if (!friendship) {
      return res.status(404).json({ success: false, message: 'Friend request not found or already processed' });
    }

    res.json({ success: true, message: 'Friend request rejected' });
  } catch (err) {
    next(err);
  }
};

// Get friends and requests
export const getFriendsList = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const friendships = await Friendship.find({
      $or: [{ requester: userId }, { recipient: userId }]
    }).populate('requester recipient', 'fullName profileImage city');

    const friends = [];
    const pendingSent = [];
    const pendingReceived = [];

    friendships.forEach(f => {
      const isRequester = f.requester._id.toString() === userId.toString();
      const otherUser = isRequester ? f.recipient : f.requester;

      if (f.status === 'accepted') {
        friends.push(otherUser);
      } else if (f.status === 'pending') {
        if (isRequester) pendingSent.push(otherUser);
        else pendingReceived.push(otherUser);
      }
    });

    res.json({
      success: true,
      friends,
      pendingSent,
      pendingReceived
    });
  } catch (err) {
    next(err);
  }
};

// Get friends activity feed (recent event registrations)
export const getFriendsActivity = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const friendships = await Friendship.find({
      $or: [{ requester: userId }, { recipient: userId }],
      status: 'accepted'
    });

    const friendIds = friendships.map(f => 
      f.requester.toString() === userId.toString() ? f.recipient : f.requester
    );

    // Get recent registrations by friends
    const recentRegs = await Registration.find({ user: { $in: friendIds } })
      .populate('user', 'fullName profileImage')
      .populate('event', 'title startDate')
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const activity = recentRegs.map(r => ({
      _id: r._id,
      user: r.user,
      action: 'registered for',
      target: r.event.title,
      date: r.createdAt,
      type: 'event'
    }));

    res.json({ success: true, activity });
  } catch (err) {
    next(err);
  }
};
