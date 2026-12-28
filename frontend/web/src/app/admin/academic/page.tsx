import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  createDepartmentAction,
  createProgrammeAction,
  createRoomAction,
  createSectionAction,
  createSemesterAction,
  createSubjectAction,
} from "@/server/actions/academic";

export default async function AcademicAdminPage() {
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

  const universityId = adminMemberships[0].university_id;

  const [
    { data: departments },
    { data: programmes },
    { data: semesters },
    { data: subjects },
    { data: rooms },
    { data: sections },
    { data: teachers },
  ] = await Promise.all([
    supabase.from("departments").select("id, name, code").eq("university_id", universityId).order("name"),
    supabase.from("programmes").select("id, name, code, degree_level").eq("university_id", universityId).order("name"),
    supabase.from("semesters").select("id, name, code, start_date, end_date, is_current").eq("university_id", universityId).order("start_date", { ascending: false }),
    supabase.from("subjects").select("id, code, name, credits").eq("university_id", universityId).order("code"),
    supabase.from("rooms").select("id, building, room_number, capacity").eq("university_id", universityId).order("room_number"),
    supabase.from("sections").select("id, section_code, capacity, status, subjects(code, name), semesters(name)").eq("university_id", universityId),
    supabase.from("university_memberships").select("user_id, profiles(id, full_name, email)").eq("university_id", universityId).eq("role", "teacher").eq("status", "active"),
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <BookOpen className="h-5 w-5 text-blue-700" aria-hidden="true" />
            <span>Academic Administration</span>
          </div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Admin
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Departments */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Departments ({departments?.length ?? 0})</h2>
            <form action={createDepartmentAction} className="mt-4 flex gap-2">
              <input type="hidden" name="universityId" value={universityId} />
              <input name="code" required placeholder="CS" className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="name" required placeholder="Computer Science" className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <button type="submit" className="rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-800">Add</button>
            </form>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {departments?.map((d) => (
                <li key={d.id}>{d.code} — {d.name}</li>
              ))}
            </ul>
          </section>

          {/* Programmes */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Programmes ({programmes?.length ?? 0})</h2>
            <form action={createProgrammeAction} className="mt-4 flex gap-2">
              <input type="hidden" name="universityId" value={universityId} />
              <input name="code" required placeholder="BSCS" className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="name" required placeholder="B.S. Computer Science" className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <button type="submit" className="rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-800">Add</button>
            </form>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {programmes?.map((p) => (
                <li key={p.id}>{p.code} — {p.name}</li>
              ))}
            </ul>
          </section>

          {/* Semesters */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Semesters ({semesters?.length ?? 0})</h2>
            <form action={createSemesterAction} className="mt-4 grid grid-cols-2 gap-2">
              <input type="hidden" name="universityId" value={universityId} />
              <input name="code" required placeholder="FALL2026" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="name" required placeholder="Fall 2026" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="startDate" type="date" required className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="endDate" type="date" required className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <button type="submit" className="col-span-2 rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-800">Add Semester</button>
            </form>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {semesters?.map((s) => (
                <li key={s.id}>{s.code} — {s.name} ({s.start_date} to {s.end_date})</li>
              ))}
            </ul>
          </section>

          {/* Subjects */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Subjects ({subjects?.length ?? 0})</h2>
            <form action={createSubjectAction} className="mt-4 flex gap-2">
              <input type="hidden" name="universityId" value={universityId} />
              <input name="code" required placeholder="CS101" className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="name" required placeholder="Intro to Programming" className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="credits" type="number" step="0.5" defaultValue="3" className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
              <button type="submit" className="rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-800">Add</button>
            </form>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {subjects?.map((sub) => (
                <li key={sub.id}>{sub.code} — {sub.name} ({sub.credits} cr)</li>
              ))}
            </ul>
          </section>

          {/* Rooms */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Rooms ({rooms?.length ?? 0})</h2>
            <form action={createRoomAction} className="mt-4 flex gap-2">
              <input type="hidden" name="universityId" value={universityId} />
              <input name="building" placeholder="Science Hall" className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="roomNumber" required placeholder="101" className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="capacity" type="number" defaultValue="40" className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />
              <button type="submit" className="rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-800">Add</button>
            </form>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {rooms?.map((r) => (
                <li key={r.id}>{r.building ? `${r.building} ` : ""}{r.room_number} (cap: {r.capacity})</li>
              ))}
            </ul>
          </section>

          {/* Sections */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Class Sections ({sections?.length ?? 0})</h2>
            <form action={createSectionAction} className="mt-4 grid grid-cols-2 gap-2">
              <input type="hidden" name="universityId" value={universityId} />
              <select name="subjectId" required className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
                <option value="">Subject...</option>
                {subjects?.map((s) => (
                  <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
                ))}
              </select>
              <select name="semesterId" required className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
                <option value="">Semester...</option>
                {semesters?.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <select name="teacherId" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
                <option value="">Assign Teacher (optional)</option>
                {teachers?.map((t) => {
                  const prof = Array.isArray(t.profiles) ? t.profiles[0] : t.profiles;
                  return (
                    <option key={t.user_id} value={t.user_id}>
                      {prof?.full_name || prof?.email || t.user_id}
                    </option>
                  );
                })}
              </select>
              <select name="roomId" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
                <option value="">Room (optional)</option>
                {rooms?.map((r) => (
                  <option key={r.id} value={r.id}>{r.building} {r.room_number}</option>
                ))}
              </select>
              <input name="sectionCode" required placeholder="Section A" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <input name="capacity" type="number" defaultValue="40" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
              <button type="submit" className="col-span-2 rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-blue-800">Create Section</button>
            </form>
            <ul className="mt-3 space-y-1 text-sm text-slate-700">
              {sections?.map((sec) => {
                const sub = Array.isArray(sec.subjects) ? sec.subjects[0] : sec.subjects;
                const sem = Array.isArray(sec.semesters) ? sec.semesters[0] : sec.semesters;
                return (
                  <li key={sec.id}>
                    {sub?.code} ({sec.section_code}) · {sem?.name} · Cap: {sec.capacity}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
