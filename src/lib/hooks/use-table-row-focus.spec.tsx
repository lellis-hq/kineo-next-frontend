import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTableRowFocus } from "./use-table-row-focus";

function Table({ onEnter }: { onEnter: (id: string) => void }) {
  const { tabIndexFor, onRowFocus, onRowKeyDown } = useTableRowFocus();
  const ids = ["a", "b", "c"];
  return (
    <table>
      <tbody>
        {ids.map((id, index) => (
          <tr
            key={id}
            data-listing-id={id}
            tabIndex={tabIndexFor(id, index)}
            onFocus={() => onRowFocus(id)}
            onKeyDown={(event) => onRowKeyDown(event, () => onEnter(id))}
          >
            <td>{id}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

describe("useTableRowFocus", () => {
  test("keeps a single row in the tab order", () => {
    render(<Table onEnter={() => undefined} />);

    const rows = screen.getAllByRole("row");
    expect(rows.map((row) => row.getAttribute("tabindex"))).toEqual([
      "0",
      "-1",
      "-1",
    ]);
  });

  test("moves the focus with the arrow keys and runs Enter", async () => {
    const entered: string[] = [];
    render(<Table onEnter={(id) => entered.push(id)} />);
    const user = userEvent.setup();

    await user.tab();
    expect(document.activeElement?.getAttribute("data-listing-id")).toBe("a");

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement?.getAttribute("data-listing-id")).toBe("b");

    await user.keyboard("{ArrowUp}");
    expect(document.activeElement?.getAttribute("data-listing-id")).toBe("a");

    await user.keyboard("{Enter}");
    expect(entered).toEqual(["a"]);
  });
});
