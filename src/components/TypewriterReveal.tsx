"use client";

import React, { useState, useEffect } from "react";

export type TypewriterLine = {
  text: string;
  as?: React.ElementType;
  className?: string;
  charsPerTick?: number;
};

export default function TypewriterEffect({
  text,
  srText,
  className,
  speed = 30,
  delay = 0,
  containerClassName,
  lines,
}: {
  // Legacy Single-line mode
  text?: string;
  /**
   * The text search engines and screen readers get, when it should differ from
   * what is typed on screen (e.g. a heading typed with a trailing full stop).
   * Defaults to `text`.
   */
  srText?: string;
  className?: string;
  speed?: number;
  delay?: number;
  
  // New Multi-line mode
  containerClassName?: string;
  lines?: TypewriterLine[];
}) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  // Multi-line specific state
  const [currentLineIndex, setCurrentLineIndex] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  useEffect(() => {
    if (!started) return;

    // MULTI-LINE MODE
    if (lines && lines.length > 0) {
      if (currentLineIndex >= lines.length) return;

      const currentLine = lines[currentLineIndex];
      const fullText = currentLine.text || "";
      const charsPerTick = currentLine.charsPerTick || 1;

      if (displayed.length < fullText.length) {
        const timer = setTimeout(() => {
          setDisplayed(fullText.substring(0, displayed.length + charsPerTick));
        }, speed);
        return () => clearTimeout(timer);
      } else {
        // Line finished, move to the next one
        const timer = setTimeout(() => {
          setCurrentLineIndex((prev) => prev + 1);
          setDisplayed(""); // Reset display buffer for next line
        }, speed * 2);
        return () => clearTimeout(timer);
      }
    } 
    // SINGLE-LINE MODE
    else if (text) {
      if (displayed.length < text.length) {
        const timer = setTimeout(() => {
          setDisplayed(text.substring(0, displayed.length + 1));
        }, speed);
        return () => clearTimeout(timer);
      }
    }
  }, [started, lines, text, currentLineIndex, displayed, speed]);

  // Render Multi-line
  //
  // The typing animation starts empty and fills in over time, so on its own the
  // HTML a search engine first reads (and what a screen reader announces) would
  // be missing this text. Every line is therefore also present in full, visually
  // hidden, with its proper heading/paragraph tag; the animated copy is purely
  // visual (aria-hidden, plain <div>s so there are no empty or duplicate headings).
  if (lines && lines.length > 0) {
    return (
      <div className={containerClassName}>
        <div className="sr-only">
          {lines.map((line, idx) => {
            const Tag = line.as || "p";
            return <Tag key={idx}>{line.text}</Tag>;
          })}
        </div>
        <div aria-hidden="true">
          {lines.map((line, idx) => {
            const isCurrent = idx === currentLineIndex;
            const isPast = idx < currentLineIndex;
            const isLast = idx === lines.length - 1;
            const isFinished = currentLineIndex >= lines.length;

            // Hide lines we haven't typed yet
            if (!isPast && !isCurrent && !isFinished) return null;

            const content = isPast || isFinished ? line.text : displayed;
            const showCursor = (isCurrent && started) || (isLast && isFinished);

            return (
              <div key={idx} className={line.className}>
                {content}
                {showCursor && (
                  <span className="inline-block w-[3px] h-[0.8em] bg-[#149911] ml-1 animate-pulse align-middle translate-y-[-10%]" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Render Single-line Fallback
  // Full text for search engines and screen readers (see the multi-line note
  // above); the typed copy is decoration.
  const realText = srText ?? text;
  return (
    <span className={className}>
      {realText && <span className="sr-only">{realText}</span>}
      <span aria-hidden="true">
        {displayed}
        <span className="inline-block w-[3px] h-[0.8em] bg-[#149911] ml-1 animate-pulse align-middle translate-y-[-10%]" />
      </span>
    </span>
  );
}
