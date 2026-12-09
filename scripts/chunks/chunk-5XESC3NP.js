import {
  __name
} from "./chunk-HQK5LOPA.js";

// node_modules/mermaid/dist/chunks/mermaid.core/chunk-3BJB4PZV.mjs
var wouldCreateContainmentCycle = /* @__PURE__ */ __name((childId, parentId, getParentId) => {
  const visited = /* @__PURE__ */ new Set();
  let currentId = parentId;
  while (currentId !== void 0 && !visited.has(currentId)) {
    if (currentId === childId) {
      return true;
    }
    visited.add(currentId);
    currentId = getParentId(currentId);
  }
  return false;
}, "wouldCreateContainmentCycle");

export {
  wouldCreateContainmentCycle
};
