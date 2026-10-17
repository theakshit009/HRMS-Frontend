import React, { useState, useEffect } from 'react';
import { 
  Network, Wifi, Clock, ShieldCheck, AlertCircle, CheckCircle2, 
  Plus, Trash2, RefreshCw, RotateCcw, Save, Copy, Server, 
  Sliders, Globe, Info, Loader2, Sparkles, Check
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { io } from 'socket.io-client';

const AttendanceSettings = () => {
  // Config state
  const [officeIps, setOfficeIps] = useState([]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [isCustomConfigured, setIsCustomConfigured] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [updatedByName, setUpdatedByName] = useState('');
  const [envDefaults, setEnvDefaults] = useState({ officeIps: [], startTime: '09:00', endTime: '18:00' });
  
  // Client info state
  const [detectedIp, setDetectedIp] = useState('');
  const [isIpAllowed, setIsIpAllowed] = useState(false);

  // UI state
  const [newIpInput, setNewIpInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [copiedIp, setCopiedIp] = useState(null);
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkIpText, setBulkIpText] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Current system time for live window checking
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const fetchSettings = async (showToast = false) => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${baseUrl}/api/v1/attendance/settings`);
      const { settings, clientInfo } = response.data;

      setOfficeIps(settings.officeIps || []);
      setStartTime(settings.startTime || '09:00');
      setEndTime(settings.endTime || '18:00');
      setIsCustomConfigured(Boolean(settings.isCustomConfigured));
      setLastUpdated(settings.updatedAt);
      setUpdatedByName(settings.updatedByName || 'Admin');
      setEnvDefaults(settings.envDefaults || { officeIps: [], startTime: '09:00', endTime: '18:00' });

      setDetectedIp(clientInfo?.detectedIp || '');
      setIsIpAllowed(Boolean(clientInfo?.isIpAllowed));
      setBulkIpText((settings.officeIps || []).join('\n'));
      setHasUnsavedChanges(false);

      if (showToast) {
        toast.success("Settings refreshed from server");
      }
    } catch (error) {
      console.error("Fetch Settings Error:", error);
      toast.error(error.response?.data?.message || "Failed to load attendance settings");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();

    // Socket.io for realtime sync if updated by another HR
    const socket = io(baseUrl);
    socket.on('attendance_settings_updated', (data) => {
      setOfficeIps(data.officeIps || []);
      setStartTime(data.startTime || '09:00');
      setEndTime(data.endTime || '18:00');
      setLastUpdated(data.updatedAt);
      setIsCustomConfigured(true);
      toast("Attendance settings updated in realtime", {
        icon: '🔄',
        style: {
          borderRadius: '12px',
          background: '#1e293b',
          color: '#f8fafc',
        }
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Recalculate if detected IP is allowed whenever officeIps or detectedIp changes
  useEffect(() => {
    if (!detectedIp) return;
    if (officeIps.length === 0) {
      setIsIpAllowed(true);
    } else {
      setIsIpAllowed(officeIps.includes(detectedIp));
    }
  }, [officeIps, detectedIp]);

  // Handle adding a single IP
  const handleAddIp = (ipToAdd = newIpInput) => {
    const trimmed = ipToAdd.trim();
    if (!trimmed) {
      toast.error("Please enter an IP address");
      return;
    }

    if (officeIps.includes(trimmed)) {
      toast.error("This IP address is already in the list");
      return;
    }

    const updated = [...officeIps, trimmed];
    setOfficeIps(updated);
    setBulkIpText(updated.join('\n'));
    setNewIpInput('');
    setHasUnsavedChanges(true);
    toast.success(`Added ${trimmed}`);
  };

  // Handle removing an IP
  const handleRemoveIp = (ipToRemove) => {
    const updated = officeIps.filter(ip => ip !== ipToRemove);
    setOfficeIps(updated);
    setBulkIpText(updated.join('\n'));
    setHasUnsavedChanges(true);
    toast.success(`Removed ${ipToRemove}`);
  };

  // Handle bulk IP text changes
  const handleApplyBulkIps = () => {
    const parsed = bulkIpText
      .split(/[\n,]+/)
      .map(ip => ip.trim())
      .filter(Boolean);
    
    // Deduplicate
    const unique = Array.from(new Set(parsed));
    setOfficeIps(unique);
    setBulkMode(false);
    setHasUnsavedChanges(true);
    toast.success(`Updated IP list (${unique.length} entries)`);
  };

  // Copy IP to clipboard
  const handleCopyIp = (ip) => {
    navigator.clipboard.writeText(ip);
    setCopiedIp(ip);
    setTimeout(() => setCopiedIp(null), 2000);
    toast.success("IP copied to clipboard");
  };

  // Save changes to backend
  const handleSaveSettings = async () => {
    if (!startTime || !endTime) {
      toast.error("Please provide both start and end times.");
      return;
    }

    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    if (startH * 60 + startM >= endH * 60 + endM) {
      toast.error("Shift end time must be later than start time.");
      return;
    }

    setIsSaving(true);
    try {
      const response = await axios.put(`${baseUrl}/api/v1/attendance/settings`, {
        officeIps,
        startTime,
        endTime
      });

      const updated = response.data.settings;
      setOfficeIps(updated.officeIps || []);
      setStartTime(updated.startTime);
      setEndTime(updated.endTime);
      setIsCustomConfigured(true);
      setLastUpdated(updated.updatedAt);
      setUpdatedByName(updated.updatedByName || 'HR Admin');
      setHasUnsavedChanges(false);

      toast.success(response.data.message || "Attendance settings successfully updated!");
    } catch (error) {
      console.error("Save Settings Error:", error);
      toast.error(error.response?.data?.message || "Failed to update attendance settings.");
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to environment variable defaults
  const handleResetToEnv = async () => {
    if (!window.confirm("Are you sure you want to revert custom settings to the environment variable defaults (.env)?")) {
      return;
    }

    setIsResetting(true);
    try {
      const response = await axios.post(`${baseUrl}/api/v1/attendance/settings/reset`);
      const defaults = response.data.settings;

      setOfficeIps(defaults.officeIps || []);
      setStartTime(defaults.startTime);
      setEndTime(defaults.endTime);
      setIsCustomConfigured(false);
      setLastUpdated(null);
      setUpdatedByName('Environment Default');
      setBulkIpText((defaults.officeIps || []).join('\n'));
      setHasUnsavedChanges(false);

      toast.success("Settings restored to environment variable defaults!");
    } catch (error) {
      console.error("Reset Settings Error:", error);
      toast.error(error.response?.data?.message || "Failed to reset settings.");
    } finally {
      setIsResetting(false);
    }
  };

  // Live calculation of shift window and status
  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const [startH, startM] = (startTime || "09:00").split(':').map(Number);
  const [endH, endM] = (endTime || "18:00").split(':').map(Number);
  const startMinutes = (startH || 0) * 60 + (startM || 0);
  const endMinutes = (endH || 0) * 60 + (endM || 0);
  const isWindowActive = currentMinutes >= startMinutes && currentMinutes <= endMinutes;

  const durationMinutes = Math.max(0, endMinutes - startMinutes);
  const durationHours = Math.floor(durationMinutes / 60);
  const durationRemainingMinutes = durationMinutes % 60;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
        <p className="text-lg font-medium">Loading Attendance & Network Settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-16 pt-4 px-2 sm:px-4">
      
      {/* ===== HERO / HEADER ===== */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
              <Sliders size={26} />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Attendance & Network Settings
              </h1>
              <p className="text-slate-500 text-sm">
                Control permissible office Wi-Fi / IP addresses and daily attendance check-in timings.
              </p>
            </div>
          </div>
        </div>

        {/* Status badges & Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {isCustomConfigured ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm">
              <Sparkles size={13} className="text-emerald-500" /> Managed via HR Portal
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 shadow-sm">
              <Server size={13} className="text-sky-500" /> Environment Defaults (.env)
            </span>
          )}

          <button
            onClick={() => fetchSettings(true)}
            title="Refresh from server"
            className="p-2 text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl shadow-sm transition-all"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Unsaved changes alert bar */}
      {hasUnsavedChanges && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 flex items-center justify-between shadow-sm animate-pulse">
          <div className="flex items-center gap-3">
            <AlertCircle size={20} className="text-amber-600 shrink-0" />
            <div>
              <p className="font-bold text-sm">You have unsaved changes</p>
              <p className="text-xs text-amber-700">Remember to click "Save Settings" below to enforce the updated network and timing rules.</p>
            </div>
          </div>
          <button
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow transition-all flex items-center gap-1.5"
          >
            {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Save Now
          </button>
        </div>
      )}

      {/* ===== LIVE DETECTED IP CARD ===== */}
      <div className="mb-8 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 shadow-xl relative overflow-hidden border border-slate-700/50">
        <div className="absolute -right-8 -top-8 w-44 h-44 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
              isIpAllowed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            }`}>
              <Wifi size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">Current Network Detection</span>
                {isIpAllowed ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 size={12} /> Authorized Network
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <AlertCircle size={12} /> Unauthorized / Mismatched IP
                  </span>
                )}
              </div>
              <p className="text-2xl font-mono font-bold text-white tracking-wide">
                {detectedIp || '127.0.0.1'}
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-lg">
                This is the public/local IP detected by Express from your current device. Employees must be connected to an authorized office IP to mark face attendance.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {detectedIp && !officeIps.includes(detectedIp) && (
              <button
                onClick={() => handleAddIp(detectedIp)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md active:scale-95"
              >
                <Plus size={16} /> Whitelist My Current IP
              </button>
            )}

            {!officeIps.includes('127.0.0.1') && (
              <button
                onClick={() => handleAddIp('127.0.0.1')}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition-all"
              >
                + Add Localhost (127.0.0.1)
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ===== LEFT COLUMN: OFFICE IP WHITELIST (7 COLS) ===== */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Network size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Authorized Office IPs</h2>
                  <p className="text-xs text-slate-500">Only devices on these IP addresses can record attendance</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
                  {officeIps.length} {officeIps.length === 1 ? 'IP' : 'IPs'}
                </span>
                <button
                  type="button"
                  onClick={() => setBulkMode(!bulkMode)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline px-2 py-1"
                >
                  {bulkMode ? 'Normal View' : 'Bulk Edit'}
                </button>
              </div>
            </div>

            {bulkMode ? (
              /* Bulk IP Edit Area */
              <div className="space-y-4">
                <p className="text-xs text-slate-500">
                  Enter IP addresses separated by newlines or commas. Duplicate and empty lines will be automatically sanitized.
                </p>
                <textarea
                  rows={8}
                  value={bulkIpText}
                  onChange={(e) => setBulkIpText(e.target.value)}
                  placeholder="127.0.0.1&#10;192.168.1.1&#10;103.24.52.12"
                  className="w-full font-mono text-sm p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all text-slate-800"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBulkIpText(officeIps.join('\n'));
                      setBulkMode(false);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyBulkIps}
                    className="px-5 py-2 text-xs font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow"
                  >
                    Apply Bulk IPs
                  </button>
                </div>
              </div>
            ) : (
              /* Standard Single IP Input + List */
              <>
                <div className="flex items-center gap-3 mb-6">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="e.g. 192.168.1.100 or 103.55.20.10"
                      value={newIpInput}
                      onChange={(e) => setNewIpInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddIp();
                        }
                      }}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all placeholder:text-slate-400 placeholder:font-sans"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddIp()}
                    className="flex items-center gap-2 px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 shrink-0"
                  >
                    <Plus size={16} /> Add IP
                  </button>
                </div>

                {/* IP Tag List */}
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                  {officeIps.length === 0 ? (
                    <div className="p-8 rounded-2xl border-2 border-dashed border-slate-200 text-center text-slate-400">
                      <Globe size={32} className="mx-auto mb-2 opacity-50 text-slate-400" />
                      <p className="font-semibold text-sm text-slate-600">No Office IPs Configured</p>
                      <p className="text-xs text-slate-400 mt-1">
                        When no IPs are specified, IP verification is bypassed. Add an office IP to enforce location restrictions.
                      </p>
                    </div>
                  ) : (
                    officeIps.map((ip, index) => {
                      const isCurrent = ip === detectedIp;
                      return (
                        <div
                          key={index}
                          className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                            isCurrent
                              ? 'bg-blue-50/50 border-blue-200 ring-1 ring-blue-500/20'
                              : 'bg-slate-50 border-slate-200/80 hover:bg-white hover:border-slate-300 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                            <span className="font-mono text-sm font-semibold text-slate-800">{ip}</span>
                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-600 text-white tracking-wider">
                                YOU
                              </span>
                            )}
                            {ip === '127.0.0.1' && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-200 text-slate-700">
                                Localhost
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopyIp(ip)}
                              title="Copy IP"
                              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                            >
                              {copiedIp === ip ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveIp(ip)}
                              title="Remove IP"
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-start gap-2 text-xs text-slate-500">
              <Info size={15} className="text-blue-500 shrink-0 mt-0.5" />
              <span>
                Employees attempting to mark attendance or checkout from an unauthorized IP will receive an <strong>IP Mismatch</strong> rejection.
              </span>
            </div>
          </div>
        </div>

        {/* ===== RIGHT COLUMN: ATTENDANCE TIMINGS (5 COLS) ===== */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Clock size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Attendance Hours Window</h2>
                <p className="text-xs text-slate-500">Allowed daily check-in time range</p>
              </div>
            </div>

            {/* Shift Window Active Status */}
            <div className={`p-4 rounded-2xl mb-6 flex items-center justify-between border ${
              isWindowActive 
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' 
                : 'bg-amber-50/70 border-amber-200 text-amber-900'
            }`}>
              <div className="flex items-center gap-2.5">
                <span className={`w-3 h-3 rounded-full animate-ping ${isWindowActive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider">
                    {isWindowActive ? 'Shift Window Open' : 'Shift Window Closed'}
                  </p>
                  <p className="text-xs opacity-80">
                    Current Time: {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 bg-white rounded-full shadow-sm">
                {durationHours}h {durationRemainingMinutes}m Window
              </span>
            </div>

            {/* Time Pickers */}
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Shift Opening Time (Start)
                </label>
                <div className="relative">
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => {
                      setStartTime(e.target.value);
                      setHasUnsavedChanges(true);
                    }}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-semibold text-base focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <Clock size={18} />
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Employees cannot mark attendance before this time.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Shift Closing Time (End)
                </label>
                <div className="relative">
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => {
                      setEndTime(e.target.value);
                      setHasUnsavedChanges(true);
                    }}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 font-semibold text-base focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <Clock size={18} />
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Check-in requests after this time are rejected.</p>
              </div>
            </div>

            {/* Visual Shift Bar */}
            <div className="mt-8 p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-2">
                <span>{startTime}</span>
                <span className="text-blue-600 font-bold">{durationHours} Hours Duration</span>
                <span>{endTime}</span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden flex">
                <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full w-full" />
              </div>
            </div>
          </div>

          {/* ===== ENVIRONMENT FALLBACK INFO CARD ===== */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Server size={16} className="text-slate-500" />
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Environment Fallback (.env)
                </h3>
              </div>
              <button
                type="button"
                onClick={handleResetToEnv}
                disabled={isResetting}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:underline disabled:opacity-50"
              >
                {isResetting ? <Loader2 size={12} className="animate-spin" /> : <RotateCcw size={12} />}
                Revert to .env Defaults
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600 font-mono bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-400">START_TIME:</span>
                <span className="font-bold text-slate-800">{envDefaults.startTime || '09:00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">END_TIME:</span>
                <span className="font-bold text-slate-800">{envDefaults.endTime || '18:00'}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-slate-400">OFFICE_IP:</span>
                <span className="font-bold text-slate-800 text-right truncate max-w-[180px]">
                  {envDefaults.officeIps && envDefaults.officeIps.length > 0 ? envDefaults.officeIps.join(', ') : '(None)'}
                </span>
              </div>
            </div>

            {lastUpdated && (
              <p className="text-[11px] text-slate-400 mt-3 text-center">
                Last modified {new Date(lastUpdated).toLocaleString()} by <span className="font-semibold text-slate-600">{updatedByName}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ===== BOTTOM STICKY ACTION BAR ===== */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-white rounded-3xl border border-slate-200 shadow-lg">
        <div className="flex items-center gap-3">
          <ShieldCheck size={22} className="text-emerald-600" />
          <span className="text-xs text-slate-500">
            Changes take effect immediately across all employee face recognition check-ins and checkouts.
          </span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => fetchSettings(true)}
            className="flex-1 sm:flex-none px-5 py-3 rounded-2xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-all active:scale-95"
          >
            Discard Changes
          </button>
          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50 active:scale-95"
          >
            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {isSaving ? 'Saving Changes...' : 'Save & Enforce Settings'}
          </button>
        </div>
      </div>

    </div>
  );
};

export default AttendanceSettings;
