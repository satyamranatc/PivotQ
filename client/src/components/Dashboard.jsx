import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Award, CheckSquare, ListTodo, Clipboard, ChevronRight, Zap, Target, BookOpen, Compass, ShieldAlert, Sparkles, Brain } from 'lucide-react';
import { useAuth } from '../App';

export default function Dashboard() {
  const [assessment, setAssessment] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const assessRes = await fetch('/api/assessment/latest', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const assessData = await assessRes.json();
      if (assessData.success) {
        setAssessment(assessData.assessment);
      }

      const roadmapRes = await fetch('/api/ai/roadmap', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const roadmapData = await roadmapRes.json();
      if (roadmapData.success) {
        setRoadmap(roadmapData.roadmap);
      }
    } catch (err) {
      console.error('Error fetching dashboard statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleToggleTask = async (taskId, currentStatus) => {
    try {
      const res = await fetch('/api/ai/tasks/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ taskId, isCompleted: !currentStatus })
      });
      const data = await res.json();
      if (data.success) {
        setRoadmap(data.roadmap);
      }
    } catch (err) {
      console.error('Error toggling task:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoaderSpinner />
      </div>
    );
  }

  // Onboarding Screen (No assessment completed yet)
  if (!assessment || !roadmap) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-6">
        {/* Onboarding Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-orange-100 bg-orange-50 text-[10px] font-bold text-orange-600 uppercase tracking-widest mb-4">
            <Sparkles className="w-3.5 h-3.5 text-orange-500 animate-spin-slow" />
            AI-resilient career strategy
          </div>
          <h2 className="font-display font-black text-4xl md:text-5xl text-slate-900 tracking-tight leading-tight">
            AI is changing careers.<br />don't guess next.
          </h2>
          <p className="text-slate-500 mt-4 text-base font-medium max-w-md mx-auto">
            Find out if your job is at risk—and exactly what to pivot to based on your custom profile.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              to="/assessment"
              className="px-6 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold rounded-2xl shadow-xl shadow-orange-500/15 active:scale-[0.98] transition-all hover:-translate-y-0.5 cursor-pointer inline-flex items-center gap-2 text-sm tracking-wide"
            >
              Get my career plan
              <ChevronRight className="w-4.5 h-4.5" />
            </Link>
          </div>
        </div>

        {/* Dynamic mockup visuals representing the photo elements */}
        <div className="grid md:grid-cols-2 gap-8 mt-14 pt-10 border-t border-slate-100 max-w-3xl mx-auto">
          <div className="glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100/30 rounded-full blur-xl"></div>
            <div>
              <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full">Analysis</span>
              <h3 className="font-display font-bold text-lg text-slate-800 mt-3">Analyze your role</h3>
              <p className="text-xs text-slate-500 mt-2 font-medium">Uncover AI exposure indicators, task vulnerability metrics, and career repositioning opportunities.</p>
            </div>
            <div className="mt-6 p-4 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase">
                <span>Exposure Assessment</span>
                <span className="text-red-500">62% high-risk</span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-red-500" style={{ width: '62%' }}></div>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-100/30 rounded-full blur-xl"></div>
            <div>
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">Roadmaps</span>
              <h3 className="font-display font-bold text-lg text-slate-800 mt-3">Personalized Blueprint</h3>
              <p className="text-xs text-slate-500 mt-2 font-medium">Receive structured study tracks, learning timelines, and high-quality curated documentation resources.</p>
            </div>
            <div className="mt-6 p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-indigo-500 flex items-center justify-center text-white text-[10px] font-bold">BP</div>
                <span className="text-xs font-bold text-slate-700">AI Blueprint Active</span>
              </div>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">Active</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate statistics
  let totalTasks = 0;
  let completedTasks = 0;
  let nextActiveTasks = [];

  roadmap.milestones.forEach(m => {
    m.tasks.forEach(t => {
      totalTasks++;
      if (t.isCompleted) {
        completedTasks++;
      } else if (nextActiveTasks.length < 3) {
        nextActiveTasks.push({ ...t, milestoneTitle: m.title });
      }
    });
  });

  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Chart Data preparation
  const skillsData = [
    { name: 'Coding', rating: assessment.skills.coding },
    { name: 'Design', rating: assessment.skills.design },
    { name: 'Logic', rating: assessment.skills.logic },
    { name: 'Comm.', rating: assessment.skills.communication },
    { name: 'Mgmt.', rating: assessment.skills.management }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 1. PIPOTQ BluePrint Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 to-indigo-950 p-8 text-white border border-slate-850 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mb-10"></div>
        
        <div className="relative z-10">
          <span className="text-[10px] font-extrabold text-orange-400 uppercase tracking-widest bg-white/5 border border-white/10 px-3 py-1 rounded-full">
            Your AI career repositioning blueprint
          </span>
          <h2 className="font-display font-black text-2xl md:text-3xl lg:text-4xl text-white mt-4 leading-tight tracking-tight max-w-xl">
            Pivot to {roadmap.careerPath}
          </h2>
          <p className="text-slate-400 text-sm mt-3 leading-relaxed max-w-2xl font-medium">
            {roadmap.reasoning}
          </p>

          {/* Side-by-side indicator boxes (from the photo) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/5">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Skills Exposure</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-extrabold text-white">
                  {100 - Math.round((Object.values(assessment.skills).reduce((a, b) => a + b, 0) / 50) * 100)}%
                </span>
                <span className="text-xs text-orange-400 font-semibold">AI risk index</span>
              </div>
            </div>
            
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Aptitude Logic</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-extrabold text-white">{assessment.aptitudeScore}</span>
                <span className="text-xs text-indigo-400 font-semibold">Resilient reasoning</span>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Confidence Level</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-extrabold text-white">{roadmap.confidenceScore}%</span>
                <span className="text-xs text-emerald-400 font-semibold">Match score</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Overall Progress Radial Dashboard Metrics */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 glass-card rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div>
            <h3 className="font-display font-black text-xl text-slate-900">Career Repositioning Focus</h3>
            <p className="text-slate-500 text-sm mt-1 font-medium">Core mapping based on your interests and logical profile.</p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-6">
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Work Type</span>
                <span className="text-sm font-bold text-slate-700 capitalize mt-1 block">{assessment.interests.workType}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Workstyle Settings</span>
                <span className="text-sm font-bold text-slate-700 capitalize mt-1 block">{assessment.interests.environment}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Target Domain</span>
                <span className="text-sm font-bold text-slate-700 capitalize mt-1 block truncate pr-1">
                  {assessment.interests.industry.replace('-', ' ')}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">Sync: Live and fully optimized</span>
            <Link to="/roadmap" className="text-xs font-bold text-orange-500 hover:text-orange-600 flex items-center gap-1">
              Analyze roadmap
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Circular Progress (from the photo dashboard) */}
        <div className="glass-card rounded-3xl p-6 flex flex-col items-center justify-center text-center">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Completion</h4>
          
          <div className="relative w-36 h-36 flex items-center justify-center my-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="rgba(241, 245, 249, 1)" strokeWidth="8" fill="transparent" />
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                stroke="url(#orangeGrad)" 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * progressPercent) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="orangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff5a1f" />
                  <stop offset="100%" stopColor="#ff4500" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="font-display font-black text-3xl text-slate-900">{progressPercent}%</span>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">completed</span>
            </div>
          </div>

          <div className="flex gap-4 text-xs font-semibold text-slate-500">
            <div>
              <span className="block font-black text-slate-800">{completedTasks}</span>
              <span>Tasks Done</span>
            </div>
            <div className="w-px bg-slate-200"></div>
            <div>
              <span className="block font-black text-slate-800">{totalTasks}</span>
              <span>Total Tasks</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Visual Charts & Skill Mappings */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Radar skill chart */}
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <Target className="w-5 h-5 text-orange-500" />
            <h3 className="font-display font-bold text-base text-slate-800">Skill Competency Mapping</h3>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" r="70%" data={skillsData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 'bold' }} />
                <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: '#94a3b8', fontSize: 9 }} />
                <Radar name="Skills" dataKey="rating" stroke="#ff5a1f" fill="#ff5a1f" fillOpacity={0.15} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill ratings bar chart */}
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-6">
            <Award className="w-5 h-5 text-orange-500" />
            <h3 className="font-display font-bold text-base text-slate-800">Skills Comparison</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748b" tickLine={false} style={{ fontSize: 11, fontWeight: 'bold' }} />
                <YAxis stroke="#64748b" domain={[0, 10]} tickLine={false} style={{ fontSize: 11, fontWeight: 'bold' }} />
                <Tooltip 
                  contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}
                  labelStyle={{ color: '#475569', fontWeight: 'bold' }}
                  itemStyle={{ color: '#ff5a1f' }}
                />
                <Bar dataKey="rating" fill="url(#orangeBarGrad)" radius={[6, 6, 0, 0]} />
                <defs>
                  <linearGradient id="orangeBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff5a1f" />
                    <stop offset="100%" stopColor="#ff8555" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. Action Tasks and Custom Comparison blocks */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Next Recommended Tasks Checklist */}
        <div className="md:col-span-2 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6 border-b border-slate-50 pb-4">
            <div className="flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-orange-500" />
              <h3 className="font-display font-bold text-base text-slate-800">Next Recommended Blueprint Steps</h3>
            </div>
            <Link to="/roadmap" className="text-xs text-slate-400 hover:text-orange-500 font-bold flex items-center">
              Analyze path
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {nextActiveTasks.length > 0 ? (
              nextActiveTasks.map((task) => (
                <div 
                  key={task.id} 
                  className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-100 rounded-2xl hover:border-orange-500/20 hover:bg-orange-500/[0.01] transition-all duration-200"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      onClick={() => handleToggleTask(task.id, task.isCompleted)}
                      className="mt-0.5 w-5 h-5 rounded-lg border border-slate-300 flex items-center justify-center hover:border-orange-500 transition-all shrink-0 cursor-pointer bg-white"
                    >
                      {task.isCompleted && <div className="w-2.5 h-2.5 rounded-xs bg-orange-500 animate-scale-up"></div>}
                    </button>
                    <div className="min-w-0">
                      <span className={`text-sm font-semibold block truncate ${
                        task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'
                      }`}>{task.title}</span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{task.milestoneTitle}</span>
                    </div>
                  </div>
                  <Zap className="w-4 h-4 text-orange-500/40 shrink-0 ml-2" />
                </div>
              ))
            ) : (
              <div className="text-center py-6 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-sm font-medium">
                🎉 All roadmap steps completed! Excellent job.
              </div>
            )}
          </div>
        </div>

        {/* PivotQ style Comparison Card Box (matching the Orange/Grey comparison block in the photo) */}
        <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-3xl p-6 shadow-lg relative overflow-hidden flex flex-col justify-between border border-orange-600">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          <div>
            <h4 className="font-display font-black text-lg tracking-tight text-white mb-2">Why this path fits you</h4>
            <p className="text-xs text-orange-50/80 leading-relaxed font-semibold">We mapped your skills taxonomy to industry resilient metrics. Here is exactly what is customized:</p>
            
            <div className="space-y-3 mt-6">
              <div className="flex items-start gap-2.5">
                <div className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5 text-[8px] font-bold">✓</div>
                <span className="text-[11px] text-white font-bold capitalize">Focuses on your {assessment.interests.workType} interests</span>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5 text-[8px] font-bold">✓</div>
                <span className="text-[11px] text-white font-bold capitalize">Fits {assessment.interests.environment} settings</span>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5 text-[8px] font-bold">✓</div>
                <span className="text-[11px] text-white font-bold capitalize font-sans">Targets {assessment.interests.industry.replace('-', ' ')} sector</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/assessment')}
            className="w-full mt-6 py-3 bg-white hover:bg-slate-50 text-orange-600 font-bold transition-all rounded-xl text-xs text-center cursor-pointer shadow-md"
          >
            Retake Assessment
          </button>
        </div>
      </div>

    </div>
  );
}

function LoaderSpinner() {
  return (
    <div className="relative w-12 h-12">
      <div className="absolute inset-0 rounded-full border-4 border-orange-500/10 animate-pulse"></div>
      <div className="absolute inset-0 rounded-full border-4 border-t-orange-500 animate-spin"></div>
    </div>
  );
}
