"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Globe } from "lucide-react";

interface UniversityOption {
  id: string;
  name: string;
  city: string;
  state: string;
  country: string;
  require_join_approval: boolean;
}

interface DirectoryUniversity {
  name: string;
  country: string;
  state: string;
  domain: string;
}

export function UniversitySearchJoin({
  universities,
  action,
}: {
  universities: UniversityOption[];
  action: (formData: FormData) => Promise<void>;
}) {
  const [query, setQuery] = useState("");
  const [directoryResults, setDirectoryResults] = useState<DirectoryUniversity[]>([]);
  const [searchingDir, setSearchingDir] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return universities;
    return universities.filter((u) =>
      [u.name, u.city, u.state, u.country].some((v) =>
        v.toLowerCase().includes(q)
      )
    );
  }, [query, universities]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setDirectoryResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchingDir(true);
      try {
        const res = await fetch(`/api/universities/directory?q=${encodeURIComponent(q)}`);
        const data = (await res.json()) as { results: DirectoryUniversity[] };
        setDirectoryResults(data.results ?? []);
      } catch {
        setDirectoryResults([]);
      } finally {
        setSearchingDir(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="mt-4 space-y-5">
      <div>
        <label htmlFor="uniSearch" className="block text-sm font-medium text-slate-700">
          Search by name or location (city, state, country)
        </label>
        <div className="relative mt-1">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="uniSearch"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type 3+ letters (e.g. Stanford, Anna University, Oxford)..."
            className="block w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>
      </div>

      <form action={action} className="space-y-4">
        <div>
          <label htmlFor="universityId" className="block text-sm font-medium text-slate-700">
            Registered on CampusConnect ({filtered.length} found)
          </label>
          <select
            id="universityId"
            name="universityId"
            required
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Select a registered university...</option>
            {filtered.map((u) => {
              const loc = [u.city, u.state, u.country].filter(Boolean).join(", ");
              return (
                <option key={u.id} value={u.id}>
                  {u.name}
                  {loc ? ` — ${loc}` : ""} (
                  {u.require_join_approval ? "Approval required" : "Instant join"})
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label htmlFor="role" className="block text-sm font-medium text-slate-700">
            Role
          </label>
          <select
            id="role"
            name="role"
            required
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Submit join request
        </button>
      </form>

      {query.trim().length >= 3 && (
        <div className="border-t border-slate-200 pt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Worldwide Directory {searchingDir ? "(searching...)" : `(${directoryResults.length})`}
            </span>
          </div>
          {directoryResults.length === 0 && !searchingDir ? (
            <p className="mt-2 text-xs text-slate-500">
              No matching institutions found in the worldwide directory.
            </p>
          ) : (
            <ul className="mt-2 max-h-48 overflow-y-auto divide-y divide-slate-100 rounded-lg border border-slate-200">
              {directoryResults.map((d, idx) => (
                <li key={`${d.name}-${idx}`} className="px-3 py-2 text-xs flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-800">{d.name}</p>
                    <p className="text-slate-500">
                      {[d.state, d.country].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const slug = d.name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, "")
                        .slice(0, 60);
                      const setVal = (id: string, val: string) => {
                        const el = document.getElementById(id) as HTMLInputElement | null;
                        if (el) el.value = val;
                      };
                      setVal("name", d.name);
                      setVal("slug", slug);
                      setVal("city", d.state.split(",")[0]?.trim() ?? "");
                      setVal("state", d.state.split(",")[1]?.trim() ?? "");
                      setVal("country", d.country);
                      document.getElementById("name")?.focus();
                    }}
                    className="shrink-0 rounded bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    Onboard
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
