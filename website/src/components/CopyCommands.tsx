"use client";

import { useState } from "react";
import RollButton from "./RollButton";

export default function CopyCommands({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy commands");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      setLabel("Select and copy above");
    }
    setTimeout(() => setLabel("Copy commands"), 2000);
  };

  return <RollButton variant="solid" onClick={copy}>{label}</RollButton>;
}
