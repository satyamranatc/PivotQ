import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sliders, Brain, ArrowLeft, ArrowRight, Sparkles, BookOpen } from 'lucide-react';
import { useAuth } from '../App';

const APTITUDE_QUESTIONS = [
  {
    id: 1,
    question: "Which number should come next in this series: 2, 4, 8, 16, 32, ...?",
    options: ["48", "64", "56", "80"],
    answerIndex: 1
  },
  {
    id: 2,
    question: "If all 'Bloops' are 'Razzles' and all 'Razzles' are 'Lizzies', then are all 'Bloops' definitely 'Lizzies'?",
    options: ["Yes, this is logically true", "No, this is false", "Cannot be determined", "Only in some cases"],
    answerIndex: 0
  },
  {
    id: 3,
    question: "A developer has to write 60 lines of code. If they write 5 lines per minute, how many minutes will it take?",
    options: ["10 minutes", "12 minutes", "15 minutes", "20 minutes"],
    answerIndex: 1
  },
  {
    id: 4,
    question: "Identify the element that does not belong with the others: Python, JavaScript, Java, HTML.",
    options: ["Python", "JavaScript", "Java", "HTML"],
    answerIndex: 3
  },
  {
    id: 5,
    question: "A project has 5 tasks. Each task takes 3 days to complete. If you can work on up to 2 tasks simultaneously, what is the minimum duration required to complete the project?",
    options: ["15 days", "9 days", "8 days", "7.5 days"],
    answerIndex: 1
  },
  {
    id: 6,
    question: "Complete the analogy: Design is to Artist as Code is to _______?",
    options: ["Computer", "Architect", "Programmer", "Database Manager"],
    answerIndex: 2
  },
  {
    id: 7,
    question: "A client application sends an HTTP request and receives a 404 response status code. This means:",
    options: ["The request succeeded", "The server has an internal error", "The requested resource was not found", "Access is unauthorized"],
    answerIndex: 2
  },
  {
    id: 8,
    question: "If you cut a solid cube once diagonally right through the center, how many pieces do you obtain?",
    options: ["2 pieces", "3 pieces", "4 pieces", "6 pieces"],
    answerIndex: 0
  },
  {
    id: 9,
    question: "A development team consists of 3 developers, 1 designer, and 1 product manager. What percentage of the team is composed of developers?",
    options: ["50%", "60%", "30%", "75%"],
    answerIndex: 1
  },
  {
    id: 10,
    question: "Which of the following binary values represents the decimal number 5?",
    options: ["100", "101", "110", "111"],
    answerIndex: 1
  }
];

export default function Assessment() {
  const [step, setStep] = useState(1);
  const [skills, setSkills] = useState({ coding: 5, design: 5, logic: 5, communication: 5, management: 5 });
  const [interests, setInterests] = useState({ workType: 'technical', environment: 'corporate', industry: 'web-development' });
  
  // Aptitude test state
  const [aptitudeAnswers, setAptitudeAnswers] = useState({});
  const [currentQIndex, setCurrentQIndex] = useState(0);

  // Submission / Loading states
  const [submitting, setSubmitting] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState('');

  const { token } = useAuth();
  const navigate = useNavigate();

  const handleSkillChange = (key, value) => {
    setSkills(prev => ({ ...prev, [key]: parseInt(value) }));
  };

  const handleInterestChange = (key, value) => {
    setInterests(prev => ({ ...prev, [key]: value }));
  };

  const handleAptitudeAnswer = (questionIndex, optionIndex) => {
    setAptitudeAnswers(prev => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const calculateScore = () => {
    let score = 0;
    APTITUDE_QUESTIONS.forEach((q, idx) => {
      if (aptitudeAnswers[idx] === q.answerIndex) {
        score++;
      }
    });
    return score;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setLoadingPhase('Saving assessment vectors...');
    
    const score = calculateScore();
    const finalAnswers = APTITUDE_QUESTIONS.map((q, idx) => ({
      questionId: q.id,
      selectedOption: aptitudeAnswers[idx],
      isCorrect: aptitudeAnswers[idx] === q.answerIndex
    }));

    try {
      const submitRes = await fetch('/api/assessment/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          skills,
          interests,
          aptitudeScore: score,
          answers: finalAnswers
        })
      });

      const submitData = await submitRes.json();
      if (!submitData.success) {
        throw new Error(submitData.message || 'Failed to submit assessment');
      }

      setLoadingPhase('Processing recommendation with OpenRouter...');
      const genRes = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      
      const genData = await genRes.json();
      if (!genData.success) {
        throw new Error(genData.message || 'Failed to generate roadmap');
      }

      setLoadingPhase('Configuring your custom career tracks...');
      setTimeout(() => {
        navigate('/roadmap');
      }, 1000);

    } catch (err) {
      console.error(err);
      alert(err.message || 'An error occurred. Using default roadmap metrics.');
      navigate('/roadmap');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitting) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 bg-white border border-slate-100 shadow-sm rounded-3xl max-w-2xl mx-auto my-8">
        <div className="relative w-20 h-20 mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-orange-500/10 animate-pulse"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-orange-500 animate-spin"></div>
          <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-orange-500 animate-pulse" />
        </div>
        <h3 className="font-display font-black text-xl md:text-2xl text-slate-900 mb-2">{loadingPhase}</h3>
        <p className="text-slate-500 text-sm max-w-md font-medium">Mapping career structures and alignment factors. This may take a few seconds.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Wizard Progress Header */}
      <div className="mb-10 text-center lg:text-left">
        <h2 className="font-display font-black text-3xl text-slate-900 tracking-tight">Career Alignment Assessment</h2>
        <p className="text-slate-500 mt-2 font-medium">Evaluate your skillsets, workspace preferences, and aptitude reasoning.</p>
        
        {/* Progress Dots */}
        <div className="flex justify-center lg:justify-start items-center gap-3 mt-6">
          <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm transition-all duration-300 ${
            step === 1 ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white border border-slate-200 text-slate-400'
          }`}>1</div>
          <div className="w-10 h-0.5 bg-slate-200"></div>
          <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm transition-all duration-300 ${
            step === 2 ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white border border-slate-200 text-slate-400'
          }`}>2</div>
          <div className="w-10 h-0.5 bg-slate-200"></div>
          <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm transition-all duration-300 ${
            step === 3 ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-white border border-slate-200 text-slate-400'
          }`}>3</div>
        </div>
      </div>

      {/* STEP 1: SKILLS */}
      {step === 1 && (
        <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6 animate-fade-in">
          <div className="flex items-center gap-3 mb-4 border-b border-slate-100 pb-4">
            <Sliders className="w-6 h-6 text-orange-500" />
            <h3 className="font-display font-bold text-xl text-slate-800">Rate Your Technical & Professional Skills</h3>
          </div>
          <p className="text-sm text-slate-500 font-medium">Self-evaluate your level across key competencies (0 being none, 10 being highly proficient).</p>

          <div className="grid gap-6 mt-8">
            {Object.keys(skills).map((key) => (
              <div key={key} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold capitalize text-slate-700">{key}</span>
                  <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-lg border border-orange-200/50">{skills[key]}/10</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={skills[key]}
                  onChange={(e) => handleSkillChange(key, e.target.value)}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-6">
            <button
              onClick={() => setStep(2)}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-orange-500/10 transition-all active:scale-[0.98]"
            >
              Continue to Interests
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: INTERESTS */}
      {step === 2 && (
        <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6 animate-fade-in">
          <div className="flex items-center gap-3 mb-4 border-b border-slate-100 pb-4">
            <BookOpen className="w-6 h-6 text-orange-500" />
            <h3 className="font-display font-bold text-xl text-slate-800">Select Career Fields & Working Style</h3>
          </div>
          <p className="text-sm text-slate-500 font-medium">We use these inputs to focus recommendation profiles on fields you find exciting.</p>

          <div className="grid md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Core Work Orientation</label>
              <select
                value={interests.workType}
                onChange={(e) => handleInterestChange('workType', e.target.value)}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-sm text-slate-700 cursor-pointer font-medium"
              >
                <option value="technical">Technical (Writing code, software development, scripting)</option>
                <option value="creative">Creative (User interface design, writing, media production)</option>
                <option value="management">Management (Product ownership, sprint lead, team planning)</option>
                <option value="analytical">Analytical (Data analytics, databases, machine learning, stats)</option>
              </select>
            </div>

            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Target Workspace Style</label>
              <select
                value={interests.environment}
                onChange={(e) => handleInterestChange('environment', e.target.value)}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-sm text-slate-700 cursor-pointer font-medium"
              >
                <option value="startup">Startup Environment (Fast-paced, multitasking, high ownership)</option>
                <option value="corporate">Structured Corporate (Specialized roles, structured learning)</option>
                <option value="research">Academic / R&D (Long-term research, innovation, math focus)</option>
                <option value="freelance">Freelance / Remote (Independent contracts, self-management)</option>
              </select>
            </div>

            <div className="space-y-2.5 md:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Preferred Tech Vertical</label>
              <select
                value={interests.industry}
                onChange={(e) => handleInterestChange('industry', e.target.value)}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-sm text-slate-700 cursor-pointer font-medium"
              >
                <option value="web-development">Web & Mobile Application Development</option>
                <option value="data-science">Data Engineering, Analytics & Artificial Intelligence</option>
                <option value="cybersecurity">Information Security & Penetration Testing</option>
                <option value="product-management">Product Operations, Strategy & Sprint Leadership</option>
                <option value="ui-ux-design">Visual User Interface & User Experience Design</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between pt-6 border-t border-slate-100 mt-8">
            <button
              onClick={() => setStep(1)}
              className="px-5 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-orange-500/10 transition-all active:scale-[0.98]"
            >
              Start Aptitude Test
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: APTITUDE TEST */}
      {step === 3 && (
        <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <Brain className="w-6 h-6 text-orange-500" />
              <h3 className="font-display font-bold text-xl text-slate-800">Aptitude & Reasoning Assessment</h3>
            </div>
            <span className="text-xs font-bold bg-slate-150 px-3 py-1 rounded-full text-slate-600 border border-slate-200/50">
              Q {currentQIndex + 1} of {APTITUDE_QUESTIONS.length}
            </span>
          </div>

          {/* Question Display Card */}
          <div className="space-y-6 pt-4">
            <h4 className="text-base font-bold leading-relaxed text-slate-800">
              {APTITUDE_QUESTIONS[currentQIndex].question}
            </h4>

            <div className="grid gap-3.5">
              {APTITUDE_QUESTIONS[currentQIndex].options.map((opt, optIdx) => {
                const isSelected = aptitudeAnswers[currentQIndex] === optIdx;
                return (
                  <button
                    key={optIdx}
                    onClick={() => handleAptitudeAnswer(currentQIndex, optIdx)}
                    className={`w-full text-left px-5 py-4 border rounded-2xl text-sm transition-all duration-200 flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-orange-500/5 border-orange-500 text-orange-600 font-bold'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:border-slate-350'
                    }`}
                  >
                    <span className="font-semibold">{opt}</span>
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? 'border-orange-500 bg-orange-500' : 'border-slate-300'
                    }`}>
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-between items-center pt-8 border-t border-slate-100 mt-8">
            <button
              onClick={() => {
                if (currentQIndex > 0) {
                  setCurrentQIndex(currentQIndex - 1);
                } else {
                  setStep(2);
                }
              }}
              className="px-5 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {currentQIndex < APTITUDE_QUESTIONS.length - 1 ? (
              <button
                onClick={() => setCurrentQIndex(currentQIndex + 1)}
                disabled={aptitudeAnswers[currentQIndex] === undefined}
                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next Question
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={aptitudeAnswers[currentQIndex] === undefined}
                className="px-7 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer transition-all shadow-lg shadow-orange-500/20 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Submit Assessment
                <Sparkles className="w-4.5 h-4.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
