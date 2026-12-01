import type { NextRequest } from "next/server";
import { GeoUnavailableError } from "@/lib/geo/fetch";
import { allowGeoRequest, geoRequestKey } from "@/lib/geo/rate-limit";
import { resolveCommune } from "@/lib/geo/suggest";

const CACHE = "public, max-age=86400, stale-while-revalidate=604800";

const TOO_MANY = Response.json(
  { error: "Trop de recherches, réessayez dans une minute" },
  {
    status: 429,
    headers: { "Cache-Control": "no-store", "Retry-After": "60" },
  },
);

/** Resolve a picked commune into the stable codes the backend stores. */
export async function GET(request: NextRequest) {
  // Throttled before anything else: the upstream's terms let it block this
  // deployment's IP, so abuse here is not just this reader's problem.
  if (!allowGeoRequest(geoRequestKey(request.headers.get("x-forwarded-for")))) {
    return TOO_MANY;
  }

  const query = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (query.length < 2) {
    return Response.json({ error: "Recherche trop courte" }, { status: 400 });
  }

  try {
    const place = await resolveCommune(query);
    return Response.json(place, { headers: { "Cache-Control": CACHE } });
  } catch (error) {
    if (error instanceof GeoUnavailableError) {
      return Response.json(
        { error: "Service de recherche géographique indisponible" },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    return Response.json(
      { error: "Commune introuvable" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }
}
