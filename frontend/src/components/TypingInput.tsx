import { useEffect, useRef } from "react";
import type { ChangeEvent, ClipboardEvent, KeyboardEvent } from "react";

interface TypingInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

export default function TypingInput({
  value,
  onChange,
  disabled,
}: TypingInputProps) {
  const ref = useRef<HTMLInputElement>(null);

  // Keep focus on the box so players never have to click it
  useEffect(() => {
    if (!disabled) ref.current?.focus();
  }, [disabled]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Block shortcuts that could cheat: select-all, cut, paste
    if (
      (e.ctrlKey || e.metaKey) &&
      ["a", "x", "v"].includes(e.key.toLowerCase())
    ) {
      e.preventDefault();
    }
    // Block arrow keys / Home / End so the caret can't jump around mid-passage
    if (
      [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ].includes(e.key)
    ) {
      e.preventDefault();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) =>
    e.preventDefault();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) =>
    onChange(e.target.value);

  return (
    <input
      ref={ref}
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onDrop={(e) => e.preventDefault()}
      disabled={disabled}
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      aria-label="Type the passage here"
      style={{
        width: "100%",
        maxWidth: 800,
        fontSize: "1.2rem",
        padding: "0.5rem",
      }}
    />
  );
}
