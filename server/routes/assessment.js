const express = require('express');
const router = express.Router();
const Assessment = require('../models/Assessment');
const { protect } = require('../middleware/auth');

// @route   POST /api/assessment/submit
// @desc    Submit user assessment profile
// @access  Private
router.post('/submit', protect, async (req, res) => {
  try {
    const { skills, interests, aptitudeScore, answers } = req.body;

    if (!skills || !interests || aptitudeScore === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide all assessment parameters' });
    }

    // Create or update user assessment
    let assessment = await Assessment.findOne({ user: req.user.id });
    if (assessment) {
      assessment.skills = skills;
      assessment.interests = interests;
      assessment.aptitudeScore = aptitudeScore;
      assessment.answers = answers || [];
      assessment.createdAt = Date.now();
      await assessment.save();
    } else {
      assessment = await Assessment.create({
        user: req.user.id,
        skills,
        interests,
        aptitudeScore,
        answers: answers || [],
      });
    }

    res.status(201).json({
      success: true,
      message: 'Assessment saved successfully',
      assessment,
    });
  } catch (error) {
    console.error('Assessment Submission Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error saving assessment details' });
  }
});

// @route   GET /api/assessment/latest
// @desc    Get latest user assessment
// @access  Private
router.get('/latest', protect, async (req, res) => {
  try {
    const assessment = await Assessment.findOne({ user: req.user.id }).sort({ createdAt: -1 });
    if (!assessment) {
      return res.status(404).json({ success: false, message: 'No assessment found' });
    }
    res.json({ success: true, assessment });
  } catch (error) {
    console.error('Fetch Assessment Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching assessment data' });
  }
});

module.exports = router;
