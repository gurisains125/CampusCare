const Storage = require('../services/storage');

// @desc    Get active announcements
// @route   GET /api/announcements
exports.getAnnouncements = async (req, res) => {
  try {
    const announcements = await Storage.getAnnouncements();
    res.status(200).json({ success: true, count: announcements.length, data: announcements });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Create announcement
// @route   POST /api/announcements
exports.createAnnouncement = async (req, res) => {
  try {
    const { title, content, category, authorId } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, error: 'Title and content are required' });
    }

    const announcement = await Storage.createAnnouncement({
      title,
      content,
      category: category || 'Maintenance',
      authorId: authorId || 8
    });

    res.status(201).json({ success: true, data: announcement });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
