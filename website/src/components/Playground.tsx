"use client";

import { useState } from "react";
import { APIS, exchange, hex, type ApiId, type Field } from "@/data/wire";
import RollButton from "./RollButton";
import RollValue from "./RollValue";

const SHOWN = 24;

function Message({ title, fields }: { title: string; fields: Field[] }) {
  const total = fields.reduce((n, f) => n + f.bytes.length, 0);
  return (
    <div className="message">
      <h3>{title} <span>{total} bytes</span></h3>
      <ul>
        {fields.map((f, i) => (
          <li key={`${i}-${f.name}`} className={`chip k-${f.kind}`}>
            <span className="chip-bytes">
              {f.kind === "correlation"
                ? f.bytes.map((b, j) => <RollValue key={j} value={hex(b)} delay={j * 45} />)
                : f.bytes.slice(0, SHOWN).map((b, j) => <span key={j}>{hex(b)}</span>)}
              {f.bytes.length > SHOWN && <span className="chip-more">+{f.bytes.length - SHOWN} more</span>}
            </span>
            <span className="chip-name">{f.name}{f.value !== undefined && <b> {f.value}</b>}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Playground() {
  const [api, setApi] = useState<ApiId>("describe");
  const [known, setKnown] = useState(true);
  const [id, setId] = useState(709502384);
  const { request, response, summary } = exchange(api, known, id);
  const usesTopic = api === "describe" || api === "fetch";

  return (
    <section className="play" id="try">
      <div className="play-head">
        <h2>Send it something</h2>
        <p className="lead">
          Pick a request and read both sides of the conversation. This runs in your browser, using the same encoding as
          the broker and a made-up topic called “orders”.
        </p>
      </div>
      <div className="controls">
        <div role="group" aria-label="Request">
          {(Object.keys(APIS) as ApiId[]).map((key) => (
            <RollButton key={key} pressed={api === key} onClick={() => setApi(key)}>{APIS[key].label}</RollButton>
          ))}
        </div>
        <div role="group" aria-label="Options">
          {usesTopic && (
            <>
              <RollButton pressed={known} onClick={() => setKnown(true)}>Topic exists</RollButton>
              <RollButton pressed={!known} onClick={() => setKnown(false)}>Topic missing</RollButton>
            </>
          )}
          <RollButton onClick={() => setId(Math.floor(Math.random() * 0x7fffffff))}>New correlation ID</RollButton>
        </div>
      </div>
      <p className="summary" aria-live="polite">{summary}</p>
      <div className="messages">
        <Message title="Request" fields={request} />
        <Message title="Response" fields={response} />
      </div>
    </section>
  );
}
