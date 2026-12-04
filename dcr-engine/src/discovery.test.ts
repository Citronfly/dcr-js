import { describe, it, expect } from "vitest";
import mineFromAbstraction, { abstractLog } from "./discovery";
import { execute, isAccepting, isEnabled } from "./executionEngine";
import { nestDCR } from "./nesting";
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

// Issue #71. An initially pending event must eventually happen, so the mined
// graph no longer accepts runs that skip it. These tests only assert what DCR
// semantics and the issue require, not how the engine computes the set.
describe("mineFromAbstraction: initially pending events", () => {
  const mine = (traces: string[][], findInitiallyPending: boolean) =>
    mineFromAbstraction(abstractLog(log(traces)), { findInitiallyPending });

  const pendingOf = (g: DCRGraph) => new Set(g.marking.pending.keys());

  // A trace fits if every event is enabled when it happens and the graph
  // accepts at the end (no included event is still pending).
  function fits(g: DCRGraph, trace: string[]): boolean {
    const run = structuredClone(g);
    for (const event of trace) {
      if (!isEnabled(event, run)) return false;
      execute(event, run);
    }
    return isAccepting(run);
  }

  const logs: Record<string, string[][]> = {
    choice: [["A", "B"], ["A", "C"]],
    mutualExclusion: [["A"], ["B"]],
    repeats: [["A", "B", "C"], ["B", "A"], ["A", "C"]],
    response: [["A", "B", "A"], ["A"]],
    repeatedOrExcluded: [["B", "B"], ["A"]],
    optional: [["A", "B", "C"], ["B", "C"], ["C"]],
  };

  it("marks nothing pending when the option is off", () => {
    for (const traces of Object.values(logs)) {
      expect(pendingOf(mine(traces, false)).size).toBe(0);
    }
  });

  // Discovery mines a graph that accepts every trace of the log. Making an
  // event initially pending must keep that true: in each trace the event has
  // to be executed, or be excluded at the end.
  it.each(Object.entries(logs))(
    "still accepts every trace of the log (%s)",
    (_, traces) => {
      const g = mine(traces, true);
      for (const trace of traces) {
        expect(fits(g, trace), trace.join(",")).toBe(true);
      }
    },
  );

  it("marks an event that occurs in every trace as pending when no response targets it", () => {
    const g = mine(logs.repeats, true);
    expect(pendingOf(g).has("A")).toBe(true);
  });

  // Known gap (#71): A occurs in every trace, so it should be initially
  // pending, as in dcr4py, the reference the issue names. The engine skips any
  // event that a response makes pending somewhere in a trace (here B •→ A in
  // the first trace), so A is missed. Which rule is intended is open with the
  // maintainer.
  it.fails("marks an event that occurs in every trace as pending, even if a response targets it", () => {
    const g = mine(logs.response, true);
    expect(pendingOf(g).has("A")).toBe(true);
  });

  it("keeps the pending marking when the graph is nested", () => {
    for (const traces of Object.values(logs)) {
      const g = mine(traces, true);
      expect(pendingOf(nestDCR(g).nestedGraph)).toEqual(pendingOf(g));
    }
  });
});
