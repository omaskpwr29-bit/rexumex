import { Document, Packer, Paragraph, TextRun, HeadingLevel, BorderStyle, AlignmentType, convertInchesToTwip } from 'docx';

export async function generateDOCX(resumeJson: any): Promise<Blob> {
  const sections: any[] = [];
  
  // Header
  sections.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: resumeJson.full_name, bold: true, size: 36, color: "0D1B2A" }), // 18pt
      ],
      spacing: { after: 100 }
    })
  );

  if (resumeJson.headline) {
    sections.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: resumeJson.headline, size: 22, color: "555555" }), // 11pt
        ],
        spacing: { after: 100 }
      })
    );
  }

  const contact = [
    resumeJson.contact?.email,
    resumeJson.contact?.phone,
    resumeJson.contact?.location,
    resumeJson.contact?.linkedin,
    resumeJson.contact?.portfolio
  ].filter(Boolean).join(' | ');

  sections.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: contact, size: 20, color: "333333" }), // 10pt
      ],
      spacing: { after: 300 }
    })
  );

  const addSectionHeader = (title: string) => {
    sections.push(
      new Paragraph({
        text: title.toUpperCase(),
        heading: HeadingLevel.HEADING_2,
        border: {
          bottom: {
            color: "0D1B2A",
            space: 1,
            style: BorderStyle.SINGLE,
            size: 6,
          },
        },
        spacing: { before: 200, after: 100 },
      })
    );
  };

  const addBulletList = (bullets: string[]) => {
    if (!bullets) return;
    bullets.forEach(bullet => {
      sections.push(
        new Paragraph({
          children: [new TextRun({ text: bullet, size: 20, color: "333333" })],
          bullet: { level: 0 },
          spacing: { after: 60 }
        })
      );
    });
  };

  // Summary
  if (resumeJson.summary) {
    addSectionHeader("PROFESSIONAL SUMMARY");
    sections.push(
      new Paragraph({
        children: [new TextRun({ text: resumeJson.summary, size: 20, color: "333333" })],
        spacing: { after: 100 }
      })
    );
  }

  // Skills
  if (resumeJson.skills && Object.keys(resumeJson.skills).length > 0) {
    addSectionHeader("SKILLS & COMPETENCIES");
    Object.entries(resumeJson.skills).forEach(([category, values]: [string, any]) => {
      const skillsString = Array.isArray(values) ? values.join(', ') : String(values);
      if (!skillsString.trim()) return;
      sections.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${category}: `, bold: true, size: 20, color: "333333" }),
            new TextRun({ text: skillsString, size: 20, color: "333333" })
          ],
          spacing: { after: 60 }
        })
      );
    });
  }

  // Experience
  const isFresher = resumeJson.template === 'fresher';
  const expSection = isFresher ? resumeJson.internship_experience : resumeJson.work_experience;
  const expTitle = isFresher ? 'INTERNSHIP EXPERIENCE' : 'WORK EXPERIENCE';

  if (expSection && expSection.length > 0) {
    addSectionHeader(expTitle);
    expSection.forEach((exp: any) => {
      const children = [
        new TextRun({ text: exp.title, bold: true, size: 20, color: "0D1B2A" }),
        new TextRun({ text: ` | ${exp.company}`, size: 20, color: "333333" }),
      ];
      if (exp.tech_stack) {
        children.push(new TextRun({ text: ` (${exp.tech_stack})`, italics: true, size: 18, color: "555555" }));
      }
      children.push(new TextRun({ text: `\t${exp.start} - ${exp.end}`, size: 18, color: "555555" }));

      sections.push(
        new Paragraph({
          children,
          tabStops: [{ type: "right", position: convertInchesToTwip(6.5) }],
          spacing: { after: 60 }
        })
      );
      addBulletList(exp.bullets);
    });
  }

  // Projects
  if (resumeJson.projects && resumeJson.projects.length > 0) {
    addSectionHeader("KEY PROJECTS");
    resumeJson.projects.forEach((proj: any) => {
      const children = [
        new TextRun({ text: proj.title, bold: true, size: 20, color: "0D1B2A" }),
      ];
      if (proj.tech_stack) {
        children.push(new TextRun({ text: ` (${proj.tech_stack})`, italics: true, size: 18, color: "555555" }));
      }
      if (proj.start || proj.end) {
        children.push(new TextRun({ text: `\t${proj.start || ''} - ${proj.end || ''}`, size: 18, color: "555555" }));
      }

      sections.push(
        new Paragraph({
          children,
          tabStops: [{ type: "right", position: convertInchesToTwip(6.5) }],
          spacing: { after: 60 }
        })
      );
      if (proj.context) {
        sections.push(
          new Paragraph({
            children: [new TextRun({ text: proj.context, size: 20, color: "333333" })],
            spacing: { after: 60 }
          })
        );
      }
      addBulletList(proj.bullets);
    });
  }

  // Education
  if (resumeJson.education && resumeJson.education.length > 0) {
    addSectionHeader(isFresher ? "EDUCATION" : "EDUCATION & CERTIFICATIONS");
    resumeJson.education.forEach((edu: any) => {
      sections.push(
        new Paragraph({
          children: [
            new TextRun({ text: edu.degree, bold: true, size: 20, color: "0D1B2A" }),
            new TextRun({ text: ` | ${edu.institution}`, size: 20, color: "333333" }),
            new TextRun({ text: `\t${edu.start} - ${edu.end}`, size: 18, color: "555555" })
          ],
          tabStops: [{ type: "right", position: convertInchesToTwip(6.5) }],
          spacing: { after: 60 }
        })
      );
      if (edu.gpa) {
        sections.push(
          new Paragraph({
            children: [new TextRun({ text: `GPA: ${edu.gpa}`, size: 20, color: "333333" })],
            spacing: { after: 60 }
          })
        );
      }
    });
  }

  // Certifications / Achievements
  if ((resumeJson.certifications && resumeJson.certifications.length > 0) || (resumeJson.achievements && resumeJson.achievements.length > 0)) {
    addSectionHeader(isFresher ? "ACHIEVEMENTS & CERTIFICATIONS" : "ACHIEVEMENTS");
    addBulletList(resumeJson.certifications);
    addBulletList(resumeJson.achievements);
  }

  const doc = new Document({
    sections: [{
      properties: {
        page: { margin: { top: convertInchesToTwip(0.65), right: convertInchesToTwip(0.65), bottom: convertInchesToTwip(0.65), left: convertInchesToTwip(0.65) } }
      },
      children: sections
    }]
  });

  const blob = await Packer.toBlob(doc);
  return blob;
}
