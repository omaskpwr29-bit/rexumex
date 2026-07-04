import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { z } from 'zod';
import * as schemas from '../validation/resumeSchemas';

export type PersonalInfo = z.infer<typeof schemas.personalInfoSchema>;
export type TargetJob = z.infer<typeof schemas.targetJobSchema>;
export type ExperienceEntry = z.infer<typeof schemas.experienceEntrySchema>;
export type EducationEntry = z.infer<typeof schemas.educationEntrySchema>;
export type ProjectEntry = z.infer<typeof schemas.projectEntrySchema>;
export type CertificationEntry = z.infer<typeof schemas.certificationEntrySchema>;

export interface ResumeData {
  personalInfo: PersonalInfo;
  targetJob: TargetJob;
  experienceMode: "experienced" | "fresher";
  experience: ExperienceEntry[];
  education: EducationEntry[];
  projects: ProjectEntry[];
  skills: string[];
  certifications: CertificationEntry[];
  summary: string;
}

interface ResumeStore {
  data: ResumeData;
  updateData: (partial: Partial<ResumeData>) => void;
  loadDraft: (data: Partial<ResumeData>) => void;
  resetDraft: () => void;
}

const defaultData: ResumeData = {
  personalInfo: { fullName: '', email: '', phone: '', location: '' },
  targetJob: { title: '', targetJobDescription: '' },
  experienceMode: 'experienced',
  experience: [],
  education: [],
  projects: [],
  skills: [],
  certifications: [],
  summary: '',
};

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set) => ({
      data: defaultData,
      updateData: (partial) => set((state) => ({ data: { ...state.data, ...partial } })),
      loadDraft: (draft) => set((state) => ({ data: { ...state.data, ...draft } })),
      resetDraft: () => set({ data: defaultData }),
    }),
    {
      name: 'rexumex-resume-draft',
    }
  )
);
