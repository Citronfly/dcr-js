import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ModalMenu from "./ModalMenu";

afterEach(() => {
  cleanup();
});

describe("ModalMenu", () => {
  it("can be resized when open", () => {
    render(<ModalMenu elements={[]} open setOpen={() => {}} />);
    expect(screen.getByRole("separator", { name: "Resize menu" })).toBeInTheDocument();
  });

  it("has no resize handle when closed", () => {
    render(<ModalMenu elements={[]} open={false} setOpen={() => {}} />);
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });
});
