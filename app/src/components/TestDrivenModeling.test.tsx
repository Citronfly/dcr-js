import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TestDrivenModeling from "./TestDrivenModeling";

const longName =
  "Ordinate medicine and record the full prescription details in the electronic patient journal system";

const testsFile = new File(
  [
    JSON.stringify({
      t1: {
        testId: "t1",
        testName: "Long names",
        trace: [longName],
        context: [longName],
        polarity: "+",
      },
    }),
  ],
  "tests.json",
  { type: "application/json" },
);

afterEach(() => {
  cleanup();
});

describe("TestDrivenModeling", () => {
  it("opens a selected test in a resizable pane", async () => {
    const user = userEvent.setup();
    const { container } = render(<TestDrivenModeling modeler={null} show />);

    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]');
    if (!fileInput) throw new Error("no file input");
    await user.upload(fileInput, testsFile);
    await user.click(await screen.findByText(/^Long names/));

    expect(screen.getByRole("separator", { name: "Resize test case" })).toBeInTheDocument();
  });

  it("shows the selected test in black text", async () => {
    const user = userEvent.setup();
    const { container } = render(<TestDrivenModeling modeler={null} show />);

    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]');
    if (!fileInput) throw new Error("no file input");
    await user.upload(fileInput, testsFile);
    const row = (await screen.findByText(/^Long names/)).closest("li");
    if (!row) throw new Error("no row");
    await user.click(row);

    expect(row).toHaveStyle({ color: "rgb(0, 0, 0)" });
  });
});
