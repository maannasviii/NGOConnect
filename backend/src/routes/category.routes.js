import express from 'express';
import Event from '../models/Event.js';

const router = express.Router();

const CATEGORIES = [
  { name: 'Environment', icon: '🌿', description: 'Protect our planet through tree planting, conservation, and eco-drives.' },
  { name: 'Social', icon: '🤝', description: 'Build stronger communities through social welfare and outreach.' },
  { name: 'Cleanliness', icon: '✨', description: 'Keep our cities and nature clean through organized drives.' },
  { name: 'Awareness', icon: '💡', description: 'Spread knowledge and awareness about critical social issues.' },
  { name: 'Donation', icon: '💝', description: 'Support NGOs directly through monetary contributions.' },
];

// GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const categoriesWithCounts = await Promise.all(
      CATEGORIES.map(async (cat) => {
        const eventCount = await Event.countDocuments({ category: cat.name });
        return { ...cat, eventCount };
      })
    );
    res.status(200).json({ success: true, categories: categoriesWithCounts });
  } catch (error) {
    next(error);
  }
});

// GET /api/categories/:name
router.get('/:name', async (req, res, next) => {
  try {
    const cat = CATEGORIES.find(
      (c) => c.name.toLowerCase() === req.params.name.toLowerCase()
    );
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found' });

    const events = await Event.find({ category: cat.name })
      .populate('organizer', 'name logoUrl')
      .sort({ date: 1 });

    res.status(200).json({ success: true, category: { ...cat, eventCount: events.length, events } });
  } catch (error) {
    next(error);
  }
});

export default router;
