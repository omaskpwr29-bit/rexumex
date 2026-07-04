"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { targetJobSchema } from "@/lib/validation/resumeSchemas";
import { useResumeStore, TargetJob } from "@/lib/store/resumeStore";
import { useRouter } from "next/navigation";

export function TargetJobStep() {
  const router = useRouter();
  const data = useResumeStore((state) => state.data.targetJob);
  const updateData = useResumeStore((state) => state.updateData);

  const { register, handleSubmit, formState: { errors, isValid } } = useForm<TargetJob>({
    resolver: zodResolver(targetJobSchema),
    defaultValues: data,
    mode: "onChange",
  });

  const onSubmit = (values: TargetJob) => {
    updateData({ targetJob: values });
    router.push("/build/3");
  };

  const goBack = () => {
    router.push("/build/1");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl mx-auto space-y-6">
      <h2 className="font-display text-3xl font-bold text-slate-900 mb-2">Target Your Job</h2>
      <p className="font-body text-slate-600 mb-8">
        Tell us about the role you&apos;re aiming for. You can paste a job description so our AI can automatically tailor your resume.
      </p>
      
      <div className="grid grid-cols-1 gap-6">
        <div className="space-y-2">
          <label className="font-body text-sm font-bold uppercase tracking-wider text-slate-500">Target Job Title</label>
          <input {...register("title")} placeholder="e.g. Senior Frontend Engineer" className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-body" />
          {errors.title && <p className="text-red-500 text-sm font-body">{errors.title.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="font-body text-sm font-bold uppercase tracking-wider text-slate-500">Target Company (Optional)</label>
          <input {...register("company")} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-body" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="font-body text-sm font-bold uppercase tracking-wider text-slate-500">Target Job Description</label>
            <span className="text-xs text-slate-400 font-body uppercase tracking-wider bg-slate-100 px-2 py-1 rounded">Optional</span>
          </div>
          <textarea {...register("targetJobDescription")} rows={6} placeholder="Paste the job description here..." className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none font-body" />
          {errors.targetJobDescription && <p className="text-red-500 text-sm font-body">{errors.targetJobDescription.message}</p>}
        </div>
      </div>

      <div className="pt-8 flex justify-between items-center">
        <button 
          type="button" 
          onClick={goBack}
          className="bg-transparent text-slate-700 border border-slate-200 px-8 py-3 rounded-xl font-medium hover:bg-slate-50 transition-colors font-body"
        >
          Back
        </button>
        <div className="flex gap-4">
          <button 
            type="submit" 
            className="text-slate-500 hover:text-slate-800 px-6 py-3 font-medium transition-colors font-body"
          >
            Skip for now
          </button>
          <button 
            type="submit" 
            disabled={!isValid}
            className="bg-blue-500 text-white px-8 py-3 rounded-xl font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-500/30 font-body"
          >
            Next
          </button>
        </div>
      </div>
    </form>
  );
}
