import {
  selectSvgElement
} from "./chunk-ON5T2CZZ.js";
import {
  parse
} from "./chunk-J5O43DDC.js";
import "./chunk-7NXRYXXR.js";
import "./chunk-I7ZHH364.js";
import "./chunk-2KTBB7CO.js";
import "./chunk-HD4LYPPU.js";
import "./chunk-QEWIJM2Y.js";
import "./chunk-H53TDVBK.js";
import "./chunk-WOI2UI7G.js";
import "./chunk-MLPWCLO5.js";
import "./chunk-POFC4WLV.js";
import "./chunk-QSPXYJRV.js";
import "./chunk-E24PQOFQ.js";
import "./chunk-DHFUEYII.js";
import "./chunk-LHT7TT6L.js";
import "./chunk-SH5LO6S2.js";
import "./chunk-VNCBAXIV.js";
import "./chunk-NPVRK2FX.js";
import {
  configureSvgSize
} from "./chunk-SSELAYF5.js";
import {
  log
} from "./chunk-AP3KZKII.js";
import {
  __name
} from "./chunk-HQK5LOPA.js";
import "./chunk-7VZ5H7B6.js";

// node_modules/mermaid/dist/chunks/mermaid.core/infoDiagram-ATMJ4U3S.mjs
var parser = {
  parse: /* @__PURE__ */ __name(async (input) => {
    const ast = await parse("info", input);
    log.debug(ast);
  }, "parse")
};
var DEFAULT_INFO_DB = {
  version: "12.4.1" + (true ? "" : "-tiny")
};
var getVersion = /* @__PURE__ */ __name(() => DEFAULT_INFO_DB.version, "getVersion");
var db = {
  getVersion
};
var draw = /* @__PURE__ */ __name((text, id, version) => {
  log.debug("rendering info diagram\n" + text);
  const svg = selectSvgElement(id);
  configureSvgSize(svg, 100, 400, true);
  const group = svg.append("g");
  group.append("text").attr("x", 100).attr("y", 40).attr("class", "version").attr("font-size", 32).style("text-anchor", "middle").text(`v${version}`);
}, "draw");
var renderer = { draw };
var diagram = {
  parser,
  db,
  renderer
};
export {
  diagram
};
