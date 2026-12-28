"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { joinUniversity, reviewMembership } from "@campusconnect/backend";
import { createClient } from "@/lib/supabase/server";

export async function joinUniversityAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const result = await joinUniversity(supabase, user.id, {
    universityId: formData.get("universityId"),
    role: formData.get("role"),
  });

  if ("ok" in result) revalidatePath("/dashboard");
  return result;
}

export async function reviewMembershipAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await reviewMembership(supabase, {
    membershipId: formData.get("membershipId"),
    decision: formData.get("decision"),
  });

  revalidatePath("/admin");
}
