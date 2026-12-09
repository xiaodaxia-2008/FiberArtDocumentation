// src/scripts/mermaid-init.js
var mermaid;
var renderPromise;
async function renderDiagrams() {
  const nodes = [...document.querySelectorAll("pre code.language-mermaid")];
  if (!nodes.length && !document.querySelector(".mermaid")) return;
  if (!mermaid) {
    renderPromise ??= import("./chunks/mermaid.core-2LZJMI6Y.js").then((module) => {
      mermaid = module.default;
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "default" });
      return mermaid;
    });
    await renderPromise;
  }
  for (const node of nodes) {
    const pre = node.closest("pre");
    if (!pre || pre.dataset.mermaidRendered) continue;
    pre.dataset.mermaidRendered = "true";
    const diagram = document.createElement("div");
    diagram.className = "mermaid";
    diagram.textContent = node.textContent ?? "";
    pre.replaceWith(diagram);
  }
  if (document.querySelector(".mermaid")) await mermaid.run({ querySelector: ".mermaid" });
}
renderDiagrams();
document.addEventListener("astro:page-load", renderDiagrams);
