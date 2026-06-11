const mongoose = require('mongoose');

const AssessmentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  skills: {
    coding: { type: Number, default: 0 },
    design: { type: Number, default: 0 },
    logic: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
    management: { type: Number, default: 0 },
  },
  interests: {
    workType: { type: String, default: '' }, // e.g., 'technical', 'creative', 'management', 'analytical'
    environment: { type: String, default: '' }, // e.g., 'startup', 'corporate', 'research', 'freelance'
    industry: { type: String, default: '' }, // e.g., 'web-development', 'data-science', 'cybersecurity', 'product-management', 'ui-ux-design'
  },
  aptitudeScore: {
    type: Number,
    required: true,
    default: 0,
  },
  answers: {
    type: Array, // raw answers for any review if needed
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Assessment', AssessmentSchema);
