import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Drawer } from "./drawer";

const waitForClose = () => new Promise((resolve) => setTimeout(resolve, 220));

describe("Drawer", () => {
  test("renders its content as a labelled dialog and locks the page scroll", () => {
    const { unmount } = render(
      <Drawer label="Dossier" onClose={() => undefined}>
        Contenu du dossier
      </Drawer>,
    );

    expect(screen.getByRole("dialog", { name: "Dossier" })).toBeDefined();
    expect(screen.getByText("Contenu du dossier")).toBeDefined();
    expect(document.body.style.overflow).toBe("hidden");

    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  test("closes from the close button", async () => {
    let closed = 0;
    render(
      <Drawer label="Dossier" onClose={() => (closed += 1)}>
        Contenu
      </Drawer>,
    );

    const user = userEvent.setup();
    const close = screen.getAllByRole("button", { name: "Fermer Dossier" })[1];
    if (!close) throw new Error("close button missing");
    await user.click(close);
    await waitForClose();

    expect(closed).toBe(1);
  });

  test("ignores Escape while a write is pending", async () => {
    let closed = 0;
    render(
      <Drawer label="Dossier" closeDisabled onClose={() => (closed += 1)}>
        Contenu
      </Drawer>,
    );

    const user = userEvent.setup();
    await user.keyboard("{Escape}");
    await waitForClose();

    expect(closed).toBe(0);
  });
});
