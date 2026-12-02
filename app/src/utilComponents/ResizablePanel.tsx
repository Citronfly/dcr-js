import { useRef, useState } from "react";
import styled from "styled-components";

export const MIN_PANEL_WIDTH = 280;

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

  const onRight = right !== undefined;
  const offset = right ?? left;

  const startResize = (e: React.PointerEvent) => {
    if (!panelRef.current) return;
    document.body.style.userSelect = "none";
    const rect = panelRef.current.getBoundingClientRect();
    const startX = e.clientX;
    const maxWidth = (onRight ? rect.right : window.innerWidth - rect.left) - reservedSpace;
    const onMove = (ev: PointerEvent) => {
      const moved = onRight ? startX - ev.clientX : ev.clientX - startX;
      const newWidth = Math.min(maxWidth, Math.max(MIN_PANEL_WIDTH, rect.width + moved));
      setWidth(newWidth);
      if (widthVariable) {
        document.documentElement.style.setProperty(widthVariable, `${newWidth}px`);
      }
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

  const fullWidth = `calc(100vw - ${offset} - ${reservedSpace}px)`;
  const startWidth = width ?? defaultWidth;

  const handle = (
    <Handle
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      onPointerDown={startResize}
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
