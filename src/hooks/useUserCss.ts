import { useEffect } from "react";
import { readTextFile, BaseDirectory } from "@tauri-apps/plugin-fs";

export function useUserCss() {
  useEffect(() => {
    let active = true;

    async function loadUserCss() {
      try {
        const css = await readTextFile("nemofm/style.css", {
          baseDir: BaseDirectory.Config,
        });

        if (!active) return;

        let styleEl = document.getElementById("nemofm-user-css") as HTMLStyleElement | null;
        if (!styleEl) {
          styleEl = document.createElement("style");
          styleEl.id = "nemofm-user-css";
          document.head.appendChild(styleEl);
        }

        styleEl.textContent = css;
      } catch {
        // File does not exist yet or cannot be read; fall back to default styles
      }
    }

    loadUserCss();

    return () => {
      active = false;
      document.getElementById("nemofm-user-css")?.remove();
    };
  }, []);
}
