const BANNED = [
  "delve","orchestrated","spearheaded","dynamic","seamless","leveraged",
  "robust","innovative","passionate","driven","transformative","revolutionized",
  "pioneered","championed","vital","crucial","synergized","tapestry","testament"
];

export function validateATS(resume: any) {
  const text = JSON.stringify(resume).toLowerCase();
  const warnings: string[] = [];
  const errors: string[] = [];
  
  BANNED.forEach(w => { 
    if (text.includes(w)) warnings.push(`Banned word: "${w}"`) 
  });
  
  if (text.includes("was responsible for")) {
    warnings.push("Passive voice detected");
  }
  
  const brackets = (text.match(/\[/g) || []).length;
  if (brackets > 0) {
    warnings.push(`${brackets} estimated metric(s) in [brackets] — user must verify`);
  }
  
  resume.work_experience?.forEach((j: any, i: number) => {
    if (j.bullets?.length < 2) errors.push(`Job ${i+1} has fewer than 2 bullets`);
  });
  
  return { 
    passed: errors.length === 0, 
    errors, 
    warnings, 
    score: Math.max(0, 100 - errors.length * 20 - warnings.length * 5) 
  };
}
