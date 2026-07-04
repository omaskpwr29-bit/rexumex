"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { summarySchema } from "@/lib/validation/resumeSchemas";
import { useResumeStore } from "@/lib/store/resumeStore";
import { useRouter } from "next/navigation";
import { z } from "zod";

type FormValues = z.infer<typeof summarySchema>;

export function SummaryStep() {
  const router = useRouter();
  const summary = useResumeStore((state) => state.data.summary);
  const updateData = useResumeStore((state) => state.updateData);

  const { register, handleSubmit, formState: { errors, isValid } } = useForm<FormValues>({
    resolver: zodResolver(summarySchema),
    defaultValues: { summary },
    mode: "onChange",
  });

  const onSubmit = (values: FormValues) => {
    updateData({ summary: values.summary });
    router.push("/build/review");
  };

  const goBack = () => router.push("/build/6");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl mx-auto space-y-6">
      <h2 className="font-display text-3xl font-bold text-ink mb-2">Professional Summary</h2>
      <p className="text-ink-soft mb-8">Phase 2 will be able to draft this for you — for now, write it yourself.</p>
      
      <div className="space-y-2">
        <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Summary</label>
        <textarea 
          {...register("summary")} 
          rows={6} 
          placeholder="A brief overview of your professional background..." 
          className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky transition-all resize-none" 
        />
        {errors.summary && <p className="text-danger text-sm">{errors.summary.message}</p>}
      </div>

      <div className="pt-8 flex justify-between">
        <button 
          type="button" 
          onClick={goBack}
          className="bg-surface text-ink border border-line px-8 py-3 rounded-[16px] font-medium hover:border-sky hover:text-sky transition-colors"
        >
          Back
        </button>
        <button 
          type="submit" 
          disabled={!isValid}
          className="bg-sky text-surface px-8 py-3 rounded-[16px] font-medium hover:bg-sky-deep disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Review & Finish
        </button>
      </div>
    </form>
  );
}
