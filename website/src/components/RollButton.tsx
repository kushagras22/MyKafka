"use client";

import { useRef, type CSSProperties } from "react";

interface Props {
  children: string;
  href?: string;
  onClick?: () => void;
  variant?: "solid" | "outline" | "plain";
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
  className?: string;
}

/** One line of the label, split so each letter can roll slightly after the last. */
function Row({ text }: { text: string }) {
  return (
    <span className="roll-row">
      {[...text].map((char, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {char}
        </span>
      ))}
    </span>
  );
}

/**
 * Every clickable control on the site. The label rolls up on hover and on
 * keyboard focus; on touch screens, which have no hover, it rolls on tap.
 */
export default function RollButton({
  children, href, onClick, variant = "outline", pressed, expanded, controls, className = "",
}: Props) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const rollOnTouch = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") return;
    const el = event.currentTarget;
    el.dataset.rolling = "";
    clearTimeout(timer.current);
    timer.current = setTimeout(() => delete el.dataset.rolling, 650);
  };

  const label = (
    <>
      <span className="sr-only">{children}</span>
      <span className="roll" aria-hidden="true" style={{ "--n": children.length } as CSSProperties}>
        <Row text={children} />
        <Row text={children} />
      </span>
    </>
  );
  const shared = { className: `btn btn-${variant} ${className}`, onPointerDown: rollOnTouch, onClick };

  if (href) {
    const external = href.startsWith("http");
    return (
      <a {...shared} href={href} {...(external && { target: "_blank", rel: "noreferrer" })}>
        {label}
      </a>
    );
  }
  return (
    <button {...shared} type="button" aria-pressed={pressed} aria-expanded={expanded} aria-controls={controls}>
      {label}
    </button>
  );
}
