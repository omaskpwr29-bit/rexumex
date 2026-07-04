"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personalInfoSchema } from "@/lib/validation/resumeSchemas";
import { useResumeStore, PersonalInfo } from "@/lib/store/resumeStore";
import { useRouter } from "next/navigation";

export function PersonalInfoStep() {
  const router = useRouter();
  const data = useResumeStore((state) => state.data.personalInfo);
  const updateData = useResumeStore((state) => state.updateData);

  const { register, handleSubmit, formState: { errors, isValid } } = useForm<PersonalInfo>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: data,
    mode: "onChange",
  });

  const onSubmit = (values: PersonalInfo) => {
    updateData({ personalInfo: values });
    router.push("/build/2");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl mx-auto space-y-6">
      <h2 className="font-display text-3xl font-bold text-ink mb-2">Personal Information</h2>
      <p className="text-ink-soft mb-8">How can employers reach you?</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Full Name</label>
          <input {...register("fullName")} className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky transition-all" />
          {errors.fullName && <p className="text-danger text-sm">{errors.fullName.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Email</label>
          <input type="email" {...register("email")} className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky transition-all" />
          {errors.email && <p className="text-danger text-sm">{errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Phone</label>
          <input {...register("phone")} className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky transition-all" />
          {errors.phone && <p className="text-danger text-sm">{errors.phone.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Location</label>
          <input {...register("location")} placeholder="City, State, Country" className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky transition-all" />
          {errors.location && <p className="text-danger text-sm">{errors.location.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">LinkedIn URL (Optional)</label>
          <input {...register("linkedin")} className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky transition-all" />
          {errors.linkedin && <p className="text-danger text-sm">{errors.linkedin.message}</p>}
        </div>
        <div className="space-y-2">
          <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Portfolio/GitHub (Optional)</label>
          <input {...register("portfolio")} className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky transition-all" />
          {errors.portfolio && <p className="text-danger text-sm">{errors.portfolio.message}</p>}
        </div>
      </div>

      <div className="pt-8 flex justify-end">
        <button 
          type="submit" 
          disabled={!isValid}
          className="bg-sky text-surface px-8 py-3 rounded-[16px] font-medium hover:bg-sky-deep disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Continue
        </button>
      </div>
    </form>
  );
}
