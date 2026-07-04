'use client';

import { useEffect, useState } from 'react';
import { useResumeStore } from '@/lib/store/resumeStore';
import { generatePDF } from '@/lib/generate-pdf';

export function PDFPreview() {
  const data = useResumeStore((state) => state.data);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    let active = true;
    const updatePreview = async () => {
      setIsGenerating(true);
      try {
        const resumeJson = {
          template: data.experienceMode || 'experienced',
          full_name: data.personalInfo.fullName || 'Your Name',
          headline: data.targetJob.title || 'Target Job Title',
          contact: {
            phone: data.personalInfo.phone || '',
            email: data.personalInfo.email || '',
            location: data.personalInfo.location || '',
            linkedin: data.personalInfo.linkedin || '',
            portfolio: data.personalInfo.portfolio || '',
          },
          summary: data.summary || 'Your professional summary will appear here.',
          skills: data.skills.reduce((acc: any, skill: string) => {
            acc['Skills'] = acc['Skills'] || [];
            acc['Skills'].push(skill);
            return acc;
          }, {}),
          work_experience: data.experience.map(exp => ({
            title: exp.title,
            company: exp.company,
            start: exp.startDate,
            end: exp.endDate || (exp.isCurrent ? 'Present' : ''),
            bullets: exp.bullets.length > 0 ? exp.bullets : ['Job achievement bullet point.'],
          })),
          projects: data.projects.map(proj => ({
            title: proj.name,
            tech_stack: proj.techStack?.join(', '),
            description: proj.description,
            bullets: [proj.description],
          })),
          education: data.education.map(edu => ({
            degree: edu.degree,
            institution: edu.institution,
            start: '',
            end: edu.graduationYear || '',
            gpa: edu.gpa,
          })),
          certifications: data.certifications?.map(c => `${c.name} by ${c.issuer}`) || [],
          achievements: [],
        };

        const blob = await generatePDF(resumeJson);
        if (active) {
          if (blobUrl) URL.revokeObjectURL(blobUrl);
          setBlobUrl(URL.createObjectURL(blob));
        }
      } catch (err) {
        console.error('Failed to generate PDF preview:', err);
      } finally {
        if (active) setIsGenerating(false);
      }
    };

    const timeoutId = setTimeout(updatePreview, 800); // debounce
    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [data]);

  return (
    <div className="w-full h-full min-h-[450px] bg-slate-100 rounded-2xl overflow-hidden border border-line relative flex flex-col">
      {isGenerating && (
        <div className="absolute top-4 right-4 z-10 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm border border-line flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 border-2 border-sky/30 border-t-sky rounded-full animate-spin"></div>
          Generating...
        </div>
      )}
      {blobUrl ? (
        <iframe src={blobUrl + "#toolbar=0&navpanes=0"} className="w-full flex-1 border-none h-full" />
      ) : (
        <div className="w-full flex-1 flex items-center justify-center text-ink-soft p-6 text-center">
          Generating preview...
        </div>
      )}
    </div>
  );
}
