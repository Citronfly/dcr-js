import { describe, it, expect } from "vitest";
import mineFromAbstraction, { abstractLog } from "./discovery";
import type { DCRGraph, EventLog, Trace } from "./types";

function log(traces: string[][]): EventLog<Trace> {
  return {
    events: new Set(traces.flat()),
    traces: Object.fromEntries(traces.map((t, i) => [String(i), t])),
  };
}

function relations(g: DCRGraph) {
  return {
    conditionsFor: g.conditionsFor,
    responseTo: g.responseTo,
    includesTo: g.includesTo,
    excludesTo: g.excludesTo,
    milestonesFor: g.milestonesFor,
  };
}

describe("mineFromAbstraction options", () => {
  // On these logs the default options (additional conditions, optimize)
  // change the mined relations, so dropping a default would show.
  const logsWhereDefaultsMatter: Record<string, string[][]> = {
    a: [["A", "B", "C"], ["B", "C"], ["C"]],
    b: [["A", "B", "C", "D"], ["A", "C", "D"], ["B", "D"]],
  };

  it.each(Object.entries(logsWhereDefaultsMatter))(
    "keeps the default options when only some are given (log %s)",
    (_, traces) => {
      const abs = abstractLog(log(traces));
      const byDefault = mineFromAbstraction(abs);
      const partial = mineFromAbstraction(abs, { findInitiallyPending: false });
      expect(relations(partial)).toEqual(relations(byDefault));
    },
  );
});
