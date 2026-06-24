const mongoose = require('mongoose');

const AnnouncementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide announcement title'],
      trim: true
    },
    content: {
      type: String,
      required: [true, 'Please provide announcement content'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Maintenance', 'Urgent Notice', 'Facility Update', 'Advisory'],
      default: 'Maintenance'
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Announcement', AnnouncementSchema);
