import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_TEST_URL;
const ANON_KEY = process.env.SUPABASE_TEST_ANON_KEY;
const SERVICE_KEY = process.env.SUPABASE_TEST_SERVICE_ROLE_KEY;

const hasSupabaseEnv = Boolean(SUPABASE_URL && ANON_KEY && SERVICE_KEY);

describe.skipIf(!hasSupabaseEnv)("Tenant Isolation RLS Tests", () => {
  let adminClient: SupabaseClient;
  let uniAId: string;
  let uniBId: string;
  let userAId: string;
  let userBId: string;

  beforeAll(async () => {
    adminClient = createClient(SUPABASE_URL!, SERVICE_KEY!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: uniA } = await adminClient
      .from("universities")
      .insert({ name: "University A", slug: `uni-a-${Date.now()}`, status: "active" })
      .select("id")
      .single();
    const { data: uniB } = await adminClient
      .from("universities")
      .insert({ name: "University B", slug: `uni-b-${Date.now()}`, status: "active" })
      .select("id")
      .single();

    uniAId = uniA!.id;
    uniBId = uniB!.id;

    const { data: uA } = await adminClient.auth.admin.createUser({
      email: `admin-a-${Date.now()}@test.edu`,
      password: "TestPassword123!",
      email_confirm: true,
    });
    const { data: uB } = await adminClient.auth.admin.createUser({
      email: `admin-b-${Date.now()}@test.edu`,
      password: "TestPassword123!",
      email_confirm: true,
    });

    userAId = uA.user!.id;
    userBId = uB.user!.id;

    await adminClient.from("university_memberships").insert([
      { user_id: userAId, university_id: uniAId, role: "university_admin", status: "active" },
      { user_id: userBId, university_id: uniBId, role: "university_admin", status: "active" },
    ]);
  });

  afterAll(async () => {
    if (!adminClient) return;
    await adminClient.from("universities").delete().in("id", [uniAId, uniBId]);
    await adminClient.auth.admin.deleteUser(userAId);
    await adminClient.auth.admin.deleteUser(userBId);
  });

  it("prevents University A admin from reading University B memberships", async () => {
    const clientA = createClient(SUPABASE_URL!, ANON_KEY!);
    const { data: userAData } = await adminClient.auth.admin.getUserById(userAId);
    await clientA.auth.signInWithPassword({
      email: userAData.user!.email!,
      password: "TestPassword123!",
    });

    const { data: bMemberships } = await clientA
      .from("university_memberships")
      .select("*")
      .eq("university_id", uniBId);

    expect(bMemberships).toEqual([]);
  });
});
