"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { useResumeStore } from "@/lib/store/resumeStore";
import { Nav } from "@/components/layout/Nav";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, Sparkles, AlertCircle, ArrowRight, X } from "lucide-react";

export default function UploadPage() {
  const router = useRouter();
  const loadDraft = useResumeStore((state) => state.loadDraft);
  const updateData = useResumeStore((state) => state.updateData);

  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionStep, setExtractionStep] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleExtract = async () => {
    if (!file) return;

    setIsExtracting(true);
    setError(null);
    setExtractionStep("Reading your document...");

    const formData = new FormData();
    formData.append("file", file);
    if (jobDescription.trim()) {
      formData.append("jobDescription", jobDescription.trim());
    }

    try {
      setExtractionStep("Extracting data with AI...");

      const response = await fetch("/api/extract-resume", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Extraction failed");
      }

      setExtractionStep("Populating your resume...");
      const { extracted } = await response.json();

      // Inject extracted data into Zustand store
      loadDraft(extracted);

      // If JD was provided but not in extracted data, set it explicitly
      if (jobDescription.trim() && !extracted.targetJob?.targetJobDescription) {
        updateData({
          targetJob: {
            ...extracted.targetJob,
            targetJobDescription: jobDescription.trim(),
          },
        });
      }

      setExtractionStep("Done! Redirecting...");
      await new Promise((r) => setTimeout(r, 600));

      router.push("/build/1");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
      setIsExtracting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Nav />
      <main className="flex-1 flex flex-col pt-8 pb-16 px-6">
        <div className="max-w-2xl mx-auto w-full space-y-8">

          {/* Header */}
          <div className="text-center">
            <div className="w-14 h-14 bg-sky/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Upload size={28} className="text-sky" />
            </div>
            <h1 className="font-display text-4xl font-bold text-ink mb-2">
              Upload & Auto-Fill
            </h1>
            <p className="text-ink-soft text-lg max-w-md mx-auto">
              Upload your existing resume and we'll extract the data to pre-fill the builder. You can review and edit everything before generating.
            </p>
          </div>

          {/* Extraction Overlay */}
          <AnimatePresence>
            {isExtracting && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center"
              >
                <div className="w-full max-w-sm bg-surface p-8 rounded-[24px] shadow-2xl border border-line text-center">
                  <div className="w-16 h-16 border-4 border-slate-100 border-t-sky rounded-full animate-spin mx-auto mb-6"></div>
                  <h2 className="text-xl font-display font-bold text-ink mb-2">Extracting Resume Data</h2>
                  <p className="text-ink-soft font-medium">{extractionStep}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-start gap-3">
              <AlertCircle size={20} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">{error}</p>
                <p className="text-sm mt-1 opacity-75">Try a different file or check that it's a valid PDF/DOCX.</p>
              </div>
            </div>
          )}

          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`relative bg-white border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all
              ${isDragActive ? 'border-sky bg-sky/5 scale-[1.01]' : 'border-line hover:border-sky/50 hover:shadow-md'}
              ${file ? 'border-green-400 bg-green-50/30' : ''}
            `}
          >
            <input {...getInputProps()} />

            {file ? (
              <div className="flex items-center justify-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <FileText size={24} className="text-green-600" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-ink">{file.name}</p>
                  <p className="text-sm text-ink-soft">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                  className="ml-4 p-2 text-ink-soft hover:text-danger hover:bg-red-50 rounded-lg transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Upload size={28} className="text-ink-soft" />
                </div>
                <p className="font-semibold text-ink text-lg mb-1">
                  {isDragActive ? "Drop your resume here" : "Drag & drop your resume"}
                </p>
                <p className="text-ink-soft text-sm">
                  or <span className="text-sky font-semibold cursor-pointer">browse files</span> · PDF, DOC, DOCX (max 10MB)
                </p>
              </>
            )}
          </div>

          {/* Job Description (Optional) */}
          <div className="bg-white border border-line rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-sky" />
              <label className="font-semibold text-ink text-sm">Target Job Description (Optional)</label>
            </div>
            <p className="text-ink-soft text-sm">
              Paste the job listing you're applying for. This will be used later during AI generation to tailor your resume.
            </p>
            <textarea
              rows={5}
              placeholder="Paste the full job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-line bg-surface text-ink placeholder:text-slate-400 focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky/30 transition-colors resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <button
              onClick={handleExtract}
              disabled={!file || isExtracting}
              className="flex-1 flex items-center justify-center gap-2 bg-sky text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-sky-deep hover:-translate-y-0.5 transition-all shadow-lg shadow-sky/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              <Sparkles size={20} />
              Extract & Auto-Fill
            </button>
            <button
              onClick={() => router.push("/build/1")}
              className="flex items-center justify-center gap-2 bg-white text-ink border border-line px-6 py-4 rounded-xl font-medium hover:border-sky hover:text-sky transition-colors"
            >
              Skip — Start from Scratch
              <ArrowRight size={18} />
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}
