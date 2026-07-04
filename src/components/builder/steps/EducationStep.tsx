"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { educationEntrySchema } from "@/lib/validation/resumeSchemas";
import { useResumeStore } from "@/lib/store/resumeStore";
import { useRouter } from "next/navigation";
import { Plus, Trash2, GraduationCap } from "lucide-react";

const schema = z.object({
  education: z.array(educationEntrySchema),
});

type FormValues = z.infer<typeof schema>;

export function EducationStep() {
  const router = useRouter();
  const education = useResumeStore((state) => state.data.education);
  const updateData = useResumeStore((state) => state.updateData);

  const { register, control, handleSubmit, formState: { isValid } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { education },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "education",
  });

  const onSubmit = (values: FormValues) => {
    updateData({ education: values.education });
    router.push("/build/5");
  };

  const goBack = () => router.push("/build/3");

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
      {/* Card Header */}
      <div className="bg-surface border border-line rounded-2xl p-8 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky/10 rounded-xl flex items-center justify-center">
              <GraduationCap size={20} className="text-sky" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">Step 4 — Education</h2>
              <p className="text-ink-soft text-sm">Add your degrees and certifications.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => append({ id: crypto.randomUUID(), degree: "", institution: "", graduationYear: "", gpa: "" })}
            className="flex items-center gap-2 bg-sky/10 text-sky border border-sky/30 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-sky/20 transition-colors"
          >
            <Plus size={16} /> Add education
          </button>
        </div>

        {/* Education Entries */}
        <div className="space-y-5">
          {fields.map((field, index) => (
            <div key={field.id} className="bg-white border border-line rounded-xl p-6 relative group">
              <button
                type="button"
                onClick={() => remove(index)}
                className="absolute top-4 right-4 text-ink-soft hover:text-danger opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={18} />
              </button>

              {/* 2x2 Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">Degree *</label>
                  <input
                    {...register(`education.${index}.degree` as const)}
                    placeholder="B.Tech in Computer Science"
                    className="w-full px-4 py-2.5 rounded-lg border border-line bg-surface text-ink placeholder:text-slate-400 focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky/30 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">Institution *</label>
                  <input
                    {...register(`education.${index}.institution` as const)}
                    placeholder="MIT, Stanford, IIT..."
                    className="w-full px-4 py-2.5 rounded-lg border border-line bg-surface text-ink placeholder:text-slate-400 focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky/30 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">Graduation Year</label>
                  <input
                    {...register(`education.${index}.graduationYear` as const)}
                    placeholder="MM/YYYY"
                    maxLength={7}
                    onInput={handleDateInput}
                    className="w-full px-4 py-2.5 rounded-lg border border-line bg-surface text-ink placeholder:text-slate-400 focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky/30 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">GPA (Optional)</label>
                  <input
                    {...register(`education.${index}.gpa` as const)}
                    placeholder="3.8 / 4.0"
                    className="w-full px-4 py-2.5 rounded-lg border border-line bg-surface text-ink placeholder:text-slate-400 focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky/30 transition-colors"
                  />
                </div>
              </div>
            </div>
          ))}

          {fields.length === 0 && (
            <div className="text-center py-12 text-ink-soft border-2 border-dashed border-line rounded-xl">
              <GraduationCap size={32} className="mx-auto mb-3 opacity-50" />
              <p className="font-medium">No education added yet.</p>
              <p className="text-sm mt-1">Click "Add education" above to get started.</p>
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 flex justify-between">
        <button type="button" onClick={goBack} className="bg-surface text-ink border border-line px-8 py-3 rounded-[16px] font-medium hover:border-sky transition-colors">Back</button>
        <button type="submit" disabled={!isValid} className="bg-sky text-surface px-8 py-3 rounded-[16px] font-medium hover:bg-sky-deep disabled:opacity-50 transition-colors">Continue</button>
      </div>
    </form>
  );
}
