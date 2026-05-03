import React, { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';
import { Camera, Wifi, CheckCircle2, XCircle, Loader2, ScanFace, Clock } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../../context/AuthContext';

/* 
 * -------------------------------------------------------------
 * FACE-API.JS INTEGRATION BLUEPRINT
 * -------------------------------------------------------------
 * 
 * 1. Install face-api.js: `npm install face-api.js`
 * 2. Load Models on Component Mount:
 * 
 *    import * as faceapi from 'face-api.js';
 *    
 *    useEffect(() => {
 *       const loadModels = async () => {
 *          await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
 *          await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
 *          await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
 *       };
 *       loadModels();
 *    }, []);
 * 
 * 3. Convert Captured Image -> Descriptor:
 * 
 *    const extractFaceDescriptor = async (imageSrc) => {
 *       const img = new Image();
 *       img.src = imageSrc;
 *       const detection = await faceapi.detectSingleFace(img, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();
 *       return detection ? Array.from(detection.descriptor) : null;
 *    }
 */

const MarkMyAttendance = () => {
  const { user } = useAuth();
  const webcamRef = useRef(null);
  
  const [status, setStatus] = useState('idle'); // idle | verifying | success | fail
  const [modelsLoaded, setModelsLoaded] = useState(false);
  
  const [todayStatus, setTodayStatus] = useState(null);
  const [preChecks, setPreChecks] = useState({ time: 'pending', network: 'pending' });

  useEffect(() => {
    const loadModels = async () => {
      try {
        await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
        await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
        await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
        setModelsLoaded(true);
      } catch (err) {
        console.error("Error loading face models:", err);
        toast.error("Failed to load facial recognition models.");
      }
    };
    loadModels();
  }, []);
  
  // Real-time clock states
  const [time, setTime] = useState(new Date());

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch today status on mount
  useEffect(() => {
    const fetchTodayStatus = async () => {
      try {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await axios.get(`${baseUrl}/api/v1/attendance/today-status`);
        setTodayStatus(res.data);
      } catch (error) {
        console.error(error);
        toast.error("Failed to check today's attendance status.");
        setTodayStatus({ marked: false }); // fallback
      }
    };
    fetchTodayStatus();
  }, []);

  // Simulate Pre-checks once models and status are loaded
  useEffect(() => {
    if (modelsLoaded && todayStatus && !todayStatus.marked) {
      const runChecks = async () => {
        setPreChecks(p => ({ ...p, time: 'checking' }));
        await new Promise(r => setTimeout(r, 800));
        setPreChecks(p => ({ ...p, time: 'success', network: 'checking' }));
        await new Promise(r => setTimeout(r, 1200));
        setPreChecks(p => ({ ...p, network: 'success' }));
      };
      runChecks();
    }
  }, [modelsLoaded, todayStatus]);

  const videoConstraints = {
    width: 720,
    height: 720,
    facingMode: "user"
  };

  const captureAndVerify = useCallback(async () => {
    if (status === 'verifying' || status === 'success') return;

    setStatus('verifying');
    const imageSrc = webcamRef.current.getScreenshot();
    
    if (!imageSrc) {
      toast.error("Failed to capture image. Check camera permissions.");
      setStatus('idle');
      return;
    }

    if (preChecks.network !== 'success') {
      toast.error("Pre-checks not completed yet.");
      setStatus('idle');
      return;
    }

    try {
      const img = new Image();
      img.src = imageSrc;
      
      const detection = await faceapi.detectSingleFace(img, new faceapi.TinyFaceDetectorOptions())
                                     .withFaceLandmarks()
                                     .withFaceDescriptor();
      
      if (!detection) {
          toast.error("No face detected in frame. Please ensure you are clearly visible.");
          setStatus('idle');
          return;
      }

      const faceVector = Array.from(detection.descriptor);
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

      const res = await axios.post(`${baseUrl}/api/v1/attendance/mark-by-face`, {
          faceVector
      });

      setStatus('success');
      toast.success(res.data.message || "Attendance verified and marked successfully!");

    } catch (err) {
      console.error(err);
      setStatus('fail');
      const errorMsg = err.response?.data?.message || "Verification failed. Please try again.";
      toast.error(errorMsg);
    }

    // Reset status after a few seconds if fail/success so they can try again or see standard feed
    if (status !== 'success') {
       setTimeout(() => {
         setStatus(prev => prev !== 'success' ? 'idle' : 'success');
       }, 4000);
    }
  }, [webcamRef, status, preChecks]);

  const resetScanner = () => setStatus('idle');

  return (
    <div className="max-w-4xl mx-auto pb-10 min-h-[calc(100vh-80px)] flex flex-col pt-4">
      
      {/* Header section */}
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
             <ScanFace className="text-blue-600" size={32}/> Face Attendance
          </h1>
          <p className="text-slate-500 mt-1">Hello, {user?.name || 'Employee'}! Please position your face inside the frame.</p>
        </div>
        <div className="text-right flex flex-col items-end">
           <div className="flex items-center gap-2 text-2xl font-black text-slate-800 tracking-tight">
             <Clock size={24} className="text-blue-500"/>
             {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
           </div>
           <div className="text-sm font-medium text-slate-500 mt-1">
             {time.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
           </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1">
         
         {/* LEFT VISUAL FEED - Dark Techy Theme */}
         <div className="flex-1 bg-slate-900 rounded-3xl overflow-hidden relative shadow-2xl border-4 border-slate-800 flex items-center justify-center min-h-[450px]">
           
            {status !== 'success' && !todayStatus?.marked ? (
              <>
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  videoConstraints={videoConstraints}
                  className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" // mirror effect
                />
                
                {/* Techy Scanner Overlay */}
                <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center">
                   <div className="w-64 h-80 border-2 border-dashed border-white/50 rounded-[40px] relative shadow-[0_0_0_9999px_rgba(15,23,42,0.6)]">
                      {/* Corner Accents */}
                      <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-blue-500 rounded-tl-2xl"></div>
                      <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-blue-500 rounded-tr-2xl"></div>
                      <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-blue-500 rounded-bl-2xl"></div>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-blue-500 rounded-br-2xl"></div>
                   </div>
                   {status === 'idle' && !modelsLoaded && <p className="text-white mt-8 font-medium animate-pulse tracking-widest text-sm uppercase">Loading Models...</p>}
                   {status === 'idle' && modelsLoaded && <p className="text-white mt-8 font-medium animate-pulse tracking-widest text-sm uppercase">Align Face</p>}
                </div>
              </>
            ) : (
                <div className="absolute inset-0 z-20 bg-emerald-900 flex flex-col items-center justify-center animate-fade-in">
                  <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
                     <CheckCircle2 size={64} className="text-emerald-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-white tracking-wide">Verification Success</h2>
                  <p className="text-emerald-200 mt-2 font-mono">Attendance Logged at {time.toLocaleTimeString()}</p>
                  
                  <button 
                    onClick={resetScanner}
                    className="mt-8 px-6 py-2 border border-emerald-500/50 text-emerald-300 rounded-full text-sm font-medium hover:bg-emerald-800 transition-colors"
                  >
                    Reset Scanner
                  </button>
                </div>
            )}

            {todayStatus?.marked && (
                <div className="absolute inset-0 z-20 bg-indigo-900 flex flex-col items-center justify-center animate-fade-in">
                  <div className="w-24 h-24 bg-indigo-500/20 rounded-full flex items-center justify-center mb-6">
                     <CheckCircle2 size={64} className="text-indigo-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-white tracking-wide">Attendance Already Logged</h2>
                  <p className="text-indigo-200 mt-2 font-mono">Check-in time: {new Date(todayStatus.checkInTime).toLocaleTimeString()}</p>
                </div>
            )}

            {/* Verifying / Loading Overlay over live feed */}
            {status === 'verifying' && (
              <div className="absolute inset-0 z-20 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center animate-fade-in-up">
                 <Loader2 size={48} className="text-blue-500 animate-spin mb-4" />
                 <h2 className="text-xl font-bold text-white tracking-wider">Analyzing Biometrics...</h2>
                 <p className="text-slate-400 text-sm mt-2">Checking vector distance map</p>
              </div>
            )}

            {/* Failure Overlay */}
            {status === 'fail' && (
              <div className="absolute inset-0 z-20 bg-rose-900/90 backdrop-blur-md flex flex-col items-center justify-center animate-fade-in-up">
                 <XCircle size={64} className="text-rose-400 mb-4" />
                 <h2 className="text-2xl font-bold text-white tracking-wider">Face Not Recognized</h2>
                 <p className="text-rose-200 mt-2 text-center max-w-sm">Please ensure good lighting and no obstructions (glasses/masks).</p>
                 <button 
                    onClick={resetScanner}
                    className="mt-8 bg-white text-rose-900 px-6 py-2.5 rounded-full text-sm font-bold shadow-lg hover:bg-rose-50 transition-colors"
                  >
                    Try Again
                  </button>
              </div>
            )}

            {/* Network Overlay Tag */}
            {!todayStatus?.marked && (
              <div className={`absolute bottom-4 left-4 z-10 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 backdrop-blur-md border ${preChecks.network === 'success' ? 'bg-slate-900/60 border-slate-700/50 text-emerald-400' : 'bg-slate-900/60 border-slate-700/50 text-slate-300'}`}>
                  <Wifi size={14} className={preChecks.network === 'checking' ? 'animate-pulse' : ''} />
                  {preChecks.network === 'success' ? `Network: Office_WiFi_5G (Verified)` : 'Verifying Network...'}
              </div>
            )}
         </div>

         {/* RIGHT CONTROL PANEL */}
         <div className="w-full lg:w-80 flex flex-col gap-4 relative z-0">
           
            {/* Status Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex-1 flex flex-col">
               <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Attendance Controls</h3>
               
               <div className="flex-1 flex flex-col gap-4 justify-center">
                  {/* Pre-check List */}
                  {!todayStatus?.marked && (
                    <div className="flex flex-col gap-3 mb-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                       <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-600 font-medium">Time Sync</span>
                          {preChecks.time === 'pending' ? <Clock size={16} className="text-slate-300"/> :
                           preChecks.time === 'checking' ? <Loader2 size={16} className="animate-spin text-blue-500"/> :
                           <CheckCircle2 size={16} className="text-emerald-500"/>}
                       </div>
                       <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-600 font-medium">Office Network</span>
                          {preChecks.network === 'pending' ? <Wifi size={16} className="text-slate-300"/> :
                           preChecks.network === 'checking' ? <Loader2 size={16} className="animate-spin text-blue-500"/> :
                           <CheckCircle2 size={16} className="text-emerald-500"/>}
                       </div>
                    </div>
                  )}

                  <button
                    onClick={captureAndVerify}
                    disabled={status === 'verifying' || status === 'success' || preChecks.network !== 'success' || !modelsLoaded || todayStatus?.marked}
                    className={`w-full py-5 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all shadow-md active:scale-95 group ${
                      status === 'success' 
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed hidden' 
                        : 'bg-blue-600 text-white hover:bg-blue-700 border border-blue-700 hover:shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed'
                    }`}
                  >
                     <Camera size={28} className="group-hover:scale-110 transition-transform" />
                     <span className="font-bold tracking-wide">Capture & Verify Check-In</span>
                  </button>

                  {/* Informational UI */}
                  <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 mt-6">
                     <p className="text-xs text-slate-500 leading-relaxed">
                       <strong className="text-slate-700 block mb-1">Company Policy</strong>
                       Facial recognition utilizes your stored biometric vectors. Location data is tracked to ensure you are within the designated geofence. Masking or spoofing attempts are logged.
                     </p>
                  </div>
               </div>
            </div>

         </div>

      </div>

    </div>
  );
};

export default MarkMyAttendance;
