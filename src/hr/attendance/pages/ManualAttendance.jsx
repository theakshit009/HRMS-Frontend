import React, { useState } from 'react';
import { UserCheck, Calendar as CalendarIcon, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const ManualAttendance = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      employeeId: '',
      status: 'Present'
    }
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${baseUrl}/api/v1/attendance/mark-by-hr`, data);
      
      toast.success(response.data.message || `Attendance logged successfully for ${data.employeeId}`);
      reset();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to submit attendance.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const todayStr = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="max-w-3xl mx-auto pb-10 relative pt-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
          <UserCheck className="text-blue-600" size={32}/> Mark Attendance
        </h1>
        <p className="text-slate-500 mt-2 text-lg">Log attendance manually for an employee. This action applies only to the current date.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
           <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
             <CalendarIcon size={20} className="text-blue-500"/> Today's Log
           </h2>
           <span className="text-sm font-medium text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
             {todayStr}
           </span>
        </div>

        <div className="p-8">
           <form id="hrAttendanceForm" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              
              {/* Employee ID */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Employee ID</label>
                <input 
                  type="text" 
                  placeholder="e.g. EMP001"
                  {...register('employeeId', { required: 'Employee ID is required' })}
                  className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all font-medium text-slate-800"
                />
                {errors.employeeId && (
                  <p className="text-rose-500 text-sm mt-2 flex items-center gap-1.5 font-medium">
                    <AlertCircle size={14}/> {errors.employeeId.message}
                  </p>
                )}
              </div>

              {/* Status Dropdown */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Attendance Status</label>
                <select 
                  {...register('status')}
                  className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all font-medium text-slate-800 appearance-none"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                  <option value="Half-Day">Half-Day</option>
                </select>
              </div>

           </form>
        </div>

        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-end">
           <button 
             type="submit" 
             form="hrAttendanceForm"
             disabled={isSubmitting}
             className="flex items-center gap-2 px-8 py-3 text-sm font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed active:scale-95"
           >
             {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
             {isSubmitting ? 'Logging...' : 'Submit Attendance'}
           </button>
        </div>

      </div>

    </div>
  );
};

export default ManualAttendance;
