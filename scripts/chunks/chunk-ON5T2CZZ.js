import {
  getConfig2
} from "./chunk-SSELAYF5.js";
import {
  select
} from "./chunk-AP3KZKII.js";
import {
  __name
} from "./chunk-HQK5LOPA.js";

// node_modules/mermaid/dist/chunks/mermaid.core/chunk-LLIYRDJW.mjs
var selectSvgElement = /* @__PURE__ */ __name((id) => {
  const { securityLevel } = getConfig2();
  let root = select("body");
  if (securityLevel === "sandbox") {
    const sandboxElement = select(`#i${id}`);
    const doc = sandboxElement.node()?.contentDocument ?? document;
    root = select(doc.body);
  }
  const svg = root.select(`#${id}`);
  return svg;
}, "selectSvgElement");

export {
  selectSvgElement
};
