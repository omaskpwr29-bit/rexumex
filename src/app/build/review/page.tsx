"use client";

import { useResumeStore } from "@/lib/store/resumeStore";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, FileText, Download, XCircle, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generatePDF } from "@/lib/generate-pdf";
import { generateDOCX } from "@/lib/generate-docx";
import { generateTXT } from "@/lib/generate-txt";

export default function ReviewPage() {
  const data = useResumeStore((state) => state.data);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("Analyzing your data...");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    setGenerationProgress(10);
    setLoadingText("Analyzing your data...");

    const intervals = [
      { p: 30, t: "Writing bullets..." },
      { p: 60, t: "ATS optimization..." },
      { p: 90, t: "Finalizing..." }
    ];

    const timeouts = intervals.map((step, i) => 
      setTimeout(() => {
        setGenerationProgress(step.p);
        setLoadingText(step.t);
      }, (i + 1) * 2000)
    );

    try {
      const response = await fetch("/api/generate-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error("Generation failed");
      }

      const resData = await response.json();
      setResult(resData);
      setGenerationProgress(100);
      setTimeout(() => setIsGenerating(false), 500);
    } catch (err: any) {
      setError(err.message || "Generation failed — please try again");
      setIsGenerating(false);
    } finally {
      timeouts.forEach(clearTimeout);
    }
  };

  const handleDownloadPDF = async () => {
    if (!result?.resume) return;
    const blob = await generatePDF(result.resume);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.resume.full_name.replace(/\s+/g, '_')}_Resume.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadDOCX = async () => {
    if (!result?.resume) return;
    const blob = await generateDOCX(result.resume);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.resume.full_name.replace(/\s+/g, '_')}_Resume.docx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTXT = () => {
    if (!result?.resume) return;
    const blob = generateTXT(result.resume);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.resume.full_name.replace(/\s+/g, '_')}_Resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score: number) => {
    if (score < 60) return "text-red-500 stroke-red-500";
    if (score < 80) return "text-orange-500 stroke-orange-500";
    return "text-green-500 stroke-green-500";
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 w-full mt-12 mb-24 relative">
      <AnimatePresence>
        {isGenerating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center"
          >
            <div className="w-full max-w-md bg-surface p-8 rounded-[24px] shadow-2xl border border-line text-center">
              <div className="w-16 h-16 border-4 border-slate-100 border-t-sky rounded-full animate-spin mx-auto mb-6"></div>
              <h2 className="text-2xl font-display font-bold text-ink mb-2">Generating your resume with AI...</h2>
              <p className="text-ink-soft mb-6 font-medium h-6">{loadingText}</p>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-sky"
                  initial={{ width: 0 }}
                  animate={{ width: `${generationProgress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center">
        <CheckCircle2 size={64} className="text-sky mx-auto mb-4" />
        <h2 className="font-display text-4xl font-bold text-ink mb-2">Review & Finish</h2>
        <p className="text-ink-soft">Your resume data is ready to be transformed by AI.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <XCircle size={20} />
            <span className="font-medium">{error}</span>
          </div>
          <button onClick={handleGenerate} className="flex items-center gap-2 hover:underline font-bold text-sm">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {!result && !isGenerating && (
        <>
          <div className="space-y-6">
            <section className="bg-surface border border-line rounded-[16px] p-6 relative">
              <Link href="/build/1" className="absolute top-6 right-6 text-sky font-medium hover:underline">Edit</Link>
              <h3 className="font-display font-bold text-xl mb-4 text-ink">Personal Info</h3>
              <p className="text-ink-soft">{data.personalInfo.fullName} • {data.personalInfo.email} • {data.personalInfo.phone}</p>
            </section>
            <section className="bg-surface border border-line rounded-[16px] p-6 relative">
              <Link href="/build/2" className="absolute top-6 right-6 text-sky font-medium hover:underline">Edit</Link>
              <h3 className="font-display font-bold text-xl mb-4 text-ink">Target Job</h3>
              <p className="text-ink-soft font-medium">{data.targetJob.title}</p>
            </section>
            {/* ... other sections collapsed for brevity ... */}
          </div>

          <div className="pt-8 flex justify-center">
            <button 
              onClick={handleGenerate}
              className="bg-sky text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-sky-deep hover:-translate-y-1 transition-all shadow-xl shadow-sky/20"
            >
              Generate AI Resume Now
            </button>
          </div>
        </>
      )}

      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
          
          <div className="bg-surface border border-line rounded-[24px] p-8 text-center flex flex-col items-center">
            <h3 className="font-display font-bold text-2xl text-ink mb-6">ATS Scan Results</h3>
            
            <div className="relative w-48 h-24 mb-6">
              <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
                <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                <path 
                  d="M 10 50 A 40 40 0 0 1 90 50" 
                  fill="none" 
                  className={getScoreColor(result.validation.score)}
                  strokeWidth="12"
                  strokeDasharray={`${(result.validation.score / 100) * 125.6} 1000`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-end pb-0">
                <span className={`font-display text-5xl font-bold ${getScoreColor(result.validation.score).split(' ')[0]}`}>
                  {result.validation.score}
                </span>
              </div>
            </div>

            {result.validation.warnings.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {result.validation.warnings.map((w: string, i: number) => (
                  <div key={i} className="bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm px-3 py-1.5 rounded-full flex items-center gap-2">
                    <AlertTriangle size={14} />
                    {w}
                  </div>
                ))}
              </div>
            )}
            
            {result.validation.warnings.some((w: string) => w.includes('[brackets]')) && (
              <div className="mt-6 bg-slate-50 border border-slate-200 text-slate-700 p-4 rounded-xl text-left text-sm max-w-lg">
                <strong>Metric Estimates Found:</strong> AI generated estimated impact metrics enclosed in [brackets]. You should review the downloaded document and manually update these with your exact numbers!
              </div>
            )}
          </div>

          <div className="bg-surface border border-line rounded-[24px] p-8 text-center">
            <h3 className="font-display font-bold text-2xl text-ink mb-2">Your Resume is Ready</h3>
            <p className="text-ink-soft mb-8">Download in your preferred format and start applying.</p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button 
                onClick={handleDownloadPDF}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all hover:-translate-y-0.5"
              >
                <FileText size={20} /> Download PDF
              </button>
              <button 
                onClick={handleDownloadDOCX}
                className="flex items-center justify-center gap-2 bg-blue-800 hover:bg-blue-900 text-white font-bold py-3 px-6 rounded-xl transition-all hover:-translate-y-0.5"
              >
                <FileText size={20} /> Download DOCX
              </button>
              <button 
                onClick={handleDownloadTXT}
                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 px-6 rounded-xl transition-all hover:-translate-y-0.5"
              >
                <FileText size={20} /> Download TXT
              </button>
            </div>
          </div>

        </motion.div>
      )}

    </div>
  );
}
