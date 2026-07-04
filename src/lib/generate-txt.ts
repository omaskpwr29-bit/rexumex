export function generateTXT(resumeJson: any): Blob {
  const lines: string[] = [];
  
  // Header
  lines.push(resumeJson.full_name);
  if (resumeJson.headline) lines.push(resumeJson.headline);
  
  const contact = [];
  if (resumeJson.contact?.email) contact.push(resumeJson.contact.email);
  if (resumeJson.contact?.phone) contact.push(resumeJson.contact.phone);
  if (resumeJson.contact?.location) contact.push(resumeJson.contact.location);
  if (resumeJson.contact?.linkedin) contact.push(resumeJson.contact.linkedin);
  if (resumeJson.contact?.portfolio) contact.push(resumeJson.contact.portfolio);
  
  if (contact.length > 0) {
    lines.push(contact.join(' | '));
  }
  lines.push('');

  // Summary
  if (resumeJson.summary) {
    lines.push('PROFESSIONAL SUMMARY');
    lines.push('--------------------');
    lines.push(resumeJson.summary);
    lines.push('');
  }

  // Skills
  if (resumeJson.skills && Object.keys(resumeJson.skills).length > 0) {
    lines.push('SKILLS & COMPETENCIES');
    lines.push('---------------------');
    Object.entries(resumeJson.skills).forEach(([category, values]: [string, any]) => {
      const skillsString = Array.isArray(values) ? values.join(', ') : String(values);
      if (skillsString.trim()) {
        lines.push(`${category}: ${skillsString}`);
      }
    });
    lines.push('');
  }

  // Experience
  const isFresher = resumeJson.template === 'fresher';
  const expSection = isFresher ? resumeJson.internship_experience : resumeJson.work_experience;
  const expTitle = isFresher ? 'INTERNSHIP EXPERIENCE' : 'WORK EXPERIENCE';

  if (expSection && expSection.length > 0) {
    lines.push(expTitle);
    lines.push('-'.repeat(expTitle.length));
    expSection.forEach((exp: any) => {
      let headerLine = `${exp.title} | ${exp.company}`;
      if (exp.tech_stack) headerLine += ` (${exp.tech_stack})`;
      lines.push(headerLine);
      lines.push(`${exp.start} - ${exp.end}`);
      if (exp.bullets) {
        exp.bullets.forEach((bullet: string) => {
          lines.push(`- ${bullet}`);
        });
      }
      lines.push('');
    });
  }

  // Projects
  if (resumeJson.projects && resumeJson.projects.length > 0) {
    lines.push('KEY PROJECTS');
    lines.push('------------');
    resumeJson.projects.forEach((proj: any) => {
      let headerLine = `${proj.title}`;
      if (proj.tech_stack) headerLine += ` (${proj.tech_stack})`;
      lines.push(headerLine);
      if (proj.context) lines.push(proj.context);
      if (proj.start || proj.end) lines.push(`${proj.start || ''} - ${proj.end || ''}`);
      if (proj.bullets) {
        proj.bullets.forEach((bullet: string) => {
          lines.push(`- ${bullet}`);
        });
      }
      lines.push('');
    });
  }

  // Education
  if (resumeJson.education && resumeJson.education.length > 0) {
    lines.push('EDUCATION');
    lines.push('---------');
    resumeJson.education.forEach((edu: any) => {
      lines.push(`${edu.degree} | ${edu.institution}`);
      lines.push(`${edu.start} - ${edu.end}`);
      if (edu.gpa) lines.push(`GPA: ${edu.gpa}`);
      lines.push('');
    });
  }

  // Certifications
  if (resumeJson.certifications && resumeJson.certifications.length > 0) {
    lines.push('CERTIFICATIONS');
    lines.push('--------------');
    resumeJson.certifications.forEach((cert: string) => {
      if (cert.trim().length > 0) lines.push(`- ${cert}`);
    });
    lines.push('');
  }

  // Achievements
  if (resumeJson.achievements && resumeJson.achievements.length > 0) {
    lines.push('ACHIEVEMENTS');
    lines.push('------------');
    resumeJson.achievements.forEach((ach: string) => {
      if (ach.trim().length > 0) lines.push(`- ${ach}`);
    });
    lines.push('');
  }

  const text = lines.join('\n');
  return new Blob([text], { type: 'text/plain;charset=utf-8' });
}
