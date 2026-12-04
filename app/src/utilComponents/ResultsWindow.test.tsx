import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ResultsElement, ResultsWindow } from "./ConformanceUtil";
import TraceView from "./TraceView";

const trace = { traceId: "t1", traceName: "Trace 1", trace: [] };

const separator = (name: string) => screen.getByRole("separator", { name });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.documentElement.style.removeProperty("--results-width");
});

describe("ResultsWindow and TraceView", () => {
  it("makes the list resizable, starting at 30rem", () => {
    render(<ResultsWindow $traceSelected={false}>list</ResultsWindow>);
    expect(separator("Resize list").parentElement?.style.width).toBe("30rem");
  });

  it("places the trace view where the list ends, after the list is dragged", () => {
    render(
      <>
        <ResultsWindow $traceSelected>list</ResultsWindow>
        <TraceView selectedTrace={trace} setSelectedTraceId={() => {}} />
      </>,
    );
    const listHandle = separator("Resize list");
    vi.spyOn(listHandle.parentElement as HTMLElement, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 480, height: 800 }),
    );

    fireEvent.pointerDown(listHandle, { clientX: 480 });
    fireEvent.pointerMove(window, { clientX: 380 });
    fireEvent.pointerUp(window);

    expect(document.documentElement.style.getPropertyValue("--results-width")).toBe("380px");
    const traceLeft = separator("Resize trace view").parentElement?.style.left;
    expect(traceLeft).toMatch(/^min\(var\(--results-width, 30rem\),.*100vw.*280px.*\)$/);
  });

  it("keeps the trace view at the left edge when the list is hidden", () => {
    render(<TraceView selectedTrace={trace} setSelectedTraceId={() => {}} hugLeft />);
    expect(separator("Resize trace view").parentElement?.style.left).toBe("0rem");
  });
});

describe("Readable list panel", () => {
  it("only scrolls the list vertically, and only when needed", () => {
    render(<ResultsWindow $traceSelected={false}>list</ResultsWindow>);
    expect(screen.getByText("list")).toHaveStyle({ overflowX: "hidden", overflowY: "auto" });
  });

  it("shows the selected row in black text", () => {
    render(<ResultsElement $selected>Trace Variant #1</ResultsElement>);
    expect(screen.getByText("Trace Variant #1")).toHaveStyle({ color: "rgb(0, 0, 0)" });
  });
});
