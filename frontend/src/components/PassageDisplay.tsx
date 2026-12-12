import { memo } from "react";
import type { CharState } from "../types/typing";
import "./PassageDisplay.css";

interface PassageDisplayProps {
  passage: string;
  states: CharState[];
}

function PassageDisplay({ passage, states }: PassageDisplayProps) {
  return (
    <p className="passage" aria-label="Passage to type">
      {passage.split("").map((char, i) => (
        <span key={i} className={`char ${states[i] ?? "pending"}`}>
          {char}
        </span>
      ))}
    </p>
  );
}

export default memo(PassageDisplay);
