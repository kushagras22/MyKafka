"use client";

import { useState } from "react";

/** Text that rolls up to its new value whenever the value changes. */
export default function RollValue({ value, delay = 0 }: { value: string; delay?: number }) {
  const [pair, setPair] = useState<{ now: string; before: string | null }>({ now: value, before: null });
  if (pair.now !== value) setPair({ now: value, before: pair.now });

  const style = { animationDelay: `${delay}ms` };
  return (
    <span className="rv">
      <span key={pair.now} className={pair.before === null ? undefined : "rv-in"} style={style}>
        {pair.now}
      </span>
      {pair.before !== null && (
        <span key={`${pair.before}>${pair.now}`} className="rv-out" style={style} aria-hidden="true">
          {pair.before}
        </span>
      )}
    </span>
  );
}
