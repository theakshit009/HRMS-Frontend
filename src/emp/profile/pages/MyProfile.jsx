import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { 
  User, Mail, Phone, MapPin, Calendar, Briefcase, 
  ShieldCheck, RefreshCw, KeyRound, Copy, Check, X, Loader2
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const MyProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Interactivity State
  const [copiedId, setCopiedId] = useState('');
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await axios.get(`${baseUrl}/api/v1/hr/employeeDetails`);
      setProfile(res.data.data);
      toast.success("Profile synced with server!");
    } catch (error) {
      console.error(error);
      toast.error('Failed to communicate with HR systems.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setIsChangingPassword(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      await axios.post(`${baseUrl}/api/v1/auth/changePassword`, {
        oldPassword,
        newPassword
      });
      toast.success("Password Updated!");
      setIsPasswordModalOpen(false);
      setOldPassword('');
      setNewPassword('');
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedId(''), 2000); // Visual reset
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-indigo-600" size={48} />
      </div>
    );
  }

  const hasFaceVector = profile.faceVector && profile.faceVector.length > 0;

  return (
    <div className="max-w-6xl mx-auto pb-10">
      
      {/* View Header */}
      <div className="mb-8 pl-1">
        <h1 className="text-3xl font-bold text-slate-800">My Profile</h1>
        <p className="text-slate-500 mt-1 font-medium">Manage your personal and professional identity.</p>
      </div>

      <div className="flex flex-col gap-6">

        {/* --- 1. BANNER & IDENTITY CARD --- */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200 relative overflow-hidden flex flex-col md:flex-row items-center md:items-start gap-8">
           {/* Abstract Background Splash */}
           <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-50 rounded-full blur-3xl opacity-50 z-0"></div>

           {/* Avatar Area */}
           <div className="relative z-10 shrink-0">
             <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-tr from-indigo-100 to-indigo-50 border-4 border-white shadow-xl flex items-center justify-center relative">
                <span className="text-4xl md:text-5xl font-black text-indigo-400 tracking-tighter">
                   {profile.fullName.split(' ').map(n=>n[0]).join('')}
                </span>
                
                {/* Active verification badge */}
                {hasFaceVector && (
                   <div className="absolute bottom-2 right-2 bg-emerald-500 text-white p-1.5 rounded-full border-2 border-white shadow-sm" title="Biometrics Verified">
                      <ShieldCheck size={18} />
                   </div>
                )}
             </div>
           </div>

           {/* Core Info Area */}
           <div className="flex-1 text-center md:text-left z-10 w-full">
             <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                
                <div>
                  <h2 className="text-3xl font-bold text-slate-800 mb-1">{profile.fullName}</h2>
                  <p className="text-lg text-indigo-600 font-medium mb-3">{profile.designation}</p>
                  
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-sm">
                     <span className={`px-3 py-1 rounded-full font-medium border ${
                       profile.employmentType === 'Full-Time' || profile.employmentType === 'Permanent' 
                       ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                       : 'bg-amber-50 text-amber-700 border-amber-200'
                     }`}>
                        {profile.employmentType === 'Full-Time' ? 'Permanent Employee' : profile.employmentType}
                     </span>
                     
                     <div className="flex items-center gap-1.5 bg-slate-100 text-slate-600 px-3 py-1 rounded-full border border-slate-200">
                        <span className="font-mono">{profile.email}</span>
                        <button onClick={() => handleCopy(profile.email, 'email')} className="text-slate-400 hover:text-indigo-600 transition-colors">
                          {copiedId === 'email' ? <Check size={14} className="text-emerald-500"/> : <Copy size={14} />}
                        </button>
                     </div>
                  </div>
                </div>

                {/* Top Right Controls */}
                <div className="flex items-center justify-center md:justify-end gap-3 mt-4 md:mt-0">
                  <button 
                    onClick={() => setIsPasswordModalOpen(true)}
                    className="p-2.5 bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all shadow-sm flex items-center justify-center" 
                    title="Change Password"
                  >
                     <KeyRound size={20} />
                  </button>
                  <button 
                    onClick={fetchProfileData}
                    disabled={loading}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200 disabled:opacity-70 font-medium"
                  >
                     <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                     {loading ? 'Syncing...' : 'Sync HR Data'}
                  </button>
                </div>
             </div>
           </div>
        </div>

        {/* --- 2. BENTO GRID SECTIONS --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

           {/* Personal Details */}
           <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col h-full lg:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                 <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <User size={20} />
                 </div>
                 <h3 className="text-lg font-bold text-slate-800">Personal Details</h3>
              </div>

              <div className="space-y-5 flex-1">
                 <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Employee ID</p>
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-slate-800 font-medium text-lg tracking-wider">{profile.employeeId}</p>
                      <button onClick={() => handleCopy(profile.employeeId, 'empid')} className="text-slate-400 hover:text-indigo-600 transition-colors bg-slate-50 p-1.5 rounded-md">
                        {copiedId === 'empid' ? <Check size={16} className="text-emerald-500"/> : <Copy size={16} />}
                      </button>
                    </div>
                 </div>
                 <hr className="border-slate-100" />
                 <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1 flex items-center gap-1.5"><Phone size={14}/> Phone Number</p>
                    <p className="text-slate-700 font-medium">{profile.phone}</p>
                 </div>
                 <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1 flex items-center gap-1.5"><Calendar size={14}/> Date of Birth</p>
                    <p className="text-slate-700 font-medium">{new Date(profile.dob).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric'})}</p>
                 </div>
                 <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1 flex items-center gap-1.5"><MapPin size={14}/> Permanent Address</p>
                    <p className="text-slate-700 font-medium leading-snug">{profile.address}</p>
                 </div>
              </div>
           </div>

           {/* Professional Information */}
           <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col h-full lg:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                 <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <Briefcase size={20} />
                 </div>
                 <h3 className="text-lg font-bold text-slate-800">Professional Info</h3>
              </div>

              <div className="space-y-5 flex-1">
                 <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Department Wing</p>
                    <p className="text-slate-800 font-medium text-lg">{profile.department}</p>
                 </div>
                 <hr className="border-slate-100" />
                 <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Joining Date</p>
                    <p className="text-slate-700 font-medium">{new Date(profile.joiningDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric'})}</p>
                 </div>
                 
                 {/* Reporting Manager Block */}
                 <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mt-2">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Reporting Manager</p>
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500 text-sm">
                          {(profile.reportingManagerDetails?.name || profile.reportingManager || '?').split(' ').map(n=>n[0]).join('')}
                       </div>
                       <div>
                          <p className="font-bold text-slate-800 leading-tight">{profile.reportingManagerDetails?.name || profile.reportingManager}</p>
                          {profile.reportingManagerDetails?.email && (
                            <a href={`mailto:${profile.reportingManagerDetails.email}`} className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 mt-0.5" title="Email Manager">
                               <Mail size={12}/> {profile.reportingManagerDetails.email}
                            </a>
                          )}
                       </div>
                    </div>
                 </div>
              </div>
           </div>

           {/* Security & Emergency */}
           <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col h-full lg:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                 <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                    <ShieldCheck size={20} />
                 </div>
                 <h3 className="text-lg font-bold text-slate-800">Security & Alerts</h3>
              </div>

              <div className="space-y-5 flex-1">
                 
                 {/* Biometric Status */}
                 <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Automated Hardware Check-in</p>
                    <div className={`p-3 rounded-xl border flex items-center justify-between ${hasFaceVector ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'}`}>
                       <div className="flex items-center gap-2">
                          <ScanFace size={18} className={hasFaceVector ? "text-emerald-500" : "text-rose-500"}/>
                          <span className="font-medium text-sm">Biometric Map</span>
                       </div>
                       <span className="text-xs font-bold uppercase tracking-wider">{hasFaceVector ? "Active" : "Missing"}</span>
                    </div>
                 </div>

                 <hr className="border-slate-100" />
                 
                 {/* Emergency Contact */}
                 <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">Emergency Contact</p>
                    <div className="p-4 bg-rose-50/30 border border-rose-100 rounded-xl">
                       <p className="font-bold text-slate-800 mb-1">{profile.emergencyContact || 'Not Provided'}</p>
                    </div>
                 </div>

              </div>
           </div>

        </div>
      </div>

      {/* --- PASSWORD MODAL OVERLAY --- */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in-up">
           <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col">
              
              <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100 rounded-full blur-2xl -mt-10 -mr-10"></div>
                 <h3 className="text-lg font-bold text-slate-800 relative z-10 flex items-center gap-2">
                    <KeyRound size={20} className="text-indigo-600"/> Change Password
                 </h3>
                 <button onClick={() => setIsPasswordModalOpen(false)} className="relative z-10 text-slate-400 hover:text-rose-500 p-2 rounded-full hover:bg-slate-200 transition-colors">
                   <X size={20} />
                 </button>
              </div>

              <div className="p-6">
                <p className="text-sm text-slate-500 mb-5">Update your onboarding security tokens permanently.</p>
                <form className="space-y-4" onSubmit={handleChangePassword}>
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
                      <input 
                        type="password" 
                        required 
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors" 
                      />
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                      <input 
                        type="password" 
                        required 
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors" 
                      />
                   </div>
                   <button 
                      type="submit" 
                      disabled={isChangingPassword}
                      className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-medium py-2.5 rounded-xl hover:bg-indigo-700 transition-all mt-2 disabled:opacity-75"
                   >
                      {isChangingPassword ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                      Secure Account
                   </button>
                </form>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

// Extracted from lucide imports above
const ScanFace = ({size, className}) => (
   <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>
   </svg>
);

export default MyProfile;
