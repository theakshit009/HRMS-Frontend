import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, Filter, Download, ChevronLeft, ChevronRight, 
  MoreHorizontal, FileText, X, Clock, MapPin, ScanFace, Edit, Sliders 
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

/*
 * -------------------------------------------------------------
 * SAMPLE BACKEND JSON RESPONSE EXPECTED
 * -------------------------------------------------------------
 * {
 *   "success": true,
 *   "totalRecords": 500,
 *   "totalPages": 50,
 *   "currentPage": 1,
 *   "records": [
 *     {
 *       "_id": "60d5ecb8b392a",
 *       "employeeId": "EMP012",
 *       "employeeName": "Jane Doe",
 *       "department": "Engineering",
 *       "date": "2026-04-09T00:00:00.000Z",
 *       "checkIn": "08:45 AM",
 *       "checkOut": "05:15 PM",
 *       "totalHours": "8.5h",
 *       "status": "Present",
 *       "source": "Face",
 *       "locationInfo": "HQ Branch - Main Entrance",
 *       "remarks": ""
 *     }
 *   ]
 * }
 */



const AllAttendande = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination State
  const [searchTerm, setSearchTerm] = useState('');
  const [department, setDepartment] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Slide-over state
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    fetchRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, department, dateFilter]);

  // Debounced search trigger (mock implementation)
  useEffect(() => {
    const handler = setTimeout(() => {
      setPage(1); // Reset to page 1 on new search
      fetchRecords();
    }, 500);
    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const params = new URLSearchParams({ page, limit: 10, search: searchTerm, dept: department, date: dateFilter });
      const res = await axios.get(`${baseUrl}/api/v1/attendance/all?${params.toString()}`);
      
      setRecords(res.data.records);
      setTotalPages(res.data.totalPages);
      setTotalRecords(res.data.totalRecords);
    } catch (error) {
      toast.error("Failed to load attendance records");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Present': return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-medium">Present</span>;
      case 'Late': return <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-medium">Late</span>;
      case 'Absent': return <span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-xs font-medium">Absent</span>;
      case 'Half-Day': return <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium">Half-Day</span>;
      default: return <span className="px-2.5 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-full text-xs font-medium">{status}</span>;
    }
  };

  const handleExport = () => {
    toast.success("Exporting data to CSV. Download will begin shortly.");
    // Window.open('/api/admin/attendance/export?filters...');
  };

  // --- SKELETON LOADER ---
  const renderSkeletons = () => (
    Array(5).fill(0).map((_, i) => (
      <tr key={i} className="animate-pulse border-b border-slate-100">
        <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-3/4"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-12"></div></td>
        <td className="px-6 py-4"><div className="h-6 bg-slate-200 rounded-full w-20"></div></td>
        <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-16"></div></td>
        <td className="px-6 py-4"><div className="h-8 bg-slate-200 rounded-full w-8"></div></td>
      </tr>
    ))
  );

  return (
    <div className="max-w-7xl mx-auto pb-10">
      
      {/* Header & Export */}
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Master Attendance</h1>
          <p className="text-slate-500 mt-1">Review, filter, and track daily check-ins for all employees.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/hr/attendance-settings"
            className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors shadow-sm text-sm font-semibold"
          >
            <Sliders size={16} /> Office & Timing Settings
          </Link>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors shadow-sm text-sm font-medium"
          >
            <Download size={16} /> Export to CSV
          </button>
        </div>
      </div>

      {/* Control Bar (Filters) */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col lg:flex-row gap-4 items-center">
        
        {/* Search */}
        <div className="relative w-full lg:flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Name or EMP ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
          />
        </div>

        {/* Date Filter */}
        <div className="w-full lg:w-48">
          <input 
            type="date" 
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm text-slate-600"
          />
        </div>

        {/* Department Filter */}
        <div className="w-full lg:w-48 relative">
           <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
           <select 
             value={department}
             onChange={(e) => setDepartment(e.target.value)}
             className="pl-9 pr-4 py-2 w-full bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm text-slate-600 appearance-none"
           >
             <option value="All">All Departments</option>
             <option value="Engineering">Engineering</option>
             <option value="Sales">Sales</option>
             <option value="Marketing">Marketing</option>
             <option value="HR">HR</option>
             <option value="Operations">Operations</option>
           </select>
        </div>

      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
                <th className="px-6 py-4 font-medium">Employee Name</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Check-In</th>
                <th className="px-6 py-4 font-medium">Check-Out</th>
                <th className="px-6 py-4 font-medium">Hrs</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Source</th>
                <th className="px-6 py-4 font-medium text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? renderSkeletons() : records.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-slate-500">
                    <FileText size={32} className="mx-auto text-slate-300 mb-3" />
                    No attendance records found matching filters.
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record._id} className="hover:bg-slate-50/70 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800">{record.employeeName}</span>
                        <span className="text-xs text-slate-500">{record.employeeId} • {record.department}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-sm whitespace-nowrap">{record.date}</td>
                    <td className="px-6 py-4 text-slate-800 font-medium text-sm">{record.checkIn}</td>
                    <td className="px-6 py-4 text-slate-800 font-medium text-sm">{record.checkOut}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{record.totalHours}</td>
                    <td className="px-6 py-4">{getStatusBadge(record.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md w-max">
                        {record.source === 'Face' ? <ScanFace size={14} className="text-blue-500"/> : <Edit size={14} className="text-amber-500"/>}
                        {record.source}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => setSelectedRecord(record)}
                        className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-full transition-colors focus:outline-none"
                        title="View Details"
                      >
                        <MoreHorizontal size={20} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="border-t border-slate-200 px-6 py-4 flex items-center justify-between bg-white text-sm">
           <span className="text-slate-500">
             Showing <strong className="text-slate-800">{records.length > 0 ? (page - 1) * 10 + 1 : 0}</strong> to <strong className="text-slate-800">{Math.min(page * 10, totalRecords)}</strong> of <strong className="text-slate-800">{totalRecords}</strong> records
           </span>
           <div className="flex items-center gap-2">
             <button 
               onClick={() => setPage(p => Math.max(1, p - 1))}
               disabled={page === 1}
               className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
             >
               <ChevronLeft size={18} />
             </button>
             <span className="font-medium text-slate-700 px-2">{page} / {totalPages}</span>
             <button 
               onClick={() => setPage(p => Math.min(totalPages, p + 1))}
               disabled={page === totalPages}
               className="p-1.5 rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
             >
               <ChevronRight size={18} />
             </button>
           </div>
        </div>
      </div>

      {/* Side Drawer Modal for Details */}
      {selectedRecord && (
        <>
          <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 transition-opacity" onClick={() => setSelectedRecord(null)}></div>
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 flex flex-col border-l border-slate-200">
            
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">Attendance Log Details</h2>
              <button onClick={() => setSelectedRecord(null)} className="text-slate-400 hover:text-slate-700 transition-colors p-2 hover:bg-slate-200 rounded-full">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto">
               <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 leading-tight">{selectedRecord.employeeName}</h3>
                    <p className="text-sm text-slate-500 font-mono mt-1">{selectedRecord.employeeId} • {selectedRecord.department}</p>
                  </div>
                  {getStatusBadge(selectedRecord.status)}
               </div>

               <div className="space-y-6">
                 
                 <div>
                   <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Time Tracking</h4>
                   <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 grid grid-cols-2 gap-4 relative">
                     <div>
                       <p className="text-xs text-slate-500 mb-1">Check-In</p>
                       <p className="text-lg font-bold text-slate-800">{selectedRecord.checkIn}</p>
                     </div>
                     <div>
                       <p className="text-xs text-slate-500 mb-1">Check-Out</p>
                       <p className="text-lg font-bold text-slate-800">{selectedRecord.checkOut}</p>
                     </div>
                     <div className="col-span-2 pt-4 border-t border-slate-200/60 flex justify-between items-center">
                        <span className="text-sm text-slate-500">Total Calculation</span>
                        <span className="font-bold text-blue-600">{selectedRecord.totalHours}</span>
                     </div>
                   </div>
                 </div>

                 <div>
                   <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Origin Context</h4>
                   <div className="space-y-4">
                     <div className="flex items-start gap-3">
                       <div className="p-2 bg-blue-50 text-blue-500 rounded-lg shrink-0">
                         {selectedRecord.source === 'Face' ? <ScanFace size={18} /> : <Edit size={18} />}
                       </div>
                       <div>
                         <p className="text-sm font-medium text-slate-800">Source: {selectedRecord.source} Verification</p>
                         <p className="text-xs text-slate-500 mt-0.5">Where this entry originated from.</p>
                       </div>
                     </div>
                     <div className="flex items-start gap-3">
                       <div className="p-2 bg-amber-50 text-amber-500 rounded-lg shrink-0">
                         <MapPin size={18} />
                       </div>
                       <div>
                         <p className="text-sm font-medium text-slate-800">Terminal Location</p>
                         <p className="text-xs text-slate-500 mt-0.5">{selectedRecord.locationInfo}</p>
                       </div>
                     </div>
                   </div>
                 </div>

                 {selectedRecord.remarks && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">HR Remarks</h4>
                      <div className="bg-yellow-50/50 border border-yellow-100 rounded-xl p-4 text-sm text-slate-700 leading-relaxed italic">
                        "{selectedRecord.remarks}"
                      </div>
                    </div>
                 )}

               </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50">
              <button 
                onClick={() => toast.success("Feature coming soon under Manual Attendance edits.")}
                className="w-full bg-white border border-slate-300 text-slate-700 py-2.5 rounded-xl font-medium hover:bg-slate-100 transition-colors flex justify-center items-center gap-2"
              >
                <Edit size={16} /> Edit Record
              </button>
            </div>

          </div>
        </>
      )}

    </div>
  );
};

export default AllAttendande;
