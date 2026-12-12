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
    "How do I run Moltori locally and link a remote GPU daemon?",
    "How do FlowGraphs wrap an existing robotics repo?",
    "What did the A800 GPU empirical grounding show?",
  ],
  zh: [
    "如何在本地启动 Moltori 并连接远程 GPU 算力守护进程？",
    "FlowGraph 如何在不修改原代码的前提下包装机器人仓库？",
    "A800 GPU 上的三项实证实验总结了哪些核心结论？",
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
    fetch("/api/session", { credentials: "same-origin" }).finally(() => setReady(true));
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
