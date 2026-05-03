import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Layout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const role = user?.role || 'EMP'; 

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - Visible on sm screens and up */}
      <aside className="w-64 bg-slate-900 text-white flex-col hidden sm:flex shadow-xl">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-2xl font-bold tracking-wider">
            <span className="text-blue-500">HR</span>MS
          </h2>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {role === 'HR' ? (
            <>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-4 ml-2">HR Controls</div>
              <NavLink to="/hr/dashboard" className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
                Dashboard
              </NavLink>
              <NavLink to="/hr/onboarding" className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
                Onboarding
              </NavLink>
              <NavLink to="/hr/all-attendance" className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
                All Attendance
              </NavLink>
              <NavLink to="/hr/manual-attendance" className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
                Manual Attendance
              </NavLink>
            </>
          ) : (
            <>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-4 ml-2">Employee Portal</div>
              <NavLink to="/emp/face-attendance" className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
                Face Attendance
              </NavLink>
              <NavLink to="/emp/my-attendance" className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
                My Attendance
              </NavLink>
              <NavLink to="/emp/profile" className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
                My Profile
              </NavLink>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950/50">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-all"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Simple Mobile Header */}
        <header className="bg-white border-b border-gray-200 p-4 sm:hidden flex justify-between items-center shadow-sm z-10 block shrink-0">
           <h2 className="text-xl font-bold text-slate-800"><span className="text-blue-600">HR</span>MS</h2>
           <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition-colors">
              <LogOut size={20}/>
           </button>
        </header>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50 relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
