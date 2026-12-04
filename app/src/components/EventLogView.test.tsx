import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import EventLogView from "./EventLogView";

const eventLog = {
  name: "Simulation log",
  traces: { t1: { traceId: "t1", traceName: "Trace 1", trace: [] } },
};

afterEach(() => {
  cleanup();
});

describe("EventLogView", () => {
  it("shows the selected trace in black text", () => {
    render(
      <EventLogView
        eventLog={eventLog}
        selectedTrace={eventLog.traces.t1}
        setSelectedTraceId={() => {}}
      />,
    );
    expect(screen.getByText("Trace 1")).toHaveStyle({ color: "rgb(0, 0, 0)" });
  });
});
