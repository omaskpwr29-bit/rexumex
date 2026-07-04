import React from 'react';
import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';

const ResumeDocument = ({ data }: { data: any }) => {
  const isFresher = data.template === 'fresher';
  const expSection = isFresher ? data.internship_experience : data.work_experience;
  const expTitle = isFresher ? 'INTERNSHIP EXPERIENCE' : 'WORK EXPERIENCE';

  // 1. Calculate total content length
  const contentLength = JSON.stringify(data).length;

  // 2. Multi-tier breakpoint system
  let baseFontSize = 10.5;
  let pageMargin = 54; // 0.75in
  let sectionSpacing = 12;
  let nameFontSize = 20;
  let lineHeight = 1.45;
  let entrySpacing = 3;
  let bulletSpacing = 2;
  let bulletPtWidth = 10;

  if (contentLength < 1500) {
    // Very Sparse
    baseFontSize = 12;
    pageMargin = 72; // 1in
    sectionSpacing = 16;
    nameFontSize = 24;
    lineHeight = 1.6;
    entrySpacing = 6;
    bulletSpacing = 4;
    bulletPtWidth = 12;
  } else if (contentLength >= 1500 && contentLength <= 2200) {
    // Normal (Default values mapped above)
    baseFontSize = 10.5;
    pageMargin = 54; // 0.75in
    sectionSpacing = 12;
    nameFontSize = 20;
    lineHeight = 1.45;
    entrySpacing = 3;
    bulletSpacing = 2;
    bulletPtWidth = 10;
  } else if (contentLength > 2200 && contentLength <= 3000) {
    // Dense
    baseFontSize = 9.5;
    pageMargin = 36; // 0.5in
    sectionSpacing = 8;
    nameFontSize = 16;
    lineHeight = 1.3;
    entrySpacing = 2;
    bulletSpacing = 1.5;
    bulletPtWidth = 8;
  } else {
    // Very Dense ( > 3000 chars )
    baseFontSize = 8.5;
    pageMargin = 25.2; // 0.35in
    sectionSpacing = 4;
    nameFontSize = 14;
    lineHeight = 1.2;
    entrySpacing = 1.5;
    bulletSpacing = 1;
    bulletPtWidth = 7;
  }

  const styles = StyleSheet.create({
    page: {
      fontFamily: 'Helvetica',
      padding: pageMargin,
      fontSize: baseFontSize,
      color: '#333',
      lineHeight: lineHeight,
    },
    header: {
      marginBottom: sectionSpacing,
      textAlign: 'center',
    },
    name: {
      fontSize: nameFontSize,
      fontWeight: 700,
      color: '#0D1B2A',
      marginBottom: entrySpacing,
    },
    headline: {
      fontSize: baseFontSize + 0.5,
      color: '#555',
      marginBottom: entrySpacing,
    },
    contact: {
      fontSize: baseFontSize - 1.5,
      color: '#333',
    },
    sectionTitle: {
      fontSize: baseFontSize + 0.5,
      fontWeight: 700,
      color: '#0D1B2A',
      borderBottomWidth: 1,
      borderBottomColor: '#0D1B2A',
      paddingBottom: 1,
      marginBottom: entrySpacing + 1,
      marginTop: sectionSpacing,
      textTransform: 'uppercase',
    },
    summary: {
      marginBottom: entrySpacing,
    },
    skillsGroup: {
      marginBottom: entrySpacing,
    },
    bold: {
      fontWeight: 700,
    },
    entryHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 1,
    },
    entryTitle: {
      fontWeight: 700,
      flex: 1,
      paddingRight: 10,
    },
    entryCompany: {
      fontWeight: 400,
    },
    entryDates: {
      fontSize: baseFontSize - 1.5,
      textAlign: 'right',
      width: 120,
    },
    techStackInline: {
      fontSize: baseFontSize - 1.5,
      fontStyle: 'italic',
      color: '#555',
      fontWeight: 400,
    },
    bulletList: {
      marginLeft: 8,
    },
    bulletItem: {
      flexDirection: 'row',
      marginBottom: bulletSpacing,
    },
    bulletPoint: {
      width: bulletPtWidth,
      fontSize: baseFontSize,
    },
    bulletText: {
      flex: 1,
    },
    entryBlock: {
      marginBottom: entrySpacing + 2,
    }
  });

  const contactText = [
    data.contact?.email,
    data.contact?.phone,
    data.contact?.location,
    data.contact?.linkedin,
    data.contact?.portfolio
  ].filter(Boolean).join(' | ');

  const BulletList = ({ bullets }: { bullets: string[] }) => (
    <View style={styles.bulletList}>
      {bullets?.map((bullet, i) => (
        <View key={i} style={styles.bulletItem}>
          <Text style={styles.bulletPoint}>•</Text>
          <Text style={styles.bulletText}>{bullet}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{data.full_name}</Text>
          {data.headline && <Text style={styles.headline}>{data.headline}</Text>}
          <Text style={styles.contact}>{contactText}</Text>
        </View>

        {data.summary && (
          <View>
            <Text style={styles.sectionTitle}>PROFESSIONAL SUMMARY</Text>
            <Text style={styles.summary}>{data.summary}</Text>
          </View>
        )}

        {data.skills && Object.keys(data.skills).length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>SKILLS & COMPETENCIES</Text>
            <View style={styles.skillsGroup}>
              {Object.entries(data.skills).map(([category, values]: [string, any], index) => {
                const skillsString = Array.isArray(values) ? values.join(', ') : String(values);
                if (!skillsString.trim()) return null;
                return (
                  <Text key={index} style={{ marginBottom: 2 }}>
                    <Text style={styles.bold}>{category}: </Text>
                    {skillsString}
                  </Text>
                );
              })}
            </View>
          </View>
        )}

        {expSection && expSection.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>{expTitle}</Text>
            {expSection.map((exp: any, i: number) => (
              <View key={i} style={styles.entryBlock}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryTitle}>
                    {exp.title} | <Text style={styles.entryCompany}>{exp.company}</Text>
                    {exp.tech_stack && <Text style={styles.techStackInline}> (Tech Stack: {exp.tech_stack})</Text>}
                  </Text>
                  <Text style={styles.entryDates}>{exp.start} – {exp.end}</Text>
                </View>
                <BulletList bullets={exp.bullets} />
              </View>
            ))}
          </View>
        )}

        {data.projects && data.projects.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>KEY PROJECTS</Text>
            {data.projects.map((proj: any, i: number) => (
              <View key={i} style={styles.entryBlock}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryTitle}>
                    {proj.title}
                    {proj.tech_stack && <Text style={styles.techStackInline}> (Tech Stack: {proj.tech_stack})</Text>}
                  </Text>
                  {(proj.start || proj.end) && <Text style={styles.entryDates}>{proj.start} – {proj.end}</Text>}
                </View>
                {proj.context && <Text style={{ marginBottom: 2 }}>{proj.context}</Text>}
                <BulletList bullets={proj.bullets} />
              </View>
            ))}
          </View>
        )}

        {data.education && data.education.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>{isFresher ? 'EDUCATION' : 'EDUCATION & CERTIFICATIONS'}</Text>
            {data.education.map((edu: any, i: number) => (
              <View key={i} style={styles.entryBlock}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryTitle}>{edu.degree} | <Text style={styles.entryCompany}>{edu.institution}</Text></Text>
                  <Text style={styles.entryDates}>{edu.start} – {edu.end}</Text>
                </View>
                {edu.gpa && <Text>GPA: {edu.gpa}</Text>}
              </View>
            ))}
          </View>
        )}

        {((data.certifications && data.certifications.length > 0 && data.certifications.some((c: string) => c.trim())) || 
          (data.achievements && data.achievements.length > 0 && data.achievements.some((a: string) => a.trim()))) && (
          <View>
            <Text style={styles.sectionTitle}>{isFresher ? 'ACHIEVEMENTS & CERTIFICATIONS' : 'ACHIEVEMENTS'}</Text>
            {data.certifications?.map((cert: string, i: number) => (
              cert.trim() && <Text key={`cert-${i}`}>• {cert}</Text>
            ))}
            {data.achievements?.map((ach: string, i: number) => (
              ach.trim() && <Text key={`ach-${i}`}>• {ach}</Text>
            ))}
          </View>
        )}

      </Page>
    </Document>
  );
};

export const generatePDF = async (resumeJson: any): Promise<Blob> => {
  const blob = await pdf(<ResumeDocument data={resumeJson} />).toBlob();
  return blob;
};
