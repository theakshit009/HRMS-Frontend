import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { 
  Calendar, Clock, CheckCircle2, Coffee, AlertCircle, 
  ChevronDown, FileText, Download, Loader2 
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';



const MyAttendance = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  
  // Filters
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.toLocaleString('default', { month: 'long' })} ${d.getFullYear()}`;
  });
  
  const monthOptions = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return `${d.toLocaleString('default', { month: 'long' })} ${d.getFullYear()}`;
  });
  
  // Pagination / Load More
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  useEffect(() => {
    if (user?.employeeId) {
      fetchMyAttendance(1, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, user?.employeeId]);

  const fetchMyAttendance = async (pageNumber = 1, resetData = false) => {
    setLoading(true);

    try {
      const [monthName, year] = selectedMonth.split(' ');
      const monthIndex = new Date(Date.parse(monthName +" 1, 2012")).getMonth() + 1;

      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await axios.get(`${baseUrl}/api/v1/attendance/monthly`, {
        params: { 
          month: monthIndex, 
          year,
          employeeId: user?.employeeId // Added employeeId here
        }
      });
      const data = res.data;

      let totalMinutes = 0;
      let checkInCount = 0;

      const transformedLogs = data.records.map(record => {
        const d = new Date(record.date);
        const inTime = record.checkInTime ? new Date(record.checkInTime) : null;
        const outTime = record.checkOutTime ? new Date(record.checkOutTime) : null;

        if (inTime) {
          totalMinutes += inTime.getHours() * 60 + inTime.getMinutes();
          checkInCount++;
        }

        return {
          _id: record._id,
          date: record.date,
          day: d.toLocaleDateString('en-US', { weekday: 'long' }),
          checkIn: inTime ? inTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-',
          checkOut: outTime ? outTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-',
          totalHours: record.workingHours ? `${record.workingHours}h` : '-',
          status: record.status
        };
      });

      let avgCheckIn = "-";
      if (checkInCount > 0) {
        const avgMin = Math.floor(totalMinutes / checkInCount);
        const avgHrs = Math.floor(avgMin / 60);
        const avgMins = avgMin % 60;
        const ampm = avgHrs >= 12 ? 'PM' : 'AM';
        const displayHrs = avgHrs % 12 || 12;
        avgCheckIn = `${displayHrs.toString().padStart(2, '0')}:${avgMins.toString().padStart(2, '0')} ${ampm}`;
      }

      setStats({
        totalDaysPresent: `${data.summary.presentDays}/${data.summary.totalDays}`,
        averageCheckIn: avgCheckIn,
        totalWorkHours: data.summary.totalWorkHours,
        remainingLeaves: data.summary.remainingLeaves
      });

      setLogs(transformedLogs);
      setHasMore(false); // No pagination needed for monthly view
      setPage(1);

    } catch (err) {
      toast.error('Could not retrieve attendance records.');
    } finally {
      setLoading(false);
      setIsFetchingMore(false);
    }
  };

  const handleLoadMore = () => {
    // Disabled logic
  };

  // Status rendering utility
  const getStatusBadge = (status) => {
    const defaultClasses = "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium w-max";
    switch(status) {
      case 'Present': return <span className={`${defaultClasses} bg-emerald-50 text-emerald-700`}><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>Present</span>;
      case 'Late': return <span className={`${defaultClasses} bg-amber-50 text-amber-700`}><div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>Late</span>;
      case 'Half-Day': return <span className={`${defaultClasses} bg-blue-50 text-blue-700`}><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>Half-Day</span>;
      case 'Absent': return <span className={`${defaultClasses} bg-rose-50 text-rose-700`}><div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>Absent</span>;
      case 'Holiday': return <span className={`${defaultClasses} bg-slate-100 text-slate-600`}><div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div>Holiday</span>;
      default: return <span className={`${defaultClasses} bg-gray-100 text-gray-600`}>{status}</span>;
    }
  };

  const StatCard = ({ title, value, icon: Icon, colorClass, gradient }) => (
    <div className={`rounded-3xl p-6 border bg-gradient-to-br ${gradient} shadow-sm backdrop-blur-xl relative overflow-hidden`}>
      <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-20 ${colorClass}`}></div>
      <div className="relative z-10 flex flex-col h-full justify-between gap-4">
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center bg-white shadow-sm border border-white/40 text-${colorClass.split('-')[1]}-600`}>
          <Icon size={20} />
        </div>
        <div>
          <h3 className="text-slate-600 text-sm font-medium">{title}</h3>
          <p className="text-2xl font-bold text-slate-800 mt-1">{loading && !stats ? '...' : value}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-10">
      
      {/* Soft Dashboard Header */}
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">My Attendance</h1>
          <p className="text-slate-500 mt-1 font-medium">Review your historical logs and specific performance stats.</p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          {/* Custom Month Filter Dropdown */}
          <div className="relative w-full md:w-48 group">
            <select 
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full appearance-none bg-white border border-slate-200 text-slate-700 py-2.5 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium shadow-sm cursor-pointer"
            >
              {monthOptions.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-hover:text-blue-500 transition-colors" />
          </div>

          <button className="hidden md:flex p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 shadow-sm transition-colors items-center justify-center" title="Export as PDF/CSV">
            <Download size={20} />
          </button>
        </div>
      </div>

      {/* Personal Summary Cards (Softer Theme) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard 
          title="Days Present" 
          value={stats?.totalDaysPresent} 
          icon={CheckCircle2} 
          colorClass="bg-emerald-500"
          gradient="from-emerald-50 to-white border-emerald-100/50"
        />
        <StatCard 
          title="Avg Check-In" 
          value={stats?.averageCheckIn} 
          icon={Clock} 
          colorClass="bg-blue-500"
          gradient="from-blue-50 to-white border-blue-100/50"
        />
        <StatCard 
          title="Total Work Hours" 
          value={stats?.totalWorkHours} 
          icon={Calendar} 
          colorClass="bg-purple-500"
          gradient="from-purple-50 to-white border-purple-100/50"
        />
        <StatCard 
          title="Remaining Leaves" 
          value={stats?.remainingLeaves} 
          icon={Coffee} 
          colorClass="bg-amber-500"
          gradient="from-amber-50 to-white border-amber-100/50"
        />
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-3xl shadow-[0_2px_20px_-5px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-white/50 flex justify-between items-center hidden sm:flex">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
             <FileText size={18} className="text-blue-500"/> Activity Log
           </h2>
        </div>

        {loading ? (
          <div className="p-10 flex flex-col items-center justify-center">
             <Loader2 size={32} className="text-blue-500 animate-spin mb-4" />
             <p className="text-slate-500 font-medium">Fetching your attendance data...</p>
          </div>
        ) : logs.length === 0 ? (
          /* Empty State */
          <div className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
               <AlertCircle size={32} className="text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Records Found</h3>
            <p className="text-slate-500 mt-1 max-w-sm">We couldn't find any attendance logs for {selectedMonth}. If this is a mistake, contact your HR rep.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-500 text-sm">
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium">Check-In</th>
                    <th className="px-6 py-4 font-medium">Check-Out</th>
                    <th className="px-6 py-4 font-medium">Total Hrs</th>
                    <th className="px-6 py-4 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800">{log.date}</span>
                          <span className="text-xs font-medium text-slate-500">{log.day}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-700 font-medium text-sm">{log.checkIn}</td>
                      <td className="px-6 py-4 text-slate-700 font-medium text-sm">{log.checkOut}</td>
                      <td className="px-6 py-4 text-slate-600 text-sm">{log.totalHours}</td>
                      <td className="px-6 py-4 text-right">
                        {getStatusBadge(log.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden flex flex-col p-4 gap-4 bg-slate-50">
              {logs.map((log) => (
                <div key={log._id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col relative overflow-hidden">
                   {/* Left Border Status Indicator */}
                   <div className={`absolute left-0 top-0 bottom-0 w-1 ${log.status === 'Present' ? 'bg-emerald-500' : log.status === 'Absent' ? 'bg-rose-500' : log.status === 'Half-Day' ? 'bg-blue-500' : log.status === 'Holiday' ? 'bg-slate-300' : 'bg-amber-500'}`}></div>
                   
                   <div className="flex justify-between items-start mb-3 pl-2">
                     <div>
                       <p className="font-bold text-slate-800">{log.date}</p>
                       <p className="text-xs text-slate-500">{log.day}</p>
                     </div>
                     {getStatusBadge(log.status)}
                   </div>
                   
                   <div className="bg-slate-50 rounded-xl p-3 grid grid-cols-2 gap-2 mt-2 ml-2">
                      <div>
                        <p className="text-xs text-slate-400 font-medium">Check-In</p>
                        <p className="font-semibold text-slate-700 text-sm">{log.checkIn}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">Check-Out</p>
                        <p className="font-semibold text-slate-700 text-sm">{log.checkOut}</p>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Load More Footer */}
        {!loading && logs.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-4 flex justify-center bg-white">
            {hasMore ? (
              <button 
                onClick={handleLoadMore}
                disabled={isFetchingMore}
                className="flex items-center gap-2 text-sm font-medium text-blue-600 bg-blue-50 px-6 py-2 rounded-full hover:bg-blue-100 transition-colors disabled:opacity-50"
              >
                {isFetchingMore ? <Loader2 size={16} className="animate-spin" /> : <ChevronDown size={16} />}
                {isFetchingMore ? 'Loading More...' : 'Load Mode Records'}
              </button>
            ) : (
              <span className="text-xs text-slate-400 py-2">You've reached the end of the logs.</span>
            )}
          </div>
        )}

      </div>

    </div>
  );
};

export default MyAttendance;
