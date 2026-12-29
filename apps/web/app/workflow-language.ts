"use client";

import { useEffect, useLayoutEffect, useState } from "react";

export type WorkflowLanguage = "pl" | "en";
export const workflowFormats = { pl: "pl-PL", en: "en-GB" } as const;
const key = "operations-workflow-language";

function supported(value: string | null) {
  const normal = value?.toLowerCase();
  return normal === "pl" || normal === "en" ? normal : undefined;
}

function rememberedLanguage() {
  try {
    return supported(window.localStorage.getItem(key));
  } catch {
    return undefined;
  }
}

export function useWorkflowLanguage() {
  const [language, setLanguage] = useState<WorkflowLanguage>();

  useEffect(() => {
    function sync() {
      const requested = new URLSearchParams(window.location.search).getAll(
        "lang",
      );
      const explicit =
        requested.length === 1 ? supported(requested[0]) : undefined;
      setLanguage(explicit ?? rememberedLanguage() ?? "pl");
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useLayoutEffect(() => {
    if (!language) return;
    const root = document.documentElement;
    const previous = root.lang;
    root.lang = language;
    return () => {
      root.lang = previous;
    };
  }, [language]);

  function chooseLanguage(value: string) {
    const next = supported(value);
    if (!next) return;
    setLanguage(next);
    const url = new URL(window.location.href);
    url.searchParams.set("lang", next);
    window.history.replaceState(window.history.state, "", url);
    try {
      window.localStorage.setItem(key, next);
    } catch {
      // The current URL still preserves the choice when storage is disabled.
    }
  }

  return {
    language: language ?? "pl",
    ready: language !== undefined,
    chooseLanguage,
  };
}
