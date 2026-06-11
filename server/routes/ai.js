const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');
const Assessment = require('../models/Assessment');
const Roadmap = require('../models/Roadmap');

// Fallback Roadmap Generator in case OpenRouter API fails or Key is not configured
const generateFallbackRoadmap = (skills, interests, aptitudeScore) => {
  // Determine a career path based on basic heuristics
  let careerPath = 'Full Stack Web Developer';
  let confidenceScore = 80;
  let reasoning = 'Based on your skills profile, you show balanced aptitude in programming and logical thinking. We recommend Full Stack Development.';
  let milestones = [];

  if (skills.design > skills.coding && skills.design > skills.management) {
    careerPath = 'UI/UX Product Designer';
    confidenceScore = 85;
    reasoning = 'You rated your design skills highly. Product Design combines analytical user journey logic with visual expression, making it a perfect fit.';
    milestones = [
      {
        title: 'Phase 1: Design Principles & Figma Foundations',
        isCompleted: false,
        tasks: [
          { id: 'ui-1-1', title: 'Master Figma vector networks, auto-layout, and prototyping tools', isCompleted: false },
          { id: 'ui-1-2', title: 'Understand core visual theories: hierarchy, typography, and color harmony', isCompleted: false },
          { id: 'ui-1-3', title: 'Learn the principles of responsive web layouts and grid systems', isCompleted: false },
          { id: 'ui-1-4', title: 'Practice creating basic wireframes for landing pages', isCompleted: false }
        ],
        resources: [
          { title: 'Figma Learn Official Tutorials', type: 'documentation', url: 'https://help.figma.com/hc/en-us/categories/360002048993-Learn-Figma' },
          { title: 'Google UX Design Professional Certificate', type: 'course', url: 'https://www.coursera.org/professional-certificates/google-ux-design' }
        ]
      },
      {
        title: 'Phase 2: User Research & Information Architecture',
        isCompleted: false,
        tasks: [
          { id: 'ui-2-1', title: 'Conduct user interviews and design detailed user personas', isCompleted: false },
          { id: 'ui-2-2', title: 'Draft comprehensive user flow diagrams and storyboards', isCompleted: false },
          { id: 'ui-2-3', title: 'Build card sorting exercises to plan information architecture', isCompleted: false },
          { id: 'ui-2-4', title: 'Conduct heuristics evaluations on existing web assets', isCompleted: false }
        ],
        resources: [
          { title: 'Nielsen Norman Group UX Articles', type: 'documentation', url: 'https://www.nngroup.com/articles/' },
          { title: 'Interaction Design Foundation courses', type: 'course', url: 'https://www.interaction-design.org' }
        ]
      },
      {
        title: 'Phase 3: Design Systems & Advanced Prototyping',
        isCompleted: false,
        tasks: [
          { id: 'ui-3-1', title: 'Create reusable UI component libraries (variants, variables, states)', isCompleted: false },
          { id: 'ui-3-2', title: 'Design high-fidelity interactive prototypes with smart animations', isCompleted: false },
          { id: 'ui-3-3', title: 'Learn accessibility standards (WCAG 2.1 compliance specifications)', isCompleted: false },
          { id: 'ui-3-4', title: 'Implement basic design tokens to sync design with css variables', isCompleted: false }
        ],
        resources: [
          { title: 'Figma Design System Best Practices', type: 'documentation', url: 'https://www.figma.com/best-practices/' },
          { title: 'Web Accessibility by Udacity', type: 'course', url: 'https://www.udacity.com/course/web-accessibility--ud891' }
        ]
      },
      {
        title: 'Phase 4: Developer Handover & Portfolio Setup',
        isCompleted: false,
        tasks: [
          { id: 'ui-4-1', title: 'Configure Figma files for developer inspection and assets export', isCompleted: false },
          { id: 'ui-4-2', title: 'Learn HTML/CSS fundamentals to better collaborate with developers', isCompleted: false },
          { id: 'ui-4-3', title: 'Write UX case studies documenting research, challenges, and solutions', isCompleted: false },
          { id: 'ui-4-4', title: 'Publish your professional design portfolio on Behance or a personal site', isCompleted: false }
        ],
        resources: [
          { title: 'UX Collective - Portfolio Guides', type: 'article', url: 'https://uxdesign.cc' },
          { title: 'Figma Developer Mode Documentation', type: 'documentation', url: 'https://help.figma.com/hc/en-us/articles/1500004362301-Use-Dev-Mode-in-Figma' }
        ]
      }
    ];
  } else if (skills.management > skills.coding && skills.management > skills.logic) {
    careerPath = 'Technical Product Manager';
    confidenceScore = 78;
    reasoning = 'Your strong management ratings and interest profile point towards bridging the gap between engineering teams and stakeholders as a Product Manager.';
    milestones = [
      {
        title: 'Phase 1: Agile Methodologies & Scrum Frameworks',
        isCompleted: false,
        tasks: [
          { id: 'pm-1-1', title: 'Understand core Agile principles and the Scrum lifecycle', isCompleted: false },
          { id: 'pm-1-2', title: 'Practice writing user stories and defining Acceptance Criteria', isCompleted: false },
          { id: 'pm-1-3', title: 'Master Jira/Confluence workflows for backlog management', isCompleted: false },
          { id: 'pm-1-4', title: 'Learn standard sprint rituals: estimation, grooming, retro', isCompleted: false }
        ],
        resources: [
          { title: 'Atlassian Agile Coach Guides', type: 'documentation', url: 'https://www.atlassian.com/agile' },
          { title: 'Scrum Alliance Certification Guide', type: 'article', url: 'https://www.scrumalliance.org' }
        ]
      },
      {
        title: 'Phase 2: Product Strategy & Market Research',
        isCompleted: false,
        tasks: [
          { id: 'pm-2-1', title: 'Conduct thorough market size estimation (TAM, SAM, SOM analysis)', isCompleted: false },
          { id: 'pm-2-2', title: 'Build comprehensive competitor analysis matrices', isCompleted: false },
          { id: 'pm-2-3', title: 'Define product vision templates and write PRDs (Product Requirement Docs)', isCompleted: false },
          { id: 'pm-2-4', title: 'Establish MVP scoping parameters for rapid launch testing', isCompleted: false }
        ],
        resources: [
          { title: 'Product School free resources', type: 'course', url: 'https://productschool.com' },
          { title: 'Silicon Valley Product Group Blog', type: 'article', url: 'https://www.svpg.com/articles/' }
        ]
      },
      {
        title: 'Phase 3: Technical Fundamentals for PMs',
        isCompleted: false,
        tasks: [
          { id: 'pm-3-1', title: 'Understand Web architecture (client, server, CDN, APIs, databases)', isCompleted: false },
          { id: 'pm-3-2', title: 'Learn how to query database schemas using basic SQL', isCompleted: false },
          { id: 'pm-3-3', title: 'Study API documentation and understand REST vs GraphQL structures', isCompleted: false },
          { id: 'pm-3-4', title: 'Review core software development workflow stages (CI/CD pipelines)', isCompleted: false }
        ],
        resources: [
          { title: 'System Design Primer on GitHub', type: 'documentation', url: 'https://github.com/donnemartin/system-design-primer' },
          { title: 'SQLBolt - Interactive SQL tutorial', type: 'course', url: 'https://sqlbolt.com' }
        ]
      },
      {
        title: 'Phase 4: Product Analytics & Metric Frameworks',
        isCompleted: false,
        tasks: [
          { id: 'pm-4-1', title: 'Master metric frameworks (AARRR, North Star Metric, HEART framework)', isCompleted: false },
          { id: 'pm-4-2', title: 'Set up event tracking schemas for product instrumentation', isCompleted: false },
          { id: 'pm-4-3', title: 'Learn to design and analyze A/B tests and feature rollouts', isCompleted: false },
          { id: 'pm-4-4', title: 'Study post-launch evaluation techniques and retention models', isCompleted: false }
        ],
        resources: [
          { title: 'Amplitude Product Analytics Playbooks', type: 'book', url: 'https://amplitude.com/playbooks' },
          { title: 'Mixpanel Product Analytics guides', type: 'documentation', url: 'https://mixpanel.com/blog' }
        ]
      }
    ];
  } else if (skills.logic > skills.coding && aptitudeScore > 6) {
    careerPath = 'Data Scientist / AI Engineer';
    confidenceScore = 88;
    reasoning = 'Your logical assessment score and aptitude test performance indicate strong analytical capabilities suited for machine learning and data architecture.';
    milestones = [
      {
        title: 'Phase 1: Python programming & Linear Algebra basics',
        isCompleted: false,
        tasks: [
          { id: 'ds-1-1', title: 'Master Python core data structures (lists, dicts, generators)', isCompleted: false },
          { id: 'ds-1-2', title: 'Learn vector space operations, matrices, and eigenvalues', isCompleted: false },
          { id: 'ds-1-3', title: 'Understand probability spaces, Bayes Theorem, and distribution specs', isCompleted: false },
          { id: 'ds-1-4', title: 'Implement basic calculus operations: gradients and partial derivatives', isCompleted: false }
        ],
        resources: [
          { title: 'Kaggle Python course', type: 'course', url: 'https://www.kaggle.com/learn/python' },
          { title: '3Blue1Brown Linear Algebra Series', type: 'video', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab' }
        ]
      },
      {
        title: 'Phase 2: Data Wrangling & Exploratory Analytics',
        isCompleted: false,
        tasks: [
          { id: 'ds-2-1', title: 'Master Pandas and NumPy for array operations and dataframe analysis', isCompleted: false },
          { id: 'ds-2-2', title: 'Perform data cleaning operations: missing data imputations, outliers', isCompleted: false },
          { id: 'ds-2-3', title: 'Write SQL queries to filter, group, and join relational tables', isCompleted: false },
          { id: 'ds-2-4', title: 'Build data visualizations using Seaborn and Matplotlib packages', isCompleted: false }
        ],
        resources: [
          { title: 'Pandas Official user guide', type: 'documentation', url: 'https://pandas.pydata.org/docs/user_guide/index.html' },
          { title: 'Kaggle SQL courses', type: 'course', url: 'https://www.kaggle.com/learn/intro-to-sql' }
        ]
      },
      {
        title: 'Phase 3: Core Machine Learning Models',
        isCompleted: false,
        tasks: [
          { id: 'ds-3-1', title: 'Implement linear regression, logistic regression, and SVM models', isCompleted: false },
          { id: 'ds-3-2', title: 'Understand decision trees, random forests, and boosting (XGBoost)', isCompleted: false },
          { id: 'ds-3-3', title: 'Learn model evaluation techniques: cross-validation, ROC-AUC, precision-recall', isCompleted: false },
          { id: 'ds-3-4', title: 'Practice hyperparameter tuning and model feature engineering', isCompleted: false }
        ],
        resources: [
          { title: 'Scikit-learn Official documentation Tutorials', type: 'documentation', url: 'https://scikit-learn.org/stable/tutorial/index.html' },
          { title: 'Machine Learning by Andrew Ng', type: 'course', url: 'https://www.coursera.org/specializations/machine-learning-introduction' }
        ]
      },
      {
        title: 'Phase 4: Artificial Intelligence & Neural Networks',
        isCompleted: false,
        tasks: [
          { id: 'ds-4-1', title: 'Learn Neural Network architectures (MLP, CNN, RNN principles)', isCompleted: false },
          { id: 'ds-4-2', title: 'Build tensor graphs and train models using PyTorch framework', isCompleted: false },
          { id: 'ds-4-3', title: 'Understand Transformer architectures and Attention mechanisms', isCompleted: false },
          { id: 'ds-4-4', title: 'Develop generative AI integrations using LLM API completions', isCompleted: false }
        ],
        resources: [
          { title: 'PyTorch Official tutorials', type: 'documentation', url: 'https://pytorch.org/tutorials/' },
          { title: 'Generative AI with LLMs by DeepLearning.AI', type: 'course', url: 'https://www.deeplearning.ai' }
        ]
      }
    ];
  } else {
    // Default: Full Stack Developer
    milestones = [
      {
        title: 'Phase 1: Web Development & JavaScript Foundations',
        isCompleted: false,
        tasks: [
          { id: 'fs-1-1', title: 'Understand semantic HTML5 layout structures and CSS Grid/Flexbox styling', isCompleted: false },
          { id: 'fs-1-2', title: 'Learn core JavaScript syntax: async/await, closures, and ES6 classes', isCompleted: false },
          { id: 'fs-1-3', title: 'Perform DOM manipulation, event capturing, and browser storage checks', isCompleted: false },
          { id: 'fs-1-4', title: 'Master version control systems (Git branching and GitHub workflows)', isCompleted: false }
        ],
        resources: [
          { title: 'MDN Web Docs - HTML and CSS learning pathways', type: 'documentation', url: 'https://developer.mozilla.org/en-US/docs/Learn' },
          { title: 'The Modern JavaScript Tutorial', type: 'documentation', url: 'https://javascript.info' }
        ]
      },
      {
        title: 'Phase 2: Client-side UI Frameworks (React)',
        isCompleted: false,
        tasks: [
          { id: 'fs-2-1', title: 'Build interactive user interfaces using React functional components', isCompleted: false },
          { id: 'fs-2-2', title: 'Understand state synchronization, useEffect hooks, and context APIs', isCompleted: false },
          { id: 'fs-2-3', title: 'Configure client-side routing structures using React Router package', isCompleted: false },
          { id: 'fs-2-4', title: 'Integrate Tailwind CSS for fast and clean component styling', isCompleted: false }
        ],
        resources: [
          { title: 'React Official Documentation guides', type: 'documentation', url: 'https://react.dev' },
          { title: 'Learn React for Free on Scrimba', type: 'course', url: 'https://scrimba.com/learn/learnreact' }
        ]
      },
      {
        title: 'Phase 3: Server-side Applications & Databases',
        isCompleted: false,
        tasks: [
          { id: 'fs-3-1', title: 'Construct modular RESTful APIs using Express framework on Node.js', isCompleted: false },
          { id: 'fs-3-2', title: 'Establish NoSQL document collections and schemas using Mongoose', isCompleted: false },
          { id: 'fs-3-3', title: 'Implement CRUD controllers and validation layers for backend endpoints', isCompleted: false },
          { id: 'fs-3-4', title: 'Design user authorization checkpoints using JWT signature checks', isCompleted: false }
        ],
        resources: [
          { title: 'Express.js Official Guide', type: 'documentation', url: 'https://expressjs.com' },
          { title: 'MongoDB University core lessons', type: 'course', url: 'https://learn.mongodb.com' }
        ]
      },
      {
        title: 'Phase 4: Production Integration & Deployment',
        isCompleted: false,
        tasks: [
          { id: 'fs-4-1', title: 'Secure API integrations using cors protocols and env variable setups', isCompleted: false },
          { id: 'fs-4-2', title: 'Write integration test specifications (supertest and mocha/jest)', isCompleted: false },
          { id: 'fs-4-3', title: 'Deploy Express servers and static React directories to Render hosting', isCompleted: false },
          { id: 'fs-4-4', title: 'Optimize loading speeds using client-side bundle lazy loading features', isCompleted: false }
        ],
        resources: [
          { title: 'Full Stack Open by University of Helsinki', type: 'course', url: 'https://fullstackopen.com/en/' },
          { title: 'Render Deployment documentation', type: 'documentation', url: 'https://docs.render.com' }
        ]
      }
    ];
  }

  return {
    careerPath,
    confidenceScore,
    reasoning,
    milestones
  };
};

// @route   GET /api/ai/roadmap
// @desc    Get the user's latest career roadmap
// @access  Private
router.get('/roadmap', protect, async (req, res) => {
  try {
    const roadmap = await Roadmap.findOne({ user: req.user.id }).sort({ createdAt: -1 });
    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'No roadmap found. Please complete the assessment first.' });
    }
    res.json({ success: true, roadmap });
  } catch (error) {
    console.error('Fetch Roadmap Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching roadmap' });
  }
});

// @route   POST /api/ai/generate
// @desc    Generate a new roadmap via OpenRouter or fallback mapping
// @access  Private
router.post('/generate', protect, async (req, res) => {
  try {
    // Find latest user assessment
    const assessment = await Assessment.findOne({ user: req.user.id }).sort({ createdAt: -1 });
    if (!assessment) {
      return res.status(400).json({ success: false, message: 'Please complete your assessment first.' });
    }

    const { skills, interests, aptitudeScore } = assessment;
    const apiKey = process.env.OPENROUTER_API_KEY;

    let roadmapData;

    if (apiKey && apiKey !== 'YOUR_OPENROUTER_API_KEY' && apiKey.trim() !== '') {
      try {
        console.log('Generating recommendation using OpenRouter API...');
        const prompt = `You are a professional career counselor and technical roadmap designer.
Analyze this user profile:
- Skills (rated 0-10): Coding: ${skills.coding}, Design: ${skills.design}, Logic: ${skills.logic}, Communication: ${skills.communication}, Management: ${skills.management}
- Interests: Workspace orientation is '${interests.workType}', preferred workspace style is '${interests.environment}', target interest vertical is '${interests.industry}'
- Aptitude Score: ${aptitudeScore} out of 10 points (tested in reasoning and logic).

Recommend the absolute best matching career path for this user. Assign a confidence score (0 to 100) and provide a comprehensive explanation of why this fits their profile.

Also, generate a comprehensive learning roadmap to achieve this career. Create exactly 4 progressive milestones (e.g. Foundation, Intermediate, Advanced, Professional Specialization).
For each milestone, provide:
1. A descriptive title.
2. Exactly 4 specific, actionable learning tasks (make them highly contextual to the recommended career path!).
3. Exactly 2 curated learning resources (courses, books, videos, or docs) with matching titles, type ('video', 'book', 'course', 'article', 'documentation'), and helpful search or destination URLs.

You MUST respond in strict JSON format matching this schema. Avoid any extra chat text, markdown headers like \`\`\`json, or comments outside the JSON structure:
{
  "careerPath": "Name of recommended career",
  "confidenceScore": 95,
  "reasoning": "Reasoning details here...",
  "milestones": [
    {
      "title": "Milestone Title",
      "tasks": [
        { "id": "m1-t1", "title": "Task 1 description" },
        { "id": "m1-t2", "title": "Task 2 description" },
        { "id": "m1-t3", "title": "Task 3 description" },
        { "id": "m1-t4", "title": "Task 4 description" }
      ],
      "resources": [
        { "title": "Resource Title 1", "type": "video", "url": "https://youtube.com/..." },
        { "title": "Resource Title 2", "type": "course", "url": "https://..." }
      ]
    }
  ]
}`;

        const response = await axios.post(
          'https://openrouter.ai/api/v1/chat/completions',
          {
            model: process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash',
            messages: [
              { role: 'system', content: 'You are an API helper that returns pure, raw JSON matching the specified schema.' },
              { role: 'user', content: prompt }
            ],
            response_format: { type: 'json_object' }
          },
          {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': 'https://github.com/aiguide/career-system',
              'X-Title': 'AI Career Guidance'
            },
            timeout: 25000 // 25s timeout
          }
        );

        const responseText = response.data.choices[0].message.content;
        const parsed = JSON.parse(responseText);
        
        // Ensure tasks and milestone structures contain the correct attributes
        roadmapData = {
          careerPath: parsed.careerPath,
          confidenceScore: parsed.confidenceScore || 85,
          reasoning: parsed.reasoning,
          milestones: parsed.milestones.map((m, mIdx) => ({
            title: m.title,
            isCompleted: false,
            tasks: m.tasks.map((t, tIdx) => ({
              id: t.id || `m${mIdx}-t${tIdx}`,
              title: t.title,
              isCompleted: false
            })),
            resources: m.resources || []
          }))
        };
      } catch (apiError) {
        console.error('OpenRouter API request failed, invoking fallback generator:', apiError.message);
        roadmapData = generateFallbackRoadmap(skills, interests, aptitudeScore);
      }
    } else {
      console.log('No OpenRouter API key detected. Invoking local heuristic fallback generator.');
      roadmapData = generateFallbackRoadmap(skills, interests, aptitudeScore);
    }

    // Save or update roadmap
    let existingRoadmap = await Roadmap.findOne({ user: req.user.id });
    if (existingRoadmap) {
      existingRoadmap.careerPath = roadmapData.careerPath;
      existingRoadmap.confidenceScore = roadmapData.confidenceScore;
      existingRoadmap.reasoning = roadmapData.reasoning;
      existingRoadmap.milestones = roadmapData.milestones;
      existingRoadmap.updatedAt = Date.now();
      await existingRoadmap.save();
      return res.json({ success: true, roadmap: existingRoadmap });
    }

    const newRoadmap = await Roadmap.create({
      user: req.user.id,
      ...roadmapData
    });

    res.status(201).json({ success: true, roadmap: newRoadmap });
  } catch (error) {
    console.error('Generate Roadmap Main Route Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error generating recommendations' });
  }
});

// @route   POST /api/ai/tasks/toggle
// @desc    Toggle completion of a task in the user's active roadmap
// @access  Private
router.post('/tasks/toggle', protect, async (req, res) => {
  try {
    const { taskId, isCompleted } = req.body;
    if (!taskId) {
      return res.status(400).json({ success: false, message: 'Task ID is required' });
    }

    const roadmap = await Roadmap.findOne({ user: req.user.id });
    if (!roadmap) {
      return res.status(404).json({ success: false, message: 'No roadmap found' });
    }

    let taskFound = false;

    // Search and update task completion status
    for (let milestone of roadmap.milestones) {
      const task = milestone.tasks.find(t => t.id === taskId);
      if (task) {
        task.isCompleted = isCompleted;
        taskFound = true;
        
        // Recalculate if milestone is completed (all tasks in the milestone completed)
        milestone.isCompleted = milestone.tasks.every(t => t.isCompleted);
        break;
      }
    }

    if (!taskFound) {
      return res.status(404).json({ success: false, message: 'Task not found in active roadmap' });
    }

    roadmap.updatedAt = Date.now();
    await roadmap.save();

    res.json({ success: true, roadmap });
  } catch (error) {
    console.error('Toggle Task Error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating task status' });
  }
});

module.exports = router;
