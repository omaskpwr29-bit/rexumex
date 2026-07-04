"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export function ATSScannerDashboardWidget() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [score, setScore] = useState(0);

  const [scanComplete, setScanComplete] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0 && !scanComplete) {
      setIsProcessing(true);
      setScore(0);
      await new Promise(resolve => setTimeout(resolve, 1500));
      let currentScore = 0;
      const targetScore = Math.floor(Math.random() * (32 - 23 + 1)) + 23; 
      
      const interval = setInterval(() => {
        currentScore += 1;
        setScore(currentScore);
        if (currentScore >= targetScore) {
          clearInterval(interval);
          setTimeout(() => {
            setIsProcessing(false);
            setScanComplete(true);
          }, 400);
        }
      }, 30);
    }
  }, [scanComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  });

  const angle = Math.PI - (score / 100) * Math.PI;
  const knobX = 50 + 40 * Math.cos(angle);
  const knobY = 50 - 40 * Math.sin(angle);

  return (
    <div className="w-full flex flex-col items-center">
      <div 
        {...getRootProps()} 
        className={`relative w-full max-w-xl mx-auto bg-white rounded-[2rem] p-10 border-[3px] border-dashed border-blue-400 transition-all cursor-pointer flex flex-col items-center justify-center text-center hover:border-blue-500 hover:shadow-xl ${
          isDragActive ? 'border-blue-600 bg-blue-50' : ''
        }`}
      >
        <input {...getInputProps()} />
        
        <h2 className="font-display text-3xl font-bold text-slate-900 mb-8 mt-2">
          Free <span className="text-orange-400">ATS</span> Resume Scan
        </h2>
        
        {/* Semi-circular Gauge */}
        <div className="relative w-64 h-32 mb-8 mt-4">
          <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
            {/* Red Arc (0-30%) */}
            <path 
              d="M 10 50 A 40 40 0 0 1 90 50" 
              fill="none" 
              stroke="#ef4444" 
              strokeWidth="8"
              strokeDasharray="37.7 1000"
            />
            {/* Orange Arc (30-80%) */}
            <path 
              d="M 10 50 A 40 40 0 0 1 90 50" 
              fill="none" 
              stroke="#f59e0b" 
              strokeWidth="8"
              strokeDasharray="0 37.7 62.8 1000"
            />
            {/* Green Arc (80-100%) */}
            <path 
              d="M 10 50 A 40 40 0 0 1 90 50" 
              fill="none" 
              stroke="#14b8a6" 
              strokeWidth="8"
              strokeDasharray="0 100.5 25.2 1000"
            />
            
            {/* Knob with Shadow */}
            <motion.circle 
              cx={knobX} 
              cy={knobY} 
              r="4.5" 
              fill="#ffffff" 
              style={{ filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.3))" }}
              transition={{ type: "spring", bounce: 0 }}
            />
          </svg>
          
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
            <span className="font-display text-5xl font-bold text-slate-900 leading-none mb-2">
              {score}
            </span>
            <span className="text-sm text-slate-500 font-medium">
              {isProcessing ? "Scanning..." : "Upload resume"}
            </span>
          </div>
        </div>

        {scanComplete ? (
          <div className="flex flex-col items-center">
            <p className="text-red-500 font-bold text-lg mb-6 max-w-xs text-center">
              Low — likely to be filtered out or ranked poorly
            </p>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                router.push("/build/1");
              }}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/30 rounded-xl py-4 px-8 font-bold text-lg transition-all hover:-translate-y-0.5"
            >
              Build an ATS-Optimized Resume Now
            </button>
          </div>
        ) : (
          <>
            <button className="w-full max-w-md bg-transparent border-2 border-slate-200 text-slate-700 rounded-xl py-4 px-12 font-bold text-xl mb-6 pointer-events-none">
              {isProcessing ? "Processing..." : "Import your resume"}
            </button>

            <p className="text-slate-500 font-body text-lg mb-2">
              <span className="text-blue-600 font-bold">Click</span> or <span className="text-blue-600 font-bold">drop</span> your resume to start
            </p>
          </>
        )}
      </div>
    </div>
  );
}
