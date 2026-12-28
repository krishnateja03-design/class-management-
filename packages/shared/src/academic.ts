import { z } from "zod";

export const createDepartmentSchema = z.object({
  universityId: z.string().uuid(),
  name: z.string().trim().min(2, "Department name is required.").max(120),
  code: z.string().trim().toUpperCase().min(1, "Code is required.").max(20),
});

export const createProgrammeSchema = z.object({
  universityId: z.string().uuid(),
  departmentId: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(2, "Programme name is required.").max(150),
  code: z.string().trim().toUpperCase().min(1, "Code is required.").max(20),
  degreeLevel: z
    .enum(["undergraduate", "postgraduate", "diploma", "certificate"])
    .default("undergraduate"),
});

export const createSemesterSchema = z.object({
  universityId: z.string().uuid(),
  name: z.string().trim().min(2, "Semester name is required.").max(80),
  code: z.string().trim().toUpperCase().min(1, "Code is required.").max(20),
  startDate: z.string().min(1, "Start date is required."),
  endDate: z.string().min(1, "End date is required."),
  isCurrent: z.boolean().default(false),
});

export const createSubjectSchema = z.object({
  universityId: z.string().uuid(),
  departmentId: z.string().uuid().optional().nullable(),
  code: z.string().trim().toUpperCase().min(1, "Subject code is required.").max(20),
  name: z.string().trim().min(2, "Subject name is required.").max(150),
  credits: z.coerce.number().positive().max(20).default(3),
});

export const createRoomSchema = z.object({
  universityId: z.string().uuid(),
  building: z.string().trim().max(80).default(""),
  roomNumber: z.string().trim().min(1, "Room number is required.").max(30),
  capacity: z.coerce.number().int().positive().max(2000).default(30),
});

export const createSectionSchema = z.object({
  universityId: z.string().uuid(),
  subjectId: z.string().uuid("Select a subject."),
  semesterId: z.string().uuid("Select a semester."),
  teacherId: z.string().uuid().optional().nullable(),
  roomId: z.string().uuid().optional().nullable(),
  sectionCode: z.string().trim().toUpperCase().min(1, "Section code is required.").max(20),
  capacity: z.coerce.number().int().positive().max(1000).default(40),
});

export const createSectionMeetingSchema = z.object({
  universityId: z.string().uuid(),
  sectionId: z.string().uuid(),
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().min(1, "Start time is required."),
  endTime: z.string().min(1, "End time is required."),
});
