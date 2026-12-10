import { beforeAll, describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PhotoLightbox } from "./photo-lightbox";

beforeAll(() => {
  // `next/image` resolves a relative src against the document URL.
  (
    window as unknown as {
      happyDOM: { setURL(url: string): void };
    }
  ).happyDOM.setURL("http://localhost:3001/");
});

const photos = [
  { id: "a", src: "/api/files/a", alt: "Accueil" },
  { id: "b", src: "/api/files/b", alt: "Cabinet" },
  { id: "c", src: "/api/files/c", alt: "Salle" },
];

describe("PhotoLightbox", () => {
  test("opens as a labelled dialog on the given photo", async () => {
    render(
      <PhotoLightbox
        photos={photos}
        index={1}
        onIndexChange={() => undefined}
        onClose={() => undefined}
      />,
    );

    const dialog = (await screen.findByRole("dialog")) as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(screen.getByText("2 / 3")).toBeDefined();
    expect(screen.getByText("Cabinet")).toBeDefined();
  });

  test("moves with the arrow keys, wrapping around", async () => {
    const seen: number[] = [];
    render(
      <PhotoLightbox
        photos={photos}
        index={0}
        onIndexChange={(index) => seen.push(index)}
        onClose={() => undefined}
      />,
    );
    await screen.findByRole("dialog");

    const user = userEvent.setup();
    await user.keyboard("{ArrowLeft}{ArrowRight}");

    expect(seen).toEqual([2, 1]);
  });

  test("closes when the browser cancels the dialog (Escape)", async () => {
    let closed = 0;
    render(
      <PhotoLightbox
        photos={photos}
        index={0}
        onIndexChange={() => undefined}
        onClose={() => (closed += 1)}
      />,
    );
    const dialog = await screen.findByRole("dialog");

    // Escape is a dialog cancel event; happy-dom does not synthesize it from
    // the keyboard, so the native event is dispatched directly.
    dialog.dispatchEvent(new Event("cancel"));

    expect(closed).toBe(1);
  });
});
