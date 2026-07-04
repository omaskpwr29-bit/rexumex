"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { skillsSchema } from "@/lib/validation/resumeSchemas";
import { useResumeStore } from "@/lib/store/resumeStore";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { z } from "zod";

type FormValues = z.infer<typeof skillsSchema>;

export function SkillsStep() {
  const router = useRouter();
  const skills = useResumeStore((state) => state.data.skills);
  const certifications = useResumeStore((state) => state.data.certifications);
  const updateData = useResumeStore((state) => state.updateData);

  const { register, control, handleSubmit, formState: { isValid } } = useForm<FormValues>({
    resolver: zodResolver(skillsSchema),
    defaultValues: { skills, certifications },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "certifications",
  });

  const onSubmit = (values: FormValues) => {
    updateData({ skills: values.skills, certifications: values.certifications });
    router.push("/build/7");
  };

  const goBack = () => router.push("/build/5");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold text-ink mb-2">Skills & Certifications</h2>
        <p className="text-ink-soft">What tools and technologies do you know?</p>
      </div>

      <div className="space-y-6">
        <div className="p-6 border border-line rounded-[16px] bg-surface">
          <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft block mb-2">Skills (comma separated)</label>
          <input 
            placeholder="e.g. JavaScript, React, Python, Project Management"
            className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky"
            {...register("skills", {
              setValueAs: (v) => typeof v === 'string' ? v.split(',').map((s:string)=>s.trim()).filter(Boolean) : v
            })}
            defaultValue={skills.join(', ')}
          />
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-xl font-bold text-ink">Certifications</h3>
          {fields.map((field, index) => (
            <div key={field.id} className="p-6 border border-line rounded-[16px] bg-surface relative group">
              <button type="button" onClick={() => remove(index)} className="absolute top-4 right-4 text-ink-soft hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 size={20} />
              </button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Certification Name</label>
                  <input {...register(`certifications.${index}.name` as const)} className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky" />
                </div>
                <div className="space-y-2">
                  <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Issuing Organization</label>
                  <input {...register(`certifications.${index}.issuer` as const)} className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky" />
                </div>
                <div className="space-y-2">
                  <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Date</label>
                  <input type="month" {...register(`certifications.${index}.date` as const)} className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky" />
                </div>
                <div className="space-y-2">
                  <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Link (Optional)</label>
                  <input {...register(`certifications.${index}.link` as const)} className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky" />
                </div>
              </div>
            </div>
          ))}

          <button 
            type="button" 
            onClick={() => append({ id: crypto.randomUUID(), name: "", issuer: "", date: "", link: "" })}
            className="w-full py-4 border-2 border-dashed border-line text-ink font-medium rounded-[16px] hover:border-sky hover:text-sky transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={20} /> Add Certification
          </button>
        </div>
      </div>

      <div className="pt-8 flex justify-between">
        <button type="button" onClick={goBack} className="bg-surface text-ink border border-line px-8 py-3 rounded-[16px] font-medium hover:border-sky transition-colors">Back</button>
        <button type="submit" disabled={!isValid} className="bg-sky text-surface px-8 py-3 rounded-[16px] font-medium hover:bg-sky-deep disabled:opacity-50 transition-colors">Continue</button>
      </div>
    </form>
  );
}
