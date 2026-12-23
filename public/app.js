(() => {
  const feedbackEl = document.getElementById("action-feedback");
  let feedbackTimer = null;

  function showFeedback(message) {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
    if (feedbackTimer) window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => {
      feedbackEl.textContent = "";
    }, 5000);
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }

  // Copy buttons
  document.querySelectorAll("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", async () => {
      const targetId = button.getAttribute("data-copy-target");
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;
      const text = target.textContent ? target.textContent.trim() : "";
      if (!text) return;
      const defaultLabel = button.getAttribute("data-copy-label") || "Copy";
      try {
        await copyText(text);
        button.textContent = "Copied";
        showFeedback("Copied to clipboard.");
        window.setTimeout(() => {
          button.textContent = defaultLabel;
        }, 1800);
      } catch {
        showFeedback("Copy failed. Select the text manually.");
      }
    });
  });

  // One-click "Open in Claude" / "Open in ChatGPT" copy-and-open helpers
  document.querySelectorAll("[data-copy-and-open]").forEach((link) => {
    link.addEventListener("click", () => {
      const urlToCopy = link.getAttribute("data-copy-and-open");
      const hint = link.getAttribute("data-client-hint") || "MCP URL copied.";
      if (urlToCopy) {
        copyText(urlToCopy)
          .then(() => showFeedback(hint))
          .catch(() => showFeedback("Open the connector tab and paste https://mcp.data.verasight.io/mcp."));
      }
    });
  });

  // Accessible client install tabs
  document.querySelectorAll("[data-tabs]").forEach((container) => {
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll('[role="tabpanel"]'));

    function activate(tab) {
      const controls = tab.getAttribute("aria-controls");
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      panels.forEach((p) => {
        p.hidden = p.id !== controls;
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const delta = event.key === "ArrowRight" ? 1 : -1;
        const next = tabs[(index + delta + tabs.length) % tabs.length];
        if (next) {
          activate(next);
          next.focus();
        }
      });
    });
  });

  // Hydrate live counts from GET /health
  fetch("/health")
    .then((res) => (res.ok ? res.json() : null))
    .then((health) => {
      if (!health || health.status !== "ok") return;
      const pagesEl = document.getElementById("stat-pages");
      const wavesEl = document.getElementById("stat-waves");
      const docsEl = document.getElementById("stat-docs");
      const statusEl = document.getElementById("live-status-text");
      if (pagesEl && typeof health.page_count === "number") {
        pagesEl.textContent = health.page_count.toLocaleString("en-US");
      }
      if (wavesEl && typeof health.wave_count === "number") {
        wavesEl.textContent = String(health.wave_count);
      }
      if (docsEl && typeof health.docs_page_count === "number") {
        docsEl.textContent = String(health.docs_page_count);
      }
      if (statusEl && typeof health.page_count === "number" && typeof health.wave_count === "number") {
        statusEl.textContent = `Live · ${health.page_count.toLocaleString("en-US")} findings across ${health.wave_count} waves · No account required`;
      }
    })
    .catch(() => {
      // Fallback defaults stay intact in static HTML.
    });
})();
