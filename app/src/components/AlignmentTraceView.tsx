import { BiCheck, BiQuestionMark, BiX } from "react-icons/bi";
import styled from "styled-components";
import type { RoleTrace, Trace } from "dcr-engine/src/types";
import { ResizablePanel } from "../utilComponents/ResizablePanel";
import { BESIDE_RESULTS } from "../utilComponents/ConformanceUtil";

const TraceWindow = styled(ResizablePanel)`
  display: flex;
  flex-direction: column;
  padding-top: 2rem;
  padding-bottom: 2rem;
  font-size: 20px;
  background-color: gainsboro;
  box-sizing: border-box;
  overflow-x: hidden;
  overflow-y: auto;
  overflow-wrap: anywhere;
`;

const ResultsHeader = styled.h1`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  font-size: 30px;
  font-weight: normal;
  padding: 0.5rem 1rem 0.5rem 1rem;
  margin: 0;
  & > svg {
    flex-shrink: 0;
  }
`;

const CloseTrace = styled(BiX)`
  display: block;
  height: 30px;
  width: 30px;
  margin: auto;
  margin-left: 1rem;
  margin-right: 1rem;
  cursor: pointer;
  color: black;
  &:hover {
    color: dimgrey;
  }
`;

const GreenCheck = styled(BiCheck)`
  display: block;
  color: white;
  border-radius: 50%;
  margin: auto;
  margin-right: 1rem;
  margin-left: 1rem;
  background-color: green;
`;

const RedX = styled(BiX)`
  display: block;
  color: white;
  border-radius: 50%;
  margin: auto;
  margin-right: 1rem;
  margin-left: 1rem;
  background-color: red;
`;

const OrangeQuestion = styled(BiQuestionMark)`
  display: block;
  color: white;
  border-radius: 50%;
  margin: auto;
  margin-right: 1rem;
  margin-left: 1rem;
  background-color: orange;
`;

const Activity = styled.li`
  width: 100%;
  padding: 0.5rem 1rem 0.5rem 1rem;
  box-sizing: border-box;
`;

const resultIcon = (val: boolean | undefined) => {
  switch (val) {
    case undefined:
      return <OrangeQuestion title="free trace" />;
    case true:
      return <GreenCheck title="accepting" />;
    case false:
      return <RedX title="not accepting" />;
  }
};

interface AlignmentTraceViewProps {
  selectedTrace: {
    traceId: string;
    traceName?: string;
    trace: RoleTrace;
    results?: { cost: number; trace: Trace };
    isPositive?: boolean;
  };
  setSelectedTraceId: React.Dispatch<React.SetStateAction<string | null>>;
  onCloseCallback?: () => void;
}

const AlignmentTraceView = ({
  selectedTrace,
  setSelectedTraceId,
  onCloseCallback,
}: AlignmentTraceViewProps) => {
  return (
    <TraceWindow left={BESIDE_RESULTS} label="Resize trace view">
      <ResultsHeader>
        {selectedTrace.traceName || selectedTrace.traceId}
        {resultIcon(selectedTrace.isPositive)}
        <CloseTrace
          onClick={() => {
            if (onCloseCallback) {
              onCloseCallback();
            }
            setSelectedTraceId(null);
          }}
        />
      </ResultsHeader>
      <ul>
        {selectedTrace.trace.map((event, idx) => (
          <Activity key={event.activity + event.role + idx}>
            {event.role !== ""
              ? event.role + ": " + event.activity
              : event.activity}
          </Activity>
        ))}
      </ul>
      {selectedTrace.results && selectedTrace.results.cost !== 0 && (
        <>
          <ResultsHeader>Aligned:</ResultsHeader>
          <ul>
            {selectedTrace.results.trace.map((event, idx) => (
              <Activity key={event + idx + selectedTrace.trace.length}>
                {event}
              </Activity>
            ))}
          </ul>
        </>
      )}
    </TraceWindow>
  );
};

export default AlignmentTraceView;
