import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, Sliders } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Layout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const role = user?.role || 'EMP'; 

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-screen bg-gray-50 relative overflow-hidden">
      {/* Backdrop for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 sm:hidden transition-opacity duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300 ease-in-out transform
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        sm:relative sm:translate-x-0 sm:flex shadow-2xl
      `}>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-2xl font-bold tracking-wider">
            <span className="text-blue-500">HR</span>MS
          </h2>
          {/* Close button for mobile */}
          <button 
            className="sm:hidden text-slate-400 hover:text-white transition-colors"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {role === 'HR' ? (
            <>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-4 ml-2">HR Controls</div>
              <NavLink 
                to="/hr/dashboard" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                Dashboard
              </NavLink>
              <NavLink 
                to="/hr/onboarding" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                Onboarding
              </NavLink>
              <NavLink 
                to="/hr/all-attendance" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                All Attendance
              </NavLink>
              <NavLink 
                to="/hr/manual-attendance" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                Manual Attendance
              </NavLink>
              <NavLink 
                to="/hr/attendance-settings" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                Attendance Settings
              </NavLink>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-4 ml-2">My Self Service</div>
              <NavLink 
                to="/emp/face-attendance" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                Mark Face Attendance
              </NavLink>
              <NavLink 
                to="/emp/my-attendance" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                My Attendance History
              </NavLink>
            </>
          ) : (
            <>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-4 ml-2">Employee Portal</div>
              <NavLink 
                to="/emp/face-attendance" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                Face Attendance
              </NavLink>
              <NavLink 
                to="/emp/my-attendance" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                My Attendance
              </NavLink>
              <NavLink 
                to="/emp/profile" 
                onClick={() => setIsSidebarOpen(false)}
                className={({isActive}) => `block px-4 py-2 flex items-center gap-3 rounded-lg transition-all ease-in-out ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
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
        {/* Mobile Header */}
        <header className="bg-white border-b border-gray-200 p-4 sm:hidden flex justify-between items-center shadow-sm z-30 block shrink-0">
           <div className="flex items-center gap-3">
             <button 
               onClick={() => setIsSidebarOpen(true)}
               className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
             >
               <Menu size={24} />
             </button>
             <h2 className="text-xl font-bold text-slate-800"><span className="text-blue-600">HR</span>MS</h2>
           </div>
           <button onClick={handleLogout} className="text-slate-500 hover:text-red-500 transition-colors p-2">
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
