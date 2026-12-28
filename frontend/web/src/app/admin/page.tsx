import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Building2, ArrowLeft } from "lucide-react";
import { reviewMembershipSchema } from "@campusconnect/shared";
import { createClient } from "@/lib/supabase/server";

async function reviewMembershipAction(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const parsed = reviewMembershipSchema.safeParse({
    membershipId: formData.get("membershipId"),
    decision: formData.get("decision"),
  });
  if (!parsed.success) return;

  await supabase
    .from("university_memberships")
    .update({ status: parsed.data.decision })
    .eq("id", parsed.data.membershipId);

  revalidatePath("/admin");
}

export default async function UniversityAdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: adminMemberships } = await supabase
    .from("university_memberships")
    .select("university_id, universities(id, name)")
    .eq("user_id", user.id)
    .eq("role", "university_admin")
    .eq("status", "active");

  if (!adminMemberships || adminMemberships.length === 0) {
    redirect("/dashboard");
  }

  const universityIds = adminMemberships.map((m) => m.university_id);

  const { data: requests } = await supabase
    .from("university_memberships")
    .select("id, role, status, university_id, profiles(full_name, email)")
    .in("university_id", universityIds)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <Building2 className="h-5 w-5 text-blue-700" aria-hidden="true" />
            <span>University Admin Console</span>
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
        <h1 className="text-2xl font-bold text-slate-900">Membership Requests &amp; Roster</h1>
        <p className="mt-1 text-sm text-slate-600">
          Approve or reject join requests for your university.
        </p>

        <div className="mt-6 space-y-3">
          {requests?.map((req) => {
            const prof = Array.isArray(req.profiles) ? req.profiles[0] : req.profiles;
            return (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {prof?.full_name || prof?.email || "User"}
                  </p>
                  <p className="text-xs text-slate-500 capitalize">
                    Role: {req.role.replace("_", " ")} · Status: {req.status}
                  </p>
                </div>
                {req.status === "pending" && (
                  <div className="flex items-center gap-2">
                    <form action={reviewMembershipAction}>
                      <input type="hidden" name="membershipId" value={req.id} />
                      <input type="hidden" name="decision" value="active" />
                      <button
                        type="submit"
                        className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Approve
                      </button>
                    </form>
                    <form action={reviewMembershipAction}>
                      <input type="hidden" name="membershipId" value={req.id} />
                      <input type="hidden" name="decision" value="rejected" />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Reject
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
