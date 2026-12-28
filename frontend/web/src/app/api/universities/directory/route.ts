import { NextResponse } from "next/server";

interface OpenAlexInstitution {
  id: string;
  display_name: string;
  country_code?: string;
  geo?: {
    city?: string;
    region?: string;
    country?: string;
  };
  homepage_url?: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  if (q.length < 3) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = new URL("https://api.openalex.org/institutions");
    url.searchParams.set("search", q);
    url.searchParams.set("per-page", "25");

    const res = await fetch(url.toString(), {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json({ results: [] });
    }

    const data = (await res.json()) as { results?: OpenAlexInstitution[] };
    const results = (data.results ?? []).map((u) => ({
      name: u.display_name,
      country: u.geo?.country ?? u.country_code ?? "",
      state: [u.geo?.city, u.geo?.region].filter(Boolean).join(", "),
      domain: u.homepage_url ?? "",
    }));

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
