"use client";

import Link from "next/link";
import { Nav } from "@/components/layout/Nav";
import { ATSScannerDashboardWidget } from "@/components/dashboard/ATSScannerDashboardWidget";
import { motion, Variants } from "framer-motion";
import { Sparkles, Zap } from "lucide-react";

export default function Home() {
  const fadeUpVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0.4 } },
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#f8fafc_0%,_#ffffff_100%)] flex flex-col font-body">
      <Nav />
      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <div className="max-w-[1100px] mx-auto w-full px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Column */}
            <motion.div 
              className="flex flex-col items-start text-left"
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {/* Live Status Badge */}
              <motion.div variants={fadeUpVariants} className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-full mb-8 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-sm text-slate-600 font-medium">Over 48,000 resumes created today</span>
              </motion.div>

              {/* Headline */}
              <motion.h1 variants={fadeUpVariants} className="font-display text-5xl lg:text-6xl font-bold text-slate-900 leading-tight tracking-tight mb-6">
                Build a <span className="text-blue-500">professional AI resume</span> that gets you hired.
              </motion.h1>
              
              {/* Subheadline */}
              <motion.p variants={fadeUpVariants} className="text-lg text-slate-600 max-w-md leading-relaxed mb-8">
                73% of resumes are rejected by ATS bots. Our smart builder ensures you pass the filters and stand out to human recruiters in minutes.
              </motion.p>
              
              {/* Button Group */}
              <motion.div variants={fadeUpVariants} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <Link 
                  href="/build/1" 
                  className="bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/30 rounded-lg px-8 py-3 font-medium text-center transition-all hover:-translate-y-0.5"
                >
                  Build My Resume
                </Link>
                <Link 
                  href="/upload" 
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm rounded-lg px-8 py-3 font-medium text-center transition-all hover:-translate-y-0.5"
                >
                  Upload & Improve
                </Link>
              </motion.div>
              
              {/* Statistics Row */}
              <motion.div variants={fadeUpVariants} className="flex items-center gap-8 mt-12 pt-8 border-t border-slate-100 w-full max-w-md">
                <div>
                  <div className="text-3xl font-display font-bold text-green-500 mb-1">3x</div>
                  <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">More Interviews</div>
                </div>
                <div>
                  <div className="text-3xl font-display font-bold text-orange-400 mb-1">98%</div>
                  <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">ATS Success Rate</div>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Column (ATS Scanner Widget) */}
            <motion.div 
              className="relative flex justify-center lg:justify-end items-center h-full w-full"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, type: "spring", bounce: 0.3 }}
            >
              <div className="w-full max-w-lg mt-8 lg:mt-0">
                <ATSScannerDashboardWidget />
              </div>
            </motion.div>

          </div>
        </div>

        {/* Bottom Social Proof */}
        <div className="w-full bg-white border-t border-slate-100 py-12 mt-auto">
          <div className="max-w-[1100px] mx-auto px-6">
            <h3 className="text-center text-sm font-semibold text-slate-400 uppercase tracking-wider mb-8">
              Our customers have been hired at:
            </h3>
            <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-16 opacity-40 grayscale">
              <div className="text-xl font-bold font-display text-slate-900">Google</div>
              <div className="text-xl font-bold font-display text-slate-900">Amazon</div>
              <div className="text-xl font-bold font-display text-slate-900">Microsoft</div>
              <div className="text-xl font-bold font-display text-slate-900">Netflix</div>
              <div className="text-xl font-bold font-display text-slate-900">Meta</div>
            </div>
          </div>
        </div>


      </main>
    </div>
  );
}
