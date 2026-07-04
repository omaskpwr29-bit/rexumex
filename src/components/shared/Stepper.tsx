"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";

export const stepsConfig = [
  { id: "1", path: "1", label: "Personal Info" },
  { id: "2", path: "2", label: "Target Job" },
  { id: "3", path: "3", label: "Experience" },
  { id: "4", path: "4", label: "Education" },
  { id: "5", path: "5", label: "Projects" },
  { id: "6", path: "6", label: "Skills & Certs" },
  { id: "7", path: "7", label: "Summary" },
];

export function Stepper({ currentStep }: { currentStep: string }) {
  const currentIndex = stepsConfig.findIndex(s => s.path === currentStep);

  return (
    <div className="w-full max-w-[1100px] mx-auto px-6 py-8">
      <div className="flex items-center justify-between relative">
        {/* Background Line */}
        <div className="absolute left-0 right-0 top-1/2 h-1 bg-line -z-10 -translate-y-1/2 rounded-full" />
        
        {stepsConfig.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isActive = index === currentIndex;

          return (
            <div key={step.id} className="flex flex-col items-center relative">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center font-data text-sm z-10 transition-colors ${
                  isActive ? "bg-sky text-surface shadow-md" :
                  isCompleted ? "bg-sky-deep text-surface" :
                  "bg-surface border-2 border-line text-ink-soft"
                }`}
              >
                {isCompleted ? <Check size={16} /> : step.id}
              </div>
              
              {isActive && (
                <motion.div
                  layoutId="active-step-glow"
                  className="absolute inset-0 bg-sky/20 rounded-full blur-md -z-10"
                />
              )}

              <span className={`absolute top-10 text-xs font-medium whitespace-nowrap hidden md:block ${isActive ? "text-ink" : "text-ink-soft"}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
