import { z } from 'zod';

export const personalInfoSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(7, "Phone number is required"),
  location: z.string().min(2, "Location is required"),
  linkedin: z.string().url("Must be a valid URL").optional().or(z.literal('')),
  portfolio: z.string().url("Must be a valid URL").optional().or(z.literal('')),
});

export const targetJobSchema = z.object({
  title: z.string().min(2, "Job title is required"),
  company: z.string().optional(),
  targetJobDescription: z.string().optional(),
});

export const experienceEntrySchema = z.object({
  id: z.string(),
  title: z.string().min(2, "Title is required"),
  company: z.string().min(2, "Company/Organization is required"),
  location: z.string().min(2, "Location is required"),
  startDate: z.string().min(2, "Start date is required"),
  endDate: z.string().optional(),
  isCurrent: z.boolean().optional(),
  bullets: z.array(z.string()).min(1, "At least one bullet point is required"),
});

export const educationEntrySchema = z.object({
  id: z.string(),
  degree: z.string().min(2, "Degree is required"),
  institution: z.string().min(2, "Institution is required"),
  graduationYear: z.string().optional(),
  gpa: z.string().optional(),
});

export const projectEntrySchema = z.object({
  id: z.string(),
  name: z.string().min(2, "Project name is required"),
  description: z.string().min(5, "Description is required"),
  techStack: z.array(z.string()).min(1, "At least one technology is required"),
  link: z.string().url("Must be a valid URL").optional().or(z.literal('')),
});

export const certificationEntrySchema = z.object({
  id: z.string(),
  name: z.string().min(2, "Certification name is required"),
  issuer: z.string().min(2, "Issuing organization is required"),
  date: z.string().min(2, "Date is required"),
  link: z.string().url("Must be a valid URL").optional().or(z.literal('')),
});

export const skillsSchema = z.object({
  skills: z.array(z.string()).min(1, "At least one skill is required"),
  certifications: z.array(certificationEntrySchema),
});

export const summarySchema = z.object({
  summary: z.string().min(10, "Summary should be at least a few words."),
});
