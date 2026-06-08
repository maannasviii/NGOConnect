import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import { createNotification } from './notification.controller.js';

// ─── GET /api/messages/conversations ─────────────────────────────────────────
// Get all conversations for the logged-in user
export const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'fullName profileImage')
      .sort({ lastMessageAt: -1 })
      .lean();

    // Attach unread count for current user to each conversation
    const result = conversations.map((conv) => ({
      ...conv,
      unreadCount: conv.unreadCounts?.[req.user._id.toString()] || 0,
      // The "other" participant (for DM display)
      otherParticipant: conv.participants.find(
        (p) => p._id.toString() !== req.user._id.toString()
      ),
    }));

    res.json({ success: true, count: result.length, conversations: result });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/messages/conversations ────────────────────────────────────────
// Start or get existing conversation with another user
export const getOrCreateConversation = async (req, res, next) => {
  try {
    const { participantId } = req.body;

    if (!participantId) {
      return res.status(400).json({ success: false, message: 'participantId is required' });
    }

    if (participantId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot message yourself' });
    }

    // Check if conversation already exists between these two users
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, participantId] },
    }).populate('participants', 'fullName profileImage');

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, participantId],
      });
      conversation = await conversation.populate('participants', 'fullName profileImage');
    }

    res.json({ success: true, conversation });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/messages/conversations/:conversationId ─────────────────────────
// Get message history for a conversation (paginated)
export const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 30;
    const skip = (page - 1) * limit;

    // Verify user is a participant
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    const [messages, total] = await Promise.all([
      Message.find({ conversation: conversationId })
        .populate('sender', 'fullName profileImage')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Message.countDocuments({ conversation: conversationId }),
    ]);

    // Mark unread messages as read
    await Message.updateMany(
      { conversation: conversationId, sender: { $ne: req.user._id }, read: false },
      { read: true, readAt: new Date() }
    );

    // Reset unread count for this user in conversation
    await Conversation.findByIdAndUpdate(conversationId, {
      $set: { [`unreadCounts.${req.user._id}`]: 0 },
    });

    res.json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      messages: messages.reverse(), // Return in chronological order
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/messages/conversations/:conversationId/messages ────────────────
// Send a message in a conversation
export const sendMessage = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const { content } = req.body;

    if (!content?.trim()) {
      return res.status(400).json({ success: false, message: 'Message content is required' });
    }

    // Verify user is a participant
    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user._id,
    }).populate('participants', 'fullName profileImage');

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    // Create the message
    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      content: content.trim(),
    });

    const populatedMessage = await message.populate('sender', 'fullName profileImage');

    // Update conversation's last message info
    const otherParticipants = conversation.participants.filter(
      (p) => p._id.toString() !== req.user._id.toString()
    );

    const unreadUpdate = {};
    otherParticipants.forEach((p) => {
      const currentCount = conversation.unreadCounts?.get(p._id.toString()) || 0;
      unreadUpdate[`unreadCounts.${p._id}`] = currentCount + 1;
    });

   await Conversation.findByIdAndUpdate(conversationId, {
  $set: {
    lastMessage: message._id,
    lastMessageText: content.trim().substring(0, 100),
    lastMessageAt: new Date(),
    ...unreadUpdate,
  },
});
    // Send notification to other participants
    for (const participant of otherParticipants) {
      await createNotification({
        recipient: participant._id,
        title: `💬 New message from ${req.user.fullName}`,
        message: content.trim().substring(0, 80),
        type: 'new_message',
        refModel: 'Conversation',
        refId: conversationId,
      });
    }

    res.status(201).json({ success: true, message: populatedMessage });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/messages/unread-count ──────────────────────────────────────────
// Total unread message count across all conversations
export const getTotalUnreadCount = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id }).lean();
    const total = conversations.reduce((sum, conv) => {
      return sum + (conv.unreadCounts?.[req.user._id.toString()] || 0);
    }, 0);
    res.json({ success: true, count: total });
  } catch (err) {
    next(err);
  }
};