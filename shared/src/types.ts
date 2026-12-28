export type UniversityStatus = "pending" | "active" | "suspended";

export type MembershipRole = "student" | "teacher" | "university_admin";

export type MembershipStatus = "pending" | "active" | "rejected" | "suspended";

export type EnrollmentMode = "approval_required" | "instant";

export interface University {
  id: string;
  name: string;
  slug: string;
  status: UniversityStatus;
  require_join_approval: boolean;
  enrollment_mode: EnrollmentMode;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  is_platform_owner: boolean;
  created_at: string;
  updated_at: string;
}

export interface UniversityMembership {
  id: string;
  user_id: string;
  university_id: string;
  role: MembershipRole;
  status: MembershipStatus;
  invited_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string;
  university_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
