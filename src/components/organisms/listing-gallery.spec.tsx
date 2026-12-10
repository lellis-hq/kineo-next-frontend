import { beforeAll, describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ApiStoredFile } from "@/lib/types/api";
import { ListingGallery } from "./listing-gallery";

beforeAll(() => {
  // `next/image` resolves a relative src against the document URL.
  (
    window as unknown as {
      happyDOM: { setURL(url: string): void };
    }
  ).happyDOM.setURL("http://localhost:3001/");
});

function photo(id: string, name: string): ApiStoredFile {
  return {
    id,
    kind: "LISTING_IMAGE",
    originalName: name,
    mimeType: "image/jpeg",
    size: 1024,
    position: 0,
    url: `/api/files/${id}`,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("ListingGallery", () => {
  test("shows the empty state without photos", () => {
    render(<ListingGallery photos={[]} />);

    expect(screen.getByText(/pas encore ajouté de photo/)).toBeDefined();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("opens the viewer on a tile and moves to the next photo", async () => {
    const user = userEvent.setup();
    render(
      <ListingGallery
        photos={[
          photo("a", "Accueil"),
          photo("b", "Cabinet"),
          photo("c", "Salle"),
        ]}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Ouvrir la photo 1 : Accueil" }),
    );

    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.getByText("1 / 3")).toBeDefined();

    await user.click(screen.getByRole("button", { name: "Photo suivante" }));

    expect(screen.getByText("2 / 3")).toBeDefined();
    expect(screen.getByText("Cabinet")).toBeDefined();
  });

  test("closes the viewer from its close button", async () => {
    const user = userEvent.setup();
    render(<ListingGallery photos={[photo("a", "Accueil")]} />);

    await user.click(
      screen.getByRole("button", { name: "Ouvrir la photo 1 : Accueil" }),
    );
    await user.click(screen.getByRole("button", { name: "Fermer la galerie" }));

    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
