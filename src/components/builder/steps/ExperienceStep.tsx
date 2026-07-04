"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { experienceEntrySchema } from "@/lib/validation/resumeSchemas";
import { useResumeStore } from "@/lib/store/resumeStore";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";

const schema = z.object({
  experienceMode: z.enum(["experienced", "fresher"]),
  experience: z.array(experienceEntrySchema),
});

type FormValues = z.infer<typeof schema>;

export function ExperienceStep() {
  const router = useRouter();
  const experience = useResumeStore((state) => state.data.experience);
  const experienceMode = useResumeStore((state) => state.data.experienceMode);
  const updateData = useResumeStore((state) => state.updateData);

  const { register, control, handleSubmit, watch, formState: { isValid } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { experienceMode, experience },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "experience",
  });

  const mode = watch("experienceMode");

  const onSubmit = (values: FormValues) => {
    updateData({ experienceMode: values.experienceMode, experience: values.experience });
    router.push("/build/4");
  };

  const goBack = () => router.push("/build/2");

  const handleDateInput = (e: React.FormEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    let value = target.value.replace(/[^\d]/g, '');
    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2, 6);
    }
    const month = parseInt(value.slice(0, 2));
    if (value.length >= 2 && (month < 1 || month > 12)) {
      value = '12' + value.slice(2);
    }
    target.value = value.slice(0, 7);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold text-ink mb-2">
            {mode === "fresher" ? "Internships & Training" : "Work Experience"}
          </h2>
          <p className="text-ink-soft">List your relevant experience to stand out.</p>
        </div>
        <div className="bg-surface-tint p-1 rounded-lg border border-line flex">
          <label className={`px-4 py-2 rounded-md cursor-pointer text-sm font-medium transition-colors ${mode === "experienced" ? "bg-surface shadow-sm text-ink" : "text-ink-soft hover:text-ink"}`}>
            <input type="radio" value="experienced" {...register("experienceMode")} className="hidden" />
            Experienced
          </label>
          <label className={`px-4 py-2 rounded-md cursor-pointer text-sm font-medium transition-colors ${mode === "fresher" ? "bg-surface shadow-sm text-ink" : "text-ink-soft hover:text-ink"}`}>
            <input type="radio" value="fresher" {...register("experienceMode")} className="hidden" />
            Fresher
          </label>
        </div>
      </div>

      <div className="space-y-6">
        {fields.map((field, index) => (
          <div key={field.id} className="p-6 border border-line rounded-[16px] bg-surface relative group">
            <button type="button" onClick={() => remove(index)} className="absolute top-4 right-4 text-ink-soft hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity">
              <Trash2 size={20} />
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Title / Role</label>
                <input {...register(`experience.${index}.title` as const)} className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky" />
              </div>
              <div className="space-y-2">
                <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Company / Org</label>
                <input {...register(`experience.${index}.company` as const)} className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky" />
              </div>
              <div className="space-y-2">
                <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Location</label>
                <input {...register(`experience.${index}.location` as const)} className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Start Date</label>
                  <input
                    {...register(`experience.${index}.startDate` as const)}
                    placeholder="MM/YYYY"
                    maxLength={7}
                    onInput={handleDateInput}
                    className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky"
                  />
                </div>
                <div className="space-y-2">
                  <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">End Date</label>
                  <input
                    {...register(`experience.${index}.endDate` as const)}
                    placeholder="MM/YYYY"
                    maxLength={7}
                    onInput={handleDateInput}
                    disabled={watch(`experience.${index}.isCurrent`)}
                    className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky disabled:opacity-50"
                  />
                  <label className="flex items-center gap-2 text-sm mt-1">
                    <input type="checkbox" {...register(`experience.${index}.isCurrent` as const)} /> Current
                  </label>
                </div>
              </div>
              <div className="col-span-full space-y-2 mt-2">
                <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Description (one bullet per line)</label>
                <textarea 
                  rows={4}
                  className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky"
                  placeholder="- Bullet point 1&#10;- Bullet point 2"
                  {...register(`experience.${index}.bullets` as const, {
                    setValueAs: (v) => typeof v === 'string' ? v.split('\n').map((s:string)=>s.trim()).filter(Boolean) : v
                  })}
                  defaultValue={field.bullets.join('\n')}
                />
              </div>
            </div>
          </div>
        ))}

        <button 
          type="button" 
          onClick={() => append({ id: crypto.randomUUID(), title: "", company: "", location: "", startDate: "", isCurrent: false, bullets: [] })}
          className="w-full py-4 border-2 border-dashed border-line text-ink font-medium rounded-[16px] hover:border-sky hover:text-sky transition-colors flex items-center justify-center gap-2"
        >
          <Plus size={20} /> Add {mode === "fresher" ? "Internship" : "Experience"}
        </button>
      </div>

      <div className="pt-8 flex justify-between">
        <button type="button" onClick={goBack} className="bg-surface text-ink border border-line px-8 py-3 rounded-[16px] font-medium hover:border-sky transition-colors">Back</button>
        <button type="submit" disabled={!isValid} className="bg-sky text-surface px-8 py-3 rounded-[16px] font-medium hover:bg-sky-deep disabled:opacity-50 transition-colors">Continue</button>
      </div>
    </form>
  );
}
