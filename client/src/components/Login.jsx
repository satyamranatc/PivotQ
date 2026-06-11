import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../App';

export default function Login() {
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emailOrUsername || !password) {
      setError('Please fill in all fields');
      return;
    }
    setError('');
    setSubmitting(true);
    
    const res = await login(emailOrUsername, password);
    setSubmitting(false);
    if (!res.success) {
      setError(res.message || 'Failed to authenticate');
    }
  };

  return (
    <div className="w-full max-w-md glass-card rounded-3xl p-8 shadow-xl relative overflow-hidden border border-slate-100">
      {/* Decorative top bar */}
      <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-orange-500 via-red-500 to-amber-500"></div>

      {/* Header */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20 mb-4 animate-bounce-slow">
          <Compass className="w-7 h-7 text-white" />
        </div>
        <h2 className="font-display font-black text-2xl md:text-3xl text-slate-900 tracking-tight">Welcome Back</h2>
        <p className="text-slate-500 text-sm mt-1 font-medium">Map your skills, align your career</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl text-sm leading-relaxed animate-shake">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email or Username</label>
          <div className="relative">
            <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="name@example.com"
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-sm text-slate-800 transition-all placeholder:text-slate-400 font-medium"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-sm text-slate-800 transition-all placeholder:text-slate-400 font-medium"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-6 py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 active:scale-[0.98] rounded-2xl text-sm font-bold tracking-wide shadow-lg shadow-orange-500/20 text-white flex items-center justify-center gap-2 transition-all glow-btn cursor-pointer disabled:opacity-50"
        >
          {submitting ? (
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              Sign In
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Footer */}
      <p className="text-center text-sm text-slate-500 mt-8 font-medium">
        New to PivotQ?{' '}
        <Link to="/register" className="text-orange-500 hover:text-orange-600 font-bold transition-colors">
          Create account
        </Link>
      </p>
    </div>
  );
}
