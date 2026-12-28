"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createDepartment,
  createProgramme,
  createRoom,
  createSection,
  createSemester,
  createSubject,
} from "@campusconnect/backend";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return supabase;
}

export async function createDepartmentAction(formData: FormData) {
  const supabase = await requireUser();
  await createDepartment(supabase, {
    universityId: formData.get("universityId"),
    name: formData.get("name"),
    code: formData.get("code"),
  });
  revalidatePath("/admin/academic");
}

export async function createProgrammeAction(formData: FormData) {
  const supabase = await requireUser();
  await createProgramme(supabase, {
    universityId: formData.get("universityId"),
    departmentId: formData.get("departmentId") || null,
    name: formData.get("name"),
    code: formData.get("code"),
    degreeLevel: formData.get("degreeLevel") || "undergraduate",
  });
  revalidatePath("/admin/academic");
}

export async function createSemesterAction(formData: FormData) {
  const supabase = await requireUser();
  await createSemester(supabase, {
    universityId: formData.get("universityId"),
    name: formData.get("name"),
    code: formData.get("code"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    isCurrent: formData.get("isCurrent") === "on",
  });
  revalidatePath("/admin/academic");
}

export async function createSubjectAction(formData: FormData) {
  const supabase = await requireUser();
  await createSubject(supabase, {
    universityId: formData.get("universityId"),
    departmentId: formData.get("departmentId") || null,
    code: formData.get("code"),
    name: formData.get("name"),
    credits: formData.get("credits"),
  });
  revalidatePath("/admin/academic");
}

export async function createRoomAction(formData: FormData) {
  const supabase = await requireUser();
  await createRoom(supabase, {
    universityId: formData.get("universityId"),
    building: formData.get("building") || "",
    roomNumber: formData.get("roomNumber"),
    capacity: formData.get("capacity"),
  });
  revalidatePath("/admin/academic");
}

export async function createSectionAction(formData: FormData) {
  const supabase = await requireUser();
  await createSection(supabase, {
    universityId: formData.get("universityId"),
    subjectId: formData.get("subjectId"),
    semesterId: formData.get("semesterId"),
    teacherId: formData.get("teacherId") || null,
    roomId: formData.get("roomId") || null,
    sectionCode: formData.get("sectionCode"),
    capacity: formData.get("capacity"),
  });
  revalidatePath("/admin/academic");
}
