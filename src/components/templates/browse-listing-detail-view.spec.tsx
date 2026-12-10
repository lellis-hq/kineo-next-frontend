import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import type { BrowseListingDetail } from "@/lib/listings";
import { BrowseListingDetailView } from "./browse-listing-detail-view";

const listing: BrowseListingDetail = {
  id: "l1",
  title: "Remplacement Dermatologie",
  dateRange: "Du 25 janv. au 13 févr.",
  startDate: "2026-01-25T00:00:00.000Z",
  endDate: "2026-02-13T00:00:00.000Z",
  specialty: "DERMATOLOGIST",
  urgent: true,
  description: "Remplacement pour arrêt maladie.",
  practiceName: "Cabinet Médical Jean Jaurès",
  city: "Bry-sur-Marne",
  location: null,
  applicationsCount: 1,
  maxApplications: 6,
  createdAt: "2026-01-22T00:00:00.000Z",
  status: "OPEN",
};

describe("BrowseListingDetailView", () => {
  test("reads the posting in the order a candidate decides", () => {
    render(
      <BrowseListingDetailView
        listing={listing}
        photos={[]}
        apply={<button type="button">Postuler à cette offre</button>}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: listing.title }),
    ).toBeDefined();
    expect(
      screen.getByText(
        "Dermatologie · Cabinet Médical Jean Jaurès · Bry-sur-Marne",
      ),
    ).toBeDefined();
    expect(screen.getByText("Urgent")).toBeDefined();
    expect(screen.getByText("Du 25 janv. au 13 févr.")).toBeDefined();
    expect(screen.getByText("20 jours")).toBeDefined();
    expect(screen.getByText(/1 \/ 6 candidats/)).toBeDefined();
    expect(screen.getByText(listing.description ?? "")).toBeDefined();
    expect(screen.getByText("Établissement")).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Postuler à cette offre" }),
    ).toBeDefined();
  });

  test("hides the reading cards when the posting carries nothing", () => {
    render(
      <BrowseListingDetailView
        listing={{
          ...listing,
          description: undefined,
          practiceName: "",
          city: "",
          maxApplications: undefined,
          urgent: false,
        }}
        photos={[]}
        apply={<span>La bande de candidature</span>}
      />,
    );

    expect(screen.queryByRole("heading", { name: "Le poste" })).toBeNull();
    expect(screen.queryByText("Établissement")).toBeNull();
    expect(screen.queryByText("Localisation")).toBeNull();
    expect(screen.getByText("Discipline")).toBeDefined();
    expect(screen.queryByText("Urgent")).toBeNull();
    expect(screen.getByText(/1 candidat$/)).toBeDefined();
    expect(screen.getByText("La bande de candidature")).toBeDefined();
  });
});
