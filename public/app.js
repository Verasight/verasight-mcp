(function () {
  const button = document.querySelector("[data-copy-target]");
  const status = document.getElementById("copy-status");
  if (!button) return;

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }

  button.addEventListener("click", async () => {
    const targetId = button.getAttribute("data-copy-target");
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;

    const text = (target.textContent || "").trim();
    const ok = await copyText(text);
    if (!ok) return;

    button.textContent = "Copied";
    if (status) status.textContent = "Copied MCP URL to clipboard.";

    window.setTimeout(() => {
      button.textContent = "Copy";
      if (status) status.textContent = "";
    }, 1800);
  });
})();
