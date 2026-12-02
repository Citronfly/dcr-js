import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { type CssOffset, ResizablePanel } from "./ResizablePanel";

type LeftPanelProps = Partial<Omit<ComponentProps<typeof ResizablePanel>, "left" | "right">> & {
  left?: CssOffset;
};

const renderPanel = (props: LeftPanelProps = {}) => {
  render(
    <ResizablePanel left="0rem" label="Resize trace view" {...props}>
      <p>content</p>
    </ResizablePanel>,
  );
  const handle = screen.getByRole("separator", { name: "Resize trace view" });
  const panel = handle.parentElement as HTMLElement;
  vi.spyOn(panel, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 100, y: 0, width: 300, height: 800 }),
  );
  return { handle, panel };
};

const drag = (handle: HTMLElement, fromX: number, toX: number) => {
  fireEvent.pointerDown(handle, { clientX: fromX });
  fireEvent.pointerMove(window, { clientX: toX });
  fireEvent.pointerUp(window, { clientX: toX });
};

afterEach(() => {
  cleanup();
  document.documentElement.style.removeProperty("--test-width");
  vi.restoreAllMocks();
});

describe("ResizablePanel", () => {
  it("names its handle with the label it is given", () => {
    render(
      <ResizablePanel left="0rem" label="Resize test case">
        <p>content</p>
      </ResizablePanel>,
    );
    expect(screen.getByRole("separator", { name: "Resize test case" })).toBeTruthy();
  });

  it("keeps its content-based width until it is dragged", () => {
    const { panel } = renderPanel();
    expect(panel.style.width).toBe("");
  });

  it("follows the drag distance from its current width", () => {
    const { handle, panel } = renderPanel();
    drag(handle, 400, 450);
    expect(panel.style.width).toBe("350px");
    drag(handle, 400, 390);
    expect(panel.style.width).toBe("290px");
  });

  it("does not shrink below the minimum width", () => {
    const { handle, panel } = renderPanel();
    drag(handle, 400, 0);
    expect(panel.style.width).toBe("280px");
  });

  it("does not grow past the right edge of the window", () => {
    const { handle, panel } = renderPanel();
    drag(handle, 400, 5000);
    expect(panel.style.width).toBe(`${window.innerWidth - 100}px`);
  });

  it("stops resizing when the pointer is released", () => {
    const { handle, panel } = renderPanel();
    drag(handle, 400, 450);
    fireEvent.pointerMove(window, { clientX: 600 });
    expect(panel.style.width).toBe("350px");
  });
});

describe("ResizablePanel next to other panels", () => {
  it("is placed at the given left offset", () => {
    const { panel } = renderPanel({ left: "var(--test-width, 30rem)" });
    expect(panel.style.left).toBe("var(--test-width, 30rem)");
  });

  it("starts at the given default width", () => {
    const { panel } = renderPanel({ defaultWidth: "30rem" });
    expect(panel.style.width).toBe("30rem");
  });

  it("shares its dragged width through a CSS variable", () => {
    const { handle } = renderPanel({ widthVariable: "--test-width" });
    drag(handle, 400, 450);
    expect(document.documentElement.style.getPropertyValue("--test-width")).toBe("350px");
  });

  it("starts at the shared width when the variable is already set", () => {
    document.documentElement.style.setProperty("--test-width", "420px");
    const { panel } = renderPanel({ defaultWidth: "30rem", widthVariable: "--test-width" });
    expect(panel.style.width).toBe("420px");
  });

  it("leaves the reserved space free when dragged wide", () => {
    const { handle, panel } = renderPanel({ reservedSpace: 280 });
    drag(handle, 400, 5000);
    expect(panel.style.width).toBe(`${window.innerWidth - 100 - 280}px`);
  });
});

describe("ResizablePanel offsets", () => {
  it("needs a unit on its offset, because a bare 0 makes its calc() width limit invalid", () => {
    render(
      // @ts-expect-error "0" has no unit
      <ResizablePanel right="0" label="Resize menu">
        <p>content</p>
      </ResizablePanel>,
    );
    expect(screen.getByRole("separator", { name: "Resize menu" })).toBeInTheDocument();
  });
});

describe("ResizablePanel on the right edge", () => {
  const renderRightPanel = () => {
    render(
      <ResizablePanel right="1rem" label="Resize menu">
        <p>content</p>
      </ResizablePanel>,
    );
    const handle = screen.getByRole("separator", { name: "Resize menu" });
    const panel = handle.parentElement as HTMLElement;
    vi.spyOn(panel, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: window.innerWidth - 316, y: 0, width: 300, height: 800 }),
    );
    return { handle, panel };
  };

  it("is placed at the given right offset with its handle on the left", () => {
    const { handle, panel } = renderRightPanel();
    expect(panel.style.right).toBe("1rem");
    expect(panel.style.left).toBe("");
    expect(panel.firstElementChild).toBe(handle);
  });

  it("grows with the left arrow key", () => {
    const { handle, panel } = renderRightPanel();
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(panel.style.width).toBe("316px");
  });

  it("grows when its handle is dragged to the left", () => {
    const { handle, panel } = renderRightPanel();
    drag(handle, 400, 350);
    expect(panel.style.width).toBe("350px");
  });

  it("does not grow past the left edge of the window", () => {
    const { handle, panel } = renderRightPanel();
    drag(handle, 400, -5000);
    expect(panel.style.width).toBe(`${window.innerWidth - 16}px`);
  });
});

describe("ResizablePanel with the keyboard", () => {
  // Like a browser, report the width the panel was last given.
  const renderKeyboardPanel = (props: LeftPanelProps = {}) => {
    const { handle, panel } = renderPanel(props);
    vi.spyOn(panel, "getBoundingClientRect").mockImplementation(() =>
      DOMRect.fromRect({ x: 100, y: 0, width: parseFloat(panel.style.width) || 300, height: 800 }),
    );
    return { handle, panel };
  };

  it("can be focused and tells its width", () => {
    const { handle } = renderKeyboardPanel();
    fireEvent.focus(handle);
    expect(handle).toHaveAttribute("tabindex", "0");
    expect(handle).toHaveAttribute("aria-valuemin", "280");
    expect(handle).toHaveAttribute("aria-valuenow", "300");
  });

  it("grows and shrinks with the arrow keys", () => {
    const { handle, panel } = renderKeyboardPanel();
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(panel.style.width).toBe("316px");
    expect(handle).toHaveAttribute("aria-valuenow", "316");
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(panel.style.width).toBe("284px");
    expect(handle).toHaveAttribute("aria-valuenow", "284");
  });

  it("keeps to the minimum width with the keyboard", () => {
    const { handle, panel } = renderKeyboardPanel();
    for (let i = 0; i < 5; i++) fireEvent.keyDown(handle, { key: "ArrowLeft" });
    expect(panel.style.width).toBe("280px");
  });

  it("shares the width set with the keyboard", () => {
    const { handle } = renderKeyboardPanel({ widthVariable: "--test-width" });
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(document.documentElement.style.getPropertyValue("--test-width")).toBe("316px");
  });

  it("tells the width it is drawn at, even when the window has capped it since", () => {
    const { handle, panel } = renderPanel();
    drag(handle, 400, 450);
    vi.spyOn(panel, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 100, y: 0, width: 280, height: 800 }),
    );
    fireEvent.focus(handle);
    expect(handle).toHaveAttribute("aria-valuenow", "280");
  });

  it("ignores other keys", () => {
    const { handle, panel } = renderKeyboardPanel();
    fireEvent.keyDown(handle, { key: "Enter" });
    expect(panel.style.width).toBe("");
  });
});
