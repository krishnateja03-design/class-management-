import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Shield, ArrowLeft } from "lucide-react";
import { updateUniversityStatusSchema } from "@campusconnect/shared";
import { createClient } from "@/lib/supabase/server";

async function updateUniversityStatusAction(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_platform_owner")
    .eq("id", user.id)
    .single();

  if (!profile?.is_platform_owner) {
    throw new Error("Forbidden: Platform owner access required.");
  }

  const parsed = updateUniversityStatusSchema.safeParse({
    universityId: formData.get("universityId"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;

  await supabase
    .from("universities")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.universityId);

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    university_id: parsed.data.universityId,
    action: `university.status_${parsed.data.status}`,
    target_type: "university",
    target_id: parsed.data.universityId,
    metadata: { status: parsed.data.status },
  });

  revalidatePath("/platform");
}

export default async function PlatformOwnerPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_platform_owner")
    .eq("id", user.id)
    .single();

  if (!profile?.is_platform_owner) {
    redirect("/dashboard");
  }

  const { data: universities } = await supabase
    .from("universities")
    .select("id, name, slug, status, require_join_approval, enrollment_mode, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <Shield className="h-5 w-5 text-slate-900" aria-hidden="true" />
            <span>Platform Owner Console</span>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">University Tenants</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review onboarding applications and activate or suspend university tenants.
        </p>

        <div className="mt-6 space-y-4">
          {universities?.map((uni) => (
            <div
              key={uni.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div>
                <h2 className="font-semibold text-slate-900">{uni.name}</h2>
                <p className="text-xs text-slate-500">
                  Slug: {uni.slug} · Enrollment: {uni.enrollment_mode} · Status:{" "}
                  <span className="font-semibold uppercase">{uni.status}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {uni.status !== "active" && (
                  <form action={updateUniversityStatusAction}>
                    <input type="hidden" name="universityId" value={uni.id} />
                    <input type="hidden" name="status" value="active" />
                    <button
                      type="submit"
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Approve / Activate
                    </button>
                  </form>
                )}
                {uni.status !== "suspended" && (
                  <form action={updateUniversityStatusAction}>
                    <input type="hidden" name="universityId" value={uni.id} />
                    <input type="hidden" name="status" value="suspended" />
                    <button
                      type="submit"
                      className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      Suspend
                    </button>
                  </form>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
