import { type ApiTransport, apiFetch } from "./api-client";

/** The practice fields the listing form's cabinet selector needs. */
export interface MyPractice {
  id: string;
  name: string;
  city: string;
}

interface ApiPracticeRow {
  id: string;
  name: string;
  city: string;
}

/** GET /practices/mine — the cabinets the user's profile owns. */
export async function fetchMyPractices(
  transport?: ApiTransport,
): Promise<MyPractice[]> {
  const rows = await apiFetch<ApiPracticeRow[]>(
    "/practices/mine",
    undefined,
    transport,
  );
  return rows.map(({ id, name, city }) => ({ id, name, city }));
}
