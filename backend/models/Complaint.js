const mongoose = require('mongoose');

const TimelineEventSchema = new mongoose.Schema({
  status: {
    type: String,
    required: true
  },
  note: {
    type: String
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const RatingSchema = new mongoose.Schema({
  score: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  feedback: {
    type: String
  },
  ratedAt: {
    type: Date,
    default: Date.now
  }
});

const ComplaintSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      unique: true,
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a detailed description'],
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Hostel & Mess',
        'Campus WiFi & IT',
        'Academic & Exams',
        'Infrastructure & Maintenance',
        'Anti-Ragging & Harassment',
        'Canteen & Food',
        'Library & Lab',
        'Transport & Bus',
        'Administration'
      ]
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium'
    },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Submitted'
    },
    location: {
      type: String,
      required: [true, 'Please specify the exact location']
    },
    isAnonymous: {
      type: Boolean,
      default: false
    },
    isPublic: {
      type: Boolean,
      default: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    department: {
      type: String,
      required: true
    },
    attachmentUrl: {
      type: String,
      default: null
    },
    slaHours: {
      type: Number,
      default: 48
    },
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    upvotesCount: {
      type: Number,
      default: 0
    },
    timeline: [TimelineEventSchema],
    resolutionNote: {
      type: String,
      default: null
    },
    resolvedAt: {
      type: Date,
      default: null
    },
    rating: RatingSchema
  },
  {
    timestamps: true
  }
);

// Pre-save hook to calculate SLA hours based on priority
ComplaintSchema.pre('validate', function (next) {
  if (this.isModified('priority') || !this.slaHours) {
    switch (this.priority) {
      case 'Critical':
        this.slaHours = 12;
        break;
      case 'High':
        this.slaHours = 24;
        break;
      case 'Medium':
        this.slaHours = 48;
        break;
      case 'Low':
        this.slaHours = 72;
        break;
      default:
        this.slaHours = 48;
    }
  }
  next();
});

module.exports = mongoose.model('Complaint', ComplaintSchema);
