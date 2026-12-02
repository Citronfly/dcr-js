import { useRef, useState } from "react";
import styled from "styled-components";

export const MIN_PANEL_WIDTH = 280;
const KEYBOARD_STEP = 16;

const Panel = styled.div<{ $zIndex: number; $shadow: boolean }>`
  position: fixed;
  top: 0;
  height: 100vh;
  display: flex;
  box-shadow: ${(props) => (props.$shadow ? "0px 0 5px 0px grey" : "none")};
  z-index: ${(props) => props.$zIndex};
`;

const Content = styled.div`
  flex: 1;
  min-width: 0;
`;

const Handle = styled.div`
  flex-shrink: 0;
  width: 6px;
  cursor: col-resize;
  touch-action: none;
  background-color: darkgrey;
  &:hover {
    background-color: grey;
  }
  &:focus-visible {
    outline: 2px solid black;
  }
`;

const readSharedWidth = (widthVariable?: string) => {
  if (!widthVariable) return undefined;
  const value = parseFloat(
    document.documentElement.style.getPropertyValue(widthVariable),
  );
  return Number.isNaN(value) ? undefined : value;
};

// A panel sits on the left or the right edge, at the given offset from it.
// Its handle is on the opposite side.
// Offsets need a unit ("0rem", not "0"): they are used in calc() for the width limit.
export type CssOffset = `${number}${"px" | "rem" | "vw"}` | `${"min" | "var" | "calc"}(${string})`;
type Placement = { left: CssOffset; right?: never } | { right: CssOffset; left?: never };

type ResizablePanelProps = Placement & {
  label: string;
  // Starting width. Without it the panel fits its content, up to 25rem.
  defaultWidth?: string;
  // CSS variable on the root element that always holds the dragged width,
  // so other panels can be placed next to this one.
  widthVariable?: string;
  // Pixels to keep free on the right when dragging, for the panel next to this one.
  reservedSpace?: number;
  zIndex?: number;
  shadow?: boolean;
  className?: string;
  children: React.ReactNode;
};

export const ResizablePanel = ({
  left,
  right,
  label,
  defaultWidth,
  widthVariable,
  reservedSpace = 0,
  zIndex = 4,
  shadow = true,
  className,
  children,
}: ResizablePanelProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(() => readSharedWidth(widthVariable));
  const [measuredWidth, setMeasuredWidth] = useState<number>();

  const onRight = right !== undefined;
  const offset = right ?? left;

  const currentLimits = (panel: HTMLDivElement) => {
    const rect = panel.getBoundingClientRect();
    const maxWidth = (onRight ? rect.right : window.innerWidth - rect.left) - reservedSpace;
    return { rect, maxWidth };
  };

  const resizeTo = (newWidth: number, maxWidth: number) => {
    const clamped = Math.min(maxWidth, Math.max(MIN_PANEL_WIDTH, newWidth));
    setWidth(clamped);
    if (widthVariable) {
      document.documentElement.style.setProperty(widthVariable, `${clamped}px`);
    }
  };

  const startResize = (e: React.PointerEvent) => {
    if (!panelRef.current) return;
    document.body.style.userSelect = "none";
    const { rect, maxWidth } = currentLimits(panelRef.current);
    const startX = e.clientX;
    const onMove = (ev: PointerEvent) => {
      const moved = onRight ? startX - ev.clientX : ev.clientX - startX;
      resizeTo(rect.width + moved, maxWidth);
    };
    const onUp = () => {
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const resizeWithKeys = (e: React.KeyboardEvent) => {
    const towardsPanel = onRight ? "ArrowRight" : "ArrowLeft";
    const awayFromPanel = onRight ? "ArrowLeft" : "ArrowRight";
    if (e.key !== towardsPanel && e.key !== awayFromPanel) return;
    if (!panelRef.current) return;
    e.preventDefault();
    const { rect, maxWidth } = currentLimits(panelRef.current);
    const step = e.key === awayFromPanel ? KEYBOARD_STEP : -KEYBOARD_STEP;
    resizeTo(rect.width + step, maxWidth);
  };

  const measureOnFocus = () => {
    if (panelRef.current) setMeasuredWidth(panelRef.current.getBoundingClientRect().width);
  };

  const shownWidth = width ?? measuredWidth;
  const fullWidth = `calc(100vw - ${offset} - ${reservedSpace}px)`;
  const startWidth = width ?? defaultWidth;

  const handle = (
    <Handle
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={MIN_PANEL_WIDTH}
      aria-valuenow={shownWidth === undefined ? undefined : Math.round(shownWidth)}
      tabIndex={0}
      onPointerDown={startResize}
      onKeyDown={resizeWithKeys}
      onFocus={measureOnFocus}
    />
  );

  return (
    <Panel
      ref={panelRef}
      $zIndex={zIndex}
      $shadow={shadow}
      style={{
        left,
        right,
        width: startWidth,
        maxWidth: startWidth === undefined ? `min(25rem, ${fullWidth})` : fullWidth,
      }}
    >
      {onRight && handle}
      <Content className={className}>{children}</Content>
      {!onRight && handle}
    </Panel>
  );
};
