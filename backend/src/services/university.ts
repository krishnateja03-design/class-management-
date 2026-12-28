import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createUniversitySchema,
  updateUniversityStatusSchema,
} from "@campusconnect/shared";

export async function applyUniversity(
  supabase: SupabaseClient,
  userId: string,
  input: unknown
) {
  const parsed = createUniversitySchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid university data." };
  }

  const { data: uni, error } = await supabase
    .from("universities")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      country: parsed.data.country,
      state: parsed.data.state,
      city: parsed.data.city,
      status: "pending",
      require_join_approval: parsed.data.requireJoinApproval,
      enrollment_mode: parsed.data.enrollmentMode,
    })
    .select("id")
    .single();

  if (error) {
    return { error: error.message };
  }

  await supabase.from("audit_logs").insert({
    actor_id: userId,
    university_id: uni.id,
    action: "university.applied",
    target_type: "university",
    target_id: uni.id,
    metadata: { name: parsed.data.name, slug: parsed.data.slug },
  });

  return { ok: true as const };
}

export async function updateUniversityStatus(
  supabase: SupabaseClient,
  userId: string,
  input: unknown
) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_platform_owner")
    .eq("id", userId)
    .single();

  if (!profile?.is_platform_owner) {
    throw new Error("Forbidden: Platform owner access required.");
  }

  const parsed = updateUniversityStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await supabase
    .from("universities")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.universityId);

  await supabase.from("audit_logs").insert({
    actor_id: userId,
    university_id: parsed.data.universityId,
    action: `university.status_${parsed.data.status}`,
    target_type: "university",
    target_id: parsed.data.universityId,
    metadata: { status: parsed.data.status },
  });

  return { ok: true as const };
}
