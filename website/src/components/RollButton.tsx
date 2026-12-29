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

/** Scrolls to the section a route such as /workflow names, without loading the page again. */
function openSection(event: React.MouseEvent, route: string) {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const section = document.getElementById(route.slice(1) || "top");
  if (!section) return;
  event.preventDefault();
  if (location.pathname !== route || location.hash) history.pushState(null, "", route);
  section.scrollIntoView();
  // Keyboard users continue from the section, as they would after a normal in-page link.
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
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
      <a
        {...shared}
        href={href}
        onClick={(event) => {
          onClick?.();
          if (!external) openSection(event, href);
        }}
        {...(external && { target: "_blank", rel: "noreferrer" })}
      >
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
