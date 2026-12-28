import Link from "next/link";
import { GraduationCap, ShieldCheck, Calendar, BookOpen } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-lg text-slate-900">
            <GraduationCap className="h-6 w-6 text-blue-700" aria-hidden="true" />
            <span>CampusConnect</span>
          </div>
          <nav className="flex items-center gap-3" aria-label="Primary">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
              Multi-University Academic Platform
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              One platform for university classes, enrollments, and conflict-free timetables.
            </h1>
            <p className="mt-5 text-lg text-slate-600">
              CampusConnect keeps each university&apos;s academic structure, teachers, and students
              strictly isolated while giving students a clean way to plan their semester.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
              >
                Create an account
              </Link>
              <Link
                href="/login"
                className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Sign in to your university
              </Link>
            </div>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <ShieldCheck className="h-6 w-6 text-blue-700" aria-hidden="true" />
              <h2 className="mt-4 font-semibold text-slate-900">Tenant-Isolated</h2>
              <p className="mt-2 text-sm text-slate-600">
                PostgreSQL Row Level Security ensures each university&apos;s data stays strictly
                separated.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <Calendar className="h-6 w-6 text-blue-700" aria-hidden="true" />
              <h2 className="mt-4 font-semibold text-slate-900">Smart Timetables</h2>
              <p className="mt-2 text-sm text-slate-600">
                Combine official section schedules with personal planner events and conflict
                detection.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <BookOpen className="h-6 w-6 text-blue-700" aria-hidden="true" />
              <h2 className="mt-4 font-semibold text-slate-900">Role-Based Workspaces</h2>
              <p className="mt-2 text-sm text-slate-600">
                Dedicated dashboards for students, teachers, university admins, and platform
                owners.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
