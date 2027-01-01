/**
 * Moltori www Rungent island: mounts the floating bottom-right assistant launcher button
 * (`<RungentDock />`, click to expand) and the `⌘K` search palette (`<SearchPalette />`)
 * on every page of https://moltori.com.
 */
import {
  RungentDock,
  RungentProvider,
  SearchPalette,
  useDock,
  useSearchPalette,
} from "@rungent/react";
import { createClient } from "@rungent/react/client";
import "@rungent/react/styles.css";
import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";

const lang = document.documentElement.dataset.lang === "zh" ? "zh" : "en";

const SUGGESTIONS = {
  en: [
    "How do I launch the 3 prebuilt demos in Moltori v0.1.8?",
    "Compare SuperMimic vs. PPO in the Booster T2 benchmark",
    "How do 98 CLI ops and 42 read-only MCP tools split?",
  ],
  zh: [
    "如何在 Moltori v0.1.8 中直接打开 3 套预置基准演示？",
    "对比 Booster T2 基准中 SuperMimic 与 PPO 的抗扰表现",
    "统一 molt CLI 的 98 项操作和只读 MCP 的 42 个工具有何区别？",
  ],
};

const STRINGS = {
  en: {
    assistant: "Moltori Assistant",
    "type.doc": "Doc",
  },
  zh: {
    assistant: "Moltori 助手",
    "type.doc": "文档",
  },
};

function openPath(path: string) {
  const target = new URL(path, window.location.href);
  if (target.pathname === window.location.pathname && target.hash) {
    window.location.hash = target.hash;
  } else {
    window.location.assign(target);
  }
}

function Bridge() {
  const dock = useDock();
  const palette = useSearchPalette();
  useEffect(() => {
    const onAsk = (event: Event) => dock.ask(String((event as CustomEvent).detail));
    window.addEventListener("rungent:ask", onAsk);
    const buttons = [...document.querySelectorAll<HTMLElement>("[data-rungent-search]")];
    const onSearch = () => palette.open();
    for (const button of buttons) button.addEventListener("click", onSearch);
    return () => {
      window.removeEventListener("rungent:ask", onAsk);
      for (const button of buttons) button.removeEventListener("click", onSearch);
    };
  }, [dock.ask, palette]);
  return null;
}

function SiteRungent() {
  const [ready, setReady] = useState(false);
  const client = useMemo(() => createClient({ baseUrl: window.location.origin }), []);
  useEffect(() => {
    fetch("/api/session", { credentials: "same-origin" })
      .then((res) => {
        if (res.ok) setReady(true);
      })
      .catch(() => {});
  }, []);
  if (!ready) return null;
  return (
    <RungentProvider
      client={client}
      locale={lang === "zh" ? "zh-CN" : "en"}
      strings={STRINGS[lang]}
      onOpen={openPath}
      context={() => [
        {
          description: "The Moltori website page the visitor is currently reading",
          value: `${document.title} (${window.location.pathname})`,
        },
      ]}
      suggestions={() => SUGGESTIONS[lang]}
    >
      <RungentDock launcher />
      <SearchPalette />
      <Bridge />
    </RungentProvider>
  );
}

const root = document.getElementById("rungent-root");
if (root) createRoot(root).render(<SiteRungent />);
