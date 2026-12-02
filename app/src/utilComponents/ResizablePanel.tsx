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

interface ResizablePanelProps {
  left: string;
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
}

export const ResizablePanel = ({
  left,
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

  const startResize = (e: React.PointerEvent) => {
    if (!panelRef.current) return;
    document.body.style.userSelect = "none";
    const rect = panelRef.current.getBoundingClientRect();
    const startX = e.clientX;
    const maxWidth = window.innerWidth - rect.left - reservedSpace;
    const onMove = (ev: PointerEvent) => {
      const newWidth = Math.min(maxWidth, Math.max(MIN_PANEL_WIDTH, rect.width + ev.clientX - startX));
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

  const fullWidth = `calc(100vw - ${left} - ${reservedSpace}px)`;
  const startWidth = width ?? defaultWidth;

  return (
    <Panel
      ref={panelRef}
      $zIndex={zIndex}
      $shadow={shadow}
      style={{
        left,
        width: startWidth,
        maxWidth: startWidth === undefined ? `min(25rem, ${fullWidth})` : fullWidth,
      }}
    >
      <Content className={className}>{children}</Content>
      <Handle
        role="separator"
        aria-orientation="vertical"
        aria-label={label}
        onPointerDown={startResize}
      />
    </Panel>
  );
};
