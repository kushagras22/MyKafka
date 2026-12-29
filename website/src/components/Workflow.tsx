"use client";

import { useEffect, useRef, useState } from "react";
import { source, STEPS } from "@/data/content";
import RollButton from "./RollButton";
import Scene from "./Scene";

export default function Workflow() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      // A thin line 62% down the screen: below the pinned scene on phones, mid-page on desktop.
      { rootMargin: "-62% 0px -37% 0px" },
    );
    for (const li of list.current!.children) observer.observe(li);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="workflow" id="workflow">
      <div className="workflow-head">
        <h2>One request, seven steps</h2>
        <p className="lead">Scroll to follow a DescribeTopicPartitions request from the client to the disk and back.</p>
      </div>
      <div className="workflow-body">
        <div className="scene-pin">
          <Scene step={active} />
        </div>
        <ol className="steps" ref={list}>
          {STEPS.map((step, i) => (
            <li key={step.title} data-step={i} className={i === active ? "is-active" : undefined}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <code>{step.code}</code>
              <RollButton href={source(step.file, ...step.lines)}>
                {`${step.file.split("/").pop()}, line ${step.lines[0]}`}
              </RollButton>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
