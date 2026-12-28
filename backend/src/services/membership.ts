import type { SupabaseClient } from "@supabase/supabase-js";
import {
  joinUniversitySchema,
  reviewMembershipSchema,
} from "@campusconnect/shared";

export async function joinUniversity(
  supabase: SupabaseClient,
  userId: string,
  input: unknown
) {
  const parsed = joinUniversitySchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid request." };
  }

  const { data: uni, error: uniError } = await supabase
    .from("universities")
    .select("id, status, require_join_approval")
    .eq("id", parsed.data.universityId)
    .single();

  if (uniError || !uni || uni.status !== "active") {
    return { error: "Selected university is not active." };
  }

  const initialStatus = uni.require_join_approval ? "pending" : "active";

  const { error: insertError } = await supabase
    .from("university_memberships")
    .insert({
      user_id: userId,
      university_id: uni.id,
      role: parsed.data.role,
      status: initialStatus,
    });

  if (insertError) {
    return { error: insertError.message };
  }

  return { ok: true as const, status: initialStatus };
}

export async function reviewMembership(
  supabase: SupabaseClient,
  input: unknown
) {
  const parsed = reviewMembershipSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await supabase
    .from("university_memberships")
    .update({ status: parsed.data.decision })
    .eq("id", parsed.data.membershipId);

  return { ok: true as const };
}
