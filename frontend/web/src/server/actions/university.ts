"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  applyUniversity,
  updateUniversityStatus,
} from "@campusconnect/backend";
import { createClient } from "@/lib/supabase/server";

export async function applyUniversityAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const result = await applyUniversity(supabase, user.id, {
    name: formData.get("name"),
    slug: formData.get("slug"),
    country: formData.get("country") || "",
    state: formData.get("state") || "",
    city: formData.get("city") || "",
    requireJoinApproval: formData.get("requireJoinApproval") === "on",
    enrollmentMode: formData.get("enrollmentMode") || "approval_required",
  });

  if ("ok" in result) revalidatePath("/dashboard");
  return result;
}

export async function updateUniversityStatusAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await updateUniversityStatus(supabase, user.id, {
    universityId: formData.get("universityId"),
    status: formData.get("status"),
  });

  revalidatePath("/platform");
}
