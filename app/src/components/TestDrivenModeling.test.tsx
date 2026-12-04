import type { ComponentProps } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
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

// The parts of the modeler's element registry that the test pane reads:
// two included events without roles and no relations.
const fakeEvent = (id: string, label: string) => ({
  id,
  type: "dcr:Event",
  businessObject: {
    role: "",
    get: (key: string) => ({ description: label, included: true })[key as "description" | "included"],
  },
});
const fakeModeler = () => {
  const events = [fakeEvent("Event_1", "Sign"), fakeEvent("Event_2", "Give medicine")];
  const registry = {
    _elements: Object.fromEntries(events.map((e) => [e.id, { element: e }])),
    filter: () => [],
    get: () => ({ type: "dcr:Graph", children: events }),
  };
  return { getElementRegistry: () => registry } as unknown as ComponentProps<
    typeof TestDrivenModeling
  >["modeler"];
};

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

  it("adds the suggested new test without changes", async () => {
    const user = userEvent.setup();
    render(<TestDrivenModeling modeler={fakeModeler()} show />);

    await user.click(screen.getByText("New Test"));
    await user.click(screen.getByText("Add Test!"));

    expect(await screen.findByText(/^Test \d+/)).toBeInTheDocument();
    expect(screen.queryByText("Add Test!")).not.toBeInTheDocument();
  });

  it("shows a test's polarity apart from its name", async () => {
    const user = userEvent.setup();
    const { container } = render(<TestDrivenModeling modeler={null} show />);

    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]');
    if (!fileInput) throw new Error("no file input");
    await user.upload(fileInput, testsFile);
    const row = (await screen.findByText(/^Long names/)).closest("li");
    if (!row) throw new Error("no row");

    expect(within(row).getByText("Long names")).toBeInTheDocument();
    expect(within(row).getByText("+")).toBeInTheDocument();
  });
});
