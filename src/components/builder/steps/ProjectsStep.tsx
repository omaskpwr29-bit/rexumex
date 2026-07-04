"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { projectEntrySchema } from "@/lib/validation/resumeSchemas";
import { useResumeStore } from "@/lib/store/resumeStore";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";

const schema = z.object({
  projects: z.array(projectEntrySchema),
});

type FormValues = z.infer<typeof schema>;

export function ProjectsStep() {
  const router = useRouter();
  const projects = useResumeStore((state) => state.data.projects);
  const updateData = useResumeStore((state) => state.updateData);

  const { register, control, handleSubmit, formState: { isValid } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { projects },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "projects",
  });

  const onSubmit = (values: FormValues) => {
    updateData({ projects: values.projects });
    router.push("/build/6");
  };

  const goBack = () => router.push("/build/4");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="font-display text-3xl font-bold text-ink mb-2">Projects</h2>
        <p className="text-ink-soft">Highlight your best work.</p>
      </div>

      <div className="space-y-6">
        {fields.map((field, index) => (
          <div key={field.id} className="p-6 border border-line rounded-[16px] bg-surface relative group">
            <button type="button" onClick={() => remove(index)} className="absolute top-4 right-4 text-ink-soft hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity">
              <Trash2 size={20} />
            </button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Project Name</label>
                <input {...register(`projects.${index}.name` as const)} className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky" />
              </div>
              <div className="space-y-2">
                <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Link (Optional)</label>
                <input {...register(`projects.${index}.link` as const)} className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky" />
              </div>
              <div className="col-span-full space-y-2">
                <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Tech Stack (comma separated)</label>
                <input 
                  placeholder="React, Node.js, Tailwind"
                  className="w-full px-4 py-2 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky"
                  {...register(`projects.${index}.techStack` as const, {
                    setValueAs: (v) => typeof v === 'string' ? v.split(',').map((s:string)=>s.trim()).filter(Boolean) : v
                  })}
                  defaultValue={field.techStack.join(', ')}
                />
              </div>
              <div className="col-span-full space-y-2 mt-2">
                <label className="font-data text-xs font-bold uppercase tracking-wider text-ink-soft">Description</label>
                <textarea 
                  rows={4}
                  className="w-full px-4 py-3 rounded-[8px] border border-line bg-surface focus:outline-none focus:border-sky"
                  {...register(`projects.${index}.description` as const)}
                />
              </div>
            </div>
          </div>
        ))}

        <button 
          type="button" 
          onClick={() => append({ id: crypto.randomUUID(), name: "", description: "", techStack: [], link: "" })}
          className="w-full py-4 border-2 border-dashed border-line text-ink font-medium rounded-[16px] hover:border-sky hover:text-sky transition-colors flex items-center justify-center gap-2"
        >
          <Plus size={20} /> Add Project
        </button>
      </div>

      <div className="pt-8 flex justify-between">
        <button type="button" onClick={goBack} className="bg-surface text-ink border border-line px-8 py-3 rounded-[16px] font-medium hover:border-sky transition-colors">Back</button>
        <button type="submit" disabled={!isValid} className="bg-sky text-surface px-8 py-3 rounded-[16px] font-medium hover:bg-sky-deep disabled:opacity-50 transition-colors">Continue</button>
      </div>
    </form>
  );
}
