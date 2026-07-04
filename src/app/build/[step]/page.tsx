import { Stepper } from "@/components/shared/Stepper";
import { PersonalInfoStep } from "@/components/builder/steps/PersonalInfoStep";
import { TargetJobStep } from "@/components/builder/steps/TargetJobStep";
import { ExperienceStep } from "@/components/builder/steps/ExperienceStep";
import { EducationStep } from "@/components/builder/steps/EducationStep";
import { ProjectsStep } from "@/components/builder/steps/ProjectsStep";
import { SkillsStep } from "@/components/builder/steps/SkillsStep";
import { SummaryStep } from "@/components/builder/steps/SummaryStep";
import { notFound } from "next/navigation";

export default async function StepPage({ params }: { params: Promise<{ step: string }> }) {
  const resolvedParams = await params;
  const step = resolvedParams.step;
  
  let StepComponent;
  switch (step) {
    case "1": StepComponent = PersonalInfoStep; break;
    case "2": StepComponent = TargetJobStep; break;
    case "3": StepComponent = ExperienceStep; break;
    case "4": StepComponent = EducationStep; break;
    case "5": StepComponent = ProjectsStep; break;
    case "6": StepComponent = SkillsStep; break;
    case "7": StepComponent = SummaryStep; break;
    default: return notFound();
  }

  return (
    <div className="flex-1 flex flex-col w-full">
      <Stepper currentStep={step} />
      <div className="flex-1 mt-8 w-full">
        <StepComponent />
      </div>
    </div>
  );
}
