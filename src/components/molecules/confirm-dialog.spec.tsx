/// <reference lib="dom" />

import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmDialog } from "./confirm-dialog";

function renderDialog(
  overrides: {
    open?: boolean;
    onConfirm?: () => void;
    onCancel?: () => void;
  } = {},
) {
  return render(
    <ConfirmDialog
      open={overrides.open ?? true}
      title="Accepter ce candidat ?"
      description="L'annonce sera pourvue et les autres candidatures refusées."
      confirmLabel="Accepter le candidat"
      onConfirm={overrides.onConfirm ?? (() => undefined)}
      onCancel={overrides.onCancel ?? (() => undefined)}
    />,
  );
}

describe("ConfirmDialog", () => {
  test("opens when mounted open", async () => {
    renderDialog();

    const dialog = (await screen.findByRole("dialog")) as HTMLDialogElement;
    expect(dialog.open).toBe(true);
  });

  test("runs the confirmation and the cancellation", async () => {
    const user = userEvent.setup();
    let confirmed = 0;
    let cancelled = 0;
    renderDialog({
      onConfirm: () => {
        confirmed += 1;
      },
      onCancel: () => {
        cancelled += 1;
      },
    });

    await user.click(
      await screen.findByRole("button", { name: "Accepter le candidat" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Revenir en arrière" }),
    );

    expect(confirmed).toBe(1);
    expect(cancelled).toBe(1);
  });

  test("stays closed when mounted closed", async () => {
    renderDialog({ open: false });

    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
