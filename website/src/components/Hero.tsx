"use client";

import { useEffect, useState } from "react";
import { APIS, exchange, hex, type ApiId } from "@/data/wire";
import RollButton from "./RollButton";
import RollValue from "./RollValue";

const FRAMES: { api: ApiId; id: number }[] = [
  { api: "versions", id: 1333056139 },
  { api: "describe", id: 709502384 },
  { api: "fetch", id: 1860144723 },
];

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);

  // Shows each request once, then rests back on the first.
  useEffect(() => {
    if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers = [1, 2, 0].map((frame, i) => setTimeout(() => setIndex(frame), 1600 * (i + 1)));
    return () => timers.forEach(clearTimeout);
  }, [auto]);

  const { api, id } = FRAMES[index];
  const fields = exchange(api, true, id).request.slice(0, 4);

  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <h1>A Kafka broker, byte&nbsp;by&nbsp;byte</h1>
        <div>
          <p className="lead">
            MyKafka answers real Kafka requests using nothing but Python’s standard library. Here is what happens
            between a client’s first byte and the broker’s last.
          </p>
          <div className="row">
            <RollButton href="/workflow" variant="solid">See the workflow</RollButton>
            <RollButton href="/try">Try a request</RollButton>
          </div>
        </div>
      </div>
      <div className="hero-frame">
        <div className="fields">
          {fields.map((f, row) => (
            <div key={f.name} className={`field k-${f.kind}`} style={{ gridColumn: `span ${f.bytes.length}` }}>
              <span className="field-name">{f.name}</span>
              <span className="field-bytes">
                {f.bytes.map((b, i) => (
                  <RollValue key={i} value={hex(b)} delay={row * 70 + i * 45} />
                ))}
              </span>
              {/* The API is named below the tiles; repeating it here wraps on phones and shifts the page. */}
              <span className="field-value">{f.kind === "key" ? APIS[api].key : f.value}</span>
            </div>
          ))}
        </div>
        <div className="hero-switch" role="group" aria-label="Request shown">
          <p>First 12 bytes of</p>
          {FRAMES.map((frame, i) => (
            <RollButton key={frame.api} variant="plain" pressed={i === index}
              onClick={() => { setAuto(false); setIndex(i); }}>
              {APIS[frame.api].label}
            </RollButton>
          ))}
        </div>
      </div>
    </section>
  );
}
