import React, { createContext, useContext, useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Compass, LayoutDashboard, FileText, Map, LogOut, Menu, X } from 'lucide-react';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Assessment from './components/Assessment';
import RoadmapView from './components/RoadmapView';

// Auth Context Setup
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (data.success) {
          setUser(data.user);
        } else {
          logout();
        }
      } catch (err) {
        console.error('Error validation token:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  const login = async (emailOrUsername, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrUsername, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        navigate('/');
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      return { success: false, message: 'Server connection failed' };
    }
  };

  const register = async (username, email, password) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
        navigate('/');
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      return { success: false, message: 'Server connection failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-orange-500/10 animate-pulse"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-orange-500 animate-spin"></div>
        </div>
      </div>
    );
  }

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Assessment', path: '/assessment', icon: FileText },
    { name: 'Career Roadmap', path: '/roadmap', icon: Map },
  ];

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      <div className="min-h-screen flex bg-slate-50 font-sans text-slate-800 selection:bg-orange-500/10">
        
        {/* Protected Area Layout */}
        {user ? (
          <>
            {/* Sidebar (Desktop) */}
            <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-100 p-6 shrink-0 z-30 shadow-xs">
              {/* Brand Logo - Styled like PivotQ */}
              <div className="flex items-center gap-3 mb-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                  <Compass className="w-5 h-5 text-white animate-spin-slow" />
                </div>
                <div>
                  <h1 className="font-display font-black text-xl leading-tight text-slate-900 tracking-tight flex items-center">
                    Pivot<span className="text-orange-500 font-extrabold">Q</span>
                  </h1>
                  <p className="text-[9px] text-slate-400 font-bold tracking-widest uppercase">Career Blueprint</p>
                </div>
              </div>

              {/* Navigation Links */}
              <nav className="flex-1 space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-orange-500/5 text-orange-600 border-l-2 border-orange-500'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-orange-500' : 'text-slate-400'}`} />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              {/* User Info & Logout */}
              <div className="mt-auto pt-6 border-t border-slate-100">
                <div className="flex items-center gap-3 px-2 mb-4">
                  <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold truncate text-slate-800">{user.username}</p>
                    <p className="text-xs truncate text-slate-400 font-medium">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-red-500 hover:bg-red-50/50 transition-all duration-200 cursor-pointer"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            </aside>

            {/* Mobile Sidebar (Drawer) */}
            {sidebarOpen && (
              <div className="lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 transition-opacity duration-300">
                <aside className="w-72 h-full bg-white border-r border-slate-100 p-6 flex flex-col animate-slide-in">
                  <div className="flex items-center justify-between mb-10">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-red-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                        <Compass className="w-5 h-5 text-white" />
                      </div>
                      <h1 className="font-display font-black text-lg text-slate-900">
                        Pivot<span className="text-orange-500">Q</span>
                      </h1>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="p-2 text-slate-400 hover:text-slate-600">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <nav className="flex-1 space-y-1.5">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.path;
                      return (
                        <Link
                          key={item.name}
                          to={item.path}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all ${
                            isActive
                              ? 'bg-orange-500/5 text-orange-600 border-l-2 border-orange-500'
                              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          {item.name}
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="mt-auto pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-3 px-2 mb-4">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{user.username}</p>
                        <p className="text-xs text-slate-400 truncate w-40 font-medium">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-400 hover:text-red-500 hover:bg-red-50/50 transition-all cursor-pointer"
                    >
                      <LogOut className="w-5 h-5" />
                      Logout
                    </button>
                  </div>
                </aside>
              </div>
            )}

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
              {/* Header (Mobile) */}
              <header className="lg:hidden flex items-center justify-between px-6 py-4 bg-white border-b border-slate-100 z-30 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-orange-500 to-red-500 flex items-center justify-center">
                    <Compass className="w-4.5 h-4.5 text-white" />
                  </div>
                  <span className="font-display font-black text-base text-slate-900">
                    Pivot<span className="text-orange-500">Q</span>
                  </span>
                </div>
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-600 cursor-pointer"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </header>

              {/* Dynamic Pages */}
              <main className="flex-1 overflow-y-auto p-6 md:p-10">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/assessment" element={<Assessment />} />
                  <Route path="/roadmap" element={<RoadmapView />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </>
        ) : (
          /* Public Area Layout */
          <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">
            {/* Ambient background glows */}
            <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-orange-500/5 blur-3xl -z-10 animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl -z-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
            
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        )}
      </div>
    </AuthContext.Provider>
  );
}
