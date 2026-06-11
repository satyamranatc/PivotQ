import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, CheckCircle2, Video, BookOpen, GraduationCap, Globe, FileText, ExternalLink, RefreshCw, Compass, ArrowRight } from 'lucide-react';
import { useAuth } from '../App';

export default function RoadmapView() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedMilestones, setExpandedMilestones] = useState({});
  const [regenerating, setRegenerating] = useState(false);
  const { token } = useAuth();

  const fetchRoadmap = async () => {
    try {
      const res = await fetch('/api/ai/roadmap', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRoadmap(data.roadmap);
        
        // Auto expand the first uncompleted milestone
        const firstUncompletedIdx = data.roadmap.milestones.findIndex(m => !m.isCompleted);
        const autoExpandIdx = firstUncompletedIdx !== -1 ? firstUncompletedIdx : 0;
        setExpandedMilestones({ [autoExpandIdx]: true });
      }
    } catch (err) {
      console.error('Error fetching roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, [token]);

  const toggleMilestoneExpand = (index) => {
    setExpandedMilestones(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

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
      console.error('Error toggling task status:', err);
    }
  };

  const handleRegenerateRoadmap = async () => {
    if (!window.confirm('Would you like to re-query the AI engine to generate a fresh roadmap based on your current assessment? This will overwrite your task progress.')) {
      return;
    }
    setRegenerating(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setRoadmap(data.roadmap);
        setExpandedMilestones({ 0: true });
      }
    } catch (err) {
      console.error('Error regenerating roadmap:', err);
    } finally {
      setRegenerating(false);
    }
  };

  const getResourceIcon = (type) => {
    switch (type) {
      case 'video':
        return <Video className="w-4 h-4 text-rose-500" />;
      case 'book':
        return <BookOpen className="w-4 h-4 text-amber-500" />;
      case 'course':
        return <GraduationCap className="w-4 h-4 text-emerald-500" />;
      case 'documentation':
        return <Globe className="w-4 h-4 text-sky-500" />;
      default:
        return <FileText className="w-4 h-4 text-orange-500" />;
    }
  };

  const getResourceBgColor = (type) => {
    switch (type) {
      case 'video':
        return 'bg-rose-50 border-rose-100';
      case 'book':
        return 'bg-amber-50 border-amber-100';
      case 'course':
        return 'bg-emerald-50 border-emerald-100';
      case 'documentation':
        return 'bg-sky-50 border-sky-100';
      default:
        return 'bg-orange-50 border-orange-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-4 border-orange-500/10 animate-pulse"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-orange-500 animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12 px-6 bg-white border border-slate-100 shadow-sm rounded-3xl">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-500 mb-8">
          <Compass className="w-10 h-10" />
        </div>
        <h2 className="font-display font-black text-2xl text-slate-900">No Learning Path Generated</h2>
        <p className="text-slate-500 mt-2 font-medium">Please complete the skills and interests assessment wizard to map your career roadmap.</p>
        <div className="mt-6 flex justify-center">
          <Link to="/assessment" className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold rounded-xl text-sm flex items-center gap-2 cursor-pointer shadow-lg shadow-orange-500/15 transition-all">
            Start Assessment Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const completedMilestonesCount = roadmap.milestones.filter(m => m.isCompleted).length;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      
      {/* Title Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-6">
        <div>
          <span className="text-[10px] font-extrabold text-orange-600 uppercase tracking-widest bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-full">
            Interactive Blueprint
          </span>
          <h2 className="font-display font-black text-2xl md:text-3xl text-slate-900 mt-3 leading-tight tracking-tight">
            Roadmap: {roadmap.careerPath}
          </h2>
          <p className="text-slate-500 text-sm mt-1.5 font-medium">Follow the progressive milestones to develop AI-resilient credentials.</p>
        </div>
        <button
          onClick={handleRegenerateRoadmap}
          disabled={regenerating}
          className="flex items-center gap-2 px-4.5 py-3 border border-slate-200 hover:bg-slate-50 hover:border-slate-350 transition-all rounded-xl text-xs font-bold text-slate-600 hover:text-slate-800 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
          {regenerating ? 'Querying OpenRouter...' : 'Regenerate Path'}
        </button>
      </div>

      {/* Stats row cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-4 text-center">
          <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">Confidence Match</span>
          <span className="font-display font-extrabold text-xl text-orange-600 block mt-1">{roadmap.confidenceScore}%</span>
        </div>
        <div className="glass-card rounded-2xl p-4 text-center">
          <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">Total Phases</span>
          <span className="font-display font-extrabold text-xl text-slate-700 block mt-1">{roadmap.milestones.length}</span>
        </div>
        <div className="glass-card rounded-2xl p-4 text-center">
          <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">Completed Phases</span>
          <span className="font-display font-extrabold text-xl text-slate-700 block mt-1">{completedMilestonesCount}</span>
        </div>
        <div className="glass-card rounded-2xl p-4 text-center">
          <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">Last Sync</span>
          <span className="font-display font-bold text-xs text-slate-500 block mt-2.5">
            {new Date(roadmap.updatedAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
          </span>
        </div>
      </div>

      {/* Dynamic Milestones Timeline */}
      <div className="relative pl-1">
        {roadmap.milestones.map((milestone, mIdx) => {
          const isExpanded = !!expandedMilestones[mIdx];
          const hasUncompletedPrev = roadmap.milestones.slice(0, mIdx).some(m => !m.isCompleted);
          
          return (
            <div key={mIdx} className="relative pb-8 last:pb-0">
              {/* Vertical connecting line */}
              {mIdx < roadmap.milestones.length - 1 && (
                <div className="timeline-line"></div>
              )}

              {/* Milestone Row */}
              <div className="flex items-start gap-4">
                {/* Circle Indicator */}
                <button 
                  onClick={() => toggleMilestoneExpand(mIdx)}
                  className="timeline-dot focus:outline-none cursor-pointer mt-1"
                >
                  {milestone.isCompleted ? (
                    <CheckCircle2 className="w-10 h-10 text-orange-500 bg-white rounded-full shrink-0 shadow-sm" />
                  ) : (
                    <div className={`w-10 h-10 rounded-full border-2 bg-white flex items-center justify-center shrink-0 shadow-xs ${
                      hasUncompletedPrev 
                        ? 'border-slate-200 text-slate-400' 
                        : 'border-orange-500/50 text-orange-500 font-bold'
                    }`}>
                      <span className="text-xs font-bold">{mIdx + 1}</span>
                    </div>
                  )}
                </button>

                {/* Milestone Detail Card */}
                <div className="flex-1 min-w-0">
                  <div className="glass-card rounded-3xl overflow-hidden">
                    <div 
                      onClick={() => toggleMilestoneExpand(mIdx)}
                      className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-all select-none"
                    >
                      <div>
                        <h3 className={`font-display font-bold text-base md:text-lg tracking-tight ${
                          milestone.isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'
                        }`}>
                          {milestone.title}
                        </h3>
                        <p className="text-xs text-slate-500 font-semibold mt-1">
                          {milestone.tasks.filter(t => t.isCompleted).length} of {milestone.tasks.length} tasks completed
                        </p>
                      </div>
                      <div>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {/* Expandable tasks & assets container */}
                    {isExpanded && (
                      <div className="px-5 pb-5 pt-1 border-t border-slate-100 bg-slate-50/[0.01] space-y-6">
                        
                        {/* Tasks Checklist */}
                        <div>
                          <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">Topic Checklist</h4>
                          <div className="space-y-2.5">
                            {milestone.tasks.map((task) => (
                              <div 
                                key={task.id}
                                className="flex items-center gap-3 p-3.5 bg-white border border-slate-100 rounded-xl hover:border-slate-200 transition-all"
                              >
                                <button
                                  onClick={() => handleToggleTask(task.id, task.isCompleted)}
                                  className="w-5 h-5 rounded-md border border-slate-300 flex items-center justify-center hover:border-orange-500 transition-all shrink-0 cursor-pointer bg-white"
                                >
                                  {task.isCompleted && (
                                    <div className="w-2.5 h-2.5 rounded-xs bg-orange-500 animate-scale-up"></div>
                                  )}
                                </button>
                                <span className={`text-sm font-semibold ${
                                  task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'
                                }`}>
                                  {task.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Curated Resources List - Replicates the clean Linkedin / Resume reframing boxes in the photo */}
                        {milestone.resources && milestone.resources.length > 0 && (
                          <div className="pt-2">
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3">Curated Learning Assets</h4>
                            <div className="grid md:grid-cols-2 gap-3.5">
                              {milestone.resources.map((res, rIdx) => (
                                <a
                                  key={rIdx}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-between p-4 bg-white border border-slate-150 rounded-2xl hover:border-orange-500/20 hover:shadow-md hover:shadow-orange-500/[0.02] transition-all group cursor-pointer"
                                >
                                  <div className="flex items-center gap-4 min-w-0">
                                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${getResourceBgColor(res.type)}`}>
                                      {getResourceIcon(res.type)}
                                    </div>
                                    <div className="min-w-0">
                                      <span className="block text-xs font-bold text-slate-800 truncate pr-2 group-hover:text-orange-500 transition-colors">
                                        {res.title}
                                      </span>
                                      <span className="block text-[9px] text-slate-400 uppercase font-bold tracking-widest mt-0.5">
                                        {res.type}
                                      </span>
                                    </div>
                                  </div>
                                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
    </div>
  );
}
