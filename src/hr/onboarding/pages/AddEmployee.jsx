import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import Webcam from 'react-webcam';
import * as faceapi from 'face-api.js';
import { 
  User, Briefcase, ScanFace, CheckCircle2, 
  Loader2, RefreshCcw, Camera, ArrowRight, ArrowLeft 
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

// --- Validation Schema ---
const employeeSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid phone number required'),
  dob: z.string().min(1, 'Date of Birth is required'),
  address: z.string().min(5, 'Detailed address is required'),
  emergencyContact: z.string().min(10, 'Valid emergency contact required'),
  
  role: z.string().min(1, 'Role is required'),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  reportingManager: z.string().min(1, 'Reporting Manager is required'),
  joiningDate: z.string().min(1, 'Joining date is required'),
  employmentType: z.string().min(1, 'Employment Type is required'),
  
  faceVector: z.array(z.number()).min(1, 'Face data must be captured'),
});

const formSteps = [
  { id: 0, title: 'Personal Info', icon: User, fields: ['fullName', 'email', 'phone', 'dob', 'address', 'emergencyContact'] },
  { id: 1, title: 'Job Details', icon: Briefcase, fields: ['role', 'department', 'designation', 'reportingManager', 'joiningDate', 'employmentType'] },
  { id: 2, title: 'Biometrics', icon: ScanFace, fields: ['faceVector'] },
];

const AddEmployee = () => {
  const { user } = useAuth(); 
  const webcamRef = useRef(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);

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

  const { register, handleSubmit, trigger, setValue, watch, reset, formState: { errors } } = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      fullName: '', email: '', phone: '', dob: '', address: '', emergencyContact: '',
      role: '', department: '', designation: '', reportingManager: '', joiningDate: '', employmentType: '',
      faceVector: []
    }
  });

  const faceVectorData = watch('faceVector');

  const handleNext = async () => {
    // Validate only the fields in the current step
    const fieldsToValidate = formSteps[currentStep].fields;
    const isStepValid = await trigger(fieldsToValidate);
    
    if (isStepValid) {
      setCurrentStep((prev) => Math.min(prev + 1, formSteps.length - 1));
    } else {
      toast.error("Please fill in all required fields correctly.");
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const captureFace = async () => {
    setIsCapturing(true);
    const imageSrc = webcamRef.current?.getScreenshot();
    
    if (!imageSrc) {
      toast.error("Failed to capture image. Check camera permissions.");
      setIsCapturing(false);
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
          setIsCapturing(false);
          return;
      }

      const faceVector = Array.from(detection.descriptor);
      setValue('faceVector', faceVector, { shouldValidate: true });
      toast.success("Face data captured successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Error capturing face data.");
    }
    setIsCapturing(false);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        dob: new Date(data.dob).toISOString(),
        joiningDate: new Date(data.joiningDate).toISOString()
      };

      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      await axios.post(`${baseUrl}/api/v1/hr/onboard`, payload);
      
      toast.success("Employee onboarding complete! Credentials emailed.");
      reset();
      setCurrentStep(0);
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Failed to register employee';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Reusable Input Renderers ---
  const renderInput = (id, label, type = 'text', placeholder = '', isFullWidth = false) => (
    <div className={`flex flex-col ${isFullWidth ? 'col-span-full' : 'col-span-1'}`}>
      <label htmlFor={id} className="text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        disabled={isSubmitting}
        {...register(id)}
        className={`px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:outline-none transition-all ${
          errors[id] ? 'border-red-400 focus:ring-red-200' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
        }`}
      />
      {errors[id] && <p className="text-red-500 text-xs mt-1">{errors[id].message}</p>}
    </div>
  );

  const renderSelect = (id, label, options) => (
    <div className="flex flex-col col-span-1">
      <label htmlFor={id} className="text-sm font-medium text-slate-700 mb-1">{label}</label>
      <select
        id={id}
        disabled={isSubmitting}
        {...register(id)}
        className={`px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:outline-none transition-all ${
          errors[id] ? 'border-red-400 focus:ring-red-200' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-100'
        }`}
      >
        <option value="" disabled>Select {label}</option>
        {options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
      {errors[id] && <p className="text-red-500 text-xs mt-1">{errors[id].message}</p>}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto pb-10">
      
      {/* Header */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Onboard Employee</h1>
          <p className="text-slate-500 mt-1">Register a new team member and initiate biometric setup.</p>
        </div>
        <button 
          type="button"
          onClick={() => { reset(); setCurrentStep(0); }}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors px-3 py-2"
        >
          <RefreshCcw size={16} />
          <span className="text-sm font-medium">Clear Form</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Stepper Header */}
        <div className="bg-slate-50 border-b border-slate-200 p-6 flex flex-col sm:flex-row justify-between relative overflow-hidden">
           {formSteps.map((step, idx) => {
             const Icon = step.icon;
             const isCompleted = currentStep > idx;
             const isActive = currentStep === idx;
             
             return (
               <div key={step.id} className="flex items-center gap-3 relative z-10 sm:w-1/3 mb-4 sm:mb-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    isActive ? 'border-blue-500 bg-white text-blue-600' : 
                    isCompleted ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-300 bg-slate-100 text-slate-400'
                  }`}>
                     {isCompleted ? <CheckCircle2 size={20} /> : <Icon size={18} />}
                  </div>
                  <div>
                    <h3 className={`text-sm font-bold ${isActive || isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-500">Step {idx + 1} of 3</p>
                  </div>
               </div>
             )
           })}
        </div>

        {/* Form Area */}
        <div className="p-8">
           <form onSubmit={handleSubmit(onSubmit)}>
             
             {/* STEP 1: Personal Info */}
             <div className={`${currentStep === 0 ? 'block' : 'hidden'} animate-fade-in-up`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {renderInput('fullName', 'Full Name', 'text', 'Jane Doe')}
                   {renderInput('email', 'Email Address', 'email', 'jane@company.com')}
                   {renderInput('phone', 'Phone Number', 'tel', '+1 (555) 000-0000')}
                   {renderInput('dob', 'Date of Birth', 'date')}
                   {renderInput('address', 'Residential Address', 'text', '123 Main St, City, Country', true)}
                   {renderInput('emergencyContact', 'Emergency Contact (Phone/Name)', 'text', '+1 (555) 999-9999 (John Doe)', true)}
                </div>
             </div>

             {/* STEP 2: Job Details */}
             <div className={`${currentStep === 1 ? 'block' : 'hidden'} animate-fade-in-up`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {renderSelect('role', 'System Role', ['Employee', 'HR', 'Manager'])}
                   {renderSelect('employmentType', 'Employment Type', ['Full-time', 'Intern', 'Contract'])}
                   {renderSelect('department', 'Department', ['Engineering', 'Human Resources', 'Sales', 'Marketing', 'Product', 'Operations'])}
                   {renderInput('designation', 'Job Title (Designation)', 'text', 'e.g. Senior Frontend Engineer')}
                   {renderInput('reportingManager', 'Reporting Manager', 'text', 'e.g. Michael Scott')}
                   {renderInput('joiningDate', 'Official Joining Date', 'date')}
                </div>
             </div>

             {/* STEP 3: Biometrics Simulator */}
             <div className={`${currentStep === 2 ? 'block' : 'hidden'} animate-fade-in-up`}>
                <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 relative overflow-hidden min-h-[400px]">
                   
                   {(!faceVectorData || faceVectorData.length === 0) ? (
                     <div className="flex flex-col items-center w-full z-10">
                        <div className="w-full max-w-md bg-slate-900 rounded-xl overflow-hidden relative shadow-lg border-4 border-slate-800 flex items-center justify-center aspect-video mb-6">
                          <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            videoConstraints={{ facingMode: "user" }}
                            className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
                          />
                          {!modelsLoaded && <p className="absolute text-white font-medium animate-pulse">Loading Models...</p>}
                        </div>
                        <h3 className="text-lg font-semibold text-slate-800 mb-2">Biometric Registration</h3>
                        <p className="text-slate-500 text-center text-sm max-w-md mb-6">
                          To enable Face-Attendance, we must securely capture the employee's structural face vectors. Ensure they are front-facing with good lighting.
                        </p>
                        <button
                          type="button"
                          onClick={captureFace}
                          disabled={isCapturing || !modelsLoaded}
                          className="flex items-center gap-2 bg-slate-900 border border-transparent text-white px-6 py-3 rounded-lg hover:bg-slate-800 transition-all font-medium disabled:opacity-50"
                        >
                          {isCapturing ? <Loader2 className="animate-spin" size={20} /> : <ScanFace size={20} />}
                          {isCapturing ? 'Analyzing Face...' : 'Capture Face Data'}
                        </button>
                        {errors.faceVector && <p className="text-red-500 text-sm mt-3">{errors.faceVector.message}</p>}
                     </div>
                   ) : (
                     <div className="flex flex-col items-center z-10">
                        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                          <CheckCircle2 size={40} />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-800 mb-2">Vectors Captured</h3>
                        <p className="text-slate-500 text-center text-sm max-w-sm mb-6">
                          The face biometrics have been securely encoded and are ready to be attached to the employee profile.
                        </p>
                        <button
                          type="button"
                          onClick={() => setValue('faceVector', [], { shouldValidate: true })}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:underline"
                        >
                          Retake Capture
                        </button>
                     </div>
                   )}
                </div>
             </div>

             {/* Form Controls */}
             <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
                
                {currentStep > 0 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                ) : <div></div> /* Empty div to keep 'Next' aligned right */}

                {currentStep < formSteps.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all hover:shadow-md"
                  >
                    Next Step <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-8 py-2.5 rounded-lg font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all hover:shadow-md disabled:opacity-75 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <User size={18} />}
                    {isSubmitting ? 'Registering Employee...' : 'Complete Onboarding'}
                  </button>
                )}
             </div>

           </form>
        </div>
        
      </div>
    </div>
  );
};

export default AddEmployee;
