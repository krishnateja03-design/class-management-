import Link from "next/link";
import { redirect } from "next/navigation";
import { GraduationCap, Building2, Shield, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/server/actions/auth";
import { applyUniversityAction } from "@/server/actions/university";
import { joinUniversityAction } from "@/server/actions/membership";
import { UniversitySearchJoin } from "@/components/UniversitySearchJoin";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, email, is_platform_owner")
    .eq("id", user.id)
    .single();

  const { data: memberships } = await supabase
    .from("university_memberships")
    .select("id, role, status, university_id, universities(id, name, slug, status)")
    .eq("user_id", user.id);

  const { data: activeUniversities } = await supabase
    .from("universities")
    .select("id, name, slug, city, state, country, require_join_approval")
    .eq("status", "active")
    .order("name");

  const isUniAdmin = memberships?.some(
    (m) => m.role === "university_admin" && m.status === "active"
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <GraduationCap className="h-6 w-6 text-blue-700" aria-hidden="true" />
            <span className="font-semibold text-slate-900">CampusConnect</span>
          </div>

          <nav className="flex items-center gap-3" aria-label="Workspace navigation">
            {profile?.is_platform_owner && (
              <Link
                href="/platform"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Platform Owner
              </Link>
            )}
            {isUniAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                University Admin
              </Link>
            )}
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        <section>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {profile?.full_name || user.email}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your university memberships or apply to onboard a new university.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Your University Memberships</h2>
          {!memberships || memberships.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">
              You have not joined any university yet. Select an active university below to request
              access.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {memberships.map((m) => {
                const uni = Array.isArray(m.universities)
                  ? m.universities[0]
                  : m.universities;
                return (
                  <div
                    key={m.id}
                    className="rounded-lg border border-slate-200 p-4 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{uni?.name ?? "University"}</p>
                      <p className="text-xs text-slate-500 capitalize">Role: {m.role.replace("_", " ")}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        m.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : m.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Join an Active University</h2>
            <p className="mt-1 text-sm text-slate-600">
              Search by university name or location and request to join.
            </p>
            <UniversitySearchJoin
              universities={activeUniversities ?? []}
              action={async (fd) => {
                "use server";
                await joinUniversityAction(fd);
              }}
            />
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Onboard a New University</h2>
            <p className="mt-1 text-sm text-slate-600">
              Submit a university application for platform owner review.
            </p>
            <form action={async (fd) => { "use server"; await applyUniversityAction(fd); }} className="mt-4 space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                  University name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Northbridge University"
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="slug" className="block text-sm font-medium text-slate-700">
                  URL slug
                </label>
                <input
                  id="slug"
                  name="slug"
                  type="text"
                  required
                  placeholder="northbridge-uni"
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="city" className="block text-xs font-medium text-slate-700">
                    City
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    placeholder="Boston"
                    className="mt-1 block w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="state" className="block text-xs font-medium text-slate-700">
                    State
                  </label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    placeholder="MA"
                    className="mt-1 block w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="country" className="block text-xs font-medium text-slate-700">
                    Country
                  </label>
                  <input
                    id="country"
                    name="country"
                    type="text"
                    placeholder="USA"
                    className="mt-1 block w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="requireJoinApproval"
                  name="requireJoinApproval"
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 rounded border-slate-300"
                />
                <label htmlFor="requireJoinApproval" className="text-sm text-slate-700">
                  Require admin approval for new join requests
                </label>
              </div>
              <button
                type="submit"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Submit application
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
