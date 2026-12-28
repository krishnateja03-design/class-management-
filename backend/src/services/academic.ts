import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createDepartmentSchema,
  createProgrammeSchema,
  createRoomSchema,
  createSectionMeetingSchema,
  createSectionSchema,
  createSemesterSchema,
  createSubjectSchema,
} from "@campusconnect/shared";

export async function createDepartment(supabase: SupabaseClient, input: unknown) {
  const parsed = createDepartmentSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid department." };

  const { error } = await supabase.from("departments").insert({
    university_id: parsed.data.universityId,
    name: parsed.data.name,
    code: parsed.data.code,
  });
  return error ? { error: error.message } : { ok: true as const };
}

export async function createProgramme(supabase: SupabaseClient, input: unknown) {
  const parsed = createProgrammeSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid programme." };

  const { error } = await supabase.from("programmes").insert({
    university_id: parsed.data.universityId,
    department_id: parsed.data.departmentId || null,
    name: parsed.data.name,
    code: parsed.data.code,
    degree_level: parsed.data.degreeLevel,
  });
  return error ? { error: error.message } : { ok: true as const };
}

export async function createSemester(supabase: SupabaseClient, input: unknown) {
  const parsed = createSemesterSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid semester." };

  const { error } = await supabase.from("semesters").insert({
    university_id: parsed.data.universityId,
    name: parsed.data.name,
    code: parsed.data.code,
    start_date: parsed.data.startDate,
    end_date: parsed.data.endDate,
    is_current: parsed.data.isCurrent,
  });
  return error ? { error: error.message } : { ok: true as const };
}

export async function createSubject(supabase: SupabaseClient, input: unknown) {
  const parsed = createSubjectSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid subject." };

  const { error } = await supabase.from("subjects").insert({
    university_id: parsed.data.universityId,
    department_id: parsed.data.departmentId || null,
    code: parsed.data.code,
    name: parsed.data.name,
    credits: parsed.data.credits,
  });
  return error ? { error: error.message } : { ok: true as const };
}

export async function createRoom(supabase: SupabaseClient, input: unknown) {
  const parsed = createRoomSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid room." };

  const { error } = await supabase.from("rooms").insert({
    university_id: parsed.data.universityId,
    building: parsed.data.building,
    room_number: parsed.data.roomNumber,
    capacity: parsed.data.capacity,
  });
  return error ? { error: error.message } : { ok: true as const };
}

export async function createSection(supabase: SupabaseClient, input: unknown) {
  const parsed = createSectionSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid section." };

  const { error } = await supabase.from("sections").insert({
    university_id: parsed.data.universityId,
    subject_id: parsed.data.subjectId,
    semester_id: parsed.data.semesterId,
    teacher_id: parsed.data.teacherId || null,
    room_id: parsed.data.roomId || null,
    section_code: parsed.data.sectionCode,
    capacity: parsed.data.capacity,
  });
  return error ? { error: error.message } : { ok: true as const };
}

export async function createSectionMeeting(supabase: SupabaseClient, input: unknown) {
  const parsed = createSectionMeetingSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid meeting time." };

  const { error } = await supabase.from("section_meetings").insert({
    university_id: parsed.data.universityId,
    section_id: parsed.data.sectionId,
    day_of_week: parsed.data.dayOfWeek,
    start_time: parsed.data.startTime,
    end_time: parsed.data.endTime,
  });
  return error ? { error: error.message } : { ok: true as const };
}
