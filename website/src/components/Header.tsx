"use client";

import { useEffect, useState } from "react";
import { NAV, REPO } from "@/data/content";
import RollButton from "./RollButton";

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const wide = matchMedia("(min-width: 960px)");
    const onWide = () => wide.matches && setOpen(false);
    addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="header">
      <RollButton href="#top" variant="plain" className="logo" onClick={() => setOpen(false)}>MyKafka</RollButton>
      <nav className="nav-wide" aria-label="Sections">
        {NAV.map((item) => (
          <RollButton key={item.href} href={item.href} variant="plain">{item.label}</RollButton>
        ))}
      </nav>
      <RollButton href={REPO} variant="solid" className="header-repo">GitHub</RollButton>
      <RollButton className="menu-toggle" onClick={() => setOpen(!open)} expanded={open} controls="menu">
        {open ? "Close" : "Menu"}
      </RollButton>
      <nav id="menu" className="menu" aria-label="Menu" hidden={!open}>
        {NAV.map((item) => (
          <RollButton key={item.href} href={item.href} variant="plain" onClick={() => setOpen(false)}>{item.label}</RollButton>
        ))}
        <RollButton href={REPO} variant="solid">GitHub</RollButton>
      </nav>
    </header>
  );
}
