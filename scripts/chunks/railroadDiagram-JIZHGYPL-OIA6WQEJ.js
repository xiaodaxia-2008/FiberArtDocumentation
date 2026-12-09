import {
  db,
  getStyles,
  renderer
} from "./chunk-VQWSW343.js";
import "./chunk-ON5T2CZZ.js";
import {
  populateCommonDb
} from "./chunk-HCZUU3PL.js";
import {
  MermaidParseError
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
import {
  createRailroadServices
} from "./chunk-SH5LO6S2.js";
import "./chunk-VNCBAXIV.js";
import "./chunk-NPVRK2FX.js";
import "./chunk-SSELAYF5.js";
import {
  log
} from "./chunk-AP3KZKII.js";
import {
  __name
} from "./chunk-HQK5LOPA.js";
import "./chunk-7VZ5H7B6.js";

// node_modules/mermaid/dist/chunks/mermaid.core/railroadDiagram-JIZHGYPL.mjs
var langiumParser = createRailroadServices().Railroad.parser.LangiumParser;
var transformExpression = /* @__PURE__ */ __name((expr) => {
  switch (expr.$type) {
    case "RailroadTerminalExpr":
      return {
        type: "terminal",
        value: expr.value
      };
    case "RailroadNonTerminalExpr":
      return {
        type: "nonterminal",
        name: expr.name
      };
    case "RailroadSpecialExpr":
      return {
        type: "special",
        text: expr.text
      };
    case "RailroadSequenceExpr": {
      const elements = expr.elements.map(transformExpression);
      return elements.length === 1 ? elements[0] : { type: "sequence", elements };
    }
    case "RailroadChoiceExpr": {
      const alternatives = expr.alternatives.map(transformExpression);
      return alternatives.length === 1 ? alternatives[0] : { type: "choice", alternatives };
    }
    case "RailroadOptionalExpr":
      return {
        type: "optional",
        element: transformExpression(expr.element)
      };
    case "RailroadOneOrMoreExpr":
      return {
        type: "repetition",
        element: transformExpression(expr.element),
        min: 1,
        max: Infinity
      };
    case "RailroadZeroOrMoreExpr":
      return {
        type: "repetition",
        element: transformExpression(expr.element),
        min: 0,
        max: Infinity
      };
    default:
      throw new Error(`Unsupported railroad expression: ${expr.$type}`);
  }
}, "transformExpression");
var transformRule = /* @__PURE__ */ __name((rule) => {
  return {
    name: rule.name,
    definition: transformExpression(rule.definition)
  };
}, "transformRule");
var populateDb = /* @__PURE__ */ __name((ast) => {
  populateCommonDb(ast, db);
  if (ast.title) {
    db.setTitle(ast.title);
  }
  ast.rules.map((rule) => db.addRule(transformRule(rule)));
}, "populateDb");
var parser = {
  parse: /* @__PURE__ */ __name((input) => {
    db.clear();
    log.debug("[Railroad Parser] Starting Langium parse");
    const result = langiumParser.parse(input);
    if (result.lexerErrors.length > 0 || result.parserErrors.length > 0) {
      throw new MermaidParseError(result);
    }
    const ast = result.value;
    log.debug("[Railroad Parser] Parsed rules:", ast.rules.length);
    populateDb(ast);
    log.debug("[Railroad Parser] Parse complete");
  }, "parse"),
  parser: {
    yy: db
  }
};
var diagram = {
  parser,
  db,
  renderer,
  styles: getStyles
};
var railroadDiagram_default = diagram;
export {
  railroadDiagram_default as default,
  diagram
};
