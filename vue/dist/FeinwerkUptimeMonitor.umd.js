(function webpackUniversalModuleDefinition(root, factory) {
	if(typeof exports === 'object' && typeof module === 'object')
		module.exports = factory(require("CoreHome"), require("vue"));
	else if(typeof define === 'function' && define.amd)
		define(["CoreHome", ], factory);
	else if(typeof exports === 'object')
		exports["FeinwerkUptimeMonitor"] = factory(require("CoreHome"), require("vue"));
	else
		root["FeinwerkUptimeMonitor"] = factory(root["CoreHome"], root["Vue"]);
})((typeof self !== 'undefined' ? self : this), function(__WEBPACK_EXTERNAL_MODULE__19dc__, __WEBPACK_EXTERNAL_MODULE__8bbf__) {
return /******/ (function(modules) { // webpackBootstrap
/******/ 	// The module cache
/******/ 	var installedModules = {};
/******/
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/
/******/ 		// Check if module is in cache
/******/ 		if(installedModules[moduleId]) {
/******/ 			return installedModules[moduleId].exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = installedModules[moduleId] = {
/******/ 			i: moduleId,
/******/ 			l: false,
/******/ 			exports: {}
/******/ 		};
/******/
/******/ 		// Execute the module function
/******/ 		modules[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/
/******/ 		// Flag the module as loaded
/******/ 		module.l = true;
/******/
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/
/******/
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = modules;
/******/
/******/ 	// expose the module cache
/******/ 	__webpack_require__.c = installedModules;
/******/
/******/ 	// define getter function for harmony exports
/******/ 	__webpack_require__.d = function(exports, name, getter) {
/******/ 		if(!__webpack_require__.o(exports, name)) {
/******/ 			Object.defineProperty(exports, name, { enumerable: true, get: getter });
/******/ 		}
/******/ 	};
/******/
/******/ 	// define __esModule on exports
/******/ 	__webpack_require__.r = function(exports) {
/******/ 		if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 			Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 		}
/******/ 		Object.defineProperty(exports, '__esModule', { value: true });
/******/ 	};
/******/
/******/ 	// create a fake namespace object
/******/ 	// mode & 1: value is a module id, require it
/******/ 	// mode & 2: merge all properties of value into the ns
/******/ 	// mode & 4: return value when already ns object
/******/ 	// mode & 8|1: behave like require
/******/ 	__webpack_require__.t = function(value, mode) {
/******/ 		if(mode & 1) value = __webpack_require__(value);
/******/ 		if(mode & 8) return value;
/******/ 		if((mode & 4) && typeof value === 'object' && value && value.__esModule) return value;
/******/ 		var ns = Object.create(null);
/******/ 		__webpack_require__.r(ns);
/******/ 		Object.defineProperty(ns, 'default', { enumerable: true, value: value });
/******/ 		if(mode & 2 && typeof value != 'string') for(var key in value) __webpack_require__.d(ns, key, function(key) { return value[key]; }.bind(null, key));
/******/ 		return ns;
/******/ 	};
/******/
/******/ 	// getDefaultExport function for compatibility with non-harmony modules
/******/ 	__webpack_require__.n = function(module) {
/******/ 		var getter = module && module.__esModule ?
/******/ 			function getDefault() { return module['default']; } :
/******/ 			function getModuleExports() { return module; };
/******/ 		__webpack_require__.d(getter, 'a', getter);
/******/ 		return getter;
/******/ 	};
/******/
/******/ 	// Object.prototype.hasOwnProperty.call
/******/ 	__webpack_require__.o = function(object, property) { return Object.prototype.hasOwnProperty.call(object, property); };
/******/
/******/ 	// __webpack_public_path__
/******/ 	__webpack_require__.p = "plugins/FeinwerkUptimeMonitor/vue/dist/";
/******/
/******/
/******/ 	// Load entry module and return exports
/******/ 	return __webpack_require__(__webpack_require__.s = "fae3");
/******/ })
/************************************************************************/
/******/ ({

/***/ "19dc":
/***/ (function(module, exports) {

module.exports = __WEBPACK_EXTERNAL_MODULE__19dc__;

/***/ }),

/***/ "8bbf":
/***/ (function(module, exports) {

module.exports = __WEBPACK_EXTERNAL_MODULE__8bbf__;

/***/ }),

/***/ "fae3":
/***/ (function(module, __webpack_exports__, __webpack_require__) {

"use strict";
// ESM COMPAT FLAG
__webpack_require__.r(__webpack_exports__);

// EXPORTS
__webpack_require__.d(__webpack_exports__, "UptimePage", function() { return /* reexport */ UptimePage; });
__webpack_require__.d(__webpack_exports__, "AdminPage", function() { return /* reexport */ AdminPage; });

// CONCATENATED MODULE: ./node_modules/@vue/cli-service/lib/commands/build/setPublicPath.js
// This file is imported into lib/wc client bundles.

if (typeof window !== 'undefined') {
  var currentScript = window.document.currentScript
  if (false) { var getCurrentScript; }

  var src = currentScript && currentScript.src.match(/(.+\/)[^/]+\.js(\?.*)?$/)
  if (src) {
    __webpack_require__.p = src[1] // eslint-disable-line
  }
}

// Indicate to webpack that this file can be concatenated
/* harmony default export */ var setPublicPath = (null);

// EXTERNAL MODULE: external {"commonjs":"vue","commonjs2":"vue","root":"Vue"}
var external_commonjs_vue_commonjs2_vue_root_Vue_ = __webpack_require__("8bbf");

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/UptimePage.vue?vue&type=template&id=5398bcaa

const _hoisted_1 = ["lang"];
const _hoisted_2 = {
  class: "fwum-slow",
  role: "status"
};
const _hoisted_3 = {
  class: "fwum-muted"
};
const _hoisted_4 = {
  key: 0,
  class: "fwum-loading",
  "aria-busy": "true"
};
const _hoisted_5 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "loadingPiwik"
}, [/*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("img", {
  src: "plugins/Morpheus/images/loading-blue.gif",
  alt: ""
})], -1);
const _hoisted_6 = [_hoisted_5];
const _hoisted_7 = {
  key: 1,
  class: "fwum-error",
  role: "alert"
};
const _hoisted_8 = {
  key: 0,
  class: "fwum-empty"
};
const _hoisted_9 = {
  role: "status"
};
const _hoisted_10 = {
  class: "fwum-actions"
};
const _hoisted_11 = ["disabled"];
const _hoisted_12 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-edit",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_13 = {
  role: "status"
};
const _hoisted_14 = {
  key: 0,
  class: "fwum-note"
};
const _hoisted_15 = {
  class: "fwum-answer"
};
const _hoisted_16 = {
  class: "fwum-answer__text"
};
const _hoisted_17 = {
  key: 0,
  class: "fwum-muted"
};
const _hoisted_18 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwum-dot",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_19 = {
  class: "fwum-state"
};
const _hoisted_20 = ["href"];
const _hoisted_21 = {
  key: 2,
  class: "fwum-answer__detail"
};
const _hoisted_22 = ["title"];
const _hoisted_23 = ["href"];
const _hoisted_24 = {
  key: 3,
  class: "fwum-fresh"
};
const _hoisted_25 = {
  key: 0,
  class: "fwum-muted"
};
const _hoisted_26 = {
  key: 1,
  class: "fwum-tools"
};
const _hoisted_27 = ["aria-disabled", "title", "aria-label"];
const _hoisted_28 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-reload",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_29 = [_hoisted_28];
const _hoisted_30 = ["title", "aria-label"];
const _hoisted_31 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-edit",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_32 = [_hoisted_31];
const _hoisted_33 = {
  key: 4,
  class: "fwum-fresh"
};
const _hoisted_34 = {
  class: "fwum-muted"
};
const _hoisted_35 = {
  key: 5,
  class: "fwum-muted"
};
const _hoisted_36 = {
  class: "fwum-muted"
};
const _hoisted_37 = ["title"];
const _hoisted_38 = {
  class: "fwum-keep"
};
const _hoisted_39 = {
  class: "fwum-sr",
  role: "status"
};
const _hoisted_40 = {
  role: "status"
};
const _hoisted_41 = {
  key: 0,
  class: "fwum-note fwum-answer__note"
};
const _hoisted_42 = ["href", "data-fwum-leads-to"];
const _hoisted_43 = {
  key: 2,
  class: "fwum-note fwum-answer__note"
};
const _hoisted_44 = {
  key: 0,
  class: "fwum-note fwum-cron-note"
};
const _hoisted_45 = ["href"];
const _hoisted_46 = {
  key: 1,
  class: "fwum-figrows",
  role: "list"
};
const _hoisted_47 = {
  key: 0,
  class: "fwum-figrows__none fwum-muted"
};
const _hoisted_48 = {
  class: "fwum-figrows__text"
};
const _hoisted_49 = ["title"];
const _hoisted_50 = {
  key: 1,
  class: "fwum-muted"
};
const _hoisted_51 = {
  key: 0,
  class: "fwum-strips__until"
};
const _hoisted_52 = ["title", "aria-hidden"];
const _hoisted_53 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("wbr", null, null, -1);
const _hoisted_54 = {
  key: 3,
  class: "fwum-sr"
};
const _hoisted_55 = {
  key: 4,
  class: "fwum-muted"
};
const _hoisted_56 = ["href", "title"];
const _hoisted_57 = {
  key: 2,
  class: "fwum-figures"
};
const _hoisted_58 = ["title"];
const _hoisted_59 = {
  key: 0,
  class: "fwum-figures__sub fwum-figures__side"
};
const _hoisted_60 = {
  key: 0,
  class: "fwum-strips__until"
};
const _hoisted_61 = ["title", "aria-hidden"];
const _hoisted_62 = {
  key: 2,
  class: "fwum-sr"
};
const _hoisted_63 = {
  key: 3,
  class: "fwum-figures__sub"
};
const _hoisted_64 = ["href", "title"];
const _hoisted_65 = {
  key: 3,
  class: "fwum-note"
};
const _hoisted_66 = {
  class: "fwum-strips__name",
  "aria-hidden": "true"
};
const _hoisted_67 = {
  key: 1,
  class: "fwum-strips__vantage"
};
const _hoisted_68 = {
  class: "fwum-strips__until"
};
const _hoisted_69 = ["title"];
const _hoisted_70 = {
  class: "fwum-sr"
};
const _hoisted_71 = {
  key: 0,
  class: "fwum-strips__figure"
};
const _hoisted_72 = {
  key: 1,
  class: "fwum-strips__figure"
};
const _hoisted_73 = {
  key: 2,
  class: "fwum-strips__measured"
};
const _hoisted_74 = {
  key: 3,
  class: "fwum-sr"
};
const _hoisted_75 = {
  key: 0,
  class: "fwum-strips__name",
  "aria-hidden": "true"
};
const _hoisted_76 = {
  key: 1,
  class: "fwum-strips__vantage"
};
const _hoisted_77 = {
  class: "fwum-strips__until"
};
const _hoisted_78 = ["title"];
const _hoisted_79 = {
  class: "fwum-sr"
};
const _hoisted_80 = {
  key: 0,
  class: "fwum-strips__figure"
};
const _hoisted_81 = {
  key: 1,
  class: "fwum-strips__figure"
};
const _hoisted_82 = {
  key: 2,
  class: "fwum-strips__measured"
};
const _hoisted_83 = {
  key: 3,
  class: "fwum-sr"
};
const _hoisted_84 = {
  key: 0,
  class: "fwum-strips__row fwum-strips__row--page fwum-strips__row--tracker"
};
const _hoisted_85 = {
  class: "fwum-strips__name",
  "aria-hidden": "true"
};
const _hoisted_86 = {
  class: "fwum-strips__vantage"
};
const _hoisted_87 = {
  class: "fwum-strips__uptime fwum-strips__uptime--muted"
};
const _hoisted_88 = {
  class: "fwum-sr"
};
const _hoisted_89 = {
  class: "fwum-strips__figure"
};
const _hoisted_90 = {
  class: "fwum-strips__measured"
};
const _hoisted_91 = {
  key: 0,
  class: "fwum-strips__slow"
};
const _hoisted_92 = {
  key: 1,
  class: "fwum-note fwum-strips__basis"
};
const _hoisted_93 = {
  key: 2,
  class: "fwum-legend"
};
const _hoisted_94 = {
  class: "is-up"
};
const _hoisted_95 = {
  class: "is-partial"
};
const _hoisted_96 = {
  class: "is-down"
};
const _hoisted_97 = {
  class: "is-none"
};
const _hoisted_98 = {
  class: "is-median"
};
const _hoisted_99 = {
  class: "is-p95"
};
const _hoisted_100 = {
  key: 0,
  class: "is-limit"
};
const _hoisted_101 = {
  key: 3,
  class: "fwum-note"
};
const _hoisted_102 = {
  key: 5,
  class: "fwum-table-wrap"
};
const _hoisted_103 = {
  key: 0,
  class: "fwum-narrow-list"
};
const _hoisted_104 = {
  class: "fwum-group-head"
};
const _hoisted_105 = {
  class: "fwum-group-head__name",
  role: "heading",
  "aria-level": "3"
};
const _hoisted_106 = {
  key: 0,
  class: "fwum-muted fwum-group-note"
};
const _hoisted_107 = {
  key: 2,
  class: "fwum-muted"
};
const _hoisted_108 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-edit",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_109 = ["href"];
const _hoisted_110 = {
  scope: "col",
  class: "label"
};
const _hoisted_111 = {
  key: 0,
  scope: "col"
};
const _hoisted_112 = {
  key: 1,
  scope: "col"
};
const _hoisted_113 = {
  key: 2,
  scope: "col"
};
const _hoisted_114 = {
  class: "fwum-group-row"
};
const _hoisted_115 = ["colspan"];
const _hoisted_116 = {
  key: 0,
  class: "fwum-group-row__note"
};
const _hoisted_117 = {
  key: 0,
  class: "fwum-group-blocked"
};
const _hoisted_118 = ["colspan"];
const _hoisted_119 = {
  key: 1,
  class: "fwum-group-empty"
};
const _hoisted_120 = ["colspan"];
const _hoisted_121 = {
  class: "fwum-muted"
};
const _hoisted_122 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-edit",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_123 = ["href"];
const _hoisted_124 = ["data-fwum-row"];
const _hoisted_125 = {
  class: "label"
};
const _hoisted_126 = ["title"];
const _hoisted_127 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwum-dot",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_128 = {
  class: "fwum-targets__label"
};
const _hoisted_129 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("wbr", null, null, -1);
const _hoisted_130 = {
  key: 2,
  class: "fwum-targets__hint fwum-targets__marker"
};
const _hoisted_131 = {
  key: 3,
  class: "fwum-switch-error",
  role: "alert"
};
const _hoisted_132 = ["onClick"];
const _hoisted_133 = ["title"];
const _hoisted_134 = {
  key: 1,
  class: "column"
};
const _hoisted_135 = {
  key: 0,
  class: "column fwum-targets__text"
};
const _hoisted_136 = {
  key: 1,
  class: "column"
};
const _hoisted_137 = ["title"];
const _hoisted_138 = {
  key: 0,
  class: "fwum-sr"
};
const _hoisted_139 = {
  key: 1,
  class: "column"
};
const _hoisted_140 = {
  class: "label fwum-subrow__side"
};
const _hoisted_141 = {
  class: "fwum-sr"
};
const _hoisted_142 = {
  key: 0,
  class: "fwum-targets__hint fwum-targets__marker fwum-subrow__hint"
};
const _hoisted_143 = ["title"];
const _hoisted_144 = {
  key: 1,
  class: "column"
};
const _hoisted_145 = {
  key: 2,
  class: "column"
};
const _hoisted_146 = {
  key: 0,
  class: "fwum-muted"
};
const _hoisted_147 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-edit",
  "aria-hidden": "true"
}, null, -1);
const _hoisted_148 = {
  key: 7,
  class: "fwum-note fwum-outside-note"
};
const _hoisted_149 = ["href"];
const _hoisted_150 = {
  key: 8,
  class: "fwum-nc"
};
const _hoisted_151 = {
  class: "fwum-note"
};
const _hoisted_152 = ["aria-expanded", "aria-controls"];
const _hoisted_153 = ["href"];
const _hoisted_154 = ["id"];
const _hoisted_155 = {
  key: 9,
  class: "fwum-internet-note"
};
const _hoisted_156 = {
  class: "fwum-note"
};
const _hoisted_157 = {
  class: "fwum-note fwum-muted"
};
const _hoisted_158 = {
  key: 10,
  class: "fwum-internet-note fwum-php-note"
};
const _hoisted_159 = {
  class: "fwum-note"
};
const _hoisted_160 = {
  key: 0,
  class: "fwum-note fwum-muted"
};
const _hoisted_161 = {
  key: 11,
  class: "fwum-note fwum-container-note"
};
const _hoisted_162 = ["href"];
const _hoisted_163 = {
  key: 12,
  class: "fwum-open-page"
};
const _hoisted_164 = ["href"];
function render(_ctx, _cache, $props, $setup, $data, $options) {
  var _ctx$earlierToday, _ctx$earlierToday2, _ctx$earlierToday3;
  const _component_LoginHostLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("LoginHostLine");
  const _component_Sparkline = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("Sparkline");
  const _component_HourStrip = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("HourStrip");
  const _component_TrackerStrip = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("TrackerStrip");
  const _component_SourceBlockedNote = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("SourceBlockedNote");
  const _component_TargetList = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("TargetList");
  const _component_HintLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("HintLine");
  const _component_CopyChip = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("CopyChip");
  const _component_OutageList = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("OutageList");
  const _component_FeedbackBar = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FeedbackBar");
  const _component_PromoLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("PromoLine");
  const _component_TargetPanel = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("TargetPanel");
  const _component_PromoCard = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("PromoCard");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-page", [`fwum-page--${_ctx.config.variant}`, {
      'fwum-page--in-widget': _ctx.config.inWidget,
      'is-narrow': _ctx.narrow,
      'is-tiny': _ctx.tiny,
      'is-tight': _ctx.tight,
      'is-past': !!_ctx.past
    }]]),
    lang: _ctx.config.language || undefined,
    onClick: _cache[13] || (_cache[13] = (...args) => _ctx.onDayClick && _ctx.onDayClick(...args))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_2, [_ctx.slow ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoadSlow')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "btn btn-outline btn-small",
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.retry && _ctx.retry(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiRetry')), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.loading && !_ctx.loaded ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_4, _hoisted_6)) : _ctx.failed ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_7, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoadFailed')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "btn btn-outline",
    onClick: _cache[1] || (_cache[1] = (...args) => _ctx.retry && _ctx.retry(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiRetry')), 1)])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 2
  }, [_ctx.nothingChecked ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", _hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.noAddress && !_ctx.firstChecks.length ? _ctx.noAddressText : _ctx.firstCheckText(_ctx.config.idSite, 0)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_10, [_ctx.canCheck && !_ctx.noAddress ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "btn fwum-primary",
    disabled: _ctx.checking,
    onClick: _cache[2] || (_cache[2] = $event => _ctx.checkNow())
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.checking ? 'FeinwerkUptimeMonitor_UiChecking' : 'FeinwerkUptimeMonitor_UiCheckNow')), 9, _hoisted_11)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.isPage && _ctx.config.isAdmin || _ctx.canAddAddress ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 1,
    type: "button",
    class: "btn btn-outline fwum-icon-button",
    onClick: _cache[3] || (_cache[3] = $event => _ctx.openPanel(''))
  }, [_hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiEditTargets')), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_13, [_ctx.checkNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.checkNote), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_15, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_16, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.lines, (line, i) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
      key: line.key,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])([line.now ? 'fwum-answer__now' : 'fwum-answer__line', `is-${line.outcome}`])
    }, [line.now ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line.text), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("strong", _hoisted_19, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line.text), 1), line.link ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [line.link.href ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 0,
      class: "fwum-day-link",
      href: line.link.href
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line.link.text), 9, _hoisted_20)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line.link.text), 1)], 64)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line.link.after), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '))])], 64)), line.detail ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_21, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line.detail) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(line.extras || [], extra => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: extra.key,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-answer__extra", extra.slow ? 'is-warning' : 'fwum-muted']),
        title: extra.title || undefined
      }, [extra.href ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
        key: 0,
        class: "fwum-day-link",
        href: extra.href
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(extra.text), 9, _hoisted_23)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 1
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(extra.text), 1)], 64)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(extra.after), 1)], 10, _hoisted_22);
    }), 128)), i === _ctx.freshnessLine && (_ctx.freshness || _ctx.showTools) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_24, [_ctx.freshness || _ctx.checking ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_25, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.checking ? _ctx.checkLabel : _ctx.freshness), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.showTools ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_26, [_ctx.canCheck && (_ctx.siteRows.length || !_ctx.siteTargetCount && !_ctx.noAddress || _ctx.containers.some(t => t.enabled)) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-tool", {
        'is-busy': _ctx.checking
      }]),
      "aria-disabled": _ctx.checking ? 'true' : undefined,
      title: _ctx.checkLabel,
      "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiCheckNow'),
      onClick: _cache[4] || (_cache[4] = $event => _ctx.checkNow())
    }, _hoisted_29, 10, _hoisted_27)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwum-tool",
      title: _ctx.translate('FeinwerkUptimeMonitor_UiEditTargets'),
      "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiEditTargets'),
      onClick: _cache[5] || (_cache[5] = $event => _ctx.openPanel(''))
    }, _hoisted_32, 8, _hoisted_30)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : _ctx.ownFreshness(line) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_33, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_34, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.ownFreshness(line)), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), line.after ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_35, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line.after), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (_ctx.askedHost || _ctx.pendingHost) && _ctx.asksHere(line) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_LoginHostLine, {
      key: _ctx.askedHost || `pending ${_ctx.pendingHost}`,
      class: "fwum-answer__ask",
      headline: "",
      host: _ctx.askedHost || _ctx.pendingHost,
      pending: !_ctx.askedHost,
      checking: _ctx.checking,
      note: _ctx.hostNote,
      fixed: !!_ctx.config.loginHostFixed,
      "settings-url": _ctx.settingsUrl,
      "after-lost": _ctx.afterLostHost,
      onSaved: _ctx.onLoginHostSaved,
      onCheck: _ctx.checkLoginHost
    }, null, 8, ["host", "pending", "checking", "note", "fixed", "settings-url", "after-lost", "onSaved", "onCheck"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2);
  }), 128)), _ctx.earlierToday ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
    key: 0,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-answer__now fwum-answer__earlier", {
      'is-told': _ctx.earlierToday.loginHost
    }])
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_36, [_ctx.earlierToday.link ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.earlierToday.lead), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwum-link-button fwum-answer__count",
    title: _ctx.translate('FeinwerkUptimeMonitor_UiShowInOutageList'),
    onClick: _cache[6] || (_cache[6] = $event => _ctx.showOutage(_ctx.earlierToday.key))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.earlierToday.link), 9, _hoisted_37)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.earlierToday.text), 1)], 64)), _ctx.earlierToday.time || _ctx.earlierToday.names ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 2
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_38, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.open), 1), _ctx.earlierToday.time && !_ctx.earlierToday.loginHost ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwum-link-button",
    onClick: _cache[7] || (_cache[7] = $event => _ctx.showOutage(_ctx.earlierToday.key))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.earlierToday.time), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.earlierToday.time), 1)], 64)), _ctx.earlierToday.time && _ctx.earlierToday.names ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 2
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.comma.trim()), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.earlierToday.time && _ctx.earlierToday.names ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '))], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.earlierToday.names) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.close), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.earlierToday.loginHost ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 3
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.stopOf(_ctx.earlierToday.text)) + " " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoginHostMissing')), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])], 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_39, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.announce), 1)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_40, [_ctx.checkNote && !((_ctx$earlierToday = _ctx.earlierToday) !== null && _ctx$earlierToday !== void 0 && _ctx$earlierToday.loginHost) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_41, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.checkNote), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.loginOutage && _ctx.loginOutageWords ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
    key: 1,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-note fwum-answer__note fwum-login-host fwum-login-outage", {
      'is-alone': (_ctx$earlierToday2 = _ctx.earlierToday) === null || _ctx$earlierToday2 === void 0 ? void 0 : _ctx$earlierToday2.loginHost
    }])
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.loginOutageWords.before), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    class: "fwum-day-link",
    href: _ctx.loginOutageDay,
    "data-fwum-leads-to": _ctx.loginOutage.idIncident,
    onClick: _cache[8] || (_cache[8] = (...args) => _ctx.showLoginOutage && _ctx.showLoginOutage(...args))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.loginOutageWords.link), 1)], 8, _hoisted_42), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.loginOutageWords.after), 1)])], 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.checkNote && (_ctx$earlierToday3 = _ctx.earlierToday) !== null && _ctx$earlierToday3 !== void 0 && _ctx$earlierToday3.loginHost ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_43, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.checkNote), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.cronHint ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_44, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cronHint.before), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    href: _ctx.cronUrl
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cronHint.link), 9, _hoisted_45), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cronHint.after), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.isPage && (_ctx.figures.length || _ctx.notMeasured) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", _hoisted_46, [_ctx.notMeasured ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", _hoisted_47, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.notMeasured), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.figures, figure => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: figure.key
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_48, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.rowWords(figure).before), 1), figure.value ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("strong", {
      key: 0,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-figrows__value", figure.level ? `is-${figure.level}` : undefined]),
      title: figure.measured !== null ? figure.title : undefined
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.value), 11, _hoisted_49)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.rowWords(figure).after), 1), figure.side ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_50, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.comma) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sideParts(figure.side)[0]), 1), _ctx.sideParts(figure.side)[1] ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_51, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sideParts(figure.side)[1]), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.rowSub(figure).length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
      key: 2,
      class: "fwum-muted",
      title: figure.subTitle || undefined,
      "aria-hidden": figure.measured !== null ? 'true' : undefined
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.comma), 1), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.rowSub(figure), (part, p) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: p
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1), _hoisted_53], 64);
    }), 128))], 8, _hoisted_52)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), figure.measured !== null ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_54, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.comma) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.title), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), figure.note ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_55, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.comma) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.note.before), 1), _ctx.serverConfigShown ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 0,
      class: "fwum-limit-link",
      href: _ctx.settingsUrl,
      title: _ctx.translate('FeinwerkUptimeMonitor_SettingSlowTracker')
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.note.limit), 9, _hoisted_56)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.note.limit), 1)], 64)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.note.after), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), figure.key === 'tracker' && _ctx.sparkValues.length > 1 && (_ctx.seriesIsProcessing || !figure.value) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_Sparkline, {
      key: 0,
      class: "fwum-figrows__spark",
      values: _ctx.sparkValues,
      label: _ctx.sparkLabel,
      width: 60,
      height: 16
    }, null, 8, ["values", "label"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
  }), 128))])) : _ctx.figures.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("dl", _hoisted_57, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.figures, figure => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
      key: figure.key
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("dt", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.label), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("dd", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(figure.level ? `is-${figure.level}` : undefined),
      title: figure.measured !== null ? figure.title : undefined
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.value), 11, _hoisted_58), figure.side ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("dd", _hoisted_59, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sideParts(figure.side)[0]), 1), _ctx.sideParts(figure.side)[1] ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_60, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sideParts(figure.side)[1]), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), figure.sub && _ctx.subSeen(figure) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("dd", {
      key: 1,
      class: "fwum-figures__sub",
      title: figure.subTitle || undefined,
      "aria-hidden": figure.measured !== null ? 'true' : undefined
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.sub), 9, _hoisted_61)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), figure.measured !== null ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("dd", _hoisted_62, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.title), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), figure.note ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("dd", _hoisted_63, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.note.before), 1), _ctx.serverConfigShown ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 0,
      class: "fwum-limit-link",
      href: _ctx.settingsUrl,
      title: _ctx.translate('FeinwerkUptimeMonitor_SettingSlowTracker')
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.note.limit), 9, _hoisted_64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.note.limit), 1)], 64)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(figure.note.after), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
  }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.config.queuedTracking && _ctx.isPage && _ctx.showMatomo && (!_ctx.processingShown || _ctx.reachesNow) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_65, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiQueuedTracking')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.strips.length && !_ctx.unmeasured ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 4,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-strips", {
      'fwum-strips--page': _ctx.isPage
    }])
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.stripBlocks, block => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: block.key
    }, [_ctx.narrow && block.strips.length > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
      key: 0,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-strips__pair", {
        'fwum-strips__pair--next': block.strips[0].next
      }])
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(block.strips, strip => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
        key: strip.key,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-strips__head", {
          'fwum-strips__head--lane': strip.lane
        }])
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_66, [strip.first ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 0
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.name), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), strip.vantage ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_67, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.laneParts(strip.vantage)[0]), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_68, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.laneParts(strip.vantage)[1]), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), strip.uptime ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
        key: 0,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-strips__uptime", {
          'fwum-strips__uptime--lane': strip.lane,
          'fwum-strips__uptime--muted': strip.uptime.muted
        }]),
        title: strip.uptime.title
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_70, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiUptime')) + " " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.label) + ":", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ') + " "), strip.uptime.muted ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_71, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.uptime.value), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("strong", _hoisted_72, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.uptime.value), 1)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ') + " "), _ctx.ownMeasure(strip) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_73, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.ownMeasure(strip)), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_74, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.uptime.title), 1))], 10, _hoisted_69)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2);
    }), 128)), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(block.strips, strip => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_HourStrip, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
        key: `${strip.key}-cells`
      }, _ctx.stripProps(strip)), null, 16);
    }), 128))], 2)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(block.strips, strip => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
        key: strip.key,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-strips__row", {
          'fwum-strips__row--page': _ctx.isPage,
          'fwum-strips__row--lane': strip.lane,
          'fwum-strips__row--next': strip.next
        }])
      }, [_ctx.isPage ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_75, [strip.first ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 0
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.name), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), strip.vantage ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_76, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.laneParts(strip.vantage)[0]), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_77, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.laneParts(strip.vantage)[1]), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_HourStrip, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeProps"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["guardReactiveProps"])(_ctx.stripProps(strip))), null, 16), strip.uptime ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
        key: 1,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-strips__uptime", {
          'fwum-strips__uptime--lane': strip.lane,
          'fwum-strips__uptime--muted': strip.uptime.muted
        }]),
        title: strip.uptime.title
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_79, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiUptime')) + " " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.label) + ":", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ') + " "), strip.uptime.muted ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_80, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.uptime.value), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("strong", _hoisted_81, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.uptime.value), 1)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ') + " "), _ctx.ownMeasure(strip) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_82, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.ownMeasure(strip)), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_83, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(strip.uptime.title), 1))], 10, _hoisted_78)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2);
    }), 128))], 64);
  }), 128)), _ctx.trackerRow ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_84, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_85, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiTrackerRow')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_86, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trackerRow.what), 1)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_TrackerStrip, {
    timeline: _ctx.trackerRow.timeline,
    points: _ctx.trackerRow.points,
    checks: !_ctx.seriesIsProcessing,
    failed: _ctx.trackerRow.failed,
    label: _ctx.trackerRow.label,
    language: _ctx.config.language,
    timezone: _ctx.config.timezone || '',
    now: _ctx.tick,
    narrow: _ctx.narrow,
    limit: _ctx.trackerLimit,
    "limit-line": _ctx.trackerSlowCells !== '',
    hrefs: _ctx.dayLinks(_ctx.trackerRow.timeline)
  }, null, 8, ["timeline", "points", "checks", "failed", "label", "language", "timezone", "now", "narrow", "limit", "limit-line", "hrefs"]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_87, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_88, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trackerLabel) + ":", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ') + " "), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_89, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trackerMedian), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ') + " "), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_90, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trackerMedianLabel), 1), _ctx.trackerSlowCells ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_91, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trackerSlowCells), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.basis.text ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_92, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.basis.text), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.isPage ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", _hoisted_93, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("li", _hoisted_94, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiReachable')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("li", _hoisted_95, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiPartlyReachable')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("li", _hoisted_96, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiNotReachable')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("li", _hoisted_97, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiNotMeasured')), 1), _ctx.trackerRow ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("li", _hoisted_98, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLegendTracker')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("li", _hoisted_99, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLegendP95', _ctx.percent95)), 1), _ctx.trackerSlowCells ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", _hoisted_100, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLegendLimit', _ctx.trackerLimitText)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hoursGone ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_101, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiHoursGone')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.isPage && !_ctx.unmeasured ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_102, [_ctx.narrow ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_103, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, group => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: group.key
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_104, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", _hoisted_105, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(group.name), 1), group.cert ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
      key: 0,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-group-head__cert", `is-${group.cert.level}`])
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCertificateValue', group.cert.text)), 3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.showOutside && !group.outside && group.rows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_106, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiNotCheckedFromOutside')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), group.blocked ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SourceBlockedNote, {
      key: 1,
      class: "fwum-group-note",
      note: group.blocked,
      language: _ctx.config.language
    }, null, 8, ["note", "language"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !group.rows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_107, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(group.note) + " ", 1), group.key === 'site' && _ctx.config.isAdmin ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "btn btn-outline fwum-icon-button",
      onClick: _cache[9] || (_cache[9] = $event => _ctx.openPanel(''))
    }, [_hoisted_108, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiEditTargets')), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), group.key === 'matomo' && _ctx.config.isSuperUser && !_ctx.config.embedded ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 1,
      class: "fwum-inline-link",
      href: _ctx.adminUrl
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiEditTargets')), 9, _hoisted_109)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_TargetList, {
      key: 3,
      rows: group.rows,
      "show-cert": !group.cert,
      past: !!_ctx.past,
      outside: group.outside,
      measured: _ctx.hasUptime,
      onEdit: _ctx.openPanel,
      "switch-error": _ctx.switchError,
      onSwitch: _ctx.switchToHttps,
      "settings-url": _ctx.settingsUrl
    }, null, 8, ["rows", "show-cert", "past", "outside", "measured", "onEdit", "switch-error", "onSwitch", "settings-url"]))], 64);
  }), 128))])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("table", {
    key: 1,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["dataTable fwum-table", {
      'fwum-table--outside': _ctx.showOutside
    }])
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("thead", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", _hoisted_110, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAddress')), 1), !_ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", _hoisted_111, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiResponse')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasUptime ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", _hoisted_112, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiUptime')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasCerts ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", _hoisted_113, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCertificate')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])]), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.groups, group => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tbody", {
      key: group.key
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", _hoisted_114, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", {
      colspan: _ctx.columnCount,
      scope: "rowgroup"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(group.name) + " ", 1), _ctx.showOutside && !group.outside && group.rows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_116, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiNotCheckedFromOutside')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, _hoisted_115)]), group.blocked ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", _hoisted_117, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", {
      colspan: _ctx.columnCount,
      class: "label"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_SourceBlockedNote, {
      note: group.blocked,
      language: _ctx.config.language
    }, null, 8, ["note", "language"])], 8, _hoisted_118)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !group.rows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", _hoisted_119, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", {
      colspan: _ctx.columnCount,
      class: "label"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_121, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(group.note), 1), group.key === 'site' && _ctx.config.isAdmin ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "btn btn-outline fwum-icon-button",
      onClick: _cache[10] || (_cache[10] = $event => _ctx.openPanel(''))
    }, [_hoisted_122, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiEditTargets')), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), group.key === 'matomo' && _ctx.config.isSuperUser && !_ctx.config.embedded ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 1,
      class: "fwum-inline-link",
      href: _ctx.adminUrl
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiEditTargets')), 9, _hoisted_123)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, _hoisted_120)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(group.rows, row => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: row.key
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", {
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])([`is-${_ctx.past ? row.dayOutcome : row.tone}`, {
          'fwum-row--split': !!_ctx.splitOf(row)
        }]),
        "data-fwum-row": row.key
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", _hoisted_125, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
        class: "fwum-cell-label",
        title: row.title
      }, [_hoisted_127, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_128, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.breakParts(row.label), (part, p) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
          key: p
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1), _hoisted_129], 64);
      }), 128))])], 8, _hoisted_126), row.hint ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_HintLine, {
        key: 0,
        row: row,
        onSwitch: $event => _ctx.switchToHttps(row)
      }, null, 8, ["row", "onSwitch"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), row.loginHost ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_LoginHostLine, {
        key: 1,
        class: "fwum-targets__hint",
        host: row.loginHost,
        "in-use": "",
        "settings-url": _ctx.settingsUrl
      }, null, 8, ["host", "settings-url"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), row.blocked && !_ctx.markerUnderSide(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_130, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiHintSourceBlockedMarker')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.switchError && _ctx.switchError.key === row.key ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_131, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.switchError.text) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "fwum-link-button",
        onClick: $event => _ctx.openPanel(row.key)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiHintChangeAddress')), 9, _hoisted_132)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), !_ctx.showOutside ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 0
      }, [!_ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
        key: 0,
        class: "column fwum-targets__text",
        title: row.textTitle || undefined
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.keepHyphens(row.text)), 9, _hoisted_133)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasUptime ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", _hoisted_134, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.uptimeOrNone(row.uptime)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)) : _ctx.splitOf(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 1
      }, [!_ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", _hoisted_135)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasUptime ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", _hoisted_136)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 2
      }, [!_ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
        key: 0,
        class: "column fwum-targets__text",
        title: _ctx.responseTitle(row)
      }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.responseLinesOf(row), (line, l) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
          key: l,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-line", [line.tone ? `is-${line.tone}` : '', {
            'fwum-line--other': line.other
          }]])
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.keepHyphens(line.text)), 3);
      }), 128)), _ctx.asideOf(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_138, ", " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.asideOf(row)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, _hoisted_137)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasUptime ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", _hoisted_139, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.uptimeLinesOf(row), (line, l) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
          key: l,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-line", {
            'fwum-line--other': line.other
          }])
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(line.text), 3);
      }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)), _ctx.hasCerts ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
        key: 3,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["column fwum-targets__cert", `is-${row.certLevel}`])
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.cert), 3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 10, _hoisted_124), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.splitOf(row) || [], (side, n) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", {
          key: `${row.key}-${side.key}`,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-subrow", {
            'fwum-subrow--last': n === (_ctx.splitOf(row) || []).length - 1
          }])
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", _hoisted_140, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", _hoisted_141, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.label) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(side.tooLarge ? '' : ', '), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(side.tooLarge ? '' : _ctx.sideName(side)), 1), _ctx.markerUnderSide(row) && side.key === 'outside' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", _hoisted_142, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiHintSourceBlockedMarker')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), !_ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
          key: 0,
          class: "column fwum-targets__text",
          title: _ctx.responseTitle(row)
        }, [_ctx.hasWords(side) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
          key: 0,
          class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-line", _ctx.failureTone(side, row)])
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.keepHyphens(_ctx.sideWords(side))), 3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, _hoisted_143)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasUptime ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", _hoisted_144, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.subUptime(side)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasCerts ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", _hoisted_145)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2);
      }), 128))], 64);
    }), 128))]);
  }), 128))], 2))])) : !_ctx.isPage && _ctx.widgetGroup ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 6
  }, [!_ctx.widgetGroup.rows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_146, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.widgetGroup.note) + " ", 1), _ctx.canAddAddress ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "btn btn-outline fwum-icon-button",
    onClick: _cache[11] || (_cache[11] = $event => _ctx.openPanel(''))
  }, [_hoisted_147, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(" " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiEditTargets')), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_TargetList, {
    key: 1,
    rows: _ctx.widgetRows,
    "show-cert": !_ctx.widgetGroup.cert,
    outside: _ctx.widgetGroup.outside,
    stopped: !_ctx.outside,
    "by-uptime": !_ctx.todaySelected,
    widget: "",
    onEdit: _ctx.openPanel,
    "switch-error": _ctx.switchError,
    onSwitch: _ctx.switchToHttps
  }, null, 8, ["rows", "show-cert", "outside", "stopped", "by-uptime", "onEdit", "switch-error", "onSwitch"])), _ctx.widgetGroup.rows.length && _ctx.widgetBlocked ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_SourceBlockedNote, {
    key: 2,
    class: "fwum-note",
    note: _ctx.widgetBlocked,
    "with-action": false,
    href: _ctx.config.embedded || _ctx.widgetDown || _ctx.containerNote ? '' : _ctx.todayPageUrl
  }, null, 8, ["note", "href"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.outsidePaused ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_148, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.outsidePausedText) + " ", 1), _ctx.config.external && _ctx.config.external.settingsUrl ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
    key: 0,
    href: _ctx.config.external.settingsUrl
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOutsideSettings')), 9, _hoisted_149)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.notCheckableCount && !_ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_150, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", _hoisted_151, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.notCheckableText) + " ", 1), _ctx.whyAvailable ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 0,
    type: "button",
    class: "fwum-link-button",
    "aria-expanded": _ctx.whyOpen ? 'true' : 'false',
    "aria-controls": `${_ctx.uid}-why`,
    onClick: _cache[12] || (_cache[12] = $event => _ctx.whyOpen = !_ctx.whyOpen)
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiWhy')), 9, _hoisted_152)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.notCheckableExplained && _ctx.config.isSuperUser && !_ctx.config.embedded && !_ctx.config.allowPrivate ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
    key: 1,
    href: _ctx.settingsUrl
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAllowPrivate')), 9, _hoisted_153)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.whyAvailable ? Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])((Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
    key: 0,
    id: `${_ctx.uid}-why`,
    class: "fwum-note fwum-nc__why"
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.whyText), 9, _hoisted_154)), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vShow"], _ctx.whyOpen]]) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.config.internetOff && !_ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_155, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", _hoisted_156, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.serverConfigShown ? 'FeinwerkUptimeMonitor_UiInternetOff' : 'FeinwerkUptimeMonitor_UiInternetOffNeutral')), 1), _ctx.serverHintsShown ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", _hoisted_157, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdminInternetOffHint')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_CopyChip, {
    class: "fwum-chip",
    line: _ctx.internetLine
  }, null, 8, ["line"])], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.phpDisabledShown.length && !_ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", _hoisted_158, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", _hoisted_159, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdminPhpDisabled', _ctx.phpDisabledShown.join(', '))), 1), _ctx.serverHintsShown ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_160, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.curlMissing ? 'FeinwerkUptimeMonitor_UiAdminCurlMissingHint' : 'FeinwerkUptimeMonitor_UiAdminPhpDisabledHint')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.containerNote ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_161, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.containerNote) + " ", 1), !_ctx.config.embedded && !_ctx.widgetDown ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
    key: 0,
    href: _ctx.todayPageUrl
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOpenPage')), 9, _hoisted_162)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.isPage && _ctx.widgetDown && !_ctx.config.embedded ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", _hoisted_163, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    href: _ctx.todayPageUrl
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOpenPage')), 9, _hoisted_164)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.isPage && !(_ctx.unmeasured && !_ctx.outageList.length) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_OutageList, {
    key: 13,
    outside: _ctx.showOutside,
    outages: _ctx.shownOutages,
    names: _ctx.names,
    past: !!_ctx.past,
    language: _ctx.config.language,
    timezone: _ctx.config.timezone || '',
    total: _ctx.outageList.length,
    "total-is-minimum": _ctx.incidentsMore,
    "day-link": _ctx.outageDayLink,
    "can-show-more": _ctx.canShowMore,
    "loading-more": _ctx.loadingMore,
    "more-error": _ctx.moreError,
    narrow: _ctx.narrow,
    "not-measured": !_ctx.measuredShares.length,
    "pro-url": _ctx.proUrl,
    "pro-trial": _ctx.config.proTrial,
    "offers-clear": _ctx.serverHintsShown,
    "after-lost-clear": _ctx.afterLostClear,
    onMore: _ctx.showMoreOutages,
    onCleared: _ctx.onOutageCleared,
    onGone: _ctx.onOutageGone,
    onLeft: _ctx.onOutageLeft
  }, null, 8, ["outside", "outages", "names", "past", "language", "timezone", "total", "total-is-minimum", "day-link", "can-show-more", "loading-more", "more-error", "narrow", "not-measured", "pro-url", "pro-trial", "offers-clear", "after-lost-clear", "onMore", "onCleared", "onGone", "onLeft"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)), _ctx.config.feedback ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_FeedbackBar, {
    key: 2,
    "id-site": _ctx.config.idSite,
    topic: "page",
    question: _ctx.translate('FeinwerkUptimeMonitor_FeedbackQuestion_page'),
    feedback: _ctx.config.feedback
  }, null, 8, ["id-site", "question", "feedback"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_PromoLine, {
    promo: _ctx.proShown ? null : _ctx.config.promo,
    "dismiss-label": _ctx.translate('FeinwerkUptimeMonitor_PromoDismiss')
  }, null, 8, ["promo", "dismiss-label"]), _ctx.panelOpen ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_TargetPanel, {
    key: 3,
    "id-site": _ctx.config.idSite,
    "site-name": _ctx.config.siteName || '',
    notice: _ctx.panelNotice,
    edit: _ctx.panelEdit,
    found: _ctx.firstFound,
    checks: _ctx.canCheck,
    onClose: _ctx.onPanelClose
  }, null, 8, ["id-site", "site-name", "notice", "edit", "found", "checks", "onClose"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)), _ctx.cardHere && _ctx.config.promoCard ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_PromoCard, {
    key: 3,
    card: _ctx.config.promoCard,
    "dismiss-label": _ctx.translate('FeinwerkUptimeMonitor_PromoDismiss')
  }, null, 8, ["card", "dismiss-label"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 10, _hoisted_1);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/UptimePage.vue?vue&type=template&id=5398bcaa

// EXTERNAL MODULE: external "CoreHome"
var external_CoreHome_ = __webpack_require__("19dc");

// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/timeLimit.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * the longest a check run is waited for (ms; it takes 25 seconds), and when a screen says that its
 * data take long: these still count whenever they come
 */
const ANSWER_LIMIT = 60000;
/**
 * the longest a screen waits for an answer it can do without (ms): the request that goes first
 * (api.ts outsideFirst) and what is asked once more for new results, where a later answer still
 * counts, and the last one (outsideNow)
 */
const SHORT_LIMIT = 5000;
/**
 * The failure of a request that was not answered within ANSWER_LIMIT. Its message is empty: a
 * request that did not go through (errorText); the server may have done it all the same
 */
const NO_ANSWER = new Error('');
/**
 * The request's answer, or NO_ANSWER after the limit: Matomo's AjaxHelper neither resolves nor
 * rejects a request whose connection was lost or that Matomo aborted, so whoever waits for one
 * alone would wait for good.
 */
function withinLimit(request, limit = ANSWER_LIMIT) {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(NO_ANSWER), limit);
    request.then(resolve, reject).finally(() => window.clearTimeout(timer));
  });
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/api.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */


const MODULE = 'FeinwerkUptimeMonitor';
/** the API's limit of getIncidents: recentIncidents asks for all it gives */
const RECENT_LIMIT = 1000;
/**
 * Identical reads at the same time (the widgets side by side on a dashboard, the page and its
 * widget) share one request until it is answered; a change (post) ends the sharing, so a read after
 * it never gets an answer from before it. Nor may a read wait for a request that is never answered
 * (timeLimit.ts): the sharing also ends with Matomo's event for another date or menu item, right
 * after which it aborts every request that runs, and after ANSWER_LIMIT (a lost connection)
 */
const inFlight = new Map();
/**
 * while the latest results from outside arrived not longer ago than this (ms), nothing new is
 * fetched: the plugin that delivers them asks its service at most every five minutes, also after
 * a try that brought none
 */
const NEW_ENOUGH = 240000;
let fetching = null;
/** the latest results from outside (ms, resultsTime) that a screen was made with */
let newestMade = 0;
external_CoreHome_["Matomo"].on('matomoPageChange', () => {
  inFlight.clear();
  if (fetching && !fetching.over) {
    fetching = null;
  }
});
/** When the latest results from outside had arrived that this answer knows (ms); 0: none count */
function resultsTime(status) {
  return status && Date.parse(status.outsideResultsAt || '') || 0;
}
/** whether nothing newer is fetched yet; abs: a clock that runs behind the server's says nothing */
function newEnough(arrived) {
  return Math.abs(Date.now() - arrived) < NEW_ENOUGH;
}
/** each caller gets its own copy: a screen may change what it got */
function copy(value) {
  return value === undefined ? value : JSON.parse(JSON.stringify(value));
}
/**
 * Every read goes through here. All rows: over HTTP Matomo cuts a plain list at 100 rows ([General]
 * API_datatable_default_limit) unless the request names filter_limit, so a year of days, more than
 * 100 websites or more than 100 outages would come in part. A method's own bounds (the limit of
 * getIncidents) stay as they are. share false: a request of its own, never the answer of one that
 * is already under way.
 */
function read(method, params, options = {}, share = true) {
  const request = Object.assign({
    method: `${MODULE}.${method}`,
    filter_limit: -1
  }, params);
  const key = JSON.stringify([request, options.createErrorNotification !== false]);
  let shared = share ? inFlight.get(key) : undefined;
  if (!shared) {
    const started = external_CoreHome_["AjaxHelper"].fetch(request, options);
    shared = started;
    if (share) {
      inFlight.set(key, started);
    }
    const forget = () => {
      if (inFlight.get(key) === started) {
        inFlight.delete(key);
      }
    };
    started.then(forget, forget);
    window.setTimeout(forget, ANSWER_LIMIT);
  }
  return shared.then(value => copy(value));
}
/** A failing read leaves the page as it is or shows its error in place: no toast. */
function getQuietly(method, params) {
  return read(method, params, {
    createErrorNotification: false
  });
}
/** A failing read shows Matomo's toast. */
function get(method, params) {
  return read(method, params);
}
/** Changes report their error in place (panel, Check now): no second toast by Matomo. */
function send(method, params) {
  inFlight.clear();
  return external_CoreHome_["AjaxHelper"].fetch({
    method: `${MODULE}.${method}`
  }, {
    postParams: params,
    createErrorNotification: false
  }).finally(() => inFlight.clear());
}
/** A change whose answer never comes fails after ANSWER_LIMIT: its button is there again. */
function post(method, params) {
  return withinLimit(send(method, params));
}
const api = {
  /**
   * Asking for the status makes the plugin that delivers results from outside fetch new ones, and
   * whatever is asked beside it, by any screen of the browser page, is answered without them. So
   * one request for the status goes first, for all of them. first: what to wait for before asking,
   * null while the results are new enough; it gives when the latest had arrived (resultsTime), null
   * without an answer within a few seconds. later: when newer ones arrived after all, because that
   * answer took longer, or because it brought nothing new, as while another request fetches them
   * (the cron, a widget in a frame of its own): then one more question a few seconds later. Neither
   * ever resolves once Matomo aborted its request.
   */
  outsideFirst(idSite) {
    if (!fetching || Date.now() >= fetching.until) {
      const ask = () => api.statusQuietly(idSite).then(resultsTime);
      const answer = ask();
      const mine = {
        first: Promise.resolve(null),
        later: Promise.resolve(0),
        over: false,
        until: Infinity
      };
      mine.first = new Promise(resolve => {
        const goOn = arrived => {
          if (fetching === mine) {
            mine.until = arrived && newEnough(arrived) ? arrived + NEW_ENOUGH : Date.now() + NEW_ENOUGH;
            resolve(arrived);
          }
        };
        withinLimit(answer, SHORT_LIMIT).then(goOn, () => goOn(null));
      });
      mine.later = answer.then(arrived => newEnough(arrived) ? arrived : new Promise((resolve, reject) => {
        window.setTimeout(() => {
          if (fetching === mine) {
            ask().then(resolve, reject);
          }
        }, SHORT_LIMIT);
      })).catch(() => 0).then(arrived => {
        mine.over = true;
        return arrived;
      });
      fetching = mine;
    }
    return {
      first: fetching.over ? null : fetching.first,
      later: fetching.later
    };
  },
  /**
   * When the latest results from outside arrived by now; not asked while known are new enough.
   * known without an answer within a few seconds: a screen that has all its data waits for this
   */
  outsideNow(idSite, known) {
    return newEnough(known) ? Promise.resolve(known) : withinLimit(api.statusQuietly(idSite), SHORT_LIMIT).then(resultsTime).catch(() => known);
  },
  /**
   * What is read from now on joins no request that runs already: those may have been aborted, or
   * sent before new results from outside arrived
   */
  askAnew() {
    inFlight.clear();
  },
  /**
   * A new screen, made with the results from outside of this time: with newer ones than any screen
   * before it (a widget loaded again by its icon), requests that still run may be from before them
   */
  screenMade(arrived) {
    if (arrived > newestMade) {
      newestMade = arrived;
      api.askAnew();
    }
  },
  status(idSite) {
    return get('getStatus', {
      idSite
    });
  },
  /** timezoneOf: for idSite 0 next to a website, the website whose day the period follows */
  uptime(idSite, period, timezoneOf = 0) {
    return get('getUptime', Object.assign(Object.assign({
      idSite
    }, period), {}, {
      timezoneOf
    }));
  },
  /** grain timeline: the values of the period's strip cells (hours, or days); else the default */
  responseTimes(idSite, period, targetKey, timezoneOf = 0, grain = '') {
    return get('getResponseTimes', Object.assign(Object.assign({
      idSite
    }, period), {}, {
      targetKey,
      timezoneOf
    }, grain ? {
      grain
    } : {}));
  },
  /**
   * From both sides. limit: 1 to 1000 per request; the page asks for more with "Show more"
   */
  incidents(idSite, period, timezoneOf = 0, limit = 100) {
    return get('getIncidents', Object.assign(Object.assign({
      idSite
    }, period), {}, {
      limit,
      timezoneOf,
      source: 'all'
    }));
  },
  /**
   * The outages still open now from the Matomo server ("since when" in the answer line), whatever
   * period is viewed; with results from outside recentIncidents has them
   */
  openIncidents(idSite, timezoneOf = 0) {
    return getQuietly('getIncidents', {
      idSite,
      period: 'day',
      date: 'today',
      state: 'open',
      limit: 100,
      timezoneOf,
      source: 'local'
    });
  },
  /**
   * The outages open now or ended since yesterday (the website's days), from both sides, for the
   * one-sided rule (sides.ts aloneDown): an outage the other side closed after a failing check from
   * before midnight still counts. Newest start first, so a list cut at the limit may leave out an
   * old open outage (the page then counts them as not known).
   */
  recentIncidents(idSite, timezoneOf = 0) {
    return getQuietly('getIncidents', {
      idSite,
      period: 'range',
      date: 'last2',
      state: 'all',
      limit: RECENT_LIMIT,
      timezoneOf,
      source: 'all'
    });
  },
  /**
   * The hour strip: one cell per hour (a day) or per day, checked from the Matomo server (source
   * local) or from outside (external, where another plugin added such results). group matomo:
   * Matomo's addresses and the website's containers; website: the website without its
   * containers. A failing strip leaves the page as it is: no toast.
   */
  timeline(idSite, period, group, source = 'local') {
    return getQuietly('getTimeline', Object.assign(Object.assign({
      idSite
    }, period), {}, {
      source,
      group
    }));
  },
  targets(idSite) {
    // the panel shows its own error and a Try again
    return getQuietly('getTargets', {
      idSite
    });
  },
  overview() {
    // the admin page shows its own error block with the API's message and a Try again
    return getQuietly('getSitesOverview', {});
  },
  addTarget(idSite, kind, url) {
    return post('addTarget', {
      idSite,
      kind,
      url
    });
  },
  updateTarget(idSite, targetKey, url, enabled) {
    return post('updateTarget', {
      idSite,
      targetKey,
      url,
      enabled
    });
  },
  deleteTarget(idSite, targetKey) {
    return post('deleteTarget', {
      idSite,
      targetKey
    });
  },
  /**
   * getStatus without a toast: whether a check that runs has brought results by now, or whether
   * results from outside came meanwhile. A request of its own each time: one whose connection was
   * lost never answers, nor would a shared one
   */
  statusQuietly(idSite) {
    return read('getStatus', {
      idSite
    }, {
      createErrorNotification: false
    }, false);
  },
  /**
   * the login host of single sign-on: saved, and Matomo's own addresses checked at once. Without
   * the limit, as checkNow: who waits for it sets one, and an answer after that counts as well
   */
  setLoginHost(host) {
    return send('setLoginHost', {
      host
    });
  },
  /**
   * counts the outage setLoginHost named as reachable; locked: another run goes, no change. Without
   * the limit, as setLoginHost
   */
  clearLoginHostOutage(idIncident) {
    return send('clearLoginHostOutage', {
      idIncident
    });
  },
  /** without the limit: a check may take longer, so who waits for it sets one (withinLimit) */
  checkNow(idSite) {
    return send('checkNow', {
      idSite
    });
  }
};
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/format.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * Numbers, durations and times in the page language (admin pages leave piwik.language unset). A
 * browser that does not know it takes the next one, never its own: Bokmål for Nynorsk, else English
 * (Basque in Chrome), as texts that are missing.
 */
function locale(language) {
  if (language === '') {
    return undefined;
  }
  return language === 'nn' ? ['nn', 'nb', 'en'] : [language, 'en'];
}
/** "a, b" with the comma of the texts' language, without the parts that are empty */
function joined(...parts) {
  return parts.filter(part => part !== '').reduce((text, part) => text === '' ? part : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiComma', text, part), '');
}
/** "a (b)" with the brackets of the texts' language */
function withNote(text, note) {
  return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiBrackets', text, note);
}
/**
 * The same marks alone (", ", "; ", "(", ")"), where a template sets links between them; the
 * semicolon stands as the colon does (French puts a no-break space before both)
 */
function marks() {
  const [open, close = ''] = withNote('', '\u0001').split('\u0001');
  return {
    comma: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiComma', '', ''),
    semicolon: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAnswerGroup', '', '').replace(':', ';').replace('\uff1a', '\uff1b'),
    open: open.trim(),
    close: close.trim()
  };
}
/** "A, B and C" in the page language (Intl.ListFormat), else joined with commas */
function listOf(items, language) {
  const {
    ListFormat
  } = Intl;
  try {
    if (ListFormat) {
      return new ListFormat(locale(language), {
        style: 'long',
        type: 'conjunction'
      }).format(items);
    }
  } catch (e) {
    // an unknown language: the commas below
  }
  return items.join(', ');
}
/**
 * The pieces of "A, B and C" in the page language: each element with its index in items (to
 * make it a link), the words between with index -1; else commas
 */
function listParts(items, language) {
  const {
    ListFormat
  } = Intl;
  try {
    const formatter = ListFormat ? new ListFormat(locale(language), {
      style: 'long',
      type: 'conjunction'
    }) : null;
    if (formatter && typeof formatter.formatToParts === 'function') {
      let next = 0;
      return formatter.formatToParts(items).map(part => {
        if (part.type !== 'element') {
          return {
            index: -1,
            text: part.value
          };
        }
        next += 1;
        return {
          index: next - 1,
          text: part.value
        };
      });
    }
  } catch (e) {
    // an unknown language: the commas below
  }
  const out = [];
  items.forEach((item, index) => {
    if (index > 0) {
      out.push({
        index: -1,
        text: ', '
      });
    }
    out.push({
      index,
      text: item
    });
  });
  return out;
}
function percent(value, language, digits = 2) {
  if (value === null) {
    return '';
  }
  const shown = value >= 99.995 && value < 100 ? 99.99 : value;
  return new Intl.NumberFormat(locale(language), {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: shown === 100 || shown === 0 ? 0 : digits
  }).format(shown / 100);
}
/**
 * A measured share in whole percent; a little that would round to 0 reads "< 1 %", so that a
 * measured period never looks unmeasured.
 */
function sharePercent(value, language) {
  return value > 0 && value < 0.5 ? `<\u00a0${percent(1, language, 0)}` : percent(value, language, 0);
}
function wholeNumber(value, language) {
  return new Intl.NumberFormat(locale(language)).format(value);
}
/** "24", or "24 to 25" where two strips differ */
function countOf(count, most, language) {
  return most > count ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCountRange', wholeNumber(count, language), wholeNumber(most, language)) : wholeNumber(count, language);
}
/**
 * A number stays with its unit: a no-break space after a digit ("30 min", "1 h 30 min" breaks only
 * between the units, "4 MB")
 */
function keepUnits(text) {
  return text.replace(/(\d) (?=\S)/g, '$1\u00a0');
}
/** "1 check", "1,440 checks", "24 to 25 checks", each number on one line with its word */
function checkCount(count, language, most = count) {
  return keepUnits(most === 1 && count === 1 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckCountOne') : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckCountMany', countOf(count, most, language)));
}
/** "24 checks, about one per hour" */
function checksHourly(count, language, most = count) {
  return keepUnits(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiChecksHourly', countOf(count, most, language)));
}
/**
 * A bracket stays whole: its spaces no-break ("(over 4 MB)", "(1 of 2)")
 */
function keepBrackets(text) {
  return text.replace(/[(\uff08][^)\uff09]*[)\uff09]/g, part => part.replace(/ /g, '\u00a0'));
}
/**
 * The parts of a list of values stay whole ("95 % up to 90 ms"): its spaces no-break, but those
 * after a comma or a colon
 */
function keepParts(text) {
  return text.replace(/([,:]?) /g, (found, mark) => mark ? found : '\u00a0');
}
/** from here on a time reads in seconds: "24.8 s", not "24,800 ms" (in German "24.800 ms") */
const LONG_MS = 10000;
function milliseconds(value, language) {
  if (value === null) {
    return '';
  }
  const long = value >= LONG_MS;
  return `${new Intl.NumberFormat(locale(language), {
    maximumFractionDigits: 1
  }).format(long ? value / 1000 : value)}\u00a0${long ? 's' : 'ms'}`;
}
/**
 * One formatter for each language and set of options: building one takes a hundred times as long as
 * using it, and the texts of a day's bars alone (hourSpan) ask for hundreds.
 */
const formatters = new Map();
function dateFormat(language, options) {
  const key = `${language}|${JSON.stringify(options)}`;
  let found = formatters.get(key);
  if (!found) {
    found = new Intl.DateTimeFormat(locale(language), options);
    formatters.set(key, found);
  }
  return found;
}
/**
 * A timezone for Intl: IANA names as they are; Matomo's fixed offsets ("UTC+2", "UTC-5.5") as
 * minutes, which Intl cannot read; anything unknown as the browser's zone.
 */
function zoneOf(timezone = '') {
  const fixed = /^UTC([+-])(\d+(?:\.\d+)?)$/.exec(timezone);
  if (fixed) {
    const minutes = Math.round(parseFloat(fixed[2]) * 60) * (fixed[1] === '-' ? -1 : 1);
    return {
      offsetMinutes: minutes,
      label: timezone
    };
  }
  if (timezone === '') {
    return {};
  }
  try {
    dateFormat('en', {
      timeZone: timezone
    });
    return {
      name: timezone
    };
  } catch (e) {
    return {};
  }
}
/** A time in the page language and the website's timezone (a fixed offset: shifted UTC). */
function formatIn(iso, language, timezone, options, withLabel = false) {
  const zone = zoneOf(timezone);
  if (zone.offsetMinutes !== undefined) {
    const shifted = new Date(new Date(iso).getTime() + zone.offsetMinutes * 60000);
    const text = dateFormat(language, Object.assign(Object.assign({}, options), {}, {
      timeZone: 'UTC'
    })).format(shifted);
    return withLabel ? `${text} ${zone.label}` : text;
  }
  const zoned = zone.name ? Object.assign(Object.assign({}, options), {}, {
    timeZone: zone.name
  }) : options;
  return dateFormat(language, zoned).format(new Date(iso));
}
/** Date and time in the website's timezone (like Matomo's reports). */
function dateTime(iso, language, timezone = '') {
  return formatIn(iso, language, timezone, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }, true);
}
/**
 * The time of day ("14:00", "2:00 PM") in the website's timezone, for the hour strip and the
 * answer line: the same short form as the times of the outage table.
 */
function hourOf(iso, language, timezone = '') {
  return formatIn(iso, language, timezone, {
    timeStyle: 'short'
  });
}
/** the hour of day (0 to 23) of a time in a timezone */
function hourNumberOf(iso, timezone = '') {
  return parseInt(formatIn(iso, 'en-GB', timezone, {
    hour: '2-digit',
    minute: '2-digit'
  }), 10);
}
/**
 * The zone's short name at a time ("GMT+2", "EDT", "MESZ" in the page language): tells the hour
 * that repeats on a fall-back day apart. A fixed offset, which repeats no hour, by its label
 * ("UTC+2"); '' when the browser names none.
 */
function zoneNameOf(iso, language, timezone = '') {
  const zone = zoneOf(timezone);
  if (zone.offsetMinutes !== undefined) {
    return zone.label || '';
  }
  const parts = dateFormat(language, Object.assign({
    hour: 'numeric',
    timeZoneName: 'short'
  }, zone.name ? {
    timeZone: zone.name
  } : {})).formatToParts(new Date(iso));
  const name = parts.find(part => part.type === 'timeZoneName');
  return name ? name.value : '';
}
/**
 * The hour from a moment on ("2:00 PM to 3:00 PM") in the website's timezone. A time of day that
 * comes twice around a clock change (of an hour, the half hour of Lord Howe Island or the two hours
 * of Antarctica/Troll) names its zone: "2:00 AM GMT+2 to 2:00 AM GMT+1".
 */
function hourSpan(start, language, timezone = '') {
  const iso = time => new Date(time).toISOString();
  const label = time => {
    const text = hourOf(iso(time), language, timezone);
    const twice = [-7200000, -3600000, -1800000, 1800000, 3600000, 7200000].some(shift => hourOf(iso(time + shift), language, timezone) === text);
    return twice ? `${text} ${zoneNameOf(iso(time), language, timezone)}`.trim() : text;
  };
  return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiTimeSpan', label(start), label(start + 3600000));
}
/** The day of a time ("Mar 14") in the website's timezone, for the strip of longer periods. */
function dayOf(iso, language, timezone = '') {
  return formatIn(iso, language, timezone, {
    month: 'short',
    day: 'numeric'
  });
}
/** The month of a time ("Mar", "Jan 2026") in a timezone, for the axis of a year. */
function monthOf(iso, language, timezone, withYear) {
  const year = withYear ? {
    year: 'numeric'
  } : {};
  return formatIn(iso, language, timezone, Object.assign({
    month: 'short'
  }, year));
}
/** the day of a moment in a timezone as YYYY-MM-DD */
function dayKey(iso, timezone = '') {
  return formatIn(iso, 'en-CA', timezone, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}
/**
 * From when to when, in the website's timezone: "Dec 22, 2026, 2:05 PM to 2:32 PM", over midnight
 * with both dates. Each date and each time stays whole on its line. zone: named at the end, as is a
 * fixed offset ("..., UTC").
 */
function timeSpan(start, end, language, timezone = '', zone = '') {
  const at = (iso, options) => keepParts(formatIn(iso, language, timezone, options));
  const day = {
    dateStyle: 'medium'
  };
  const time = {
    timeStyle: 'short'
  };
  const label = zone || zoneOf(timezone).label || '';
  const span = dayKey(start, timezone) === dayKey(end, timezone) ? joined(at(start, day), Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiTimeSpan', at(start, time), at(end, time))) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiDateSpan', at(start, Object.assign(Object.assign({}, day), time)), at(end, Object.assign(Object.assign({}, day), time)));
  return joined(span, label);
}
/**
 * A UTC day: "Nov 24", and "Nov 24 (UTC day)" where it is not the website's own day, because its
 * midnight is not the website's
 */
function utcDay(iso, language, timezone = '') {
  const day = dayOf(iso, language, 'UTC');
  const before = new Date(new Date(iso).getTime() - 1000).toISOString();
  return dayKey(before, timezone) === dayKey(iso, timezone) ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiUtcDay', day) : day;
}
/**
 * A time of today ("10:42") or else date and time, in the website's timezone: the start of an
 * outage in the answer line.
 */
function clockOrDate(iso, language, timezone = '', now = Date.now()) {
  const day = time => formatIn(time, 'en', timezone, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return day(iso) === day(new Date(now).toISOString()) ? hourOf(iso, language, timezone) : dateTime(iso, language, timezone);
}
/** the calendar day "YYYY-MM-DD" moved by whole days (no clock change can shift it) */
function shiftDay(day, days) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
/** calendarDay() in its parts */
function calendarParts(day, language, thisYear) {
  const [y, m, d] = day.split('-').map(Number);
  const options = {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  };
  if (String(y) !== thisYear) {
    options.year = 'numeric';
  }
  return dateFormat(language, options).formatToParts(new Date(Date.UTC(y, m - 1, d)));
}
/**
 * A calendar day "YYYY-MM-DD" as "Nov 24" in the page language, with the year when it is not
 * thisYear; read as UTC, so a timezone west of UTC never shows the day before.
 */
function calendarDay(day, language, thisYear) {
  return calendarParts(day, language, thisYear).map(part => part.value).join('');
}
/**
 * From one day to another ("YYYY-MM-DD"), a month both share said once: "24. bis 26. Nov.",
 * "Nov 24 to 26", "Nov 28 to Dec 3"; one day alone where it is the same one.
 */
function daySpan(from, to, language, thisYear) {
  const whole = day => calendarDay(day, language, thisYear);
  if (from >= to) {
    return whole(to);
  }
  let [start, end] = [whole(from), whole(to)];
  if (from.slice(0, 7) === to.slice(0, 7)) {
    const [first, last] = [from, to].map(day => calendarParts(day, language, thisYear));
    const at = type => last.findIndex(part => part.type === type);
    const text = parts => parts.map(part => part.value).join('');
    const day = at('day');
    if (day < at('month')) {
      // the words between day and month go ("24 de nov."), the stop of "24." stays; one between two
      // numbers belongs to the day where the month has one too ("26.11.", not "26.11")
      const between = last[day + 1].value;
      const own = between !== '.' || calendarDay(to, language, to.slice(0, 4)).endsWith('.');
      const stop = between.startsWith('.') && own ? '.' : '';
      start = `${first[day].value}${stop}`;
    } else {
      end = text(last.slice(day));
      // a year behind the day is at the end alone, one before it at the start
      start = at('year') > day ? text(first.slice(0, day + 1)) : start;
    }
  }
  return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiDateSpan', start, end);
}
/** languages whose word for "this minute" says something else: "within a minute" */
const MINUTE_AGO = ['ko', 'nl', 'pl'];
/** "3 minutes ago" in the page language; now: the screen's clock, so that it re-renders. */
function ago(iso, language, now = Date.now()) {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const format = new Intl.RelativeTimeFormat(locale(language), {
    numeric: 'auto'
  });
  if (Math.abs(seconds) < 3600) {
    const minutes = Math.round(seconds / 60);
    return format.format(minutes || (MINUTE_AGO.includes(language) ? -1 : 0), 'minute');
  }
  if (Math.abs(seconds) < 172800) {
    return format.format(Math.round(seconds / 3600), 'hour');
  }
  return format.format(Math.round(seconds / 86400), 'day');
}
/**
 * A registered source of results from outside that delivers none now: with when its latest results
 * arrived, where any did
 */
function pausedText(resultsAt, language, now) {
  return resultsAt ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutsidePausedSince', ago(resultsAt, language, now)) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutsidePaused');
}
/**
 * "12 min", "1 h 30 min", "3 days" (hours and minutes, no "1.5 h"), rounded to whole minutes first,
 * so that 59 min 50 s reads "1 h", never "60 min" or "1 h 60 min"
 */
function duration(seconds, language = '') {
  const number = n => new Intl.NumberFormat(locale(language)).format(n);
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) {
    return keepUnits(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMinutes', number(minutes)));
  }
  if (seconds < 172800) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return keepUnits(rest === 0 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiHours', number(hours)) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiHoursMinutes', number(hours), number(rest)));
  }
  return keepUnits(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiDays', number(Math.round(seconds / 86400))));
}
/**
 * An address in pieces that may wrap after ".", "/", "&", "=", "-" or "_" and before "?" (a <wbr>
 * after each piece): on a phone "www.outdoor-shop-demo.example" wraps between its parts, not inside
 * a word; the scheme's "https://" stays whole
 */
function breakParts(text) {
  const parts = text.replace(/([./&=_-])/g, '$1\u0001').replace(/\?/g, '\u0001?').split('\u0001').filter(p => p !== '');
  if (parts.length > 1 && /^[a-z][a-z0-9+]*:\/$/i.test(parts[0]) && parts[1] === '/') {
    parts.splice(0, 2, `${parts[0]}/`);
  }
  // "www." never stands alone on a line (also right after the scheme)
  const www = parts[0] && parts[0].endsWith('://') ? 1 : 0;
  if (parts.length > www + 1 && parts[www].toLowerCase() === 'www.') {
    parts.splice(www, 2, parts[www] + parts[www + 1]);
  }
  return parts;
}
/** "HTTP-Status 403" stays whole on a phone: non-breaking hyphens in a short state text */
function keepHyphens(text) {
  return text.replace(/-/g, '\u2011');
}
/**
 * The host (with a port other than the scheme's) and the path of an address as entered: an
 * international name in its own letters, as people type it, not in the ASCII form the browser's URL
 * gives; lower case, without user info, query and fragment.
 */
function addressParts(url) {
  const match = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)/i.exec(url.trim());
  if (!match) {
    return null;
  }
  const scheme = match[1].toLowerCase();
  let host = match[2].slice(match[2].lastIndexOf('@') + 1).toLowerCase();
  const port = /:(\d+)$/.exec(host);
  if (port && (scheme === 'https' && port[1] === '443' || scheme === 'http' && port[1] === '80')) {
    host = host.slice(0, -port[0].length);
  }
  return {
    host,
    path: match[3]
  };
}
function hostOf(url) {
  if (!url) {
    return '';
  }
  const parts = addressParts(url);
  return parts ? parts.host : url;
}
/** Host and path, so that two addresses on one host stay apart. */
function hostAndPath(url) {
  if (!url) {
    return '';
  }
  const parts = addressParts(url);
  if (!parts) {
    return url;
  }
  return parts.path === '' || parts.path === '/' ? parts.host : `${parts.host}${parts.path}`;
}
/**
 * An address's tooltip: the address as entered, and for an international name its ASCII form
 * (punycode), which the checks request and server logs show.
 */
function addressTitle(url, fallback) {
  if (!url) {
    return fallback;
  }
  let ascii = '';
  try {
    ascii = new URL(url).host;
  } catch (e) {
    return url;
  }
  return ascii !== '' && ascii !== hostOf(url) ? `${url} (${ascii})` : url;
}
function targetLabel(target) {
  if (target.kind === 'web') {
    return hostAndPath(target.url) || Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiKind_web');
  }
  if (target.kind === 'container') {
    return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiKind_container', target.targetKey.replace('ctr:', ''));
  }
  return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiKind_${target.kind}`);
}
/**
 * The names of a website's addresses by key. Where host and path are the same for several of them,
 * each with what tells them apart: its part from the "?" on, else (http beside https) the scheme
 */
function targetLabels(targets) {
  let names = targets.map(t => targetLabel(t));
  const same = name => names.filter(n => n === name).length > 1;
  [(name, url) => `${name}${(/\?[^#]*/.exec(url) || [''])[0]}`, (name, url) => `${url.trim().split('://')[0].toLowerCase()}://${name}`].forEach(longer => {
    names = names.map((name, i) => targets[i].kind === 'web' && same(name) ? longer(name, targets[i].url || '') : name);
  });
  const out = {};
  targets.forEach((t, i) => {
    out[t.targetKey] = names[i];
  });
  return out;
}
/**
 * Why an address was not reachable. The outside service names its causes itself: one that has no
 * text here yet reads as "unknown cause", since translate() answers a missing text with a sentence
 * for developers.
 */
function causeText(cause, detail) {
  if (!cause) {
    return '';
  }
  const key = `FeinwerkUptimeMonitor_Cause_${cause}`;
  const own = Object(external_CoreHome_["translateOrDefault"])(key);
  const text = own === key ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_Cause_unknown') : own;
  if (cause !== 'http_status' || !detail) {
    return text;
  }
  // "HTTP status 403" in one piece (no-break spaces and hyphens): it never wraps inside
  return `${text} ${detail.replace('HTTP ', '')}`.replace(/ /g, '\u00a0').replace(/-/g, '\u2011');
}
/**
 * The answer first: a reachable address wins over ones that cannot be checked from this server;
 * any outage is named, with how many of the addresses it hits, and red (down) from one on.
 */
function statusOf(c) {
  if (c.total === 0 && c.off > 0) {
    return {
      outcome: 'off',
      text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAllOff')
    };
  }
  if (c.down > 0 && c.up > 0) {
    return {
      outcome: 'down',
      text: c.down === 1 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPartlyDownOne', String(c.total)) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPartlyDownMany', String(c.down), String(c.total))
    };
  }
  if (c.down > 0) {
    return {
      outcome: 'down',
      text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotReachable')
    };
  }
  if (c.up > 0) {
    return {
      outcome: 'up',
      text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiReachable')
    };
  }
  if (c.stale > 0) {
    return {
      outcome: 'stale',
      text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNoRecentCheckShort')
    };
  }
  if (c.notCheckable > 0) {
    return {
      outcome: 'not_checkable',
      text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckable')
    };
  }
  return {
    outcome: 'none',
    text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotMeasuredYet')
  };
}
/**
 * statusOf naming the side of a one-sided failure: when every address counted down fails only from
 * the Matomo server while the outside reaches it, amber and "not reachable from the Matomo server"
 * (visitors still reach it; it stays down), the only amber; when every one fails only from
 * outside, "... from outside" in red. Else, and without results from outside (both counts 0),
 * statusOf.
 * side: FromServer or FromOutside when it names one (the admin page's container line names the same
 * side). While results from outside show (twoSided), "Not checkable from the Matomo server", the
 * server's name of the cells and status rows, instead of "from this server".
 *
 * @param fromServerOnly how many of the down ones only the Matomo server finds down (the latest
 *        result from outside reaches them, sides.ts aloneDown)
 * @param fromOutsideOnly how many of the down ones only the outside finds down
 * @param twoSided the screen shows results from outside
 */
function sidedStatusOf(c, fromServerOnly = 0, fromOutsideOnly = 0, twoSided = false) {
  const state = statusOf(c);
  if (twoSided && state.outcome === 'not_checkable') {
    return {
      outcome: state.outcome,
      text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableFromServer')
    };
  }
  if (state.outcome !== 'down') {
    return state;
  }
  let side = '';
  if (fromServerOnly >= c.down) {
    side = 'FromServer';
  } else if (fromOutsideOnly >= c.down) {
    side = 'FromOutside';
  } else {
    return state;
  }
  let text = Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiNotReachable${side}`);
  if (c.up > 0) {
    text = c.down === 1 ? Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiPartlyDownOne${side}`, String(c.total)) : Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiPartlyDownMany${side}`, String(c.down), String(c.total));
  }
  return {
    outcome: side === 'FromServer' ? 'partial' : state.outcome,
    text,
    side
  };
}
/** AjaxHelper's fixed English texts for a request that failed before the API answered. */
const TRANSPORT_ERRORS = ['Something went wrong', 'Request was possibly aborted', 'Rate Limit was exceed'];
/**
 * The API's own message of a failed request, as text (the API escapes its messages for XML: &amp;,
 * &quot;); '' when the request itself failed and the API said nothing. A detached textarea reads
 * its content as text: no element is made and no script runs
 */
function apiMessage(e) {
  const message = e instanceof Error ? e.message : String(e || '');
  if (message === '' || TRANSPORT_ERRORS.includes(message)) {
    return '';
  }
  const box = document.createElement('textarea');
  box.innerHTML = message;
  return box.value;
}
/**
 * The API refused a check because it ran within the last minute (checkNow): told by its text, in
 * the user's language as here, whatever number of seconds it names, as Matomo's requests pass on
 * nothing else of an error
 */
function checkedJustNow(e) {
  const mark = '\u0001';
  const [before, after = ''] = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_ErrorCheckNowTooSoon', mark).split(mark);
  const message = apiMessage(e);
  return message.length > before.length + after.length && message.startsWith(before) && message.endsWith(after);
}
/** A failed request: the API's own (translated) message as text, or ours when it failed. */
function errorText(e) {
  return apiMessage(e) || Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiRequestFailed');
}
/**
 * Why a click brought nothing whose answer was lost (NO_ANSWER), once its screen asked for the data
 * anew: they show that nothing was changed (false), or they did not come either (null), and nobody
 * knows whether it was
 */
function lostText(done) {
  return Object(external_CoreHome_["translate"])(done === null ? 'FeinwerkUptimeMonitor_UiLoadFailed' : 'FeinwerkUptimeMonitor_UiRequestFailed');
}
/**
 * A text that starts with a label ("Earlier today: 2 outages, 25 min in all"): what leads to the
 * words after it (the label with its colon or comma and spaces) and those words; without the label
 * at the start all of it is the words
 */
function splitAfter(text, label) {
  if (!label || !text.startsWith(label)) {
    return ['', text];
  }
  const words = text.slice(label.length).replace(/^[\s\u00a0\u202f:,\u060c\u3001\uff0c\uff1a]+/, '');
  return [text.slice(0, text.length - words.length), words];
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/stops.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * The full stop that ends a sentence this plugin puts together: "。" after a Japanese or Chinese
 * one. The sentence itself decides, not the page's language: a text that is not translated yet is
 * English there.
 */
function stopOf(sentence) {
  return /[\u3040-\u30ff\u3400-\u9fff]/.test(sentence) ? '\u3002' : '.';
}
/** the sentence with its full stop, unless it ends with a stop of its own ("16. Nov.") */
function withStop(text) {
  return /[.!?…\u3002\uff01\uff1f]$/.test(text) ? text : `${text}${stopOf(text)}`;
}
/** the sentence without its full stop, where another word follows in it */
function withoutStop(text) {
  return text.replace(/[.\u3002]$/, '');
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/links.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/** Visitors > Uptime of a website for today (the admin overview's links) */
function uptimePageToday(idSite) {
  const query = external_CoreHome_["MatomoUrl"].stringify({
    module: 'CoreHome',
    action: 'index',
    idSite,
    period: 'day',
    date: 'today'
  });
  const hash = external_CoreHome_["MatomoUrl"].stringify({
    idSite,
    period: 'day',
    date: 'today',
    category: 'General_Visitors',
    subcategory: 'FeinwerkUptimeMonitor_Uptime'
  });
  return `?${query}#?${hash}`;
}
/**
 * The cron row of Administration > Diagnostic > Uptime Monitor, below its list of websites: the id
 * and the hash of a link to it (Matomo's own form of an anchor, "#/id": it scrolls there when the
 * page is ready, AdminPage.vue again and with the focus once the list above it has loaded)
 */
const CRON_ROW = 'fwum-cron';
const CRON_HASH = `#/${CRON_ROW}`;
/**
 * The reset question of one of Matomo's own addresses set by hand on the same page: this hash
 * followed by the address's kind (tracker or js). The link "Use the setting again" under the
 * setting "Tracker address" leads there (SystemSettings::RESET_LINK builds the same address).
 */
const RESET_HASH = '#/fwum-reset-';
/**
 * The outage a click leads to on another date of Visitors > Uptime: Matomo builds the page anew for
 * every date, so it is kept here until a page has its data.
 */
let awaited = {
  idIncident: 0,
  date: ''
};
function awaitOutage(idIncident, date) {
  awaited = {
    idIncident,
    date
  };
}
/** the outage to show on the page of this day, once; 0: none, or the page shows another date */
function awaitedOutage(period) {
  const {
    idIncident,
    date
  } = awaited;
  awaited = {
    idIncident: 0,
    date: ''
  };
  return period.period === 'day' && period.date === date ? idIncident : 0;
}
/** the kind a hash of RESET_HASH names, '' for any other hash */
function resetKindOf(hash) {
  const kind = hash.indexOf(RESET_HASH) === 0 ? hash.slice(RESET_HASH.length) : '';
  return ['ui', 'tracker', 'js'].includes(kind) ? kind : '';
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/timeline.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/** more cells than two months of days: no gaps between them (a year on a phone: 0.8 px a cell) */
function isDense(cells) {
  return cells.length > 62;
}
/**
 * from this long a check stands for on average (seconds), the number of checks says more: between
 * a check every 20 and every 30 minutes, so neither rhythm changes its texts during the day
 */
const FEW_CHECKS = 1500;
/** "about one per hour": this many checks at least, and this long for each on average (seconds) */
const HOURLY_MIN = 4;
const HOURLY = [3000, 4800];
/** how long each check stood for on average, per address (seconds) */
function perCheck(measuredSeconds, targets, checks) {
  return measuredSeconds / Math.max(1, targets) / checks;
}
/**
 * Whether each check stood for nearly half an hour or more on average: "measured 100 % of the time"
 * then says little about how closely the address was watched, so the screens name the number of
 * checks. Not without a check of its own (0, or a number that is not known): only the check before
 * reached into it.
 */
function fewChecks(measuredSeconds, targets, checks) {
  return checks > 0 && perCheck(measuredSeconds, targets, checks) >= FEW_CHECKS;
}
/**
 * Whether these checks ran about once per hour; only for a period measured nearly whole: an address
 * added during it, or a gap, makes the average say nothing about the rhythm.
 */
function hourlyChecks(measuredSeconds, targets, checks) {
  const average = perCheck(measuredSeconds, targets, checks);
  return checks >= HOURLY_MIN && average >= HOURLY[0] && average <= HOURLY[1];
}
/**
 * Whether a cell is the running hour before its own check, where the hours before it had few: only
 * the check before reaches into it, so its share says nothing.
 */
function awaitsCheck(cells, i, grain, targets, now) {
  const cell = cells[i];
  if (grain !== 'hour' || cell.checks !== 0 || cell.measuredSeconds <= 0 || new Date(cell.time).getTime() + 3600000 <= now) {
    return false;
  }
  const before = cells.slice(0, i).reverse().find(c => !!c.checks);
  return !before || fewChecks(before.measuredSeconds, targets, before.checks || 0);
}
/** less than this (seconds) not measured after the very first check is no missed time */
const START_SLACK = 300;
/** a measured share is named below this (percent, compared rounded as shown) */
const MEASURED_SHOWN = 95;
function measuredVisible(measured) {
  return Math.round(measured) < MEASURED_SHOWN;
}
/**
 * The seconds of each strip cell up to now: up to the next cell's start (a day of 23 or 25 hours
 * on a clock change), the last one up to the API's end (the Sunday that ends a week of a clock
 * change), without it a whole hour or day; the running cell up to now, a future cell none.
 *
 * @param end the end of the last cell (getTimeline end, ISO); '' when not known
 */
function elapsedSeconds(cells, grain, now, end = '') {
  const nominal = (grain === 'hour' ? 3600 : 86400) * 1000;
  const starts = cells.map(c => new Date(c.time).getTime());
  const last = end ? new Date(end).getTime() : NaN;
  return cells.map((cell, i) => {
    if (cell.state === 'future') {
      return 0;
    }
    let stop = starts[i] + nominal;
    if (i + 1 < starts.length) {
      stop = starts[i + 1];
    } else if (Number.isFinite(last) && last > starts[i]) {
      stop = last;
    }
    return Math.max(0, (Math.min(stop, now) - starts[i]) / 1000);
  });
}
/**
 * One strip from two (the widgets show both sides in one): each cell sums the measured and
 * reachable seconds of both, as getTimeline with source=all does, and is up only when both found
 * every address up for all their measured time, down when neither did, partial between, none when
 * neither measured it; a future cell stays future. The cells of both have the same times (the same
 * period and group); a cell only one of them has is taken as it is.
 */
function combineTimelines(a, b) {
  const other = {};
  b.cells.forEach(cell => {
    other[cell.time] = cell;
  });
  const cells = a.cells.map(cell => {
    const twin = other[cell.time];
    if (!twin || cell.state === 'future') {
      return cell;
    }
    const measured = cell.measuredSeconds + twin.measuredSeconds;
    const up = cell.upSeconds + twin.upSeconds;
    let state = 'partial';
    if (measured <= 0) {
      state = 'none';
    } else if (up >= measured) {
      state = 'up';
    } else if (up <= 0) {
      state = 'down';
    }
    return {
      time: cell.time,
      measuredSeconds: measured,
      upSeconds: up,
      // the side that checked more often, as getTimeline with source=all
      checks: Math.max(cell.checks || 0, twin.checks || 0),
      state
    };
  });
  const firsts = [a.firstMeasured, b.firstMeasured].filter(t => !!t).sort();
  return {
    grain: a.grain,
    days: a.days,
    cells,
    end: a.end,
    firstMeasured: firsts.length ? firsts[0] : null
  };
}
/**
 * A group's uptime and measured share from its strip, so that the figures match the strip by
 * construction: uptime = reachable seconds / measured seconds of the cells up to now (null when
 * nothing was measured); measured share = measured seconds / seconds of the period up to now, both
 * over the addresses this server can check, as the strip's tooltip counts a cell (a cell sums the
 * measured seconds of every address of the group; one counts at most its own length).
 *
 * measured: the share since the measuring began, where that is inside the period (getTimeline
 * measuredSince): the time before the first check ever was not missed. checks: the checks of the
 * cells up to now; seconds: what they measured. start: when the measuring began (ms), 0 where it
 * was measured from the period's start on.
 *
 * @param targets the addresses that can be measured (not those this server cannot check)
 */
function stripTotals(timeline, now, targets = 1) {
  const start = timeline.measuredSince ? new Date(timeline.measuredSince).getTime() : 0;
  const lengths = elapsedSeconds(timeline.cells, timeline.grain, now, timeline.end || '');
  const count = Math.max(1, targets);
  let up = 0;
  let measured = 0;
  let coveredSince = 0;
  let since = 0;
  let checks = 0;
  timeline.cells.forEach((cell, i) => {
    if (cell.state === 'future') {
      return;
    }
    up += cell.upSeconds;
    measured += cell.measuredSeconds;
    checks += cell.checks || 0;
    // the part of the cell after the start
    const after = Math.max(0, Math.min(lengths[i], (new Date(cell.time).getTime() - start) / 1000 + lengths[i]));
    coveredSince += Math.min(cell.measuredSeconds, after * count);
    since += after * count;
  });
  // where the website's hours begin at half past, an hour of UTC lies in two cells, each with its
  // part of what was measured, also of the time before the start or after now: only the sum tells,
  // of each cell at most its whole length (more addresses than count do not fill another cell)
  if (timeline.cells.some(cell => new Date(cell.time).getTime() % 3600000 !== 0)) {
    const whole = elapsedSeconds(timeline.cells, timeline.grain, Infinity, timeline.end || '');
    coveredSince = Math.min(since, timeline.cells.reduce((sum, cell, i) => sum + Math.min(cell.measuredSeconds, whole[i] * count), 0));
  }
  const share = (part, all) => all > 0 ? Math.min(100, 100 * part / all) : 0;
  // right after the first check a few minutes are most of the time: the next check still to come, a
  // browser whose clock is not the server's
  const fresh = start > 0 && since - coveredSince < START_SLACK * count;
  return {
    uptime: measured > 0 ? 100 * Math.min(up, measured) / measured : null,
    measured: fresh ? 100 : share(coveredSince, since),
    checks,
    seconds: measured,
    start
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/tracker.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/** a point stands for a UTC hour or a UTC day */
const HOUR = 3600000;
const DAY = 86400000;
/** a value up to this many times the typical one (at least of TYPICAL_MIN ms) counts as usual */
const USUAL_FACTOR = 3;
const TYPICAL_MIN = 5;
/** from so many values on the typical one is their upper quartile, below their median */
const QUARTILE_FROM = 8;
/** the part of the height up to the highest usual median; the rest is the band above it */
const USUAL_SHARE = 70;
/** where a limit above the usual bars stands in the band above them, with room over it */
const LIMIT_AT = 0.7;
const lengthOf = grain => grain === 'hour' ? HOUR : DAY;
/** the points in the strip's cells, each in the one that holds its middle */
function place(timeline, points) {
  const half = lengthOf(timeline.grain) / 2;
  const starts = timeline.cells.map(cell => new Date(cell.time).getTime());
  const last = starts.length - 1;
  const end = timeline.end ? new Date(timeline.end).getTime() : starts[last] + 2 * half;
  const middles = points.map(point => ({
    point,
    at: new Date(point.time).getTime() + half
  }));
  return timeline.cells.map((cell, i) => {
    const stop = i < last ? starts[i + 1] : end;
    const found = cell.state === 'future' ? undefined : middles.find(({
      at
    }) => at >= starts[i] && at < stop);
    return found ? found.point : null;
  });
}
/**
 * The points in the strip's cells: each in the one cell that holds its middle (a UTC hour's 30th
 * minute, a UTC day's noon), as getResponseTimes picks them for the period. A median cannot be
 * split between two cells as the strip's seconds are, so in zones with half hours, and with days
 * that are not UTC days, a cell shows the whole UTC hour or day it holds most of. Without a value
 * (no request, only bulk requests) and after now a cell stays empty.
 */
function placePoints(timeline, points) {
  return place(timeline, points.filter(point => point.p50Ms !== null));
}
/**
 * The cells in which every check failed: checks, no value, and what they measured was not all up.
 * Checks that could not be made (not checkable) measure nothing: such a cell was not measured, also
 * when the last check before it, which counts up to the next one, reaches into it.
 */
function placeFailed(timeline, points) {
  return place(timeline, points.filter(point => point.p50Ms === null && point.samples > 0 && point.uptimePercent !== null && point.uptimePercent < 100)).map(point => point !== null);
}
/** the start of the UTC hour or day a cell shows, also an empty one; null: it holds no middle */
function pointStart(start, stop, grain) {
  const length = lengthOf(grain);
  const first = Math.ceil((start - length / 2) / length) * length;
  return first + length / 2 < stop ? first : null;
}
/** a percentile (nearest rank, as the server's UptimeMath::percentile) */
function percentileOf(values, percent) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.ceil(sorted.length * percent / 100) - 1] : null;
}
function medianOf(values) {
  return percentileOf(values, 50);
}
/**
 * The highest of the values that are at most USUAL_FACTOR times the typical one. The typical one is
 * the upper quartile, so a slowdown of more than a quarter of the hours is usual, its bars show how
 * slow, and only outliers are broken. Of a few values the upper quartile is the highest one or
 * nearly so, and one slow hour would flatten the others: there it stays the median.
 */
function highestUsual(values) {
  const typical = percentileOf(values, values.length < QUARTILE_FROM ? 50 : 75) || 0;
  const limit = USUAL_FACTOR * Math.max(typical, TYPICAL_MIN);
  return Math.max(0, ...values.filter(ms => ms <= limit));
}
function scaleOf(points, limit = null) {
  const medians = points.map(point => point.p50Ms || 0);
  const marks = points.map(point => point.p95Ms || 0);
  const top = Math.max(1, highestUsual(medians));
  const line = limit === null || limit <= top ? 0 : top * (limit / top) ** (1 / LIMIT_AT);
  return {
    top,
    cap: Math.max(top, highestUsual(marks), line),
    share: line || [...medians, ...marks].some(ms => ms > top) ? USUAL_SHARE : 100
  };
}
/** the height of a value in percent */
function heightOf(ms, {
  top,
  cap,
  share
}) {
  if (ms <= top) {
    return share * ms / top;
  }
  return ms >= cap ? 100 : share + (100 - share) * Math.log(ms / top) / Math.log(cap / top);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/hints.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */


/**
 * What the owner of an address that can be reached should know (the notes https_only, ipv4_tls,
 * ipv4_connect, ipv6_tls and ipv6_connect of getStatus): a quiet line under the address, no
 * warning: what it means first, then the cause. Null without such a note and for a result that no
 * longer counts.
 */
function hintOf(state) {
  if (!state || state.stale || state.outcome !== 'up' || !state.note) {
    return null;
  }
  if (state.note === 'https_only') {
    return {
      text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiHintHttpsOnly'),
      change: true
    };
  }
  const broken = /^ipv([46])_(tls|connect)$/.exec(state.note);
  if (!broken) {
    return null;
  }
  return {
    text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiHintAddress', `IPv${broken[1]}`, Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${broken[2] === 'tls' ? 'Cause_tls' : 'UiHintAddressNoAnswer'}`)),
    change: false
  };
}
/**
 * The outside's side of an address that is up with the note source_blocked: only the second address
 * of the outside service reached it, so something seems to block its first one. Which firewall to
 * look at (matomo: one of Matomo's own addresses), '' without that note and for a result that no
 * longer counts.
 */
function blockedOf(state, matomo) {
  if (!state || state.stale || state.outcome !== 'up' || state.note !== 'source_blocked') {
    return '';
  }
  return matomo ? 'matomo' : 'site';
}
/**
 * The note of a group whose addresses have these kinds (one per address with blockedOf()), null
 * for none. addresses: the service's first source addresses (empty when the source does not name
 * them), joined in the page language.
 */
function blockedNoteOf(kinds, addresses, language = '') {
  const count = kinds.filter(kind => kind !== '').length;
  if (!count) {
    return null;
  }
  // which firewall: Matomo's, the website's, or both in one sentence
  let suffix = '';
  if (kinds.includes('matomo')) {
    suffix = kinds.includes('site') ? 'Both' : 'Matomo';
  }
  let line;
  if (!addresses.length) {
    line = {
      parts: [{
        text: Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiHintSourceBlockedCause${suffix}`),
        address: ''
      }],
      copy: []
    };
  } else {
    // the sentence around one marker, the addresses as a list in the page language in its place
    const [before, after = ''] = Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiHintSourceBlockedAllow${suffix}`, '\u0001').split('\u0001');
    const parts = [{
      text: before,
      address: ''
    }];
    listParts(addresses, language).forEach(part => {
      parts.push(part.index < 0 ? {
        text: part.text,
        address: ''
      } : {
        text: '',
        address: addresses[part.index]
      });
    });
    parts.push({
      text: after,
      address: ''
    });
    line = {
      parts: parts.filter(part => part.text !== '' || part.address !== ''),
      copy: addresses
    };
  }
  return {
    text: count === 1 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiHintSourceBlockedOne') : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiHintSourceBlockedMany', String(count)),
    lines: [line]
  };
}
/** "1 hint", "3 hints" */
function hintCount(count) {
  return count === 1 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNowHintOne') : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNowHintMany', String(count));
}
/** The same address with https, as the check asked it: the default ports on both sides. */
function httpsOf(url) {
  return url.replace(/^http:\/\/([^/?#]*?)(?::80)?(?=[/?#]|$)/i, 'https://$1');
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/sides.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * The two sides of an address while another plugin adds results checked from outside, in one place
 * for the uptime page's table, the narrow list, the widgets, the answer lines and the admin
 * overview.
 *
 * - Truth, as the API counts it: down when either side finds it down, else reachable when either
 *   reaches it, not checkable only when no side can check it; an outside that cannot check the
 *   address counts for nothing.
 * - Only the Matomo server finds it down while the outside reaches it: the same truth (down), shown
 *   amber, "Not reachable from the Matomo server" (visitors still reach it). Down from outside
 *   stays red. "Reaches it" means an "up" newer than the start of the server's failure by more than
 *   the margin, with no outage seen from outside open or ended since the server's latest failing
 *   check (aloneDown). Limit: the latest result from outside is the newest the screen has (up to 2
 *   h 15 min old between two deliveries), so an address the server alone already failed to reach
 *   that then goes down for everyone reads amber until a newer result from outside arrives.
 * - A value shows once when both sides say the same (the same outcome, and for a failure the
 *   same words; two response times of a reachable address are the same answer); else two lines, the
 *   side that sets the dot first, each naming its side. An outside without a current result (none
 *   yet, an old one) adds no line.
 *
 * In the widgets a side that cannot check the address adds no line (widgetSide); an agreeing row
 * keeps the other side's value for screen readers (aside); the server's name never breaks inside
 * (keepServer). The server's short reason it cannot check an address is shown with its words
 * (sideWords) but never compared, so the sides agree and split as before.
 */
/**
 * How much newer (seconds) one side's result must be than the start of the other side's failure to
 * say anything about it, while the page has no value of the server's (config.external.sidesMargin,
 * Freshness::sidesMargin()): the default run budget (60 s, the server stamps a run's results with
 * its start) plus one probe minute of the outside.
 */
const SIDES_MARGIN_SECONDS = 120;
/** the outcomes in the order that decides an address's state from both sides */
const COMBINED = ['down', 'up', 'not_checkable', 'stale', 'none'];
/** outcomes that are a current answer of a side */
const SPEAKS = ['up', 'down', 'not_checkable'];
/** the outside has a current answer about the address (also that it cannot check it) */
function speaks(side) {
  return !!side && SPEAKS.includes(side.outcome);
}
/**
 * The address's state from both sides (truth, as getSitesOverview): an outside that cannot check it
 * counts for nothing.
 */
function combined(server, outside) {
  const counted = outside && outside !== 'not_checkable' ? outside : null;
  if (!counted) {
    return server;
  }
  return COMBINED.find(o => o === server || o === counted) || server;
}
/**
 * `failing` alone finds the address down. The other side does not find it down and has no outage of
 * its own open for it (an outage from outside stays open until two good minutes in a row, so its
 * latest "up" can lie inside it; not known counts as open), nor one that ended at or after the
 * failing side's latest failing result (the failing side has not checked it since the other side's
 * recovery). When the other side reaches the address, its result is newer than the start of the
 * failure (downSince, else the failing result) by more than the failing side's margin: an older
 * "up" says nothing about the failure, and the server stamps a run's results with its start. An
 * other side without a current answer leaves it to the failing side. The same rule as
 * getSitesOverview (UptimeReport::aloneDown()).
 */
function aloneDown(failing, other) {
  if (failing.outcome !== 'down' || !other || other.outcome === 'down' || other.outageOpen !== false) {
    return false;
  }
  // an end that cannot be read counts as after the failing check
  if (other.outageEnd && !(Date.parse(other.outageEnd) < Date.parse(failing.checkedAt || ''))) {
    return false;
  }
  if (other.outcome !== 'up') {
    return true;
  }
  const since = Date.parse(failing.downSince || failing.checkedAt || '');
  const margin = typeof failing.margin === 'number' ? failing.margin : SIDES_MARGIN_SECONDS;
  return Date.parse(other.checkedAt || '') > since + margin * 1000;
}
/**
 * The side reaches the address while the other finds it down, but its "up" does not count for the
 * other side's one-sided failure (aloneDown: older than the failure, or inside or right after an
 * outage of its own): shown muted next to the red dot
 */
function uncounted(side, other) {
  return side.outcome === 'up' && !!other && other.outcome === 'down' && !aloneDown(other, side);
}
/**
 * Only the Matomo server finds the address down while the outside reaches it (aloneDown: its "up"
 * after the failure began, no outage seen from outside open or ended since the server's latest
 * failing check)
 */
function serverOnlyDown(server, outside) {
  return server.key === 'server' && !!outside && outside.outcome === 'up' && aloneDown(server, outside);
}
/** the colour of the address's dot and row: its state, amber (partial) when serverOnlyDown() */
function toneOf(server, outside) {
  return serverOnlyDown(server, outside) ? 'partial' : combined(server.outcome, outside ? outside.outcome : null);
}
/**
 * both sides give the same answer: the same outcome, and for anything but reachable the same words
 */
function sameAnswer(server, outside) {
  return server.outcome === outside.outcome && (server.outcome === 'up' || server.text === outside.text);
}
/**
 * The sides in the order the screens list them: the one that sets the address's state first (the
 * failing side of a one-sided failure, the reaching side when the other cannot check it), the
 * server on a tie.
 */
function ordered(server, outside) {
  const state = combined(server.outcome, outside.outcome);
  return server.outcome === state || outside.outcome !== state ? [server, outside] : [outside, server];
}
/**
 * The server's name stays on one line ("Matomo server", "Matomo-Server", "serveur Matomo"), in any
 * case: its spaces no-break, its hyphen a non-breaking one
 */
function keepServer(text) {
  const name = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiSourceServer');
  if (!/[ -]/.test(name)) {
    return text;
  }
  const pattern = new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  return text.replace(pattern, found => found.replace(/ /g, '\u00a0').replace(/-/g, '\u2011'));
}
/** "HTTP status 403 from the Matomo server", "44 ms from outside" */
function sides_named(side, text) {
  return keepServer(Object(external_CoreHome_["translate"])(side.key === 'server' ? 'FeinwerkUptimeMonitor_UiValueFromServer' : 'FeinwerkUptimeMonitor_UiValueFromOutside', text));
}
/**
 * A side's words as a cell shows them, with the server's short reason it cannot check the address
 * ("Not checkable: needs PHP intl"); without it while the group's answer line names it
 * (reasonAbove)
 */
function sideWords(side) {
  return side.reason && !side.reasonAbove ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableCause', side.reason) : side.text;
}
/**
 * named() of a side's words: "Not checkable from the Matomo server: needs PHP intl"; without the
 * reason while a line above names it (reasonAbove)
 */
function namedWords(side) {
  return side.reason && side.key === 'server' && !side.reasonAbove ? keepServer(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableFromServerCause', side.reason)) : sides_named(side, side.text);
}
/**
 * The server's words with its reason in one named line ("Not checkable from the Matomo server:
 * needs PHP intl"), the tooltip of a cell that leaves the reason to a line above
 */
function namedCause(side) {
  return namedWords(Object.assign(Object.assign({}, side), {}, {
    reasonAbove: ''
  }));
}
/** a failure in red; the server's while the outside reaches the address in amber */
function toneOfLine(side, other) {
  if (side.outcome !== 'down') {
    return '';
  }
  return serverOnlyDown(side, other) ? 'partial' : 'down';
}
/**
 * A past day's order: the lower uptime first, which sets the day's amber dot; the server on a tie
 * or when a number is missing
 */
function lowerFirst(server, outside) {
  const a = server.percent;
  const b = outside.percent;
  return typeof a === 'number' && typeof b === 'number' && b < a ? [outside, server] : [server, outside];
}
/**
 * The Response cell. One line when the outside has no current answer or both say the same; the
 * server's "Not checkable" then names the Matomo server (one name for it on a screen with results
 * from outside), unless the outside cannot check it either or it is a container too large for any
 * server. Else both, ordered, each named. "Not checkable" alone while the group's answer line names
 * the server and its reason (reasonAbove 'group'); "Not checkable from the Matomo server" while the
 * count line names the reason ('screen').
 */
function responseLines(server, outside) {
  if (!speaks(outside) || sameAnswer(server, outside)) {
    const both = speaks(outside) && outside.outcome === 'not_checkable';
    const text = server.outcome === 'not_checkable' && !server.tooLarge && !both && server.reasonAbove !== 'group' ? namedWords(server) : sideWords(server);
    return [{
      text,
      tone: toneOfLine(server, outside),
      other: false
    }];
  }
  return ordered(server, outside).map((side, i) => ({
    // a container too large for any server to read: its words never name a side
    text: side.tooLarge ? side.text : namedWords(side),
    tone: toneOfLine(side, side.key === 'server' ? outside : server),
    other: i > 0
  }));
}
/**
 * The Uptime cell. One value when only the server has one or both are the same as shown; the
 * outside's alone names its side; two different ones both named, in the order of the sides (on a
 * past day the lower first). A past day says "Not measured" where nothing was.
 */
function uptimeLines(server, outside, past) {
  const none = past ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotMeasured') : '';
  if (!outside || outside.uptime === '' || outside.uptime === server.uptime) {
    return [{
      text: server.uptime || none,
      tone: '',
      other: false
    }];
  }
  if (server.uptime === '') {
    return [{
      text: sides_named(outside, outside.uptime),
      tone: '',
      other: false
    }];
  }
  const sides = past ? lowerFirst(server, outside) : ordered(server, outside);
  return sides.map((side, i) => ({
    text: sides_named(side, side.uptime),
    tone: '',
    other: i > 0
  }));
}
/**
 * The narrow list and the widgets: null when one line of values says it all (the cells above would
 * each be one line), else both sides in order, each on its own line under its name. byUptime: the
 * lower uptime first, as on a past day (the widgets on a past day, which still show the current
 * response).
 */
function split(server, outside, past, byUptime = past) {
  if (!outside) {
    return null;
  }
  const response = !past && responseLines(server, outside).length > 1;
  if (!response && uptimeLines(server, outside, past).length < 2) {
    return null;
  }
  return byUptime ? lowerFirst(server, outside) : ordered(server, outside);
}
/**
 * the tone of one side's line in the narrow list (amber for the server's failure while the outside
 * reaches it)
 */
function sideTone(side, other) {
  return toneOfLine(side, other) || side.outcome;
}
/**
 * In the widgets a side that cannot check the address adds no line, so a green widget stays one
 * line per address. The side that can check it while the other cannot (its values make the one
 * line: the server's as without results from outside, the outside's named); null when both or
 * neither can, the page's rule then applies (split()).
 */
function widgetSide(server, outside) {
  if (!speaks(outside)) {
    return null;
  }
  const serverCannot = server.outcome === 'not_checkable';
  const outsideCannot = outside.outcome === 'not_checkable';
  if (serverCannot === outsideCannot) {
    return null;
  }
  return serverCannot ? outside : server;
}
/**
 * A Response cell of one line while the outside answers too (the sides agree): what the outside
 * found, for screen readers ("Checked from outside: 118 ms"); '' otherwise. The eye finds it in the
 * cell's tooltip.
 */
function aside(server, outside) {
  if (!speaks(outside) || responseLines(server, outside).length > 1) {
    return '';
  }
  return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckedFromOutsideValue', outside.text);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/narrow.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/** below this width (px) a screen takes its phone layout (.fwum-narrow, lists instead of tables) */
const NARROW_PX = 600;
/**
 * below this width (px) the uptime page puts each strip's uptime under its name (is-tiny): a
 * dashboard column of a quarter on a laptop leaves no room for both on one line
 */
const TINY_PX = 220;
/**
 * below this width (px) a side's values stand under its name in the address list (is-tight): the
 * server's name is the longer one, so its values alone would move there
 */
const TIGHT_PX = 270;
/**
 * Calls back whether the element is narrower than NARROW_PX, and its width (px), now and whenever
 * its own width changes: a screen follows its own width, not the window's (a dashboard column, a
 * phone). A dashboard reload replaces a widget's HTML without unmounting the app: the observer lets
 * go once the element left the page. Null without ResizeObserver (the media query then decides).
 */
function observeNarrow(element, narrow) {
  if (typeof ResizeObserver === 'undefined') {
    return null;
  }
  const observer = new ResizeObserver(entries => {
    if (!element.isConnected) {
      observer.disconnect();
      return;
    }
    const width = entries[0] ? entries[0].contentRect.width : 0;
    if (width > 0) {
      narrow(width < NARROW_PX, width);
    }
  });
  observer.observe(element);
  return observer;
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/cardPlace.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * Matomo's dashboard names each widget's frame `widget<Module><action>...` (attribute widgetId).
 * Our widgets' actions all start with "get": the prefix never matches another module whose name
 * starts with ours (FeinwerkUptimeMonitorPro).
 */
const OURS = 'widgetFeinwerkUptimeMonitorget';
const BIG = `${OURS}UptimePage`;
/**
 * The kit's card on a dashboard: the kit shows the first card that arrives, and our widgets load in
 * any order, so the card moved between them. Every widget asks this instead and only one renders
 * its card: the big Uptime widget when the dashboard has one, else the first small one (Matomo's
 * order: column by column, top down); minimised widgets do not count. The dashboard creates every
 * widget's frame before any content loads, so all of them answer alike. Outside a dashboard: true
 * (the kit shows the card only on dashboards anyway).
 */
function ownsDashboardCard(element) {
  const area = element.closest('#dashboardWidgetsArea');
  const own = element.closest('[widgetId]');
  if (!area || !own) {
    return true;
  }
  const ours = Array.prototype.filter.call(area.querySelectorAll(`[widgetId^="${OURS}"]`), frame => !frame.querySelector('.widget.hiddenContent'));
  const owner = ours.find(frame => (frame.getAttribute('widgetId') || '').startsWith(BIG)) || ours[0];
  return owner === own;
}
/** every widget that watches, with its last answer; one observer and one frame for all of them */
const watchers = new Set();
let observer = null;
let observed = null;
let cardPlace_frame = 0;
/**
 * All widgets decide in the same frame and change together: the old owner's card leaves in the
 * same update in which the new one's arrives, so the kit (one card per page, the first stays)
 * never sees two and never drops the new one.
 */
function decideAll() {
  cardPlace_frame = 0;
  watchers.forEach(watcher => {
    if (!watcher.element.isConnected) {
      // a dashboard reload replaced the widget's HTML without unmounting its app
      watchers.delete(watcher);
      return;
    }
    const owns = ownsDashboardCard(watcher.element);
    if (owns !== watcher.owns) {
      // eslint-disable-next-line no-param-reassign
      watcher.owns = owns;
      watcher.changed(owns);
    }
  });
  if (!watchers.size && observer) {
    observer.disconnect();
    observer = null;
    observed = null;
  }
}
/**
 * Decides again whenever the dashboard changes what counts: a widget minimised or restored (its
 * class hiddenContent; Matomo fires no DOM event for it), added, moved or removed. Calls back with
 * the new answer only when it changed. Every widget watches, so the card moves to the new owner
 * and never shows twice. Returns the function that stops the watch; outside a dashboard nothing
 * is watched.
 */
function watchDashboardCard(element, changed) {
  const area = element.closest('#dashboardWidgetsArea');
  if (!area || typeof MutationObserver === 'undefined') {
    return () => undefined;
  }
  const watcher = {
    element,
    owns: ownsDashboardCard(element),
    changed
  };
  watchers.add(watcher);
  if (observed !== area) {
    if (observer) {
      observer.disconnect();
    }
    observed = area;
    // many changes come at once (a widget's content arrives): decide once per frame
    observer = new MutationObserver(() => {
      if (!cardPlace_frame) {
        cardPlace_frame = window.requestAnimationFrame(decideAll);
      }
    });
    observer.observe(area, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class']
    });
  }
  return () => {
    watchers.delete(watcher);
  };
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/configLines.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * The opt-in's line for [FeinwerkUptimeMonitor] in config/config.ini.php, on the admin page and on
 * Visitors > Uptime. Only the line: Matomo reads a section header that is in the file twice as one
 * section that replaces the first (parse_ini_string), so a pasted header would drop the settings
 * already in it.
 */
const INTERNET_LINE = 'checkWithInternetFeaturesOff = 1';
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/firstCheck.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */


/**
 * The first check runs by itself: Visitors > Uptime and the administration page ask for it once
 * where nothing was ever checked, instead of leaving an empty page until the next regular run.
 */
/** the administration page checks at most this many websites by itself, one after the other */
const FIRST_WEBSITES = 10;
/** how long until a page looks again for the results of a check another one asked for (ms) */
const LOOK_AGAIN = 4000;
/**
 * The websites (0: Matomo) a first check was asked for since the browser loaded the page, and
 * whether its answer is still to come. Kept here and not on a screen: Matomo builds the page anew
 * for every date and aborts its requests, while the server goes on with the check. So the new page
 * knows that it runs, and a check that brought nothing is not asked for again.
 */
const firstCheck_asked = new Map();
/** once per website and browser page */
function firstCheckAsked(idSite) {
  return firstCheck_asked.has(idSite);
}
/** asked for, and neither answered nor given up yet (withinLimit) */
function firstCheckRuns(idSite) {
  return firstCheck_asked.get(idSite) === true;
}
/** no first check of this website any more in this browser page (one before it was refused) */
function skipFirstCheck(idSite) {
  firstCheck_asked.set(idSite, firstCheck_asked.get(idSite) === true);
}
/** Asks for the first check; false when another run was going. Fails like any request. */
function askFirstCheck(idSite) {
  firstCheck_asked.set(idSite, true);
  return withinLimit(api.checkNow(idSite)).then(answer => !answer.locked).finally(() => firstCheck_asked.set(idSite, false));
}
/**
 * Whether these addresses (a website's, or Matomo's own) wait for their first check: there are none
 * yet (the first run finds them), or no switched-on one has a result from either side. Not when all
 * are switched off or the server never checks one: a check changes nothing the page says.
 */
function neverChecked(targets) {
  if (!targets.length) {
    return true;
  }
  const on = targets.filter(t => t.enabled);
  return on.length > 0 && on.every(t => !t.states.local && !t.states.external && !t.serverRefuses);
}
/** a row of the overview (getSitesOverview) whose switched-on addresses have no result yet */
function rowNeverChecked(row) {
  return row.targets > 0 && row.up + row.down + row.notCheckable + row.stale === 0;
}
/**
 * No check ran on this Matomo yet: the overview is empty, or some address waits and none was ever
 * checked. Addresses the server never checks count as not checkable from the start, so they alone
 * say nothing.
 */
function overviewNeverChecked(rows) {
  return rows.every(row => !row.lastCheckedAt && row.up + row.down + row.stale === 0) && (!rows.length || rows.some(rowNeverChecked));
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/outages.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * An incident with a part inside the period: seconds inside it, or an ended outage of no length:
 * one failed check, after which the server's checks stopped sending (it ends at its last failed
 * check), which the API returns only for the periods that contain its start. One that only touches
 * the period (it ends at the period's start) is left out.
 */
function inPeriod(i) {
  return i.durationInPeriodSeconds > 0 || i.type === 'outage' && i.end !== null && i.durationSeconds === 0;
}
/**
 * The incidents once the source of results from outside stopped (last: its last check, ms; 0: not
 * known): an outage from outside that was open then is known up to that check only, so it ends
 * there, "at least 19 min", and later days do not have it
 */
function knownUntil(incidents, last) {
  return incidents.flatMap(i => {
    if (i.source !== 'external' || !i.open) {
      return [i];
    }
    const seconds = from => Math.max(0, Math.round((last - Date.parse(from)) / 1000));
    const inside = Math.min(i.durationInPeriodSeconds, seconds(i.startInPeriod));
    return inside > 0 ? [Object.assign(Object.assign({}, i), {}, {
      open: false,
      end: new Date(last).toISOString(),
      openAtEnd: true,
      durationSeconds: seconds(i.start),
      durationInPeriodSeconds: inside
    })] : [];
  });
}
/** The outages with a part inside the period (those that only touch it are left out: inPeriod). */
function outagesInPeriod(incidents) {
  return incidents.filter(i => i.type === 'outage' && inPeriod(i));
}
/** nobody saw the end of its part inside the period (Incident openAtEnd): at least so long */
function cutShort(i) {
  return !!i.openAtEnd && i.end !== null && Date.parse(i.startInPeriod) + i.durationInPeriodSeconds * 1000 >= Date.parse(i.end) - 1000;
}
/** Matomo's own addresses and the website's Tag Manager containers (their file is on Matomo) */
const MATOMO_GROUP = ['ui', 'tracker', 'js', 'container'];
/** the group of an incident's address on the screens: matomo or site ('' for a gap) */
function groupOf(incident) {
  if (incident.type === 'gap') {
    return '';
  }
  return MATOMO_GROUP.includes(incident.kind || '') ? 'matomo' : 'site';
}
/** the parts of the outages inside the period as merged intervals (seconds), sorted */
function union(incidents) {
  const parts = incidents.filter(i => i.type === 'outage' && inPeriod(i)).map(i => {
    const start = new Date(i.startInPeriod).getTime() / 1000;
    return [start, start + i.durationInPeriodSeconds];
  }).sort((a, b) => a[0] - b[0]);
  const out = [];
  parts.forEach(([from, to]) => {
    const last = out[out.length - 1];
    if (last && from <= last[1]) {
      last[1] = Math.max(last[1], to);
    } else {
      out.push([from, to]);
    }
  });
  return out;
}
/**
 * The outages of a period as the day's answer counts them: only their parts inside the period (API
 * startInPeriod, durationInPeriodSeconds), and outages of several addresses that overlap or touch
 * as one outage with the length of their union. Gaps and parts of no length (an outage that only
 * touches the period) do not count; an outage of no length inside it does (inPeriod). atLeast: they
 * may have lasted longer: nobody saw the end of one of the list's rows (cutShort), which join only
 * outages of one group: another group's outage beyond that end says nothing about it.
 */
function outageTotals(incidents) {
  const parts = union(incidents);
  const outages = outagesInPeriod(incidents);
  const ends = group => union(outages.filter(i => groupOf(i) === group)).map(([, to]) => to);
  return {
    count: parts.length,
    seconds: Math.round(parts.reduce((sum, [from, to]) => sum + to - from, 0)),
    atLeast: outages.some(i => cutShort(i) && ends(groupOf(i)).includes(Date.parse(i.startInPeriod) / 1000 + i.durationInPeriodSeconds))
  };
}
/** the parts of the intervals a that none of b covers (both merged and sorted, as union()) */
function subtract(a, b) {
  const out = [];
  a.forEach(([from, to]) => {
    let start = from;
    b.forEach(([x, y]) => {
      if (y <= start || x >= to) {
        return;
      }
      if (x > start) {
        out.push([start, x]);
      }
      start = Math.max(start, y);
    });
    if (start < to) {
      out.push([start, to]);
    }
  });
  return out;
}
/**
 * Of the period's outage time, the seconds only the outside saw, inside the period. Per address:
 * its outages from outside minus the Matomo server's outages of the same address, then the union of
 * those parts over the addresses, so the server's outage of one address never hides what only the
 * outside saw of another.
 */
function onlyFromOutside(incidents) {
  const keys = incidents.filter(i => i.source === 'external').map(i => i.targetKey || '').filter((key, n, all) => all.indexOf(key) === n);
  const parts = [];
  keys.forEach(key => {
    const own = incidents.filter(i => (i.targetKey || '') === key);
    const outside = union(own.filter(i => i.source === 'external'));
    const server = union(own.filter(i => i.source !== 'external'));
    parts.push(...subtract(outside, server));
  });
  parts.sort((a, b) => a[0] - b[0]);
  let seconds = 0;
  let end = -Infinity;
  parts.forEach(([from, to]) => {
    seconds += Math.max(0, to - Math.max(from, end));
    end = Math.max(end, to);
  });
  return Math.round(seconds);
}
/** the order of the addresses on the screens: Matomo's, then the website's */
const KIND_ORDER = ['ui', 'tracker', 'js', 'web', 'proxy', 'container'];
/**
 * How much of the period an address was measured (percent), 0 when it was not. The API rounds it to
 * one decimal: a few minutes of a month read 0 there, but they have an uptime
 */
function measuredShare(row) {
  return row.uptimePercent === null ? 0 : row.coveragePercent || 0.05;
}
/** the outside measured an address in the period; group: one of that group (matomo or site) */
function measuredOutside(row, group = '') {
  return row.source === 'external' && measuredShare(row) > 0 && (!group || group === (MATOMO_GROUP.includes(row.kind) ? 'matomo' : 'site'));
}
/**
 * The outage list's rows: outages of addresses of the same group that overlap or touch become one
 * row; gaps, and an outage that was none (cleared), stay rows of their own. On a past day or a
 * longer period only outages with a part inside it count (one that only touches it is left out);
 * today every loaded outage shows. Newest first.
 *
 * The list answers once, as the day's answer counts the outages: the side does not split a row. A
 * row seen from both sides says so (source both), also when the outside saw fewer of its addresses
 * (it checks fewer, or one of them went down only for the server): like its addresses, causes and
 * length, the side is the row's, not each address's. Without results from outside every outage is
 * the server's, as before.
 */
function outageRows(incidents, past) {
  const ms = iso => new Date(iso).getTime();
  const items = incidents.filter(i => !past || inPeriod(i)).map(i => ({
    i,
    from: ms(i.start),
    to: ms(i.start) + i.durationSeconds * 1000
  })).sort((a, b) => a.from - b.from || a.i.idIncident - b.i.idIncident);
  const open = {};
  const clusters = [];
  items.forEach(item => {
    const group = item.i.type === 'outage' ? groupOf(item.i) : '';
    const current = group === '' ? undefined : open[group];
    if (current && item.from <= current.to) {
      current.members.push(item);
      current.to = Math.max(current.to, item.to);
      return;
    }
    const cluster = {
      members: [item],
      to: item.to
    };
    clusters.push(cluster.members);
    if (group !== '') {
      open[group] = cluster;
    }
  });
  return clusters.map(members => {
    var _members$find;
    const first = members[0].i;
    const end = Math.max(...members.map(m => m.to));
    const parts = members.filter(m => inPeriod(m.i));
    const partStart = parts.length ? Math.min(...parts.map(m => ms(m.i.startInPeriod))) : 0;
    const partEnd = parts.length ? Math.max(...parts.map(m => ms(m.i.startInPeriod) + m.i.durationInPeriodSeconds * 1000)) : 0;
    const sources = members.map(m => m.i.source).filter((v, n, all) => all.indexOf(v) === n);
    return {
      key: members.map(m => m.i.idIncident).join('-'),
      type: first.type,
      group: groupOf(first),
      source: sources.length > 1 ? 'both' : first.source,
      incidents: members.map(m => m.i),
      start: first.start,
      open: members.some(m => m.i.open),
      atLeast: members.some(m => !!m.i.openAtEnd && m.to === end),
      atLeastInPeriod: parts.some(m => cutShort(m.i) && m.to === end),
      durationSeconds: Math.round((end - members[0].from) / 1000),
      durationInPeriodSeconds: Math.round((partEnd - partStart) / 1000),
      clearable: ((_members$find = members.find(m => m.i.clearable)) === null || _members$find === void 0 ? void 0 : _members$find.i.idIncident) || 0
    };
  }).sort((a, b) => ms(b.start) - ms(a.start));
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/Sparkline.vue?vue&type=template&id=4985d732

const Sparklinevue_type_template_id_4985d732_hoisted_1 = ["viewBox", "width", "height"];
const Sparklinevue_type_template_id_4985d732_hoisted_2 = ["d"];
function Sparklinevue_type_template_id_4985d732_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", {
    class: "fwum-sparkline",
    viewBox: `0 0 ${_ctx.width} ${_ctx.height}`,
    width: _ctx.width,
    height: _ctx.height,
    "aria-hidden": "true",
    preserveAspectRatio: "none"
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("title", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.label), 1), _ctx.path ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("path", {
    key: 0,
    d: _ctx.path,
    class: "fwum-sparkline__line"
  }, null, 8, Sparklinevue_type_template_id_4985d732_hoisted_2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, Sparklinevue_type_template_id_4985d732_hoisted_1);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/Sparkline.vue?vue&type=template&id=4985d732

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/Sparkline.vue?vue&type=script&lang=ts

/**
 * A small line of the values; null values leave a gap (nothing measured there). The label is its
 * tooltip only: the words beside it say what it shows, so screen readers would hear them twice.
 */
/* harmony default export */ var Sparklinevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    values: {
      type: Array,
      required: true
    },
    label: {
      type: String,
      required: true
    },
    width: {
      type: Number,
      default: 240
    },
    height: {
      type: Number,
      default: 36
    }
  },
  computed: {
    path() {
      const numbers = this.values.filter(v => v !== null);
      if (numbers.length < 2) {
        return '';
      }
      const max = Math.max(...numbers, 1);
      const step = this.width / Math.max(1, this.values.length - 1);
      let d = '';
      let pen = false;
      this.values.forEach((value, i) => {
        if (value === null) {
          pen = false;
          return;
        }
        const x = (i * step).toFixed(1);
        const y = (this.height - 2 - value / max * (this.height - 4)).toFixed(1);
        d += `${pen ? 'L' : 'M'}${x} ${y} `;
        pen = true;
      });
      return d.trim();
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/Sparkline.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/Sparkline.vue



Sparklinevue_type_script_lang_ts.render = Sparklinevue_type_template_id_4985d732_render

/* harmony default export */ var Sparkline = (Sparklinevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/OutageList.vue?vue&type=template&id=3be58243

const OutageListvue_type_template_id_3be58243_hoisted_1 = {
  class: "fwum-outages"
};
const OutageListvue_type_template_id_3be58243_hoisted_2 = {
  class: "fwum-outages__head"
};
const OutageListvue_type_template_id_3be58243_hoisted_3 = {
  class: "fwum-outages__title",
  role: "heading",
  "aria-level": "3"
};
const OutageListvue_type_template_id_3be58243_hoisted_4 = {
  key: 0,
  class: "fwum-muted"
};
const OutageListvue_type_template_id_3be58243_hoisted_5 = {
  key: 0,
  class: "fwum-muted"
};
const OutageListvue_type_template_id_3be58243_hoisted_6 = {
  key: 1,
  class: "fwum-targets fwum-outages__list",
  role: "list"
};
const OutageListvue_type_template_id_3be58243_hoisted_7 = ["data-fwum-outage"];
const OutageListvue_type_template_id_3be58243_hoisted_8 = {
  class: "fwum-outages__first"
};
const OutageListvue_type_template_id_3be58243_hoisted_9 = {
  class: "fwum-outages__when"
};
const OutageListvue_type_template_id_3be58243_hoisted_10 = {
  class: "fwum-sr"
};
const OutageListvue_type_template_id_3be58243_hoisted_11 = ["href", "title"];
const OutageListvue_type_template_id_3be58243_hoisted_12 = {
  class: "fwum-outages__length"
};
const OutageListvue_type_template_id_3be58243_hoisted_13 = {
  class: "fwum-sr"
};
const OutageListvue_type_template_id_3be58243_hoisted_14 = {
  key: 0,
  class: "fwum-ongoing"
};
const OutageListvue_type_template_id_3be58243_hoisted_15 = {
  class: "fwum-outages__what"
};
const OutageListvue_type_template_id_3be58243_hoisted_16 = {
  class: "fwum-sr"
};
const OutageListvue_type_template_id_3be58243_hoisted_17 = {
  class: "fwum-outages__address"
};
const OutageListvue_type_template_id_3be58243_hoisted_18 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("wbr", null, null, -1);
const OutageListvue_type_template_id_3be58243_hoisted_19 = {
  key: 1,
  class: "fwum-outages__cause"
};
const OutageListvue_type_template_id_3be58243_hoisted_20 = {
  key: 0
};
const OutageListvue_type_template_id_3be58243_hoisted_21 = {
  class: "fwum-sr"
};
const OutageListvue_type_template_id_3be58243_hoisted_22 = {
  key: 1,
  class: "fwum-muted"
};
const OutageListvue_type_template_id_3be58243_hoisted_23 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwum-sr"
}, ", ", -1);
const OutageListvue_type_template_id_3be58243_hoisted_24 = {
  key: 2,
  class: "fwum-table-wrap"
};
const OutageListvue_type_template_id_3be58243_hoisted_25 = {
  class: "dataTable fwum-table fwum-outages__table"
};
const OutageListvue_type_template_id_3be58243_hoisted_26 = {
  scope: "col",
  class: "label"
};
const OutageListvue_type_template_id_3be58243_hoisted_27 = {
  scope: "col",
  class: "fwum-outages__wide"
};
const OutageListvue_type_template_id_3be58243_hoisted_28 = {
  scope: "col"
};
const OutageListvue_type_template_id_3be58243_hoisted_29 = {
  scope: "col"
};
const OutageListvue_type_template_id_3be58243_hoisted_30 = ["data-fwum-outage"];
const OutageListvue_type_template_id_3be58243_hoisted_31 = {
  class: "label fwum-outages__start"
};
const OutageListvue_type_template_id_3be58243_hoisted_32 = ["href", "title"];
const OutageListvue_type_template_id_3be58243_hoisted_33 = {
  class: "fwum-outages__narrow"
};
const OutageListvue_type_template_id_3be58243_hoisted_34 = {
  class: "fwum-sr"
};
const OutageListvue_type_template_id_3be58243_hoisted_35 = {
  key: 0,
  class: "fwum-ongoing"
};
const OutageListvue_type_template_id_3be58243_hoisted_36 = {
  class: "fwum-outages__wide"
};
const OutageListvue_type_template_id_3be58243_hoisted_37 = {
  key: 0,
  class: "fwum-ongoing"
};
const OutageListvue_type_template_id_3be58243_hoisted_38 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("wbr", null, null, -1);
const OutageListvue_type_template_id_3be58243_hoisted_39 = {
  class: "fwum-outages__cause"
};
const OutageListvue_type_template_id_3be58243_hoisted_40 = {
  key: 0
};
const OutageListvue_type_template_id_3be58243_hoisted_41 = {
  key: 1,
  class: "fwum-muted fwum-outages__side"
};
const OutageListvue_type_template_id_3be58243_hoisted_42 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwum-sr"
}, ", ", -1);
const OutageListvue_type_template_id_3be58243_hoisted_43 = ["disabled"];
const OutageListvue_type_template_id_3be58243_hoisted_44 = {
  key: 4,
  class: "fwum-inline-error",
  role: "alert"
};
function OutageListvue_type_template_id_3be58243_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_ProLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ProLine");
  const _component_LoginHostOutage = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("LoginHostOutage");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", OutageListvue_type_template_id_3be58243_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", OutageListvue_type_template_id_3be58243_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", OutageListvue_type_template_id_3be58243_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOutages')), 1), _ctx.countText ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", OutageListvue_type_template_id_3be58243_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.countText), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.outages.length === 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", OutageListvue_type_template_id_3be58243_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.notMeasured ? 'FeinwerkUptimeMonitor_UiOutagesNotMeasured' : 'FeinwerkUptimeMonitor_UiNoOutages')), 1)) : _ctx.narrow ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", OutageListvue_type_template_id_3be58243_hoisted_6, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.outages, row => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: row.key,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
        'is-cleared': row.type === 'cleared'
      }),
      "data-fwum-outage": row.key
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_9, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiStart')) + ": ", 1), _ctx.dayLink ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 0,
      class: "fwum-day-link",
      href: _ctx.dayLink(row.start),
      title: _ctx.translate('FeinwerkUptimeMonitor_UiOpenDay')
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.when(row.start)), 9, OutageListvue_type_template_id_3be58243_hoisted_11)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.when(row.start)), 1)], 64))]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_12, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_13, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiDuration')) + ": ", 1), row.open ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", OutageListvue_type_template_id_3be58243_hoisted_14, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOngoing')) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.comma), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.length(row)), 1)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_15, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_16, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiWhat')) + ": ", 1), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.pieces(row), (piece, n) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: n
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_17, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(piece.before), 1), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.breakParts(piece.text), (part, p) => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
          key: p
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1), OutageListvue_type_template_id_3be58243_hoisted_18], 64);
      }), 128))]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(piece.space), 1)], 64);
    }), 128))]), row.key === _ctx.proKey ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_ProLine, {
      key: 0,
      class: "fwum-outages__pro fwum-muted",
      gap: "",
      url: _ctx.proUrl,
      trial: _ctx.proTrial
    }, null, 8, ["url", "trial"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.cause(row) || _ctx.hasExternal ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", OutageListvue_type_template_id_3be58243_hoisted_19, [_ctx.cause(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", OutageListvue_type_template_id_3be58243_hoisted_20, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_21, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCause')) + ": ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cause(row)), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasExternal ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", OutageListvue_type_template_id_3be58243_hoisted_22, [OutageListvue_type_template_id_3be58243_hoisted_23, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sidePhrase(row)), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.offersClear && row.clearable ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_LoginHostOutage, {
      key: row.clearable,
      class: "fwum-outages__login",
      role: "status",
      "id-incident": row.clearable,
      start: _ctx.offered(row).start,
      end: _ctx.offered(row).end,
      address: _ctx.clearedAlone(row),
      language: _ctx.language,
      timezone: _ctx.timezone,
      "after-lost": _ctx.afterLostClear,
      onCleared: $event => _ctx.$emit('cleared', row.clearable),
      onGone: $event => _ctx.$emit('gone', row.clearable),
      onLeft: $event => _ctx.$emit('left', row.clearable)
    }, null, 8, ["id-incident", "start", "end", "address", "language", "timezone", "after-lost", "onCleared", "onGone", "onLeft"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 10, OutageListvue_type_template_id_3be58243_hoisted_7);
  }), 128))])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", OutageListvue_type_template_id_3be58243_hoisted_24, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("table", OutageListvue_type_template_id_3be58243_hoisted_25, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("thead", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", OutageListvue_type_template_id_3be58243_hoisted_26, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiStart')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", OutageListvue_type_template_id_3be58243_hoisted_27, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiDuration')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", OutageListvue_type_template_id_3be58243_hoisted_28, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiWhat')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", OutageListvue_type_template_id_3be58243_hoisted_29, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCause')), 1)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tbody", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.outages, row => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", {
      key: row.key,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
        'is-cleared': row.type === 'cleared'
      }),
      "data-fwum-outage": row.key
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", OutageListvue_type_template_id_3be58243_hoisted_31, [_ctx.dayLink ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 0,
      class: "fwum-day-link",
      href: _ctx.dayLink(row.start),
      title: _ctx.translate('FeinwerkUptimeMonitor_UiOpenDay')
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.when(row.start)), 9, OutageListvue_type_template_id_3be58243_hoisted_32)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.when(row.start)), 1)], 64)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_33, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", OutageListvue_type_template_id_3be58243_hoisted_34, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiDuration')) + ": ", 1), row.open ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", OutageListvue_type_template_id_3be58243_hoisted_35, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOngoing')) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.comma), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.length(row)), 1)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", OutageListvue_type_template_id_3be58243_hoisted_36, [row.open ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", OutageListvue_type_template_id_3be58243_hoisted_37, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOngoing')) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.marks.comma), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.length(row)), 1)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.breakParts(_ctx.what(row)), (part, p) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: p
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1), OutageListvue_type_template_id_3be58243_hoisted_38], 64);
    }), 128)), row.key === _ctx.proKey ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_ProLine, {
      key: 0,
      class: "fwum-outages__pro fwum-muted",
      gap: "",
      url: _ctx.proUrl,
      trial: _ctx.proTrial
    }, null, 8, ["url", "trial"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", OutageListvue_type_template_id_3be58243_hoisted_39, [_ctx.cause(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", OutageListvue_type_template_id_3be58243_hoisted_40, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cause(row)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.hasExternal ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", OutageListvue_type_template_id_3be58243_hoisted_41, [OutageListvue_type_template_id_3be58243_hoisted_42, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sidePhrase(row)), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.offersClear && row.clearable ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_LoginHostOutage, {
      key: row.clearable,
      class: "fwum-outages__login",
      role: "status",
      "id-incident": row.clearable,
      start: _ctx.offered(row).start,
      end: _ctx.offered(row).end,
      address: _ctx.clearedAlone(row),
      language: _ctx.language,
      timezone: _ctx.timezone,
      "after-lost": _ctx.afterLostClear,
      onCleared: $event => _ctx.$emit('cleared', row.clearable),
      onGone: $event => _ctx.$emit('gone', row.clearable),
      onLeft: $event => _ctx.$emit('left', row.clearable)
    }, null, 8, ["id-incident", "start", "end", "address", "language", "timezone", "after-lost", "onCleared", "onGone", "onLeft"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])], 10, OutageListvue_type_template_id_3be58243_hoisted_30);
  }), 128))])])])), _ctx.canShowMore ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 3,
    type: "button",
    class: "btn btn-outline btn-small fwum-more",
    disabled: _ctx.loadingMore,
    onClick: _cache[0] || (_cache[0] = $event => _ctx.$emit('more'))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.loadingMore ? 'FeinwerkUptimeMonitor_UiLoading' : 'FeinwerkUptimeMonitor_UiShowMore')), 9, OutageListvue_type_template_id_3be58243_hoisted_43)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.moreError ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", OutageListvue_type_template_id_3be58243_hoisted_44, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.moreError), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/OutageList.vue?vue&type=template&id=3be58243

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostOutage.vue?vue&type=template&id=24d5efde

const LoginHostOutagevue_type_template_id_24d5efde_hoisted_1 = {
  key: 0
};
const LoginHostOutagevue_type_template_id_24d5efde_hoisted_2 = ["aria-labelledby"];
const LoginHostOutagevue_type_template_id_24d5efde_hoisted_3 = ["id"];
const LoginHostOutagevue_type_template_id_24d5efde_hoisted_4 = ["aria-disabled"];
const LoginHostOutagevue_type_template_id_24d5efde_hoisted_5 = ["aria-disabled"];
const LoginHostOutagevue_type_template_id_24d5efde_hoisted_6 = {
  key: 4,
  class: "fwum-login-host__moved"
};
function LoginHostOutagevue_type_template_id_24d5efde_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-login-host fwum-login-host__outage", {
      'is-gone': _ctx.gone
    }])
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sentence), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), _ctx.gone ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", LoginHostOutagevue_type_template_id_24d5efde_hoisted_1, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoginHostOutageGone')), 1)) : _ctx.asking ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
    key: 1,
    ref: "question",
    class: "fwum-login-host__question",
    role: "group",
    tabindex: "-1",
    "aria-live": "off",
    "aria-labelledby": _ctx.questionId,
    onKeydown: _cache[2] || (_cache[2] = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withKeys"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withModifiers"])((...args) => _ctx.cancel && _ctx.cancel(...args), ["stop"]), ["esc"]))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    id: _ctx.questionId
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.question) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiNoWayBack')), 1)], 8, LoginHostOutagevue_type_template_id_24d5efde_hoisted_3), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "btn btn-outline btn-small",
    "aria-disabled": _ctx.busy ? 'true' : undefined,
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.cancel && _ctx.cancel(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCancel')), 9, LoginHostOutagevue_type_template_id_24d5efde_hoisted_4), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "btn btn-outline btn-small",
    "aria-disabled": _ctx.busy ? 'true' : undefined,
    onClick: _cache[1] || (_cache[1] = (...args) => _ctx.clear && _ctx.clear(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.busy ? 'FeinwerkUptimeMonitor_UiLoginHostOutageClearing' : 'FeinwerkUptimeMonitor_UiLoginHostOutageClear')), 9, LoginHostOutagevue_type_template_id_24d5efde_hoisted_5)], 40, LoginHostOutagevue_type_template_id_24d5efde_hoisted_2)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 2,
    ref: "offer",
    type: "button",
    class: "btn btn-outline btn-small",
    onClick: _cache[3] || (_cache[3] = (...args) => _ctx.ask && _ctx.ask(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoginHostOutageClear')), 513)), _ctx.error ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
    key: 3,
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-login-host__error", {
      'is-calm': _ctx.calm
    }])
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.error), 3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.moved ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", LoginHostOutagevue_type_template_id_24d5efde_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoginHostOutageMoved')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostOutage.vue?vue&type=template&id=24d5efde

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostOutage.vue?vue&type=script&lang=ts





/* harmony default export */ var LoginHostOutagevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    idIncident: {
      type: Number,
      required: true
    },
    /** the outage's own start and end, whatever part of it the row shows */
    start: {
      type: String,
      required: true
    },
    end: {
      type: String,
      required: true
    },
    /** outside its row, which names its time: the sentence does */
    alone: {
      type: Boolean,
      default: false
    },
    /** its address, where the row has others too (they keep their outage); '' where it has none */
    address: {
      type: String,
      default: ''
    },
    language: {
      type: String,
      default: ''
    },
    timezone: {
      type: String,
      default: ''
    },
    /** the zone named after the times, on a screen whose times are not the website's */
    zone: {
      type: String,
      default: ''
    },
    /**
     * the answer to "Count as reachable" was lost: asks for the screen's data anew and resolves
     * with whether the outage counts as reachable (then the screen shows it); null: they did not
     * come
     */
    afterLost: {
      type: Function,
      required: true
    }
  },
  /**
   * cleared: counted as reachable, the screen's numbers are old; gone: no longer possible, the
   * focused button is gone; left: all of it goes, with the focus in it
   */
  emits: ['cleared', 'gone', 'left'],
  data() {
    return {
      asking: false,
      busy: false,
      /** how often "Count as reachable" was clicked, and up to which click the screen knows it */
      clicks: 0,
      told: 0,
      /**
       * the server takes this outage no more: more than 24 hours later, another such outage ended
       * since, or the setting changed
       */
      gone: false,
      error: '',
      /** the error is only that another check is running */
      calm: false,
      /** the last click on "Count as reachable" only closed the question, which had moved */
      moved: false,
      /** where the question stood when it opened (standsAt) */
      place: 0,
      /** calls back when the height of the page around it changes, while the question is open */
      watching: null
    };
  },
  computed: {
    sentence() {
      if (this.alone) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostOutage', this.span);
      }
      return this.address ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostMissingOf', this.address) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostMissing');
    },
    /** from when to when */
    span() {
      return timeSpan(this.start, this.end, this.language, this.timezone, this.zone);
    },
    /** alone, the sentence right above it has the dates */
    question() {
      const seconds = (new Date(this.end).getTime() - new Date(this.start).getTime()) / 1000;
      const long = duration(seconds, this.language);
      return this.alone ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostOutageQuestionShort', long) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostOutageQuestion', long, this.span);
    },
    questionId() {
      return `fwum-count-${this.idIncident}`;
    }
  },
  beforeUnmount() {
    this.stopWatching();
    if (this.hasFocus()) {
      this.$emit('left');
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    ask() {
      this.asking = true;
      this.moved = false;
      // the second press of a double click may land beside the question, where a column became
      // narrower with it: the focus stays in the question
      document.addEventListener('mousedown', e => {
        if (e.detail > 1) {
          e.preventDefault();
        }
      }, {
        once: true,
        capture: true
      });
      this.$nextTick(() => {
        // the page stays where it is: scrolled, one of the buttons could come under the finger
        this.focusOn('question');
        this.place = this.standsAt();
        this.watchPlace();
      });
    },
    cancel() {
      if (!this.busy) {
        this.close();
        this.$nextTick(() => this.focusOn('offer'));
      }
    },
    close() {
      this.stopWatching();
      this.asking = false;
      this.error = '';
    },
    /** where the question with its buttons ends on the page, however far that is scrolled */
    standsAt() {
      const question = this.$refs.question;
      return question ? question.getBoundingClientRect().bottom + window.scrollY : this.place;
    },
    /** closes a question that no longer stands where it opened; the focus only if it had it */
    closeIfMoved() {
      if (!this.asking || this.busy || Math.abs(this.standsAt() - this.place) < 1) {
        return false;
      }
      const focused = this.hasFocus();
      this.close();
      if (focused) {
        this.$nextTick(() => this.focusOn('offer'));
      }
      return true;
    },
    /**
     * What comes or goes above the question changes the height of the page: called back before the
     * next picture, so nobody sees the question at its new place. A click asks once more (clear):
     * what moves the whole page, such as a message of Matomo's, does not change its height.
     */
    watchPlace() {
      const page = this.$el.closest('.fwum-page, .fwum-admin');
      if (page && typeof ResizeObserver !== 'undefined') {
        this.watching = new ResizeObserver(() => this.closeIfMoved());
        this.watching.observe(page);
      }
    },
    stopWatching() {
      if (this.watching) {
        this.watching.disconnect();
        this.watching = null;
      }
    },
    hasFocus() {
      return this.$el.contains(document.activeElement);
    },
    focusOn(name) {
      const element = this.$refs[name];
      if (element) {
        element.focus({
          preventScroll: true
        });
      }
    },
    clear() {
      // aria-disabled keeps the focus on the button
      if (this.busy) {
        return;
      }
      this.moved = this.closeIfMoved();
      if (this.moved) {
        return;
      }
      this.busy = true;
      this.error = '';
      this.clicks += 1;
      const click = this.clicks;
      const request = api.clearLoginHostOutage(this.idIncident);
      withinLimit(request).then(answer => {
        if (!answer.locked) {
          this.counted(click);
        } else if (click > this.told) {
          this.failed(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckBusy'), true);
        }
      }).catch(e => {
        if (click <= this.told) {
          return undefined;
        }
        if (e === NO_ANSWER) {
          // a slow one after all: it counts whenever its answer comes
          request.then(({
            locked
          }) => locked ? undefined : this.counted(click), () => undefined);
          // still busy until the data tell
          return this.afterLost(this.idIncident).then(done => {
            if (done) {
              this.told = this.clicks;
            } else if (click > this.told) {
              this.failed(lostText(done));
            }
          });
        }
        // the API names the parameter it refuses, in every language; any other error may pass
        if (apiMessage(e).includes('idIncident')) {
          this.busy = false;
          this.stopWatching();
          this.gone = true;
          this.$emit('gone');
          return undefined;
        }
        return this.failed(errorText(e));
      });
    },
    /** counted: the screen hears it once, from the click whose answer is there first */
    counted(click) {
      if (click > this.told) {
        this.told = this.clicks;
        this.busy = true;
        this.error = '';
        this.$emit('cleared');
      }
    },
    /** nothing was counted, or nobody knows: why, and the question with its buttons again */
    failed(reason, calm = false) {
      this.busy = false;
      this.error = reason;
      this.calm = calm;
      this.$nextTick(() => {
        // the reason makes the table's column wider, so the question's own words wrap anew
        this.place = this.standsAt();
      });
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostOutage.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostOutage.vue



LoginHostOutagevue_type_script_lang_ts.render = LoginHostOutagevue_type_template_id_24d5efde_render

/* harmony default export */ var LoginHostOutage = (LoginHostOutagevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/ProLine.vue?vue&type=template&id=34a402fa

const ProLinevue_type_template_id_34a402fa_hoisted_1 = {
  key: 0,
  class: "fwum-pro"
};
const ProLinevue_type_template_id_34a402fa_hoisted_2 = ["href"];
const ProLinevue_type_template_id_34a402fa_hoisted_3 = {
  key: 0
};
const ProLinevue_type_template_id_34a402fa_hoisted_4 = {
  key: 1,
  class: "fwum-pro"
};
const ProLinevue_type_template_id_34a402fa_hoisted_5 = ["href"];
function ProLinevue_type_template_id_34a402fa_render(_ctx, _cache, $props, $setup, $data, $options) {
  return _ctx.trialWords ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", ProLinevue_type_template_id_34a402fa_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.words.before) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.words.link) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.words.after) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    href: _ctx.trialUrl
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trialWords), 9, ProLinevue_type_template_id_34a402fa_hoisted_2), _ctx.price ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("small", ProLinevue_type_template_id_34a402fa_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.price), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.stop), 1)])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", ProLinevue_type_template_id_34a402fa_hoisted_4, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.words.before), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    href: _ctx.url,
    target: "_blank",
    rel: "noopener"
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.words.link), 9, ProLinevue_type_template_id_34a402fa_hoisted_5), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.words.after), 1)]));
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/ProLine.vue?vue&type=template&id=34a402fa

// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/trial.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/** The price beside a trial; where a line breaks in it, the amount keeps its currency. */
function priceText(price) {
  return (price || '').replace(/(\d) (?=[^\d\s/])/g, '$1\u00a0');
}
/**
 * The free trial of a paid plugin in the notes about it, "Try it free for 30 days, no payment
 * details"; '' without one. Only a super user can start a trial, in Matomo: a note whose link leads
 * to the store page instead (external: an admin of a website) says that the super user can; short:
 * in the dashboard card.
 */
function trialText(days, external, short = false) {
  if (!days) {
    return '';
  }
  if (external === false) {
    return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_PremiumTrial', days);
  }
  return Object(external_CoreHome_["translate"])(short ? 'FeinwerkUptimeMonitor_PremiumTrialAdminShort' : 'FeinwerkUptimeMonitor_PremiumTrialAdmin', days);
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/ProLine.vue?vue&type=script&lang=ts





/* harmony default export */ var ProLinevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    url: {
      type: String,
      required: true
    },
    trial: {
      type: Object,
      default: null
    },
    /** under a gap of the outage list: its own text, as only Matomo's cron may have rested then */
    gap: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    /** '' without a trial */
    trialWords() {
      return this.trial ? trialText(this.trial.days, false) : '';
    },
    trialUrl() {
      var _this$trial;
      return ((_this$trial = this.trial) === null || _this$trial === void 0 ? void 0 : _this$trial.url) || '';
    },
    /** '' without one */
    price() {
      var _this$trial2;
      return (_this$trial2 = this.trial) !== null && _this$trial2 !== void 0 && _this$trial2.price ? withNote('', priceText(this.trial.price)) : '';
    },
    stop() {
      return stopOf(this.trialWords);
    },
    /** the sentence around its link words (%1$s ... %2$s) */
    words() {
      const [before, rest = ''] = Object(external_CoreHome_["translate"])(this.gap ? 'FeinwerkUptimeMonitor_UiProReportsGap' : 'FeinwerkUptimeMonitor_UiProReports', '\u0001', '\u0002').split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return {
        before,
        link,
        after
      };
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/ProLine.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/ProLine.vue



ProLinevue_type_script_lang_ts.render = ProLinevue_type_template_id_34a402fa_render

/* harmony default export */ var ProLine = (ProLinevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/OutageList.vue?vue&type=script&lang=ts







/** a row's side in words after its cause, by its source (local, external or both) */
const SIDE_PHRASES = {
  local: 'FeinwerkUptimeMonitor_UiFromServer',
  external: 'FeinwerkUptimeMonitor_UiFromOutside',
  both: 'FeinwerkUptimeMonitor_UiFromBoth'
};
/* harmony default export */ var OutageListvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    LoginHostOutage: LoginHostOutage,
    ProLine: ProLine
  },
  props: {
    /** the rows shown (outages.ts outageRows), newest first */
    outages: {
      type: Array,
      required: true
    },
    /** each address's name without its group ("Interface", "www.example.com") */
    names: {
      type: Object,
      required: true
    },
    /** a past day or a longer period: durations are the part inside it */
    past: {
      type: Boolean,
      default: false
    },
    language: {
      type: String,
      default: ''
    },
    /** the website's timezone */
    timezone: {
      type: String,
      default: ''
    },
    /** the rows of the period that were loaded (the list shows the first ones) */
    total: {
      type: Number,
      default: 0
    },
    /** the API cut a list at its limit: the period has at least `total` outages */
    totalIsMinimum: {
      type: Boolean,
      default: false
    },
    /** "Show more" can show or load more */
    canShowMore: {
      type: Boolean,
      default: false
    },
    loadingMore: {
      type: Boolean,
      default: false
    },
    /** why "Show more" brought nothing; '' for nothing */
    moreError: {
      type: String,
      default: ''
    },
    /** the page is narrow (UptimePage's own width): the outages as a list */
    narrow: {
      type: Boolean,
      default: false
    },
    /** nothing was measured in the period: no outages say nothing */
    notMeasured: {
      type: Boolean,
      default: false
    },
    /** the screen shows results from outside: every row names its side or both */
    outside: {
      type: Boolean,
      default: false
    },
    /** a longer period: the page of the day an outage began; none: no links */
    dayLink: {
      type: Function,
      default: undefined
    },
    /**
     * the store page of Uptime Monitor Pro, for its one sentence under the newest gap: Matomo could
     * not measure itself then; '' none
     */
    proUrl: {
      type: String,
      default: ''
    },
    /** its free trial, where this Matomo can start one */
    proTrial: {
      type: Object,
      default: null
    },
    /** the page itself, for super users: a row may offer to count its outage as reachable */
    offersClear: {
      type: Boolean,
      default: false
    },
    /** what follows when the answer to that click was lost (LoginHostOutage, afterLost) */
    afterLostClear: {
      type: Function,
      default: () => Promise.resolve(false)
    }
  },
  /**
   * cleared, gone: the outage (its id) counts as reachable now, or no longer can; left: its button
   * or question goes from the row and had the focus (LoginHostOutage)
   */
  emits: ['more', 'cleared', 'gone', 'left'],
  computed: {
    marks: marks,
    /** "20 of 57" above a cut list */
    countText() {
      if (this.outages.length === 0 || this.outages.length >= this.total && !this.totalIsMinimum) {
        return '';
      }
      return Object(external_CoreHome_["translate"])(this.totalIsMinimum ? 'FeinwerkUptimeMonitor_UiOutagesOfAtLeast' : 'FeinwerkUptimeMonitor_UiOutagesOf', String(this.outages.length), String(this.total));
    },
    /** the row with the sentence about Pro: the newest gap of the list; '' none */
    proKey() {
      const gap = this.proUrl ? this.outages.find(row => row.type === 'gap') : undefined;
      return gap ? gap.key : '';
    },
    /** the side helps only once results come from outside (the free plugin checks from Matomo) */
    hasExternal() {
      return this.outside || this.outages.some(row => row.source === 'external' || row.source === 'both');
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    when(iso) {
      return dateTime(iso, this.language, this.timezone);
    },
    /**
     * the whole length; on a past day or longer period the part inside it, "30 min of 1 h"; "at
     * least 19 min" where the checks from outside ended before the outage, "1 h of at least 1 h
     * 10 min" where that was after the period
     */
    length(row) {
      const atLeast = text => Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutageAtLeast', text);
      const whole = duration(row.durationSeconds, this.language);
      const part = this.past ? duration(row.durationInPeriodSeconds, this.language) : whole;
      if (part === whole) {
        return row.atLeast ? atLeast(whole) : whole;
      }
      const text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPartOfWhole', part, row.atLeast && !row.atLeastInPeriod ? atLeast(whole) : whole);
      return row.atLeastInPeriod ? atLeast(text) : text;
    },
    breakParts: breakParts,
    /** "Matomo: Interface, Tracker endpoint and JavaScript tracker": the group named once */
    what(row) {
      if (row.type === 'gap') {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiGap');
      }
      const names = listOf(this.namesOf(row), this.language);
      return row.group === 'matomo' ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMatomoTarget', names) : names;
    },
    /** the names of the row's addresses, each once */
    namesOf(row) {
      return row.incidents.map(i => ({
        key: i.targetKey || '',
        kind: i.kind || ''
      })).filter((t, n, all) => all.findIndex(o => o.key === t.key) === n).sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.key.localeCompare(b.key)).map(t => this.names[t.key] || t.key);
    },
    /**
     * what() for a narrow page, in pieces that begin on a line of their own where they do not fit
     * beside the one before (uptime.less): each address of a website with the comma after it and
     * the "and" before it. Matomo's addresses have short names: one piece
     */
    pieces(row) {
      if (row.type === 'gap' || row.group === 'matomo') {
        return [{
          before: '',
          text: this.what(row),
          space: ''
        }];
      }
      const out = [];
      let before = '';
      listParts(this.namesOf(row), this.language).forEach(({
        index,
        text
      }) => {
        if (index >= 0) {
          out.push({
            before,
            text,
            space: ''
          });
          before = '';
          return;
        }
        // what stands between two addresses, ", " or ", and ": the comma, and the word
        const word = text.search(/[^\s,\u3001\uff0c\u060c]/);
        const mark = word < 0 ? text : text.slice(0, word);
        before = word < 0 ? '' : text.slice(word);
        out[out.length - 1].text += mark.trim();
        out[out.length - 1].space = /\s/.test(mark) ? ' ' : '';
      });
      return out;
    },
    /** start and end of the outage the row's button counts as reachable, not of the whole row */
    offered(row) {
      const own = row.incidents.find(i => i.idIncident === row.clearable);
      return {
        start: (own === null || own === void 0 ? void 0 : own.start) || row.start,
        end: (own === null || own === void 0 ? void 0 : own.end) || row.start
      };
    },
    /**
     * The address whose outage the row's button counts as reachable, where the row has others too:
     * those stay down. '' without another one.
     */
    clearedAlone(row) {
      var _row$incidents$find;
      const own = ((_row$incidents$find = row.incidents.find(i => i.idIncident === row.clearable)) === null || _row$incidents$find === void 0 ? void 0 : _row$incidents$find.targetKey) || '';
      return row.incidents.some(i => i.targetKey !== own) ? this.names[own] || own : '';
    },
    /** the causes of the merged outages, each once */
    cause(row) {
      if (row.type === 'gap') {
        return '';
      }
      const causes = row.incidents.map(i => causeText(i.cause, i.detail)).filter((c, n, all) => c !== '' && all.indexOf(c) === n);
      return listOf(causes, this.language);
    },
    /**
     * the side after the cause, in the narrow list and the table: "from outside", "from the Matomo
     * server", both; the server's name whole. Where the checks from outside ended before the
     * outage, until when: "from outside until 6:09 PM, still open then"
     */
    sidePhrase(row) {
      if (row.atLeast && row.source === 'external') {
        const end = new Date(Date.parse(row.start) + row.durationSeconds * 1000).toISOString();
        const sameDay = dayKey(row.start, this.timezone) === dayKey(end, this.timezone);
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutageOpenThen', sameDay ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromOutsideUntil', hourOf(end, this.language, this.timezone)) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromOutsideUntilDay', this.when(end)));
      }
      return keepServer(Object(external_CoreHome_["translate"])(SIDE_PHRASES[row.source] || SIDE_PHRASES.local));
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/OutageList.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/OutageList.vue



OutageListvue_type_script_lang_ts.render = OutageListvue_type_template_id_3be58243_render

/* harmony default export */ var OutageList = (OutageListvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/TargetPanel.vue?vue&type=template&id=12547a31

const TargetPanelvue_type_template_id_12547a31_hoisted_1 = ["aria-labelledby"];
const TargetPanelvue_type_template_id_12547a31_hoisted_2 = {
  class: "fwum-panel__head"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_3 = ["id"];
const TargetPanelvue_type_template_id_12547a31_hoisted_4 = ["aria-label", "title"];
const TargetPanelvue_type_template_id_12547a31_hoisted_5 = {
  class: "fwum-panel__body"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_6 = {
  key: 0,
  class: "fwum-muted fwum-panel__notice"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_7 = {
  key: 1,
  class: "fwum-muted",
  "aria-busy": "true"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_8 = {
  key: 2,
  class: "fwum-panel__failed",
  role: "alert"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_9 = {
  class: "fwum-inline-error"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_10 = {
  key: 3,
  class: "fwum-inline-error",
  role: "alert"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_11 = {
  key: 4,
  class: "fwum-suggestions"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_12 = {
  class: "fwum-suggestions__kind"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_13 = {
  class: "fwum-suggestions__url"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_14 = ["disabled", "onClick"];
const TargetPanelvue_type_template_id_12547a31_hoisted_15 = {
  key: 5,
  class: "fwum-edit-list"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_16 = ["data-fwum-key"];
const TargetPanelvue_type_template_id_12547a31_hoisted_17 = {
  class: "fwum-edit-list__row"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_18 = {
  class: "fwum-edit-list__toggle"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_19 = ["checked", "disabled", "aria-label", "onChange"];
const TargetPanelvue_type_template_id_12547a31_hoisted_20 = {
  "aria-hidden": "true"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_21 = {
  class: "fwum-edit-list__url"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_22 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("wbr", null, null, -1);
const TargetPanelvue_type_template_id_12547a31_hoisted_23 = {
  class: "fwum-muted"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_24 = {
  key: 0,
  class: "fwum-edit-list__actions"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_25 = ["title", "aria-label", "onClick"];
const TargetPanelvue_type_template_id_12547a31_hoisted_26 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-edit",
  "aria-hidden": "true"
}, null, -1);
const TargetPanelvue_type_template_id_12547a31_hoisted_27 = [TargetPanelvue_type_template_id_12547a31_hoisted_26];
const TargetPanelvue_type_template_id_12547a31_hoisted_28 = ["title", "aria-label", "disabled", "onClick"];
const TargetPanelvue_type_template_id_12547a31_hoisted_29 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-delete",
  "aria-hidden": "true"
}, null, -1);
const TargetPanelvue_type_template_id_12547a31_hoisted_30 = [TargetPanelvue_type_template_id_12547a31_hoisted_29];
const TargetPanelvue_type_template_id_12547a31_hoisted_31 = {
  key: 0,
  class: "fwum-edit-list__edit"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_32 = ["onUpdate:modelValue", "aria-label", "aria-invalid", "aria-describedby", "onInput", "onKeydown"];
const TargetPanelvue_type_template_id_12547a31_hoisted_33 = ["title", "aria-label", "onClick"];
const TargetPanelvue_type_template_id_12547a31_hoisted_34 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-close",
  "aria-hidden": "true"
}, null, -1);
const TargetPanelvue_type_template_id_12547a31_hoisted_35 = [TargetPanelvue_type_template_id_12547a31_hoisted_34];
const TargetPanelvue_type_template_id_12547a31_hoisted_36 = ["id"];
const TargetPanelvue_type_template_id_12547a31_hoisted_37 = {
  key: 1,
  class: "fwum-edit-list__confirm",
  role: "group"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_38 = {
  key: 0
};
const TargetPanelvue_type_template_id_12547a31_hoisted_39 = ["onClick"];
const TargetPanelvue_type_template_id_12547a31_hoisted_40 = ["disabled", "onClick"];
const TargetPanelvue_type_template_id_12547a31_hoisted_41 = ["id"];
const TargetPanelvue_type_template_id_12547a31_hoisted_42 = {
  class: "fwum-add__row"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_43 = ["aria-label"];
const TargetPanelvue_type_template_id_12547a31_hoisted_44 = {
  value: "web"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_45 = {
  value: "proxy"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_46 = ["aria-label", "aria-invalid", "aria-describedby"];
const TargetPanelvue_type_template_id_12547a31_hoisted_47 = ["disabled"];
const TargetPanelvue_type_template_id_12547a31_hoisted_48 = ["id"];
const TargetPanelvue_type_template_id_12547a31_hoisted_49 = ["id"];
const TargetPanelvue_type_template_id_12547a31_hoisted_50 = {
  class: "fwum-panel__foot"
};
const TargetPanelvue_type_template_id_12547a31_hoisted_51 = ["disabled"];
function TargetPanelvue_type_template_id_12547a31_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    class: "fwum-panel-backdrop",
    onClick: _cache[8] || (_cache[8] = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withModifiers"])((...args) => _ctx.close && _ctx.close(...args), ["self"]))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", {
    ref: "panel",
    class: "fwum-panel",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": _ctx.titleId,
    tabindex: "-1"
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", TargetPanelvue_type_template_id_12547a31_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h2", {
    id: _ctx.titleId,
    class: "fwum-panel__title"
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.siteName ? _ctx.translate('FeinwerkUptimeMonitor_UiTargetsTitleOf', _ctx.siteName) : _ctx.translate('FeinwerkUptimeMonitor_UiTargetsTitle')), 9, TargetPanelvue_type_template_id_12547a31_hoisted_3), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwum-panel__close",
    "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiClose'),
    title: _ctx.translate('FeinwerkUptimeMonitor_UiClose'),
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.close && _ctx.close(...args))
  }, "×", 8, TargetPanelvue_type_template_id_12547a31_hoisted_4)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", TargetPanelvue_type_template_id_12547a31_hoisted_5, [_ctx.notice ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", TargetPanelvue_type_template_id_12547a31_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.notice), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.loading ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", TargetPanelvue_type_template_id_12547a31_hoisted_7, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoading')), 1)) : _ctx.loadFailed ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", TargetPanelvue_type_template_id_12547a31_hoisted_8, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", TargetPanelvue_type_template_id_12547a31_hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.changeSaved ? 'FeinwerkUptimeMonitor_UiTargetsRefreshFailed' : 'FeinwerkUptimeMonitor_UiTargetsLoadFailed')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    ref: "retry",
    type: "button",
    class: "btn btn-outline",
    onClick: _cache[1] || (_cache[1] = (...args) => _ctx.retry && _ctx.retry(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiRetry')), 513)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.topError ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", TargetPanelvue_type_template_id_12547a31_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.topError), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.suggestions.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("section", TargetPanelvue_type_template_id_12547a31_hoisted_11, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h3", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiSuggestions')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ul", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.suggestions, suggestion => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: suggestion.key + suggestion.url
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetPanelvue_type_template_id_12547a31_hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.kindLabel(suggestion.kind, suggestion.key)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetPanelvue_type_template_id_12547a31_hoisted_13, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(suggestion.url), 1), _ctx.canAdopt(suggestion) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "btn btn-outline btn-small",
      disabled: _ctx.busy,
      onClick: $event => _ctx.adopt(suggestion)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdopt')), 9, TargetPanelvue_type_template_id_12547a31_hoisted_14)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
  }), 128))])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.targets.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", TargetPanelvue_type_template_id_12547a31_hoisted_15, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.targets, target => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: target.targetKey,
      "data-fwum-key": target.targetKey
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", TargetPanelvue_type_template_id_12547a31_hoisted_17, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("label", TargetPanelvue_type_template_id_12547a31_hoisted_18, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
      type: "checkbox",
      "data-fwum-focus": "toggle",
      checked: target.enabled,
      disabled: _ctx.busy,
      "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiCheckTarget', _ctx.addressOf(target)),
      onChange: $event => _ctx.toggle(target, $event)
    }, null, 40, TargetPanelvue_type_template_id_12547a31_hoisted_19), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("small", TargetPanelvue_type_template_id_12547a31_hoisted_20, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(target.enabled ? 'FeinwerkUptimeMonitor_UiOn' : 'FeinwerkUptimeMonitor_UiOff')), 1)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-edit-list__address", {
        'is-off': !target.enabled
      }])
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetPanelvue_type_template_id_12547a31_hoisted_21, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.breakParts(_ctx.addressOf(target)), (part, p) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: p
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1), TargetPanelvue_type_template_id_12547a31_hoisted_22], 64);
    }), 128))]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetPanelvue_type_template_id_12547a31_hoisted_23, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.joined(_ctx.kindLabel(target.kind, target.targetKey), _ctx.sourceLabel(target.urlSource))), 1)], 2), !_ctx.drafts[target.targetKey] && _ctx.removing !== target.targetKey ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetPanelvue_type_template_id_12547a31_hoisted_24, [target.url !== null ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 0,
      type: "button",
      class: "btn-flat fwum-icon-only",
      "data-fwum-focus": "change",
      title: _ctx.translate('FeinwerkUptimeMonitor_UiChange'),
      "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiAnswerGroup', _ctx.translate('FeinwerkUptimeMonitor_UiChange'), _ctx.addressOf(target)),
      onClick: $event => _ctx.startEdit(target)
    }, TargetPanelvue_type_template_id_12547a31_hoisted_27, 8, TargetPanelvue_type_template_id_12547a31_hoisted_25)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), target.urlSource !== 'default' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: 1,
      type: "button",
      class: "btn-flat fwum-icon-only",
      title: _ctx.removeWord(target),
      "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiAnswerGroup', _ctx.removeWord(target), _ctx.addressOf(target)),
      disabled: _ctx.busy,
      onClick: $event => _ctx.startRemove(target)
    }, TargetPanelvue_type_template_id_12547a31_hoisted_30, 8, TargetPanelvue_type_template_id_12547a31_hoisted_28)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.drafts[target.targetKey] ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", TargetPanelvue_type_template_id_12547a31_hoisted_31, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
      "onUpdate:modelValue": $event => _ctx.drafts[target.targetKey].url = $event,
      type: "url",
      class: "browser-default fwum-input",
      "data-fwum-focus": "url",
      "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiAnswerGroup', _ctx.translate('FeinwerkUptimeMonitor_UiUrl'), _ctx.addressOf(target)),
      "aria-invalid": _ctx.isWrong(target.targetKey, _ctx.draftError(target)),
      "aria-describedby": _ctx.describedBy(target.targetKey, _ctx.draftError(target)),
      onInput: $event => _ctx.forget(target.targetKey),
      onKeydown: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withKeys"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withModifiers"])($event => _ctx.saveUrl(target), ["prevent"]), ["enter"])
    }, null, 40, TargetPanelvue_type_template_id_12547a31_hoisted_32), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelText"], _ctx.drafts[target.targetKey].url]]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "btn-flat fwum-icon-only",
      title: _ctx.translate('FeinwerkUptimeMonitor_UiCancel'),
      "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiAnswerGroup', _ctx.translate('FeinwerkUptimeMonitor_UiCancel'), _ctx.addressOf(target)),
      onClick: $event => _ctx.cancel(target.targetKey)
    }, TargetPanelvue_type_template_id_12547a31_hoisted_35, 8, TargetPanelvue_type_template_id_12547a31_hoisted_33), _ctx.draftError(target) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
      key: 0,
      id: _ctx.errorId(target.targetKey),
      class: "fwum-inline-error"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.draftError(target)), 9, TargetPanelvue_type_template_id_12547a31_hoisted_36)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : _ctx.removing === target.targetKey ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", TargetPanelvue_type_template_id_12547a31_hoisted_37, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.removeQuestion(target), (part, p) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: p
      }, [part.code ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("code", TargetPanelvue_type_template_id_12547a31_hoisted_38, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part.text), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 1
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part.text), 1)], 64))], 64);
    }), 128))]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "btn btn-outline btn-small",
      "data-fwum-focus": "confirm",
      onClick: $event => _ctx.cancel(target.targetKey)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCancel')), 9, TargetPanelvue_type_template_id_12547a31_hoisted_39), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "btn btn-outline btn-small",
      "data-fwum-focus": "remove",
      disabled: _ctx.busy,
      onClick: $event => _ctx.remove(target)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.removeWord(target)), 9, TargetPanelvue_type_template_id_12547a31_hoisted_40)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.errors[target.targetKey] ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
      key: 2,
      id: _ctx.answerId(target.targetKey),
      class: "fwum-inline-error",
      role: "alert"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.errors[target.targetKey].text), 9, TargetPanelvue_type_template_id_12547a31_hoisted_41)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, TargetPanelvue_type_template_id_12547a31_hoisted_16);
  }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.idSite > 0 && !_ctx.loading && !_ctx.loadFailed ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("form", {
    key: 6,
    class: "fwum-add",
    onSubmit: _cache[6] || (_cache[6] = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withModifiers"])((...args) => _ctx.add && _ctx.add(...args), ["prevent"]))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("h3", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdd')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", TargetPanelvue_type_template_id_12547a31_hoisted_42, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("select", {
    "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => _ctx.newKind = $event),
    class: "browser-default fwum-select",
    "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiAddKind'),
    onChange: _cache[3] || (_cache[3] = $event => _ctx.forget('add'))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("option", TargetPanelvue_type_template_id_12547a31_hoisted_44, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAddWeb')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("option", TargetPanelvue_type_template_id_12547a31_hoisted_45, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiKind_proxy')), 1)], 40, TargetPanelvue_type_template_id_12547a31_hoisted_43), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelSelect"], _ctx.newKind]]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("input", {
    ref: "newUrl",
    "onUpdate:modelValue": _cache[4] || (_cache[4] = $event => _ctx.newUrl = $event),
    type: "url",
    class: "browser-default fwum-input",
    placeholder: "https://",
    "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiUrl'),
    "aria-invalid": _ctx.isWrong('add', _ctx.newError),
    "aria-describedby": _ctx.describedBy('add', _ctx.newError),
    onInput: _cache[5] || (_cache[5] = $event => _ctx.forget('add'))
  }, null, 40, TargetPanelvue_type_template_id_12547a31_hoisted_46), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vModelText"], _ctx.newUrl]]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "submit",
    class: "btn btn-outline btn-small",
    disabled: _ctx.busy || _ctx.refusal(_ctx.newUrl, _ctx.newKind) !== ''
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdd')), 9, TargetPanelvue_type_template_id_12547a31_hoisted_47)]), _ctx.newError ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
    key: 0,
    id: _ctx.errorId('add'),
    class: "fwum-inline-error"
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.newError), 9, TargetPanelvue_type_template_id_12547a31_hoisted_48)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.errors.add ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
    key: 1,
    id: _ctx.answerId('add'),
    class: "fwum-inline-error",
    role: "alert"
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.errors.add.text), 9, TargetPanelvue_type_template_id_12547a31_hoisted_49)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 32)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", TargetPanelvue_type_template_id_12547a31_hoisted_50, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "btn fwum-primary",
    disabled: _ctx.busy,
    onClick: _cache[7] || (_cache[7] = (...args) => _ctx.done && _ctx.done(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.doneKey)), 9, TargetPanelvue_type_template_id_12547a31_hoisted_51)])], 8, TargetPanelvue_type_template_id_12547a31_hoisted_1)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/TargetPanel.vue?vue&type=template&id=12547a31

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/TargetPanel.vue?vue&type=script&lang=ts






/** the longest address the API takes, in bytes */
const LONGEST = 2048;
/* harmony default export */ var TargetPanelvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    idSite: {
      type: Number,
      required: true
    },
    /** the website's name for the title ("Check targets: <name>") */
    siteName: {
      type: String,
      default: ''
    },
    /**
     * one muted line at the top while the checks send nothing (Matomo's internet features off),
     * which also leaves the suggestions empty; the opener picks the words
     */
    notice: {
      type: String,
      default: ''
    },
    /**
     * the key of an address that works only with https: its change opens with the https address
     * filled in, to be saved
     */
    edit: {
      type: String,
      default: ''
    },
    /**
     * the key of one of Matomo's own addresses set by hand (their keys are their kinds: tracker,
     * js): the panel opens at its reset question ("Use the setting again" on the admin page)
     */
    resetKey: {
      type: String,
      default: ''
    },
    /** counts the page's automatic first checks: the first one of all finds the addresses */
    found: {
      type: Number,
      default: 0
    },
    /** a saved address is checked as soon as the panel is closed */
    checks: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close'],
  data() {
    return {
      targets: [],
      suggestions: [],
      busy: false,
      loading: true,
      loadFailed: false,
      /** how many times the list was asked for: only the newest answer counts */
      loads: 0,
      /** the last change was saved, as its answer says */
      changeSaved: false,
      removing: '',
      changed: false,
      /**
       * why something was not saved, each at its place: the key of a target's row, 'add' for the
       * add row, '' for the top. It goes as soon as its field changes or its form is left
       */
      errors: {},
      /** the changes whose answer was lost, until a list has come */
      lost: [],
      /** the change that is being saved (busy): resolves once it is answered, or the limit over */
      saving: null,
      closed: false,
      /** the open forms, by the key of their row, the one opened last at the end */
      drafts: {},
      /**
       * the page checks at once when the panel closes where an address was added that is there and
       * switched on by then: whether the list shows it, and whether a list came since ...
       */
      added: [],
      /** ... and for a changed one that is switched on by then: their keys */
      changedKeys: [],
      /** the address whose change is still to be opened (edit), '' none or done */
      toEdit: this.edit,
      /** the address whose reset question is still to be opened (remove), '' none or done */
      toRemove: this.resetKey,
      newKind: 'web',
      newUrl: '',
      opener: null,
      titleId: `fwum-panel-${Math.random().toString(36).slice(2, 8)}`,
      /** where the focus goes once the list is back after a change: [target key, control] */
      focusAfter: null,
      bodyOverflow: ''
    };
  },
  computed: {
    /** what is wrong with the address typed in the add row, '' nothing (or nothing typed yet) */
    newError() {
      return ['', 'https://'].includes(this.newUrl) ? '' : this.refusal(this.newUrl, this.newKind);
    },
    /**
     * the words of the button at the foot: "Done", and while something is typed and not saved
     * what it does with that; an address that is switched off is not checked
     */
    doneKey() {
      const changed = this.targets.filter(t => this.isChanged(t));
      if (!changed.length && !this.adds()) {
        return 'FeinwerkUptimeMonitor_UiDone';
      }
      return this.checks && (this.adds() || changed.some(t => t.enabled)) ? 'FeinwerkUptimeMonitor_UiSaveAndCheck' : 'FeinwerkUptimeMonitor_UiSaveAndClose';
    },
    /** the error whose row is not there, or that has none: '' nothing */
    topError() {
      const key = Object.keys(this.errors).find(k => k === 'add' ? this.idSite <= 0 : !this.targets.some(t => t.targetKey === k));
      return key === undefined ? '' : this.errors[key].text;
    }
  },
  watch: {
    found() {
      // a change that is being saved loads the list itself
      if (!this.busy) {
        this.load();
      }
    }
  },
  mounted() {
    this.opener = document.activeElement;
    this.$refs.panel.focus();
    // on the document: a control that disappears (Change, Remove, Cancel) leaves the focus on the
    // body, where keys on the panel element would no longer arrive
    document.addEventListener('keydown', this.onKey);
    this.bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.load().then(() => {
      this.openEdit();
      this.openRemove();
    });
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.onKey);
    document.body.style.overflow = this.bodyOverflow;
  },
  methods: {
    translate: external_CoreHome_["translate"],
    /** an address breaks after its dots and slashes, as the page's address labels do */
    breakParts: breakParts,
    joined: joined,
    /**
     * Loads the list, also after every change; resolves with whether it came. One that is late or
     * lost says nothing over the one asked for after it.
     */
    load() {
      this.loads += 1;
      const run = this.loads;
      this.loadFailed = false;
      return withinLimit(api.targets(this.idSite)).catch(() => null).then(answer => {
        if (run !== this.loads) {
          return false;
        }
        if (answer) {
          this.targets = answer.targets.filter(t => t.kind !== 'processing');
          this.suggestions = answer.suggestions;
          this.added.forEach(address => {
            address.listed = true;
          });
          this.settleLost();
        }
        this.loadFailed = !answer;
        this.loading = false;
        this.restoreFocus();
        return !!answer;
      });
    },
    /**
     * "Try again": the loading line instead of the failure, and no add form, until the list is
     * there; the focus waits on the panel, then goes to the list's first switch, or back to "Try
     * again" when it failed again. Not from a field or button it was put to meanwhile.
     */
    retry() {
      const panel = this.$refs.panel;
      panel.focus();
      this.loading = true;
      this.load().then(loaded => {
        this.$nextTick(() => {
          const next = loaded ? panel.querySelector('[data-fwum-focus="toggle"]') : this.$refs.retry;
          const active = document.activeElement;
          if (next && (active === panel || !panel.contains(active))) {
            next.focus();
          }
          this.openEdit();
          this.openRemove();
        });
      });
    },
    /** once the list is there: the reset question the panel was opened for */
    openRemove() {
      // a list that could not be loaded keeps the question for "Try again"
      if (this.loadFailed) {
        return;
      }
      const target = this.targets.find(t => t.targetKey === this.toRemove);
      this.toRemove = '';
      if (target && target.urlSource !== 'default') {
        this.startRemove(target);
      }
    },
    /** once the list is there: the change the panel was opened for, with the https address */
    openEdit() {
      const target = this.targets.find(t => t.targetKey === this.toEdit);
      const url = target ? this.urlOf(target) : null;
      if (!target || !url) {
        return;
      }
      this.toEdit = '';
      this.startEdit(target);
      this.drafts[target.targetKey].url = httpsOf(url);
      this.showStart();
    },
    /** Moves the focus to a control of a target's row, or to the panel when that row is gone. */
    focusRow(key, control) {
      this.$nextTick(() => {
        const panel = this.$refs.panel;
        if (!panel) {
          return;
        }
        const row = Array.from(panel.querySelectorAll('[data-fwum-key]')).find(li => li.dataset.fwumKey === key);
        const target = (row === null || row === void 0 ? void 0 : row.querySelector(`[data-fwum-focus="${control}"]`)) || (row === null || row === void 0 ? void 0 : row.querySelector('[data-fwum-focus="toggle"]'));
        (target || panel).focus();
        // the whole row, not only the field: on a phone the field alone can end at the lower edge,
        // with what is wrong about it, or the buttons of a question, out of sight below it
        if (row && typeof row.scrollIntoView === 'function') {
          row.scrollIntoView({
            block: 'nearest'
          });
        }
      });
    },
    /** Moves the focus to the field of the add row, with the sentence under it in sight. */
    focusAdd() {
      const field = this.$refs.newUrl;
      if (field && field.form) {
        field.focus();
        field.form.scrollIntoView({
          block: 'nearest'
        });
      }
    },
    /** a control of a target's row, or the add row's field ('add') */
    focusPlace(key, control) {
      if (key === 'add') {
        this.focusAdd();
      } else {
        this.focusRow(key, control);
      }
    },
    /** somebody types: neither a late answer nor another row takes the focus from there */
    typing() {
      const active = document.activeElement;
      return active instanceof HTMLInputElement && active.type === 'url' && this.$refs.panel.contains(active);
    },
    restoreFocus() {
      const panel = this.$refs.panel;
      if (panel && this.typing()) {
        this.focusAfter = null;
      } else if (this.focusAfter) {
        const [key, control] = this.focusAfter;
        this.focusAfter = null;
        this.focusPlace(key, control);
      } else if (panel && !panel.contains(document.activeElement)) {
        panel.focus();
      }
    },
    /** one of Matomo's own addresses set by hand goes back to what Matomo checks without it */
    isReset(target) {
      return this.idSite <= 0 && ['ui', 'tracker', 'js'].includes(target.kind);
    },
    /** the trash's and the confirmation's word: Matomo's own addresses are reset, others deleted */
    removeWord(target) {
      return Object(external_CoreHome_["translate"])(this.isReset(target) ? 'FeinwerkUptimeMonitor_UiReset' : 'FeinwerkUptimeMonitor_UiDelete');
    },
    /**
     * the question as pieces, code: the address shown as code. A reset leads with the address it
     * brings back (getTargets resetUrl) and where it comes from, the setting "Tracker address" or
     * Matomo's own, then when it is checked and that the history stays; a switched-off target
     * keeps off, so its address is used once it is switched on again. Without that address (it
     * could not be read) what holds in general
     */
    removeQuestion(target) {
      if (!this.isReset(target)) {
        return [{
          text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiRemoveConfirm', target.url || ''),
          code: false
        }];
      }
      if (target.resetUrl) {
        const key = `${target.resetFrom === 'setting' ? 'UiResetToSetting' : 'UiResetToMatomo'}${target.enabled ? '' : 'Off'}`;
        // the sentence around one marker, the address as code in its place
        const [before, after = ''] = Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${key}`, '\u0001').split('\u0001');
        return [{
          text: before,
          code: false
        }, {
          text: target.resetUrl,
          code: true
        }, {
          text: after,
          code: false
        }].filter(part => part.text !== '');
      }
      return [{
        text: Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${target.kind === 'ui' ? 'UiResetConfirm' : 'UiResetConfirmTracker'}${target.enabled ? '' : 'Off'}`, target.url || ''),
        code: false
      }];
    },
    startRemove(target) {
      this.removing = target.targetKey;
      this.focusRow(target.targetKey, 'confirm');
    },
    /** leaves the question or the form of this row; the other rows keep theirs */
    cancel(key) {
      if (this.removing !== key) {
        this.closeForm(key);
      } else {
        this.forget(key);
        this.removing = '';
        if (this.typing()) {
          return;
        }
      }
      this.focusRow(key, 'change');
    },
    /** a target's form goes, and with it why its address was not saved */
    closeForm(key) {
      delete this.drafts[key];
      this.forget(key);
    },
    /** what was said there is old: another address is typed, or the form is left */
    forget(key) {
      delete this.errors[key];
    },
    /**
     * Something is saved anew, for these places: of the errors only those at an address that is
     * still typed elsewhere stay
     */
    dropErrors(places) {
      Object.keys(this.errors).forEach(key => {
        const typed = key === 'add' ? this.adds() : !!this.drafts[key] && !!this.rowOf(key);
        if (!typed || places.includes(key)) {
          this.forget(key);
        }
      });
    },
    /** the row whose form Escape leaves: the one with the focus, else the one opened last */
    openForm() {
      var _document$activeEleme;
      const open = Object.keys(this.drafts).filter(key => this.rowOf(key));
      const row = (_document$activeEleme = document.activeElement) === null || _document$activeEleme === void 0 ? void 0 : _document$activeEleme.closest('[data-fwum-key]');
      const key = (row === null || row === void 0 ? void 0 : row.dataset.fwumKey) || '';
      return open.includes(key) ? key : open.pop() || '';
    },
    /** another address was typed than the one the form was opened with */
    isChanged(target) {
      const draft = this.drafts[target.targetKey];
      return !!draft && draft.url.trim() !== draft.from;
    },
    /** what is wrong with the address typed in this target's form, '' nothing */
    draftError(target) {
      const {
        url
      } = this.drafts[target.targetKey];
      return url === '' ? '' : this.refusal(url, target.kind);
    },
    /**
     * the field holds a wrong address: as it is typed (wrong), or as "Done" or the server said. Not
     * where its row says that something else did not work, or that a request failed
     */
    isWrong(key, wrong) {
      var _this$errors$key;
      return wrong !== '' || !!((_this$errors$key = this.errors[key]) !== null && _this$errors$key !== void 0 && _this$errors$key.wrong);
    },
    /** the id of the sentence under a target's field, or under that of the add row ('add') */
    errorId(key) {
      return `${this.titleId}-${key}`;
    },
    /** the id of what the server said about it */
    answerId(key) {
      return `${this.errorId(key)}-answer`;
    },
    /** the sentences a screen reader reads with the field; wrong: what is wrong as it is typed */
    describedBy(key, wrong) {
      const ids = [wrong ? this.errorId(key) : '', this.errors[key] ? this.answerId(key) : ''];
      return ids.filter(id => id).join(' ') || undefined;
    },
    /** something is typed in the add row */
    adds() {
      return this.newUrl.trim() !== '' && this.newUrl.trim() !== 'https://';
    },
    /**
     * "Done" never drops what was typed: a valid address in the add row or in the open forms is
     * saved first, an invalid one keeps the panel open with its message next to the field, and so
     * does what is typed on while they are saved. So one click tells everything that is wrong, here
     * or for the server. A form nobody typed in saves nothing: its row may show another address by
     * now.
     */
    done() {
      const typed = this.adds();
      // a website has one tracking proxy: one to add takes the place of the address in its form
      const added = t => typed && this.newKind === 'proxy' && t.kind === 'proxy';
      const changed = this.targets.filter(t => this.isChanged(t) && !added(t));
      const wrong = changed.filter(t => this.refusal(this.drafts[t.targetKey].url, t.kind)).map(t => t.targetKey);
      // nothing is said at a field that was emptied, until now
      wrong.filter(key => !this.drafts[key].url).forEach(key => {
        this.errors[key] = {
          text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_ErrorUrl'),
          lost: false,
          wrong: true
        };
      });
      if (typed && this.refusal(this.newUrl, this.newKind)) {
        wrong.push('add');
      }
      // each with where its message shows
      const saves = changed.filter(t => !wrong.includes(t.targetKey)).map(t => [this.urlChange(t), t.targetKey]);
      if (typed && this.idSite > 0 && !wrong.includes('add')) {
        saves.push([this.addition(this.newKind, this.newUrl.trim()), 'add']);
      }
      // to the first one from the top that is not saved: it may be out of sight
      const places = [...changed.map(t => t.targetKey), 'add'];
      const first = left => places.find(where => left.includes(where)) || '';
      if (!saves.length) {
        if (wrong.length) {
          this.focusPlace(first(wrong), 'url');
        } else {
          this.close();
        }
        return;
      }
      this.busy = true;
      this.dropErrors(saves.map(([, where]) => where));
      const failures = [];
      // every one is waited for, so the list asked for after a failure has the others
      this.saving = Promise.all(saves.map(([change, where]) => change.send().then(() => {
        this.changed = true;
        change.saved();
      }).catch(e => {
        failures.push({
          e,
          change,
          where
        });
      }))).then(() => {
        this.busy = false;
        if (!failures.length) {
          if (this.closed || !(this.adds() || this.targets.some(t => this.isChanged(t)))) {
            this.close();
          } else {
            this.changeSaved = true;
            this.focusAfter = wrong.length ? [first(wrong), 'url'] : null;
            this.load();
          }
          return;
        }
        failures.forEach(({
          e,
          change,
          where
        }) => this.showError(e, where, change));
        this.focusAfter = [first([...wrong, ...failures.map(({
          where
        }) => where)]), 'url'];
        this.$nextTick(() => this.restoreFocus());
        this.askWhetherSaved(failures.filter(({
          e
        }) => e === NO_ANSWER));
      });
    },
    onKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        // first out of an open removal or change, then out of the panel
        const open = this.removing || this.openForm();
        if (open) {
          this.cancel(open);
        } else {
          this.close();
        }
      } else if (event.key === 'Tab') {
        this.trap(event);
      }
    },
    /**
     * @param focus after success: [target key, control] to focus once the list is back
     * @param where where a failure shows: '' at the top, 'add' under the add row, or a target key
     * @param failFocus after a failure: [target key, control] to focus again (the button that
     *                  started it, enabled again first); null: the panel keeps or takes the focus
     */
    run(change, focus = null, where = '', failFocus = null) {
      this.busy = true;
      this.dropErrors([where]);
      this.saving = change.send().then(() => {
        this.changed = true;
        this.changeSaved = true;
        // closes its own form, unless more was typed there since; those of other addresses stay
        change.saved();
        this.removing = '';
        const typedOn = !!focus && focus[1] === 'change' && !!this.drafts[focus[0]];
        this.focusAfter = typedOn ? null : focus;
        this.load();
      }).catch(e => {
        this.showError(e, where, change);
        if (e === NO_ANSWER) {
          this.askWhetherSaved([{
            change,
            where
          }]);
        }
        // a disabled button takes no focus: enabled before the focus moves
        this.busy = false;
        this.focusAfter = failFocus;
        this.$nextTick(() => this.restoreFocus());
      }).finally(() => {
        this.busy = false;
      });
    },
    showError(e, where, {
      address
    }) {
      // the API's message as text (errorText decodes its XML escaping)
      const text = errorText(e);
      // one address too many: nothing is wrong with the one in the field
      const full = text.replace(/\d+/, '#') === Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_ErrorTargetLimit', '#');
      this.errors[where] = {
        text,
        lost: e === NO_ANSWER,
        wrong: !!address && apiMessage(e) !== '' && !full
      };
      this.changeSaved = false;
    },
    /**
     * The list anew after a failure. A change whose answer was lost may be saved all the same: the
     * next list that comes tells, whatever asked for it (settleLost); the screen behind the panel
     * loads anew in any case.
     */
    askWhetherSaved(lost) {
      this.changed = this.changed || lost.length > 0;
      this.lost = [...this.lost, ...lost];
      this.load();
    },
    /**
     * The list has come: a change whose answer was lost and that it shows is saved and counts as
     * every other one, with nothing left to try again. The sentence about it goes; it stays at
     * every change that is not saved.
     */
    settleLost() {
      const saved = this.lost.filter(({
        change
      }) => change.shown());
      const missing = this.lost.filter(({
        change
      }) => !change.shown());
      this.lost = [];
      if (!saved.length) {
        return;
      }
      saved.forEach(({
        change,
        where
      }) => {
        var _this$errors$where;
        change.saved();
        // not what the panel says about a refused one, or another lost one at the same place
        if ((_this$errors$where = this.errors[where]) !== null && _this$errors$where !== void 0 && _this$errors$where.lost && !missing.some(other => other.where === where)) {
          this.forget(where);
        }
      });
      // a form or a question that goes with it may have had the focus: on to the first address from
      // the top that is still not saved
      this.$nextTick(() => {
        const panel = this.$refs.panel;
        const next = [...this.targets.map(t => t.targetKey), 'add'].find(where => this.errors[where]);
        if (next && !this.focusAfter && panel && !panel.contains(document.activeElement)) {
          this.focusAfter = [next, 'url'];
        }
        this.restoreFocus();
      });
    },
    /**
     * the address the row stands for: right after a reset the stored one is the old one until the
     * next run, so the one it goes back to (resetUrl); else the stored one (null when the API sends
     * none). The row, its pencil, the field and what counts as changed all use it
     */
    urlOf(target) {
      if (target.urlSource === 'default' && target.resetUrl && target.resetUrl !== target.url) {
        return target.resetUrl;
      }
      return target.url;
    },
    /** the address as the row shows it, also in the switch's name */
    addressOf(target) {
      return this.urlOf(target) || this.kindLabel(target.kind, target.targetKey);
    },
    toggle(target, event) {
      const on = !target.enabled;
      const box = event && event.target instanceof HTMLInputElement ? event.target : null;
      this.run({
        send: () => api.updateTarget(this.idSite, target.targetKey, '', on ? '1' : '0').catch(e => {
          // not saved: the box shows the saved state again, like its On/Off
          if (box) {
            box.checked = !on;
          }
          throw e;
        }),
        saved: () => {
          // the panel may close before the list is back
          const row = this.rowOf(target.targetKey);
          if (row) {
            row.enabled = on;
          }
        },
        shown: () => {
          var _this$rowOf;
          return ((_this$rowOf = this.rowOf(target.targetKey)) === null || _this$rowOf === void 0 ? void 0 : _this$rowOf.enabled) === on;
        }
      }, [target.targetKey, 'toggle'], target.targetKey);
    },
    rowOf(key) {
      return this.targets.find(t => t.targetKey === key);
    },
    /** an address counts as changed: it is checked once the panel closes, and says so until then */
    checkOnClose(key) {
      if (!this.changedKeys.includes(key)) {
        this.changedKeys.push(key);
      }
    },
    /** the address typed in this target's form */
    urlChange(target) {
      const key = target.targetKey;
      const draft = this.drafts[key];
      const url = draft.url.trim();
      return {
        address: true,
        send: () => api.updateTarget(this.idSite, key, url, ''),
        saved: () => {
          this.checkOnClose(key);
          if (this.drafts[key] !== draft) {
            // left meanwhile, or opened again
            return;
          }
          if (draft.url.trim() === url) {
            this.closeForm(key);
          } else {
            // typed on since: a change of the address that is saved now
            draft.from = url;
          }
        },
        // this address, not only another one than before: somebody else may have changed it
        shown: () => {
          var _this$rowOf2;
          return ((_this$rowOf2 = this.rowOf(key)) === null || _this$rowOf2 === void 0 ? void 0 : _this$rowOf2.url) === url;
        }
      };
    },
    /**
     * For an address that takes the place of the one in this target's form: call it once that
     * address is saved. What was typed there since stays, as a change of the one saved now
     */
    replaceForm(key, url) {
      var _this$drafts$key;
      const typed = (_this$drafts$key = this.drafts[key]) === null || _this$drafts$key === void 0 ? void 0 : _this$drafts$key.url;
      return () => {
        const draft = this.drafts[key];
        if (draft && draft.url !== typed && draft.url !== draft.from) {
          draft.from = url;
        } else {
          this.closeForm(key);
        }
      };
    },
    /** one more address */
    addition(kind, url) {
      // as the server compares: an address it has already stays as it is, switched on
      const plain = value => (value || '').trim().toLowerCase().replace(/\/+$/, '');
      const replace = this.replaceForm('proxy', url);
      const shown = () => this.targets.some(t => t.kind === kind && t.enabled && plain(t.url) === plain(url));
      return {
        address: true,
        send: () => api.addTarget(this.idSite, kind, url),
        saved: () => {
          this.added.push({
            shown,
            listed: false
          });
          // not what was typed since
          if (this.newUrl.trim() === url) {
            this.newUrl = '';
            this.forget('add');
          }
          if (kind === 'proxy') {
            // a website has one
            replace();
          }
        },
        shown
      };
    },
    /** a long address shows its end, where the cursor is: here its start changed, "https" */
    showStart() {
      // after the focus, which startEdit() sets with the next tick
      this.$nextTick(() => {
        const field = document.activeElement;
        if (field instanceof HTMLInputElement && field.type === 'url') {
          field.setSelectionRange(0, 'https'.length);
          field.scrollLeft = 0;
        }
      });
    },
    startEdit(target) {
      const url = this.urlOf(target) || '';
      this.drafts[target.targetKey] = {
        url,
        from: url
      };
      this.focusRow(target.targetKey, 'url');
    },
    saveUrl(target) {
      // Enter in the field, too, waits for a change that is being saved: of two sent side by side
      // the older one may arrive last and stay
      if (this.busy || this.refusal(this.drafts[target.targetKey].url, target.kind)) {
        return;
      }
      this.run(this.urlChange(target), [target.targetKey, 'change'], target.targetKey);
    },
    remove(target) {
      // a reset takes the setting's address with the next run: closing the panel checks at once
      const reset = this.isReset(target);
      // done: a reset row stays, the focus on its pencil (a deleted row is gone: the panel);
      // refused: the question stays, with the focus on its button again
      this.run({
        send: () => api.deleteTarget(this.idSite, target.targetKey),
        saved: () => {
          if (reset) {
            this.checkOnClose(target.targetKey);
          }
          if (this.removing === target.targetKey) {
            this.removing = '';
          }
        },
        shown: () => {
          var _this$rowOf$urlSource, _this$rowOf3;
          return ((_this$rowOf$urlSource = (_this$rowOf3 = this.rowOf(target.targetKey)) === null || _this$rowOf3 === void 0 ? void 0 : _this$rowOf3.urlSource) !== null && _this$rowOf$urlSource !== void 0 ? _this$rowOf$urlSource : 'default') === 'default';
        }
      }, reset ? [target.targetKey, 'change'] : null, target.targetKey, [target.targetKey, 'remove']);
    },
    add() {
      if (this.refusal(this.newUrl, this.newKind)) {
        return;
      }
      this.run(this.addition(this.newKind, this.newUrl.trim()), null, 'add');
    },
    /**
     * Why the API would refuse this address, said while somebody types it; '' for one it takes. As
     * the API does: http or https with a host, no spaces, no user name or password, a port that is
     * one (the API reads "8o" as 8), not too long, and for what is checked without parameters (the
     * tracker, the JavaScript tracker, a proxy, a container) no "?" or "#"
     */
    refusal(value, kind) {
      var _exec;
      const url = value.trim();
      const server = ((_exec = /^https?:\/\/([^/?#]*)/i.exec(url)) === null || _exec === void 0 ? void 0 : _exec[1]) || '';
      // the last colon, never one inside the brackets of an IPv6 address
      const [, host, port] = /^(.*?)(?::([^:\]]*))?$/.exec(server) || ['', '', ''];
      if (!host) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_ErrorUrl');
      }
      if (/\s/.test(url)) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiUrlNoSpaces');
      }
      if (server.includes('@')) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiUrlNoLogin');
      }
      if (port && !(/^\d{1,5}$/.test(port) && Number(port) <= 65535)) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiUrlPort');
      }
      if (new TextEncoder().encode(url).length > LONGEST) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiUrlTooLong');
      }
      return ['tracker', 'js', 'proxy', 'container'].includes(kind) && /[?#]/.test(url) ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiUrlNoParameters') : '';
    },
    canAdopt(suggestion) {
      return suggestion.idSite === this.idSite && ['web', 'proxy', 'ui', 'tracker', 'js'].includes(suggestion.kind);
    },
    adopt(suggestion) {
      if (this.idSite > 0) {
        this.run(this.addition(suggestion.kind, suggestion.url));
        return;
      }
      const replace = this.replaceForm(suggestion.key, suggestion.url);
      this.run({
        send: () => api.updateTarget(0, suggestion.key, suggestion.url, ''),
        saved: () => {
          this.checkOnClose(suggestion.key);
          replace();
        },
        shown: () => {
          var _this$rowOf4;
          return ((_this$rowOf4 = this.rowOf(suggestion.key)) === null || _this$rowOf4 === void 0 ? void 0 : _this$rowOf4.url) === suggestion.url;
        }
      });
    },
    kindLabel(kind, key) {
      if (kind === 'container') {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiKind_container', key.replace('ctr:', ''));
      }
      return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiKind_${kind}`);
    },
    sourceLabel(source) {
      return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiSource_${source}`);
    },
    /** Keeps the focus inside the panel while it is open. */
    trap(event) {
      const panel = this.$refs.panel;
      const items = Array.from(panel.querySelectorAll('button:not([disabled]), input:not([disabled]), select, [href]'));
      if (!items.length) {
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      // also when the panel itself or nothing in it has the focus (right after it opened, or
      // after a control vanished)
      if (document.activeElement === panel || !panel.contains(document.activeElement)) {
        (event.shiftKey ? last : first).focus();
        event.preventDefault();
      } else if (event.shiftKey && document.activeElement === first) {
        last.focus();
        event.preventDefault();
      } else if (!event.shiftKey && document.activeElement === last) {
        first.focus();
        event.preventDefault();
      }
    },
    /** a change that is still being saved goes on: the screen behind hears of it once it is over */
    close() {
      if (this.closed) {
        // "Done", through after the panel was closed
        return;
      }
      this.closed = true;
      const outcome = () => {
        // an address that is switched off is not checked, one that is gone neither
        const checked = this.changedKeys.filter(key => {
          var _this$rowOf5;
          return (_this$rowOf5 = this.rowOf(key)) === null || _this$rowOf5 === void 0 ? void 0 : _this$rowOf5.enabled;
        });
        const added = this.added.some(({
          shown,
          listed
        }) => !listed || shown());
        return [this.changed, added || checked.length > 0, checked];
      };
      const later = this.busy && this.saving ? this.saving.then(outcome) : null;
      this.$emit('close', outcome(), later);
      if (this.opener) {
        this.opener.focus();
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/TargetPanel.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/TargetPanel.vue



TargetPanelvue_type_script_lang_ts.render = TargetPanelvue_type_template_id_12547a31_render

/* harmony default export */ var TargetPanel = (TargetPanelvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/FeedbackBar.vue?vue&type=template&id=84838216

const FeedbackBarvue_type_template_id_84838216_hoisted_1 = ["title"];
const FeedbackBarvue_type_template_id_84838216_hoisted_2 = ["title"];
const FeedbackBarvue_type_template_id_84838216_hoisted_3 = ["title", "aria-label", "aria-pressed", "disabled", "onClick"];
const FeedbackBarvue_type_template_id_84838216_hoisted_4 = ["d"];
const FeedbackBarvue_type_template_id_84838216_hoisted_5 = ["title"];
const FeedbackBarvue_type_template_id_84838216_hoisted_6 = {
  class: "fwum-feedback__lead"
};
const FeedbackBarvue_type_template_id_84838216_hoisted_7 = ["href"];
const FeedbackBarvue_type_template_id_84838216_hoisted_8 = ["href", "title"];
const FeedbackBarvue_type_template_id_84838216_hoisted_9 = {
  viewBox: "0 0 24 24",
  width: "14",
  height: "14",
  "aria-hidden": "true",
  focusable: "false"
};
const FeedbackBarvue_type_template_id_84838216_hoisted_10 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("circle", {
  cx: "12",
  cy: "12",
  r: "9"
}, null, -1);
const FeedbackBarvue_type_template_id_84838216_hoisted_11 = ["d"];
const FeedbackBarvue_type_template_id_84838216_hoisted_12 = {
  class: "fwum-feedback__word"
};
function FeedbackBarvue_type_template_id_84838216_render(_ctx, _cache, $props, $setup, $data, $options) {
  return _ctx.feedback.enabled || _ctx.feedback.supportUrl ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 0,
    ref: "bar",
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-feedback", {
      'is-voted': _ctx.vote !== '',
      'is-narrow': _ctx.narrow,
      'has-write-link': _ctx.writes
    }])
  }, [_ctx.feedback.enabled ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    ref: "question",
    class: "fwum-feedback__question",
    title: _ctx.question
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.question), 9, FeedbackBarvue_type_template_id_84838216_hoisted_1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: "fwum-feedback__short",
    title: _ctx.question,
    "aria-hidden": "true"
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.tr('FeedbackQuestionShort')), 9, FeedbackBarvue_type_template_id_84838216_hoisted_2), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.choices, choice => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
      key: choice,
      ref_for: true,
      ref: "thumbs",
      type: "button",
      class: "fwum-feedback__thumb",
      title: _ctx.vote === '' ? _ctx.label(choice) : undefined,
      "aria-label": _ctx.label(choice),
      "aria-pressed": _ctx.vote === choice ? 'true' : 'false',
      disabled: _ctx.vote !== '',
      onClick: $event => _ctx.send(choice, $event)
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", {
      viewBox: "0 0 24 24",
      width: "14",
      height: "14",
      "aria-hidden": "true",
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(`fwum-feedback__icon--${choice}`)
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("path", {
      d: _ctx.thumbPath
    }, null, 8, FeedbackBarvue_type_template_id_84838216_hoisted_4)], 2))], 8, FeedbackBarvue_type_template_id_84838216_hoisted_3);
  }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    ref: "thanks",
    class: "fwum-feedback__thanks",
    role: "status",
    title: _ctx.narrow && _ctx.thanks || undefined
  }, [_ctx.writes ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FeedbackBarvue_type_template_id_84838216_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.tr('FeedbackThanksDown')) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    ref: "write",
    class: "fwum-feedback__write",
    href: _ctx.feedback.supportUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    onClick: _cache[0] || (_cache[0] = (...args) => _ctx.follow && _ctx.follow(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.tr('FeedbackThanksDownLink')), 9, FeedbackBarvue_type_template_id_84838216_hoisted_7)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.thanks), 1)], 64))], 8, FeedbackBarvue_type_template_id_84838216_hoisted_5)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.feedback.supportUrl && !_ctx.writes ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
    key: 1,
    ref: "support",
    class: "fwum-feedback__support",
    href: _ctx.feedback.supportUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    title: _ctx.tr('SupportTitle'),
    onClick: _cache[1] || (_cache[1] = (...args) => _ctx.follow && _ctx.follow(...args))
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", FeedbackBarvue_type_template_id_84838216_hoisted_9, [FeedbackBarvue_type_template_id_84838216_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("path", {
    d: _ctx.helpPath
  }, null, 8, FeedbackBarvue_type_template_id_84838216_hoisted_11)])), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", FeedbackBarvue_type_template_id_84838216_hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.tr('Support')), 1)], 8, FeedbackBarvue_type_template_id_84838216_hoisted_8)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/FeedbackBar.vue?vue&type=template&id=84838216

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/FeedbackBar.vue?vue&type=script&lang=ts


const PLUGIN = 'FeinwerkUptimeMonitor';
/** a thumb outline (24 x 24); the down thumb is the same, rotated */
const THUMB_PATH = 'M3 10h4v10H3zM7 10l4-7c1.3 0 2.2 1.1 2 2.4L12.4 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7';
/** a row that leaves the question less than this and cuts it shows the short one (px) */
const ROOM = 160;
/** a click this soon after a vote is the second one of a double click on the thumb (ms) */
const DOUBLE_CLICK = 600;
/** localStorage: this browser's vote per question and plugin version (a convenience only) */
function storageKey(topic) {
  return `${PLUGIN}.feedback.${topic}`;
}
function storedVote(topic, version) {
  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey(topic)) || '{}');
    return stored.version === version && (stored.vote === 'up' || stored.vote === 'down') ? stored.vote : '';
  } catch (e) {
    return '';
  }
}
/* harmony default export */ var FeedbackBarvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    idSite: {
      type: Number,
      required: true
    },
    /** the store "topic": one of the plugin's PluginFeedback::TOPICS */
    topic: {
      type: String,
      required: true
    },
    /** the question, already translated */
    question: {
      type: String,
      required: true
    },
    feedback: {
      type: Object,
      default: () => ({
        enabled: false,
        supportUrl: '',
        version: ''
      })
    }
  },
  data() {
    return {
      vote: storedVote(this.topic, this.feedback.version),
      /** too little room for the text beside the word "Support": the icon alone */
      narrow: false,
      /** when this page voted */
      votedAt: 0,
      resize: null
    };
  },
  computed: {
    choices() {
      return ['up', 'down'];
    },
    thumbPath() {
      return THUMB_PATH;
    },
    helpPath() {
      return 'M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01';
    },
    thanks() {
      if (this.vote === '') {
        return '';
      }
      return this.writes ? `${this.tr('FeedbackThanksDown')} ${this.tr('FeedbackThanksDownLink')}` : this.tr('FeedbackThanks');
    },
    /** after a thumb down the thanks asks what is missing and ends with the link to write it */
    writes() {
      return this.vote === 'down' && !!this.feedback.supportUrl;
    }
  },
  watch: {
    vote() {
      this.fit();
    }
  },
  mounted() {
    this.fit();
    const bar = this.$refs.bar;
    // a hidden row (a widget minimised) has no width and is measured when it appears
    if (bar && typeof ResizeObserver !== 'undefined') {
      this.resize = new ResizeObserver(() => this.fit());
      this.resize.observe(bar);
    }
  },
  beforeUnmount() {
    if (this.resize) {
      this.resize.disconnect();
    }
  },
  methods: {
    /**
     * Where the question has less than ROOM and is cut, the short one takes its place and the word
     * "Support" goes. After a vote it goes as soon as the thanks is cut; after a thumb down the
     * link in it stays alone then. Measured with all the words there; a hidden row has no width
     * and stays as it is until it appears.
     */
    fit() {
      this.narrow = false;
      this.$nextTick(() => {
        const voted = this.vote !== '';
        const text = this.$refs[voted ? 'thanks' : 'question'];
        this.narrow = !!text && (voted || text.clientWidth < ROOM) && text.scrollWidth > text.clientWidth + 1;
      });
    },
    tr(key) {
      return Object(external_CoreHome_["translate"])(`${PLUGIN}_${key}`);
    },
    label(choice) {
      return choice === 'up' ? this.tr('FeedbackYes') : this.tr('FeedbackNo');
    },
    /**
     * Matomo's tooltip (jQuery UI) closes when the pointer or the focus leaves its element. A thumb
     * that is gone after the vote reports neither, and its tooltip would stay over the page. Told
     * to the thumb alone: for the dashboard widget around it the pointer is still inside.
     */
    closeTooltips() {
      if (!window.$) {
        return;
      }
      this.$refs.thumbs.forEach(thumb => {
        window.$(thumb).triggerHandler('mouseleave');
        window.$(thumb).triggerHandler('focusout');
      });
    },
    /** a link appears where the thumb was: the second click of a double click must not open it */
    follow(event) {
      if (Date.now() - this.votedAt < DOUBLE_CLICK) {
        event.preventDefault();
      }
    },
    send(vote, event) {
      // before the thumbs go: a closing tooltip gives the title back
      this.closeTooltips();
      this.vote = vote;
      this.votedAt = Date.now();
      // the thumb is gone: whoever voted by keyboard goes on at the link to the support, not at the
      // top of the page. A click by keyboard counts no mouse clicks, one by a screen reader has no
      // pointer
      if (event.detail === 0 || event.pointerType === '') {
        this.$nextTick(() => {
          const link = this.$refs.write || this.$refs.support;
          if (link) {
            link.focus({
              preventScroll: true
            });
          }
        });
      }
      try {
        const stored = {
          version: this.feedback.version,
          vote
        };
        window.localStorage.setItem(storageKey(this.topic), JSON.stringify(stored));
      } catch (e) {
        // private mode or blocked storage: the thanks is shown anyway
      }
      // Best effort: the vote is a hint for Feinwerk, a failed request needs no error message.
      external_CoreHome_["AjaxHelper"].post({
        method: `${PLUGIN}.sendFeedback`,
        idSite: this.idSite
      }, {
        topic: this.topic,
        vote
      }, {
        createErrorNotification: false
      }).catch(() => undefined);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/FeedbackBar.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/FeedbackBar.vue



FeedbackBarvue_type_script_lang_ts.render = FeedbackBarvue_type_template_id_84838216_render

/* harmony default export */ var FeedbackBar = (FeedbackBarvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/PromoLine.vue?vue&type=template&id=3d4696db

const PromoLinevue_type_template_id_3d4696db_hoisted_1 = ["data-fwpromo-id", "data-fwpromo-days", "data-fwpromo-demo"];
const PromoLinevue_type_template_id_3d4696db_hoisted_2 = ["title"];
const PromoLinevue_type_template_id_3d4696db_hoisted_3 = {
  class: "fwpromo-line__trial-price"
};
const PromoLinevue_type_template_id_3d4696db_hoisted_4 = ["href", "target", "rel", "title"];
const PromoLinevue_type_template_id_3d4696db_hoisted_5 = {
  class: "fwpromo-line__link-full"
};
const PromoLinevue_type_template_id_3d4696db_hoisted_6 = {
  class: "fwpromo-line__link-short"
};
const PromoLinevue_type_template_id_3d4696db_hoisted_7 = ["title", "aria-label"];
const PromoLinevue_type_template_id_3d4696db_hoisted_8 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  "aria-hidden": "true"
}, "×", -1);
const PromoLinevue_type_template_id_3d4696db_hoisted_9 = [PromoLinevue_type_template_id_3d4696db_hoisted_8];
function PromoLinevue_type_template_id_3d4696db_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_FeinwerkLogo = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("FeinwerkLogo");
  return _ctx.promo ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 0,
    class: "fwpromo-line",
    "data-fwpromo-id": _ctx.promo.id,
    "data-fwpromo-placement": "line",
    "data-fwpromo-days": _ctx.promo.dismissDays,
    "data-fwpromo-demo": _ctx.promo.demo ? '1' : undefined
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_FeinwerkLogo), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: "fwpromo-line__text",
    title: _ctx.title
  }, [_ctx.textFirst ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.promo.text) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trial ? ' ' : ''), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.trial ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("b", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trial), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("small", PromoLinevue_type_template_id_3d4696db_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trialPrice), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.stop), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), !_ctx.textFirst ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 2
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ') + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.promo.text), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, PromoLinevue_type_template_id_3d4696db_hoisted_2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    class: "fwpromo-line__link",
    href: _ctx.promo.url,
    target: _ctx.promo.external === false ? undefined : '_blank',
    rel: _ctx.promo.external === false ? undefined : 'noopener',
    title: _ctx.linkTitle || undefined
  }, [_ctx.promo.linkShort ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", PromoLinevue_type_template_id_3d4696db_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.promo.link), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", PromoLinevue_type_template_id_3d4696db_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.promo.linkShort), 1)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.promo.link), 1)], 64))], 8, PromoLinevue_type_template_id_3d4696db_hoisted_4), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwpromo-line__dismiss fwpromo-dismiss",
    title: _ctx.dismissLabel,
    "aria-label": _ctx.dismissLabel
  }, PromoLinevue_type_template_id_3d4696db_hoisted_9, 8, PromoLinevue_type_template_id_3d4696db_hoisted_7)], 8, PromoLinevue_type_template_id_3d4696db_hoisted_1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/PromoLine.vue?vue&type=template&id=3d4696db

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/FeinwerkLogo.vue?vue&type=template&id=7733f08c

const FeinwerkLogovue_type_template_id_7733f08c_hoisted_1 = {
  class: "fwlogo",
  "aria-hidden": "true"
};
const FeinwerkLogovue_type_template_id_7733f08c_hoisted_2 = {
  class: "fwlogo__mark",
  viewBox: "0 0 48 48",
  width: "18",
  height: "18",
  focusable: "false"
};
const FeinwerkLogovue_type_template_id_7733f08c_hoisted_3 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("circle", {
  class: "fwlogo__core",
  cx: "24",
  cy: "24",
  r: "5.4"
}, null, -1);
const FeinwerkLogovue_type_template_id_7733f08c_hoisted_4 = ["opacity"];
const FeinwerkLogovue_type_template_id_7733f08c_hoisted_5 = ["cx", "cy", "r"];
const FeinwerkLogovue_type_template_id_7733f08c_hoisted_6 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwlogo__word"
}, [/*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])("feinwerk"), /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwlogo__sub"
}, " plugins")], -1);
function FeinwerkLogovue_type_template_id_7733f08c_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", FeinwerkLogovue_type_template_id_7733f08c_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("svg", FeinwerkLogovue_type_template_id_7733f08c_hoisted_2, [FeinwerkLogovue_type_template_id_7733f08c_hoisted_3, (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.LOGO_RINGS, ring => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("g", {
      key: ring.opacity,
      class: "fwlogo__dots",
      opacity: ring.opacity
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(ring.dots, ([cx, cy], n) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("circle", {
        key: n,
        cx: cx,
        cy: cy,
        r: ring.r
      }, null, 8, FeinwerkLogovue_type_template_id_7733f08c_hoisted_5);
    }), 128))], 8, FeinwerkLogovue_type_template_id_7733f08c_hoisted_4);
  }), 128))])), FeinwerkLogovue_type_template_id_7733f08c_hoisted_6]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/FeinwerkLogo.vue?vue&type=template&id=7733f08c

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/FeinwerkLogo.vue?vue&type=script&lang=ts

/** the dots of the store's feinwerk-plugins-mark.svg, as in the kit's _feinwerkLogo.twig */
const LOGO_RINGS = [{
  opacity: '0.9',
  r: '2.9',
  dots: [[16, 24], [32, 24], [24, 16], [24, 32]]
}, {
  opacity: '0.55',
  r: '2.5',
  dots: [[16, 16], [32, 16], [16, 32], [32, 32]]
}, {
  opacity: '0.35',
  r: '2.1',
  dots: [[8, 24], [40, 24], [24, 8], [24, 40]]
}];
/* harmony default export */ var FeinwerkLogovue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  data() {
    return {
      LOGO_RINGS
    };
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/FeinwerkLogo.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/FeinwerkLogo.vue



FeinwerkLogovue_type_script_lang_ts.render = FeinwerkLogovue_type_template_id_7733f08c_render

/* harmony default export */ var FeinwerkLogo = (FeinwerkLogovue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/PromoLine.vue?vue&type=script&lang=ts





/* harmony default export */ var PromoLinevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    FeinwerkLogo: FeinwerkLogo
  },
  props: {
    promo: {
      type: Object,
      default: null
    },
    dismissLabel: {
      type: String,
      required: true
    }
  },
  computed: {
    /** the trial beside the sentence: its own full stop gives way to the price */
    trial() {
      return this.promo ? withoutStop(trialText(this.promo.trialDays, this.promo.external)) : '';
    },
    trialPrice() {
      return this.trial && this.promo && this.promo.price ? withNote('', this.promo.price) : '';
    },
    /** the one after the trial and its price */
    stop() {
      return stopOf(this.trial);
    },
    /** the product's sentence first: without a trial, and for admins, who cannot start one */
    textFirst() {
      return !this.trial || !this.promo || this.promo.external !== false;
    },
    /** the whole line, as the hover text of the one that may be cut */
    title() {
      const text = this.promo ? this.promo.text : '';
      if (!this.trial) {
        return text;
      }
      const trial = `${this.trial}${this.trialPrice}${this.stop}`;
      return this.textFirst ? `${text} ${trial}` : `${trial} ${text}`;
    },
    /** as templates/_promo.twig: with a short form the full link leads the title, then the note */
    linkTitle() {
      if (!this.promo) {
        return '';
      }
      const note = this.promo.note || '';
      if (!this.promo.linkShort) {
        return note;
      }
      return note ? `${withStop(this.promo.link)} ${note}` : this.promo.link;
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/PromoLine.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/PromoLine.vue



PromoLinevue_type_script_lang_ts.render = PromoLinevue_type_template_id_3d4696db_render

/* harmony default export */ var PromoLine = (PromoLinevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/PromoCard.vue?vue&type=template&id=2fb97c60

const PromoCardvue_type_template_id_2fb97c60_hoisted_1 = {
  ref: "slot",
  class: "fwum-promo-card-slot"
};
function PromoCardvue_type_template_id_2fb97c60_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", PromoCardvue_type_template_id_2fb97c60_hoisted_1, null, 512);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/PromoCard.vue?vue&type=template&id=2fb97c60

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/PromoCard.vue?vue&type=script&lang=ts


/** the dashboard's one card place, shared by every Feinwerk plugin */
const PLACE = 'card';
const SVG = 'http://www.w3.org/2000/svg';
function PromoCardvue_type_script_lang_ts_element(tag, attributes = {}, text = '') {
  const node = document.createElement(tag);
  Object.keys(attributes).forEach(name => node.setAttribute(name, attributes[name]));
  if (text !== '') {
    node.textContent = text;
  }
  return node;
}
function svgElement(tag, attributes) {
  const node = document.createElementNS(SVG, tag);
  Object.keys(attributes).forEach(name => node.setAttribute(name, attributes[name]));
  return node;
}
/** the kit's card mark */
function PromoCardvue_type_script_lang_ts_mark() {
  const box = PromoCardvue_type_script_lang_ts_element('span', {
    class: 'fwpromo-card__mark'
  });
  const svg = svgElement('svg', {
    viewBox: '0 0 32 32',
    'aria-hidden': 'true',
    focusable: 'false'
  });
  svg.appendChild(svgElement('rect', {
    width: '32',
    height: '32',
    rx: '7',
    fill: '#0e3b3a'
  }));
  const dots = svgElement('g', {
    fill: '#9fd8d2'
  });
  [['16', '8.6'], ['8.6', '16'], ['23.4', '16'], ['16', '23.4']].forEach(([cx, cy]) => {
    dots.appendChild(svgElement('circle', {
      cx,
      cy,
      r: '2.5'
    }));
  });
  svg.appendChild(dots);
  svg.appendChild(svgElement('circle', {
    cx: '16',
    cy: '16',
    r: '4.3',
    fill: '#8ee6c8'
  }));
  box.appendChild(svg);
  return box;
}
/** one card as in the kit's template */
function cardNode(card, dismissLabel) {
  const trial = trialText(card.trialDays, card.external, true);
  const attributes = {
    class: trial ? 'fwpromo-card fwpromo-card--trial' : 'fwpromo-card',
    'data-fwpromo-id': card.id,
    'data-fwpromo-days': String(card.days)
  };
  if (card.demo) {
    attributes['data-fwpromo-demo'] = '1';
  }
  const node = PromoCardvue_type_script_lang_ts_element('div', attributes);
  node.appendChild(PromoCardvue_type_script_lang_ts_mark());
  const body = PromoCardvue_type_script_lang_ts_element('span', {
    class: 'fwpromo-card__body'
  });
  body.appendChild(PromoCardvue_type_script_lang_ts_element('strong', {}, card.name));
  if (card.text) {
    body.appendChild(PromoCardvue_type_script_lang_ts_element('span', {
      title: card.whole || card.text
    }, card.text));
  }
  node.appendChild(body);
  const link = {
    class: 'fwpromo-card__link'
  };
  // the server's store or Matomo link; never a script URL
  if (!/^\s*javascript:/i.test(card.url)) {
    link.href = card.url;
  }
  if (card.external !== false) {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  if (card.title) {
    link.title = card.title;
  }
  node.appendChild(PromoCardvue_type_script_lang_ts_element('a', link, card.link));
  if (trial) {
    const line = PromoCardvue_type_script_lang_ts_element('div', {
      class: 'fwpromo-card__trial'
    });
    line.appendChild(PromoCardvue_type_script_lang_ts_element('b', {}, trial));
    if (card.price) {
      line.appendChild(document.createTextNode(' '));
      line.appendChild(PromoCardvue_type_script_lang_ts_element('small', {}, priceText(card.price)));
    }
    node.appendChild(line);
  }
  const close = PromoCardvue_type_script_lang_ts_element('button', {
    type: 'button',
    class: 'fwpromo-card__close',
    'data-fwpromo-close': '',
    title: dismissLabel,
    'aria-label': dismissLabel
  });
  close.appendChild(PromoCardvue_type_script_lang_ts_element('span', {
    'aria-hidden': 'true'
  }, '×'));
  node.appendChild(close);
  return node;
}
/**
 * The kit's group: a pausable place (an x empties it for pauseDays) or, in demo mode, a plain
 * rotation; only on a dashboard; the card waits in an inert template.
 */
function groupNode(card, dismissLabel) {
  const group = PromoCardvue_type_script_lang_ts_element('div', {
    class: 'fwpromo-rotation'
  });
  if (card.pauseDays > 0) {
    group.setAttribute('data-fwpromo-pausable', PLACE);
    group.setAttribute('data-fwpromo-pause', PLACE);
    group.setAttribute('data-fwpromo-pause-days', String(card.pauseDays));
  } else {
    group.setAttribute('data-fwpromo-rotation', PLACE);
  }
  group.setAttribute('data-fwpromo-only-in', 'dashboard');
  const template = document.createElement('template');
  template.content.appendChild(cardNode(card, dismissLabel));
  group.appendChild(template);
  return group;
}
/* harmony default export */ var PromoCardvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    card: {
      type: Object,
      default: null
    },
    dismissLabel: {
      type: String,
      required: true
    }
  },
  watch: {
    card: {
      handler() {
        this.build();
      },
      deep: true
    }
  },
  mounted() {
    this.build();
  },
  methods: {
    /** Empties the slot, then adds the whole group at once: the kit's observer sees it complete. */
    build() {
      const slot = this.$refs.slot;
      if (!slot) {
        return;
      }
      while (slot.firstChild) {
        slot.removeChild(slot.firstChild);
      }
      if (this.card) {
        slot.appendChild(groupNode(this.card, this.dismissLabel));
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/PromoCard.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/PromoCard.vue



PromoCardvue_type_script_lang_ts.render = PromoCardvue_type_template_id_2fb97c60_render

/* harmony default export */ var PromoCard = (PromoCardvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/HourStrip.vue?vue&type=template&id=7980922a

const HourStripvue_type_template_id_7980922a_hoisted_1 = ["aria-label"];
const HourStripvue_type_template_id_7980922a_hoisted_2 = ["tabindex", "onMouseenter", "onFocus"];
const HourStripvue_type_template_id_7980922a_hoisted_3 = ["href", "tabindex", "onFocus"];
const HourStripvue_type_template_id_7980922a_hoisted_4 = {
  class: "fwum-sr"
};
const HourStripvue_type_template_id_7980922a_hoisted_5 = {
  key: 1,
  class: "fwum-sr"
};
const HourStripvue_type_template_id_7980922a_hoisted_6 = ["href"];
const HourStripvue_type_template_id_7980922a_hoisted_7 = {
  key: 3,
  class: "fwum-strip__axis",
  "aria-hidden": "true"
};
function HourStripvue_type_template_id_7980922a_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_StripAxis = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("StripAxis");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-strip", {
      'fwum-strip--small': _ctx.small,
      'fwum-strip--lane': _ctx.lane
    }])
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderSlot"])(_ctx.$slots, "above"), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ol", {
    ref: "list",
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-strip__cells", {
      'is-dense': _ctx.dense
    }]),
    "aria-label": _ctx.listLabel,
    onKeydown: _cache[2] || (_cache[2] = (...args) => _ctx.onKey && _ctx.onKey(...args)),
    onPointerover: _cache[3] || (_cache[3] = $event => _ctx.pointer = $event.pointerType),
    onPointerdown: _cache[4] || (_cache[4] = (...args) => _ctx.onDown && _ctx.onDown(...args)),
    onClick: _cache[5] || (_cache[5] = (...args) => _ctx.onClick && _ctx.onClick(...args)),
    onMouseleave: _cache[6] || (_cache[6] = (...args) => _ctx.onLeave && _ctx.onLeave(...args))
  }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.cells, (cell, i) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: cell.time,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-strip__cell", [`is-${cell.state}`, {
        'is-next': i === _ctx.lastPast + 1 && _ctx.lastPast >= 0,
        'is-link': !!_ctx.hrefs[i]
      }]]),
      tabindex: _ctx.hrefs[i] || cell.state === 'future' ? undefined : _ctx.tabIndexOf(i),
      onMouseenter: $event => _ctx.show(i, $event),
      onFocus: $event => _ctx.onFocus(i, $event),
      onBlur: _cache[1] || (_cache[1] = $event => _ctx.focused = -1)
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderSlot"])(_ctx.$slots, "cell", {
      index: i
    }), _ctx.hrefs[i] ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 0,
      class: "fwum-strip__link",
      href: _ctx.hrefs[i],
      tabindex: _ctx.tabIndexOf(i),
      onFocus: $event => _ctx.onFocus(i, $event),
      onBlur: _cache[0] || (_cache[0] = $event => _ctx.focused = -1)
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", HourStripvue_type_template_id_7980922a_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cellTexts[i]), 1)], 40, HourStripvue_type_template_id_7980922a_hoisted_3)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", HourStripvue_type_template_id_7980922a_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cellTexts[i]), 1))], 42, HourStripvue_type_template_id_7980922a_hoisted_2);
  }), 128))], 42, HourStripvue_type_template_id_7980922a_hoisted_1), _ctx.active >= 0 && !_ctx.hidden && _ctx.tapped === _ctx.active && _ctx.hrefs[_ctx.active] ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
    key: 0,
    ref: "tip",
    class: "fwum-strip__tip fwum-strip__tip--link",
    style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(_ctx.tipStyle),
    href: _ctx.hrefs[_ctx.active],
    tabindex: "-1",
    "aria-hidden": "true",
    onMouseleave: _cache[7] || (_cache[7] = (...args) => _ctx.onLeave && _ctx.onLeave(...args))
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cellTexts[_ctx.active]) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOpenDay')), 1)], 44, HourStripvue_type_template_id_7980922a_hoisted_6)) : _ctx.active >= 0 && !_ctx.hidden ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    key: 1,
    class: "fwum-strip__tip",
    style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(_ctx.tipStyle),
    "aria-hidden": "true"
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.cellTexts[_ctx.active]), 5)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.axis && _ctx.marks && _ctx.cells.length > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_StripAxis, {
    key: 2,
    labels: _ctx.axisLabels,
    cells: _ctx.cells.length,
    narrow: _ctx.narrow
  }, null, 8, ["labels", "cells", "narrow"])) : _ctx.axis && _ctx.cells.length > 1 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", HourStripvue_type_template_id_7980922a_hoisted_7, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.times[0]), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.times[_ctx.times.length - 1]), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/HourStrip.vue?vue&type=template&id=7980922a

// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/axis.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */


/** hours between the marks of a day */
const HOURS = 6;
/** up to so many days each one has its mark, above every seventh */
const DAYS = 14;
const WEEK = 7;
/** the least room between two labels (px) */
const GAP = 12;
/**
 * The labels of the one time axis under the tracker row: the two ends, and between them a day's 6,
 * 12 and 18 o'clock (two days by the hour: the second day's first hour too), each day of up to two
 * weeks, every seventh of up to two months, the months of longer periods. Each names its own cell,
 * by the cell's hour, day or month in the zone of the labels and not by its number, so a day of 23
 * or 25 hours has them right.
 *
 * @param times each cell's own label (HourStrip times)
 * @param zone the timezone of the labels
 */
function axisLabels(cells, grain, times, language, zone) {
  const last = cells.length - 1;
  const days = cells.map(cell => dayKey(cell.time, zone));
  const hours = grain === 'hour' ? cells.map(cell => hourNumberOf(cell.time, zone)) : [];
  const textOf = i => {
    if (grain === 'hour') {
      if (days[i] !== days[i - 1]) {
        return times[i];
      }
      // the hour that comes twice on a fall-back day is marked once
      return hours[i] % HOURS === 0 && hours[i] !== hours[i - 1] ? hourOf(cells[i].time, language, zone) : '';
    }
    if (isDense(cells)) {
      const [year, month] = days[i].split('-');
      // January of a period that starts in an earlier year names its year
      const withYear = month === '01' && days[0].slice(0, 4) !== year;
      // not the month of the end label ("Dec" right before "Dec 31"), unless the mark names the
      // year, which the end label does not ("Jan 2027" before "Jan 20")
      const month7 = days[i].slice(0, 7);
      const endMonth = month7 === days[last].slice(0, 7) && !withYear;
      return days[i - 1].slice(0, 7) === month7 || endMonth ? '' : monthOf(cells[i].time, language, zone, withYear);
    }
    // not right before the end: the 29th next to the 31st
    return cells.length <= DAYS || i % WEEK === 0 && last - i > 2 ? times[i] : '';
  };
  const out = [{
    index: 0,
    text: times[0]
  }];
  for (let i = 1; i < last; i += 1) {
    const text = textOf(i);
    if (text) {
      out.push({
        index: i,
        text
      });
    }
  }
  out.push({
    index: last,
    text: times[last]
  });
  return out;
}
/**
 * Whether the two end labels sit under the middle of their cells like the marks: when every cell
 * has its label (up to two weeks by the day) and both ends fit inside their cells; otherwise they
 * are flush with the axis's edges.
 *
 * @param widths of the labels (px)
 * @param cells how many cells the axis has
 * @param room its width (px)
 */
function endsCentred(labels, widths, cells, room) {
  const cell = room / cells;
  return labels.length > 1 && labels.length === cells && widths.length === labels.length && widths[0] <= cell && widths[labels.length - 1] <= cell;
}
/**
 * Which labels show: both ends, between them every one, every second (a narrow page from five
 * labels on: of four, the second would stand right next to the end), every fourth ... so that none
 * comes closer than GAP to another.
 *
 * @param widths of the labels (px)
 * @param cells how many cells the axis has
 * @param room its width (px)
 * @param centred the ends sit under the middle of their cells (endsCentred())
 */
function fittingLabels(labels, widths, cells, room, narrow, centred = false) {
  const last = labels.length - 1;
  const left = k => {
    if (k === 0 && !centred) {
      return 0;
    }
    return k === last && !centred ? room - widths[k] : room * (labels[k].index + 0.5) / cells - widths[k] / 2;
  };
  const apart = (a, b) => left(b) - left(a) - widths[a] >= GAP;
  for (let step = narrow && last > 3 ? 2 : 1; step < last; step *= 2) {
    const shown = labels.map((label, k) => k).filter(k => k % step === 0 && k > 0 && last - k >= step && apart(0, k) && apart(k, last));
    if (shown.every((k, n) => n === 0 || apart(shown[n - 1], k))) {
      return labels.map((label, k) => k === 0 || k === last || shown.includes(k));
    }
  }
  return labels.map((label, k) => k === 0 || k === last);
}
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/StripAxis.vue?vue&type=template&id=15fbdb20

const StripAxisvue_type_template_id_15fbdb20_hoisted_1 = {
  class: "fwum-strip__axis fwum-strip__axis--marks",
  "aria-hidden": "true"
};
function StripAxisvue_type_template_id_15fbdb20_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", StripAxisvue_type_template_id_15fbdb20_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.labels, (label, k) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
      key: label.index,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])({
        'fwum-strip__mark': _ctx.isMark(k),
        'is-out': _ctx.isMark(k) && !_ctx.shown[k]
      }),
      style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(_ctx.isMark(k) ? {
        left: _ctx.place(label.index)
      } : _ctx.endStyle(k))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(label.text), 7);
  }), 128))]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/StripAxis.vue?vue&type=template&id=15fbdb20

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/StripAxis.vue?vue&type=script&lang=ts


/* harmony default export */ var StripAxisvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    labels: {
      type: Array,
      required: true
    },
    /** how many cells the axis is for */
    cells: {
      type: Number,
      required: true
    },
    /** a narrow page: every second label */
    narrow: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      /** which labels fit; until they are measured the two ends */
      shown: [],
      /** how far the first and the last label move in to sit under their cells (px; 0: flush) */
      inset: [0, 0],
      observer: null
    };
  },
  watch: {
    labels: {
      handler: 'fit',
      flush: 'post'
    },
    narrow: {
      handler: 'fit',
      flush: 'post'
    }
  },
  mounted() {
    this.fit();
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const element = this.$el;
    const observer = new ResizeObserver(() => {
      // a dashboard reload replaces a widget's HTML without unmounting the app (narrow.ts)
      if (element.isConnected) {
        this.fit();
      } else {
        observer.disconnect();
      }
    });
    observer.observe(element);
    this.observer = observer;
  },
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    isMark(k) {
      return k > 0 && k < this.labels.length - 1;
    },
    place(index) {
      return `${(100 * (index + 0.5) / this.cells).toFixed(2)}%`;
    },
    /** the ends stay in the line (they give the axis its height) and move in by their inset */
    endStyle(k) {
      const inset = k === 0 ? this.inset[0] : this.inset[1];
      if (!inset) {
        return undefined;
      }
      return {
        position: 'relative',
        left: `${k === 0 ? inset : -inset}px`
      };
    },
    fit() {
      const element = this.$el;
      const widths = Array.from(element.children).map(e => e.getBoundingClientRect().width);
      const room = element.clientWidth;
      const centred = endsCentred(this.labels, widths, this.cells, room);
      const cell = room / this.cells;
      const last = widths.length - 1;
      this.inset = centred ? [(cell - widths[0]) / 2, (cell - widths[last]) / 2] : [0, 0];
      this.shown = fittingLabels(this.labels, widths, this.cells, room, this.narrow, centred);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/StripAxis.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/StripAxis.vue



StripAxisvue_type_script_lang_ts.render = StripAxisvue_type_template_id_15fbdb20_render

/* harmony default export */ var StripAxis = (StripAxisvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/HourStrip.vue?vue&type=script&lang=ts






/** the width a tooltip gets at least, in a narrower strip the strip's own (px) */
const TIP_ROOM = 300;
/* harmony default export */ var HourStripvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    StripAxis: StripAxis
  },
  props: {
    cells: {
      type: Array,
      required: true
    },
    grain: {
      type: String,
      default: 'hour'
    },
    /** with grain day: 'utc' when the server returned UTC days (its answer, not a guess) */
    days: {
      type: String,
      default: ''
    },
    /** what the strip shows, e.g. "Matomo" or "This website" */
    name: {
      type: String,
      default: ''
    },
    /** the list's name for screen readers instead of the uptime's */
    label: {
      type: String,
      default: ''
    },
    /** the cells' texts instead of the uptime's; '' the strip's own (not yet, not measured) */
    texts: {
      type: Array,
      default: () => []
    },
    /** the translation key of a cell's text without a value instead of "not measured" */
    noneText: {
      type: String,
      default: 'FeinwerkUptimeMonitor_UiStripCellNone'
    },
    language: {
      type: String,
      default: ''
    },
    /** the website's timezone */
    timezone: {
      type: String,
      default: ''
    },
    /** the checked addresses a cell sums up: the denominator of the measured share */
    targets: {
      type: Number,
      default: 1
    },
    small: {
      type: Boolean,
      default: false
    },
    /** the thin lane from outside under a group's strip, the same cells */
    lane: {
      type: Boolean,
      default: false
    },
    /** draw the time axis (with results from outside only the page's last strip does) */
    axis: {
      type: Boolean,
      default: true
    },
    /** the axis has time marks between its ends: the page's one axis (StripAxis.vue) */
    marks: {
      type: Boolean,
      default: false
    },
    /** a narrow page: every second mark */
    narrow: {
      type: Boolean,
      default: false
    },
    /** the screen's clock (ms), so that the running cell's length follows it; 0: Date.now() */
    now: {
      type: Number,
      default: 0
    },
    /** the end of the last cell (getTimeline end, ISO): its length; '' a whole hour or day */
    end: {
      type: String,
      default: ''
    },
    /** where a cell leads, '' nowhere: the page of its day (hours lead nowhere) */
    hrefs: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      hover: -1,
      focused: -1,
      /** the cell that takes the tab stop: the newest one until the user moves */
      current: -1,
      /** Escape hides the tooltip until the next move */
      hidden: false,
      tipStyle: {},
      /** what touched the strip last: mouse, pen or touch */
      pointer: '',
      /** after a tap: the day whose tooltip shows, as a link */
      tapped: -1,
      /** the same when the finger came down: only a second tap on that day opens it */
      before: -1
    };
  },
  computed: {
    active() {
      return this.hover >= 0 ? this.hover : this.focused;
    },
    dense() {
      return isDense(this.cells);
    },
    /** the newest cell up to now; the cells after it are future (-1: the whole period is) */
    lastPast() {
      for (let i = this.cells.length - 1; i >= 0; i -= 1) {
        if (this.cells[i].state !== 'future') {
          return i;
        }
      }
      return -1;
    },
    /** the cell that takes the tab stop: the newest one up to now until the user moves */
    tabIndexCell() {
      return this.current >= 0 && this.current <= this.lastPast ? this.current : this.lastPast;
    },
    /**
     * The server says whether a day is a day in the website's timezone or a UTC day (long periods,
     * and short ones whose hourly values are gone): UTC days get UTC dates as labels.
     */
    zone() {
      return this.grain === 'day' && this.days === 'utc' ? 'UTC' : this.timezone;
    },
    times() {
      const withDay = this.grain === 'hour' && this.cells.length > 25;
      const labels = this.cells.map(cell => {
        if (this.grain !== 'hour') {
          return dayOf(cell.time, this.language, this.zone);
        }
        const hour = hourOf(cell.time, this.language, this.zone);
        return withDay ? joined(dayOf(cell.time, this.language, this.zone), hour) : hour;
      });
      // the hour a fall-back day has twice (Antarctica/Troll two hours, two cells apart): both with
      // the zone's short name (tooltip, screen readers, axis)
      return labels.map((label, i) => this.grain === 'hour' && [-2, -1, 1, 2].some(step => labels[i + step] === label) ? `${label} ${zoneNameOf(this.cells[i].time, this.language, this.zone)}`.trim() : label);
    },
    axisLabels() {
      return axisLabels(this.cells, this.grain, this.times, this.language, this.zone);
    },
    cellTexts() {
      // the cell's length: up to the next cell, the running one up to now
      const lengths = elapsedSeconds(this.cells, this.grain, this.now || Date.now(), this.end);
      const utcDays = this.grain === 'day' && this.days === 'utc';
      return this.cells.map((cell, i) => {
        if (this.texts[i]) {
          return this.texts[i];
        }
        const time = utcDays ? utcDay(cell.time, this.language, this.timezone) : this.times[i];
        if (cell.state === 'future') {
          return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiStripCellFuture', time);
        }
        if (cell.state === 'none' || cell.measuredSeconds <= 0) {
          return Object(external_CoreHome_["translate"])(this.noneText, time);
        }
        const seconds = Math.max(1, lengths[i]) * Math.max(1, this.targets);
        const share = Math.min(100, 100 * cell.measuredSeconds / seconds);
        const uptime = 100 * cell.upSeconds / cell.measuredSeconds;
        if (awaitsCheck(this.cells, i, this.grain, this.targets, this.now || Date.now())) {
          return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiStripCellNoCheck', time, percent(uptime, this.language, 2));
        }
        const checks = cell.checks || 0;
        if (fewChecks(cell.measuredSeconds, this.targets, checks)) {
          // an hourly check stands for its whole hour: how many there were says more; the share
          // with them where it matters (an address added meanwhile)
          const text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiStripCellChecks', time, percent(uptime, this.language, 2), checkCount(checks, this.language));
          return measuredVisible(share) ? joined(text, Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMeasured', sharePercent(share, this.language))) : text;
        }
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiStripCell', time, percent(uptime, this.language, 2), sharePercent(share, this.language));
      });
    },
    listLabel() {
      return this.label || Object(external_CoreHome_["translate"])(this.grain === 'hour' ? 'FeinwerkUptimeMonitor_UiStripHours' : 'FeinwerkUptimeMonitor_UiStripDays', this.name);
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    /** one tab stop per strip */
    tabIndexOf(i) {
      return i === this.tabIndexCell ? 0 : -1;
    },
    /** the pointer left the cells; on the way to a tapped day's tooltip it stays open */
    onLeave(event) {
      const tip = this.$refs.tip;
      if (tip && event.relatedTarget instanceof Node && tip.contains(event.relatedTarget)) {
        return;
      }
      this.hover = -1;
      this.tapped = -1;
    },
    onDown(event) {
      this.pointer = event.pointerType;
      this.before = this.tapped;
    },
    /**
     * A tap has no hover before it: the first one on a day shows its tooltip instead of opening
     * the day. What counts is the day the tooltip shows: the cells of a year are thinner than a
     * pixel on phones, and the browser may give the click to another one. A browser that keeps the
     * click of the first tap to itself (iOS, when the tap showed something) still has the tooltip
     * as the link (show). Detail 0 is the Enter key.
     */
    onClick(event) {
      if (this.pointer !== 'touch' || event.detail === 0) {
        return;
      }
      const cells = Array.from(this.$refs.list.children);
      const hit = cells.findIndex(cell => cell.contains(event.target));
      const shown = this.hover >= 0 ? this.hover : hit;
      if (shown < 0 || this.cells[shown].state === 'future' || this.before === shown && hit === shown) {
        return;
      }
      event.preventDefault();
      this.hover = shown;
      this.hidden = false;
      this.tapped = this.hrefs[shown] ? shown : -1;
      this.place(cells[shown]);
    },
    show(i, event) {
      // a cell after now has no data to show
      this.hover = this.cells[i] && this.cells[i].state === 'future' ? -1 : i;
      this.hidden = false;
      this.tapped = this.pointer === 'touch' && this.hrefs[i] ? i : -1;
      this.place(event.currentTarget);
    },
    onFocus(i, event) {
      this.focused = i;
      this.current = i;
      this.hidden = false;
      this.place(event.currentTarget);
    },
    /**
     * The tooltip starts at the cell and grows towards the middle of the strip, so it never
     * leaves the strip (no sideways scroll on phones). It has room for TIP_ROOM pixels: in a narrow
     * strip it starts before the cell, so a bar's values need two or three lines, not five.
     */
    place(target) {
      const box = this.$el;
      const cell = target ? target.closest('li') : null;
      if (!cell || !box) {
        return;
      }
      const width = box.clientWidth;
      const {
        offsetLeft,
        offsetWidth
      } = cell;
      const room = at => Math.max(0, Math.min(at, width - TIP_ROOM));
      const left = room(offsetLeft);
      const right = room(width - (offsetLeft + offsetWidth));
      this.tipStyle = offsetLeft + offsetWidth / 2 <= width / 2 ? {
        left: `${left}px`,
        maxWidth: `${Math.max(120, width - left)}px`
      } : {
        right: `${right}px`,
        maxWidth: `${Math.max(120, width - right)}px`
      };
    },
    onKey(event) {
      // the cells after now take no focus: the keys move up to the newest cell
      const last = this.lastPast;
      if (last < 0) {
        return;
      }
      const from = this.focused >= 0 ? this.focused : this.tabIndexCell;
      let next = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = Math.min(last, from + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = Math.max(0, from - 1);
      } else if (event.key === 'Home') {
        next = 0;
      } else if (event.key === 'End') {
        next = last;
      } else if (event.key === 'Escape') {
        this.hidden = true;
        return;
      }
      if (next < 0) {
        return;
      }
      event.preventDefault();
      const list = this.$refs.list;
      const cell = list ? list.children[next] : undefined;
      if (cell) {
        (cell.querySelector('a') || cell).focus();
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/HourStrip.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/HourStrip.vue



HourStripvue_type_script_lang_ts.render = HourStripvue_type_template_id_7980922a_render

/* harmony default export */ var HourStrip = (HourStripvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/TrackerStrip.vue?vue&type=template&id=6cc685c0

const TrackerStripvue_type_template_id_6cc685c0_hoisted_1 = {
  class: "fwum-bars__above"
};
const TrackerStripvue_type_template_id_6cc685c0_hoisted_2 = {
  key: 1,
  class: "fwum-bars__layer",
  "aria-hidden": "true"
};
const TrackerStripvue_type_template_id_6cc685c0_hoisted_3 = {
  key: 2,
  class: "fwum-bars__limit",
  "aria-hidden": "true"
};
const TrackerStripvue_type_template_id_6cc685c0_hoisted_4 = {
  key: 0,
  class: "fwum-bars__plot",
  "aria-hidden": "true"
};
function TrackerStripvue_type_template_id_6cc685c0_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_HourStrip = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("HourStrip");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_HourStrip, {
    class: "fwum-strip--bars",
    cells: _ctx.cells,
    grain: _ctx.timeline.grain,
    days: _ctx.timeline.days || '',
    label: _ctx.label,
    texts: _ctx.texts,
    "none-text": "FeinwerkUptimeMonitor_UiTrackerCellBeside",
    language: _ctx.language,
    timezone: _ctx.timezone,
    now: _ctx.now,
    end: _ctx.timeline.end || '',
    narrow: _ctx.narrow,
    hrefs: _ctx.hrefs,
    marks: ""
  }, {
    above: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", TrackerStripvue_type_template_id_6cc685c0_hoisted_1, [_ctx.highest ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
      key: 0,
      class: "fwum-bars__max",
      style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(_ctx.highest.style),
      "aria-hidden": "true"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.highest.text), 5)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.dense ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", TrackerStripvue_type_template_id_6cc685c0_hoisted_2, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.layer, (style, n) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: n,
        class: "fwum-bars__bar",
        style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(style)
      }, null, 4);
    }), 128))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.limitLine && _ctx.limit !== null ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", TrackerStripvue_type_template_id_6cc685c0_hoisted_3, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: "fwum-bars__limit-line",
      style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])({
        bottom: _ctx.limitHeight
      })
    }, null, 4), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.slowRuns, (run, n) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: n,
        class: "fwum-bars__limit-slow",
        style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(Object.assign({
          bottom: _ctx.limitHeight
        }, run))
      }, null, 4);
    }), 128)), _ctx.dense ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.slowTicks, (at, n) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: `t${n}`,
        class: "fwum-bars__tick",
        style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])({
          left: at
        })
      }, null, 4);
    }), 128)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])]),
    cell: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(({
      index
    }) => [_ctx.bars[index] ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TrackerStripvue_type_template_id_6cc685c0_hoisted_4, [!_ctx.dense ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.bars[index].pieces, (style, n) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: n,
        class: "fwum-bars__bar",
        style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])(style)
      }, null, 4);
    }), 128)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: "fwum-bars__p95",
      style: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeStyle"])({
        bottom: _ctx.bars[index].mark
      })
    }, null, 4)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 1
  }, 8, ["cells", "grain", "days", "label", "texts", "language", "timezone", "now", "end", "narrow", "hrefs"]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/TrackerStrip.vue?vue&type=template&id=6cc685c0

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/TrackerStrip.vue?vue&type=script&lang=ts






const tenth = value => `${Math.round(value * 10) / 10}%`;
/* harmony default export */ var TrackerStripvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    HourStrip: HourStrip
  },
  props: {
    /** the strip whose cells the row takes (getTimeline) */
    timeline: {
      type: Object,
      required: true
    },
    /** each cell's value (tracker.ts placePoints) */
    points: {
      type: Array,
      required: true
    },
    /** the tracker endpoint's response times of the checks instead of the processing time */
    checks: {
      type: Boolean,
      default: false
    },
    /** checks: the cells in which every check failed (tracker.ts placeFailed) */
    failed: {
      type: Array,
      default: () => []
    },
    /** the list's name for screen readers */
    label: {
      type: String,
      required: true
    },
    language: {
      type: String,
      default: ''
    },
    timezone: {
      type: String,
      default: ''
    },
    now: {
      type: Number,
      default: 0
    },
    /** a narrow page: every second label of the time axis */
    narrow: {
      type: Boolean,
      default: false
    },
    /** the limit "Slow tracker from (ms)" of the processing time: a slow cell's text names it */
    limit: {
      type: Number,
      default: null
    },
    /** the period has slow hours: draw the limit */
    limitLine: {
      type: Boolean,
      default: false
    },
    /** where each cell leads (HourStrip) */
    hrefs: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    /** the strip's cells without its colours */
    cells() {
      return this.timeline.cells.map(cell => Object.assign(Object.assign({}, cell), {}, {
        state: cell.state === 'future' ? 'future' : 'none'
      }));
    },
    shown() {
      return this.points.filter(point => point !== null);
    },
    scale() {
      return scaleOf(this.shown, this.limitLine ? this.limit : null);
    },
    /** the runs of slow hours or days: a day counts with a slow median or a slow hour */
    slowCells() {
      return this.points.map(point => !!point && (point.slow === true || (point.slowHours || 0) > 0));
    },
    slowRuns() {
      const share = n => `${(100 * n / this.points.length).toFixed(4)}%`;
      const slow = this.slowCells;
      const runs = [];
      slow.forEach((isSlow, i) => {
        if (isSlow && !slow[i - 1]) {
          let end = i;
          while (slow[end + 1]) {
            end += 1;
          }
          const width = share(end - i + 1);
          // the last cell's run grows to the left when its minimum width is more than the cell
          runs.push(end === slow.length - 1 ? {
            right: '0%',
            width
          } : {
            left: share(i),
            width
          });
        }
      });
      return runs;
    },
    /** the middle of each slow cell */
    slowTicks() {
      const share = n => `${(100 * n / this.points.length).toFixed(4)}%`;
      return this.slowCells.flatMap((isSlow, i) => isSlow ? [share(i + 0.5)] : []);
    },
    limitHeight() {
      return tenth(heightOf(this.limit || 0, this.scale));
    },
    bars() {
      const {
        scale
      } = this;
      return this.points.map(point => {
        if (!point) {
          return null;
        }
        const ms = point.p50Ms || 0;
        const height = heightOf(ms, scale);
        const above = ms > scale.top;
        return {
          pieces: above ? [{
            height: `calc(${scale.share}% - 2px)`
          }, {
            height: tenth(height - scale.share),
            bottom: `${scale.share}%`
          }] : [{
            height: tenth(height)
          }],
          // at least as high as the lowest bar, so the mark never covers it
          mark: `max(2px, ${tenth(heightOf(Math.max(ms, point.p95Ms || 0), scale))})`
        };
      });
    },
    /** the strip's cells have no gaps (HourStrip): one layer for all bars */
    dense() {
      return isDense(this.timeline.cells);
    },
    /** the pieces of all bars at the places of their cells */
    layer() {
      const share = n => `${(100 * n / this.bars.length).toFixed(4)}%`;
      return this.bars.flatMap((bar, i) => (bar ? bar.pieces : []).map(piece => Object.assign(Object.assign({}, piece), {}, {
        left: share(i),
        right: 'auto',
        width: share(1)
      })));
    },
    /** the highest median above its bar; towards the edges it stays inside the row */
    highest() {
      const values = this.points.map(point => point ? point.p50Ms || 0 : -1);
      const max = Math.max(-1, ...values);
      if (max < 0) {
        return null;
      }
      const at = `${(100 * (values.indexOf(max) + 0.5) / values.length).toFixed(2)}%`;
      return {
        text: milliseconds(max, this.language),
        style: {
          left: at,
          transform: `translateX(-${at})`
        }
      };
    },
    /**
     * each cell's text; '' where HourStrip has its own: after now ("not yet"), and noneText for the
     * half hour on Lord Howe Island and the quarter hours on the Chatham Islands that hold no
     * hour's middle (their requests count in the next cell)
     */
    texts() {
      const {
        cells,
        grain
      } = this.timeline;
      return cells.map((cell, i) => {
        if (cell.state === 'future') {
          return '';
        }
        const point = this.points[i];
        const start = new Date(cell.time).getTime();
        const next = cells[i + 1] ? cells[i + 1].time : this.timeline.end;
        const from = pointStart(start, next ? new Date(next).getTime() : Infinity, grain);
        if (from === null) {
          return '';
        }
        const span = this.span(cell, from);
        // a local day whose UTC day has not begun (the first hours of a day east of UTC)
        if (from >= (this.now || Date.now())) {
          return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiStripCellFuture', span);
        }
        if (!point) {
          const measured = this.failed[i] ? 'UiTrackerCellDown' : 'UiStripCellNone';
          return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${this.checks ? measured : 'UiTrackerCellNone'}`, span);
        }
        // the values stay whole ("95 % up to 90 ms", "2:00 PM"), the text breaks after a comma or a
        // colon
        const mark = '\u0001';
        const note = '\u0002';
        return keepParts(joined(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiTrackerCell', mark, `${milliseconds(point.p50Ms, this.language)}${note}`, percent(95, this.language, 0), milliseconds(point.p95Ms, this.language), milliseconds(point.maxMs, this.language), this.count(point)), this.slowHours(point))).replace(mark, keepUnits(span)).replace(note, this.aboveLimit(point));
      });
    }
  },
  methods: {
    /** what a cell's value stands for: "2:00 PM to 3:00 PM", "Nov 24", "Nov 24 (UTC day)" */
    span(cell, from) {
      if (this.timeline.grain !== 'hour') {
        return utcDay(new Date(from).toISOString(), this.language, this.timezone);
      }
      const hours = hourSpan(from, this.language, this.timezone);
      // more than one day of hours: with the day, as the strip's, but the one the hour begins on
      return this.timeline.cells.length > 25 ? joined(dayOf(new Date(from).toISOString(), this.language, this.timezone), hours) : hours;
    },
    /** after a slow median: " (above the limit of 1,000 ms)" */
    aboveLimit(point) {
      return point.slow === true && this.limit !== null ? withNote('', keepHyphens(keepUnits(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAboveLimit', milliseconds(this.limit, this.language))))) : '';
    },
    /** a day whose median may be fine: "5 hours above 1,000 ms" */
    slowHours({
      slowHours
    }) {
      if (!slowHours || this.limit === null) {
        return '';
      }
      const ms = milliseconds(this.limit, this.language);
      return keepHyphens(slowHours === 1 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAboveLimitHoursOne', ms) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAboveLimitHoursMany', String(slowHours), ms));
    },
    /** how many requests or checks there were; the values come from the checks that succeeded */
    count({
      samples,
      upSamples
    }) {
      const number = n => new Intl.NumberFormat(locale(this.language)).format(n);
      if (this.checks && upSamples !== undefined && upSamples < samples) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckCountPart', number(upSamples), number(samples));
      }
      const unit = this.checks ? 'UiCheckCount' : 'UiRequestCount';
      return samples === 1 ? Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${unit}One`) : Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${unit}Many`, number(samples));
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/TrackerStrip.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/TrackerStrip.vue



TrackerStripvue_type_script_lang_ts.render = TrackerStripvue_type_template_id_6cc685c0_render

/* harmony default export */ var TrackerStrip = (TrackerStripvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/TargetList.vue?vue&type=template&id=29a4739f

const TargetListvue_type_template_id_29a4739f_hoisted_1 = {
  class: "fwum-targets",
  role: "list"
};
const TargetListvue_type_template_id_29a4739f_hoisted_2 = ["data-fwum-row"];
const TargetListvue_type_template_id_29a4739f_hoisted_3 = ["title"];
const TargetListvue_type_template_id_29a4739f_hoisted_4 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwum-dot",
  "aria-hidden": "true"
}, null, -1);
const TargetListvue_type_template_id_29a4739f_hoisted_5 = {
  class: "fwum-targets__label"
};
const TargetListvue_type_template_id_29a4739f_hoisted_6 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("wbr", null, null, -1);
const TargetListvue_type_template_id_29a4739f_hoisted_7 = ["title"];
const TargetListvue_type_template_id_29a4739f_hoisted_8 = {
  class: "fwum-sr"
};
const TargetListvue_type_template_id_29a4739f_hoisted_9 = {
  key: 0,
  class: "fwum-sr"
};
const TargetListvue_type_template_id_29a4739f_hoisted_10 = {
  key: 1,
  class: "fwum-targets__uptime"
};
const TargetListvue_type_template_id_29a4739f_hoisted_11 = {
  class: "fwum-sr"
};
const TargetListvue_type_template_id_29a4739f_hoisted_12 = {
  key: 2,
  class: "fwum-targets__from"
};
const TargetListvue_type_template_id_29a4739f_hoisted_13 = {
  class: "fwum-targets__pair"
};
const TargetListvue_type_template_id_29a4739f_hoisted_14 = ["title"];
const TargetListvue_type_template_id_29a4739f_hoisted_15 = {
  class: "fwum-sr"
};
const TargetListvue_type_template_id_29a4739f_hoisted_16 = {
  key: 1,
  class: "fwum-targets__uptime"
};
const TargetListvue_type_template_id_29a4739f_hoisted_17 = {
  class: "fwum-sr"
};
const TargetListvue_type_template_id_29a4739f_hoisted_18 = {
  key: 0,
  class: "fwum-targets__from"
};
const TargetListvue_type_template_id_29a4739f_hoisted_19 = {
  key: 1,
  class: "fwum-targets__hint fwum-targets__marker fwum-targets__marker--side"
};
const TargetListvue_type_template_id_29a4739f_hoisted_20 = {
  key: 0,
  class: "fwum-targets__values fwum-targets__values--side"
};
const TargetListvue_type_template_id_29a4739f_hoisted_21 = {
  key: 4,
  class: "fwum-targets__hint fwum-targets__marker"
};
const TargetListvue_type_template_id_29a4739f_hoisted_22 = {
  key: 5,
  class: "fwum-switch-error",
  role: "alert"
};
const TargetListvue_type_template_id_29a4739f_hoisted_23 = ["onClick"];
function TargetListvue_type_template_id_29a4739f_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_HintLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("HintLine");
  const _component_LoginHostLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("LoginHostLine");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", TargetListvue_type_template_id_29a4739f_hoisted_1, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.rows, row => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
      key: row.key,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(`is-${_ctx.past ? row.dayOutcome : row.tone}`),
      "data-fwum-row": row.key
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: "fwum-cell-label",
      title: row.title
    }, [TargetListvue_type_template_id_29a4739f_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetListvue_type_template_id_29a4739f_hoisted_5, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.breakParts(row.label), (part, p) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: p
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part), 1), TargetListvue_type_template_id_29a4739f_hoisted_6], 64);
    }), 128))])], 8, TargetListvue_type_template_id_29a4739f_hoisted_3), !_ctx.sidesOf(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
      key: 0,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-targets__values", {
        'fwum-targets__values--cert': _ctx.showCert && row.cert
      }])
    }, [!_ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
      key: 0,
      class: "fwum-targets__text",
      title: _ctx.onlyFromOutside(row) ? undefined : row.textTitle || undefined
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetListvue_type_template_id_29a4739f_hoisted_8, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiResponse')) + ": ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.keepHyphens(_ctx.textOf(row))), 1), _ctx.asideOf(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetListvue_type_template_id_29a4739f_hoisted_9, ", " + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.asideOf(row)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, TargetListvue_type_template_id_29a4739f_hoisted_7)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.uptimeOf(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetListvue_type_template_id_29a4739f_hoisted_10, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetListvue_type_template_id_29a4739f_hoisted_11, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiUptime')) + ": ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.uptimeOf(row)), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.onlyFromOutside(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetListvue_type_template_id_29a4739f_hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.onlyFromOutside(row)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.showCert && row.cert ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
      key: 3,
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-targets__cert", `is-${row.certLevel}`])
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCertificateValue', row.cert)), 3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.sidesOf(row), side => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: side.key,
        class: "fwum-targets__values fwum-targets__values--side"
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetListvue_type_template_id_29a4739f_hoisted_13, [!_ctx.past && _ctx.hasWords(side) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: 0,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-targets__text", `is-${_ctx.toneOf(side, row)}`]),
        title: _ctx.sideTitle(side, row)
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetListvue_type_template_id_29a4739f_hoisted_15, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiResponse')) + ": ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.keepHyphens(_ctx.sideWords(side))), 1)], 10, TargetListvue_type_template_id_29a4739f_hoisted_14)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), side.uptime || _ctx.past ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetListvue_type_template_id_29a4739f_hoisted_16, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", TargetListvue_type_template_id_29a4739f_hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiUptime')) + ": ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(side.uptime || _ctx.translate('FeinwerkUptimeMonitor_UiNotMeasured')), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), !side.tooLarge ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetListvue_type_template_id_29a4739f_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.fromOf(side)), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), row.blocked && side.key === 'outside' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetListvue_type_template_id_29a4739f_hoisted_19, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiHintSourceBlockedMarker')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
    }), 128)), _ctx.showCert && row.cert ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetListvue_type_template_id_29a4739f_hoisted_20, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
      class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-targets__cert", `is-${row.certLevel}`])
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCertificateValue', row.cert)), 3)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)), row.hint ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_HintLine, {
      key: 2,
      row: row,
      onSwitch: $event => _ctx.$emit('switch', row)
    }, null, 8, ["row", "onSwitch"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), row.loginHost ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_LoginHostLine, {
      key: row.loginHost,
      class: "fwum-targets__hint",
      host: row.loginHost,
      "in-use": "",
      "settings-url": _ctx.settingsUrl
    }, null, 8, ["host", "settings-url"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), row.blocked && !_ctx.sidesOf(row) ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetListvue_type_template_id_29a4739f_hoisted_21, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiHintSourceBlockedMarker')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.switchError && _ctx.switchError.key === row.key ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", TargetListvue_type_template_id_29a4739f_hoisted_22, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.switchError.text) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwum-link-button",
      onClick: $event => _ctx.$emit('edit', row.key)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiHintChangeAddress')), 9, TargetListvue_type_template_id_29a4739f_hoisted_23)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 10, TargetListvue_type_template_id_29a4739f_hoisted_2);
  }), 128))]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/TargetList.vue?vue&type=template&id=29a4739f

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/HintLine.vue?vue&type=template&id=4ffde0bc

const HintLinevue_type_template_id_4ffde0bc_hoisted_1 = {
  class: "fwum-targets__hint"
};
const HintLinevue_type_template_id_4ffde0bc_hoisted_2 = ["href"];
const HintLinevue_type_template_id_4ffde0bc_hoisted_3 = ["data-fwum-switch"];
function HintLinevue_type_template_id_4ffde0bc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", HintLinevue_type_template_id_4ffde0bc_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.keepHyphens(_ctx.row.hint)), 1), _ctx.row.hintHref ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    href: _ctx.row.hintHref
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiHintChangeAddress')), 9, HintLinevue_type_template_id_4ffde0bc_hoisted_2)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.row.hintEdit ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwum-link-button",
    "data-fwum-switch": _ctx.row.key,
    onClick: _cache[0] || (_cache[0] = $event => _ctx.$emit('switch', _ctx.row))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiHintSwitchHttps')), 9, HintLinevue_type_template_id_4ffde0bc_hoisted_3)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/HintLine.vue?vue&type=template&id=4ffde0bc

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/HintLine.vue?vue&type=script&lang=ts



/* harmony default export */ var HintLinevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    row: {
      type: Object,
      required: true
    }
  },
  emits: ['switch'],
  methods: {
    translate: external_CoreHome_["translate"],
    keepHyphens: keepHyphens
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/HintLine.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/HintLine.vue



HintLinevue_type_script_lang_ts.render = HintLinevue_type_template_id_4ffde0bc_render

/* harmony default export */ var HintLine = (HintLinevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostLine.vue?vue&type=template&id=201631a2

const LoginHostLinevue_type_template_id_201631a2_hoisted_1 = {
  class: "fwum-login-host"
};
const LoginHostLinevue_type_template_id_201631a2_hoisted_2 = {
  class: "fwum-login-host__ask"
};
const LoginHostLinevue_type_template_id_201631a2_hoisted_3 = ["href"];
const LoginHostLinevue_type_template_id_201631a2_hoisted_4 = {
  class: "fwum-login-host__ask"
};
const LoginHostLinevue_type_template_id_201631a2_hoisted_5 = ["aria-disabled"];
const LoginHostLinevue_type_template_id_201631a2_hoisted_6 = {
  class: "fwum-login-host__note",
  role: "status"
};
const LoginHostLinevue_type_template_id_201631a2_hoisted_7 = {
  class: "fwum-login-host__ask"
};
const LoginHostLinevue_type_template_id_201631a2_hoisted_8 = ["aria-disabled"];
const LoginHostLinevue_type_template_id_201631a2_hoisted_9 = {
  class: "fwum-login-host__else"
};
const LoginHostLinevue_type_template_id_201631a2_hoisted_10 = {
  key: 2,
  class: "fwum-login-host__error",
  role: "alert"
};
function LoginHostLinevue_type_template_id_201631a2_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_CopyChip = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("CopyChip");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", LoginHostLinevue_type_template_id_201631a2_hoisted_1, [_ctx.inUse ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", LoginHostLinevue_type_template_id_201631a2_hoisted_2, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoginHostInUse', _ctx.host)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    href: _ctx.settingsUrl
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_SettingLoginHost')), 9, LoginHostLinevue_type_template_id_201631a2_hoisted_3)], 64)) : _ctx.pending ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", LoginHostLinevue_type_template_id_201631a2_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoginHostPending', _ctx.host)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["btn btn-outline", {
      'btn-small': !_ctx.headline
    }]),
    "aria-disabled": _ctx.checking ? 'true' : undefined,
    onClick: _cache[0] || (_cache[0] = $event => _ctx.$emit('check'))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.checking ? 'FeinwerkUptimeMonitor_UiChecking' : 'FeinwerkUptimeMonitor_UiCheckNow')), 11, LoginHostLinevue_type_template_id_201631a2_hoisted_5), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", LoginHostLinevue_type_template_id_201631a2_hoisted_6, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.note), 1)], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 2
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", LoginHostLinevue_type_template_id_201631a2_hoisted_7, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoginHostQuestion', _ctx.host)), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), _ctx.fixed ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoginHostFixed')) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_CopyChip, {
    class: "fwum-chip",
    line: `loginHost = "${_ctx.host}"`,
    inline: ""
  }, null, 8, ["line"])], 64)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("button", {
    key: 1,
    type: "button",
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.headline ? 'btn btn-outline' : 'fwum-link-button'),
    "aria-disabled": _ctx.busy ? 'true' : undefined,
    onClick: _cache[1] || (_cache[1] = (...args) => _ctx.confirm && _ctx.confirm(...args))
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.busy ? 'FeinwerkUptimeMonitor_UiChecking' : 'FeinwerkUptimeMonitor_UiLoginHostConfirm')), 11, LoginHostLinevue_type_template_id_201631a2_hoisted_8)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", LoginHostLinevue_type_template_id_201631a2_hoisted_9, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoginHostElse')), 1), _ctx.error ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", LoginHostLinevue_type_template_id_201631a2_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.error), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64))]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostLine.vue?vue&type=template&id=201631a2

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/CopyChip.vue?vue&type=template&id=4aa21bf2

const CopyChipvue_type_template_id_4aa21bf2_hoisted_1 = {
  key: 0
};
const CopyChipvue_type_template_id_4aa21bf2_hoisted_2 = ["aria-label"];
const CopyChipvue_type_template_id_4aa21bf2_hoisted_3 = {
  class: "fwum-sr",
  "aria-live": "polite"
};
function CopyChipvue_type_template_id_4aa21bf2_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveDynamicComponent"])(_ctx.inline ? 'span' : 'div'), null, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [!_ctx.bare ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("code", CopyChipvue_type_template_id_4aa21bf2_hoisted_1, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.line), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "btn btn-outline btn-small",
      "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiCopyLine', _ctx.name || _ctx.line),
      onClick: _cache[0] || (_cache[0] = (...args) => _ctx.copy && _ctx.copy(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.copied ? 'FeinwerkUptimeMonitor_UiCopied' : 'FeinwerkUptimeMonitor_UiCopy')), 9, CopyChipvue_type_template_id_4aa21bf2_hoisted_2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", CopyChipvue_type_template_id_4aa21bf2_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.announced), 1)]),
    _: 1
  });
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/CopyChip.vue?vue&type=template&id=4aa21bf2

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/CopyChip.vue?vue&type=script&lang=ts


/** how long the polite region stays empty before "Copied" again: long enough for screen readers */
const ANNOUNCE_DELAY_MS = 100;
/* harmony default export */ var CopyChipvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    /** the line, exactly as it is copied */
    line: {
      type: String,
      required: true
    },
    /** inside a sentence: a span instead of a block */
    inline: {
      type: Boolean,
      default: false
    },
    /** the button without the code: the sentence around it shows what it copies */
    bare: {
      type: Boolean,
      default: false
    },
    /** what the button's name says it copies, when that is not the line itself */
    name: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      copied: false,
      announced: '',
      timer: 0
    };
  },
  beforeUnmount() {
    window.clearTimeout(this.timer);
  },
  methods: {
    translate: external_CoreHome_["translate"],
    /** the button says Copied; the polite region empties and says it a moment later */
    done() {
      this.copied = true;
      this.announced = '';
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => {
        this.announced = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCopied');
      }, ANNOUNCE_DELAY_MS);
    },
    /** The clipboard API needs HTTPS; many intranet Matomos run on HTTP: then the classic way. */
    copy() {
      const text = this.line;
      const fallback = () => {
        // the hidden field takes the focus to select its text: give it back to the button
        // afterwards, so a keyboard user goes on from here
        const before = document.activeElement;
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try {
          if (document.execCommand('copy')) {
            this.done();
          }
        } finally {
          document.body.removeChild(area);
          if (before && typeof before.focus === 'function') {
            before.focus({
              preventScroll: true
            });
          }
        }
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => this.done()).catch(fallback);
      } else {
        fallback();
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/CopyChip.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/CopyChip.vue



CopyChipvue_type_script_lang_ts.render = CopyChipvue_type_template_id_4aa21bf2_render

/* harmony default export */ var CopyChip = (CopyChipvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostLine.vue?vue&type=script&lang=ts






/* harmony default export */ var LoginHostLinevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    CopyChip: CopyChip
  },
  props: {
    host: {
      type: String,
      required: true
    },
    /** under the headline of the page */
    headline: {
      type: Boolean,
      default: false
    },
    /** the settings name this host and the interface is up through it */
    inUse: {
      type: Boolean,
      default: false
    },
    /** the settings name this host, and the next check of the interface uses it */
    pending: {
      type: Boolean,
      default: false
    },
    /** pending: a check runs */
    checking: {
      type: Boolean,
      default: false
    },
    /** pending: why the check its button asked for did not run; '' for nothing */
    note: {
      type: String,
      default: ''
    },
    /** the setting is fixed in config.ini.php (ScreenProps loginHostFixed) */
    fixed: {
      type: Boolean,
      default: false
    },
    /** the plugin's settings */
    settingsUrl: {
      type: String,
      required: true
    },
    /**
     * the answer to "This is our login" was lost: asks for the screen's data anew and resolves with
     * whether they name the host as saved (then the screen shows it); null: they did not come
     */
    afterLost: {
      type: Function,
      default: () => Promise.resolve(false)
    }
  },
  /**
   * saved: with true when another run was going, so the next one checks the interface. check:
   * pending, the button
   */
  emits: ['saved', 'check'],
  data() {
    return {
      busy: false,
      error: '',
      /** how often "This is our login" was clicked, and up to which click the screen knows it */
      clicks: 0,
      told: 0
    };
  },
  watch: {
    /** confirmed, or taken back in the settings: the same host may be asked about once more */
    inUse() {
      this.busy = false;
      this.error = '';
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    /** saves the host this line shows, whatever a check found meanwhile */
    confirm() {
      // aria-disabled keeps the focus on the button
      if (this.busy) {
        return;
      }
      this.busy = true;
      this.error = '';
      this.clicks += 1;
      const click = this.clicks;
      const failed = text => {
        if (click > this.told) {
          this.error = text;
          this.busy = false;
        }
      };
      const request = api.setLoginHost(this.host);
      withinLimit(request).then(answer => this.saved(click, answer.locked)).catch(e => {
        if (e !== NO_ANSWER) {
          failed(errorText(e));
          return undefined;
        }
        // a slow one after all: it is saved whenever its answer comes
        request.then(({
          locked
        }) => this.saved(click, locked), () => undefined);
        // it may be saved all the same: still busy until the data tell
        return this.afterLost(this.host).then(done => {
          if (done) {
            this.told = this.clicks;
          } else {
            failed(lostText(done));
          }
        });
      });
    },
    /**
     * Saved: the screen hears it once, from the click whose answer is there first. Still busy: the
     * question goes once the screen has loaded again
     */
    saved(click, locked) {
      if (click > this.told) {
        this.told = this.clicks;
        this.busy = true;
        this.error = '';
        this.$emit('saved', locked);
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostLine.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/LoginHostLine.vue



LoginHostLinevue_type_script_lang_ts.render = LoginHostLinevue_type_template_id_201631a2_render

/* harmony default export */ var LoginHostLine = (LoginHostLinevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/TargetList.vue?vue&type=script&lang=ts






/* harmony default export */ var TargetListvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    HintLine: HintLine,
    LoginHostLine: LoginHostLine
  },
  props: {
    rows: {
      type: Array,
      required: true
    },
    /** a refused "Switch to https": its reason, shown at its row */
    switchError: {
      type: Object,
      default: null
    },
    /** the plugin's settings, for LoginHostLine */
    settingsUrl: {
      type: String,
      default: ''
    },
    /** false: the group heading (or the widget's figure) names the one certificate of all rows */
    showCert: {
      type: Boolean,
      default: true
    },
    /** a past day or period is shown */
    past: {
      type: Boolean,
      default: false
    },
    /** results checked from outside come in: each address with both sides */
    outside: {
      type: Boolean,
      default: false
    },
    /** a dashboard widget: a side that cannot check an address adds no line */
    widget: {
      type: Boolean,
      default: false
    },
    /** the checks from outside have stopped: outside is what they measured in the period */
    stopped: {
      type: Boolean,
      default: false
    },
    /** the lower uptime first where the sides differ: a widget on a past day or period */
    byUptime: {
      type: Boolean,
      default: false
    },
    /**
     * an address on the screen has a figure (the page's Uptime column): a past day's address
     * without one says "Not measured"
     */
    measured: {
      type: Boolean,
      default: true
    }
  },
  emits: ['edit', 'switch'],
  methods: {
    translate: external_CoreHome_["translate"],
    breakParts: breakParts,
    keepHyphens: keepHyphens,
    /** a side's words with the server's short reason it cannot check it */
    sideWords: sideWords,
    /**
     * the row's side from outside as this list shows it: none in a widget while the outside has no
     * current answer about this address (a green widget keeps one line). Once its checks have
     * stopped it has none about any: what it measured then says which address it did not reach
     */
    outsideOf(row) {
      if (!this.outside || !row.outside) {
        return null;
      }
      return this.widget && !this.stopped && !speaks(row.outside) ? null : row.outside;
    },
    /** null when one line says it all, else both sides in order (sides.ts split) */
    sidesOf(row) {
      const outside = this.outsideOf(row);
      if (!outside || this.onlyOf(row)) {
        return null;
      }
      return split(row.server, outside, this.past, this.past || this.byUptime && !this.stopped);
    },
    /**
     * a side line's words: the server's always; the outside's only while it has a current answer
     * (else its uptime alone, as the table shows it)
     */
    hasWords(side) {
      return side.key === 'server' || speaks(side);
    },
    /**
     * in a widget, the one side that can check the address while the other cannot (sides.ts
     * widgetSide); null on the page and where both or neither can
     */
    onlyOf(row) {
      return this.widget && this.outside ? widgetSide(row.server, row.outside) : null;
    },
    /** "from outside" when the one line is the outside's ('' otherwise) */
    onlyFromOutside(row) {
      const only = this.onlyOf(row);
      return only && only.key === 'outside' ? this.fromOf(only) : '';
    },
    /** the one line's response: that side's words, else the row's */
    textOf(row) {
      const only = this.onlyOf(row);
      return only ? only.text : row.text;
    },
    /**
     * the one line's uptime: with results from outside the Uptime cell's one value (it names the
     * outside); in a widget's line of one side only, that side's: its name follows once. "Not
     * measured" on a past day where nothing was, as the page's Uptime cell, unless nothing on the
     * screen has a figure
     */
    uptimeOf(row) {
      const only = this.onlyOf(row);
      if (only) {
        return only.uptime;
      }
      const outside = this.outsideOf(row);
      if (!outside || !row.uptime && !outside.uptime) {
        return row.uptime || (this.past && this.measured ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotMeasured') : '');
      }
      return uptimeLines(row.server, outside, this.past)[0].text;
    },
    /**
     * a side line's tooltip: why the outside cannot check the address; the server's words with the
     * reason the group's answer line names
     */
    sideTitle(side, row) {
      return side.title || (side.key === 'server' ? row.textTitle : '') || undefined;
    },
    /** the outside's value of an agreeing line, for screen readers (sides.ts aside) */
    asideOf(row) {
      const outside = this.outsideOf(row);
      return outside && !this.onlyOf(row) ? aside(row.server, outside) : '';
    },
    /**
     * one side's colour: its outcome; the server's failure while the outside reaches it amber
     */
    toneOf(side, row) {
      return sideTone(side, side.key === 'server' ? row.outside : row.server);
    },
    /**
     * "from the Matomo server" (the name whole), "from outside"; a container too large to read
     * names no side (the template leaves the name out)
     */
    fromOf(side) {
      return keepServer(Object(external_CoreHome_["translate"])(side.key === 'server' ? 'FeinwerkUptimeMonitor_UiFromServer' : 'FeinwerkUptimeMonitor_UiFromOutside'));
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/TargetList.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/TargetList.vue



TargetListvue_type_script_lang_ts.render = TargetListvue_type_template_id_29a4739f_render

/* harmony default export */ var TargetList = (TargetListvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/SourceBlockedNote.vue?vue&type=template&id=a034c11a

const SourceBlockedNotevue_type_template_id_a034c11a_hoisted_1 = {
  class: "fwum-blocked"
};
const SourceBlockedNotevue_type_template_id_a034c11a_hoisted_2 = {
  class: "fwum-blocked__count"
};
const SourceBlockedNotevue_type_template_id_a034c11a_hoisted_3 = ["href"];
const SourceBlockedNotevue_type_template_id_a034c11a_hoisted_4 = {
  key: 0
};
function SourceBlockedNotevue_type_template_id_a034c11a_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_CopyChip = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("CopyChip");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", SourceBlockedNotevue_type_template_id_a034c11a_hoisted_1, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", SourceBlockedNotevue_type_template_id_a034c11a_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.note.text), 1), _ctx.href ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
    class: "fwum-blocked__open",
    href: _ctx.href
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOpenPage')), 9, SourceBlockedNotevue_type_template_id_a034c11a_hoisted_3)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.withAction ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 0
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.note.lines, (line, l) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
      key: l,
      class: "fwum-blocked__line"
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(line.parts, (part, p) => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: p
      }, [part.address ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("code", SourceBlockedNotevue_type_template_id_a034c11a_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part.address), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 1
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part.text), 1)], 64))], 64);
    }), 128)), line.copy.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_CopyChip, {
      class: "fwum-chip fwum-chip--inline",
      line: line.copy.join('\n'),
      name: _ctx.listOf(line.copy, _ctx.language),
      bare: "",
      inline: ""
    }, null, 8, ["line", "name"])], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
  }), 128)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/SourceBlockedNote.vue?vue&type=template&id=a034c11a

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/SourceBlockedNote.vue?vue&type=script&lang=ts




/* harmony default export */ var SourceBlockedNotevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    CopyChip: CopyChip
  },
  props: {
    note: {
      type: Object,
      required: true
    },
    /** the page language, for the list of addresses in the Copy button's name */
    language: {
      type: String,
      default: ''
    },
    /** with what to do and its Copy: on the page, not in the dashboard widgets */
    withAction: {
      type: Boolean,
      default: true
    },
    /** the uptime page, linked at the end of the count line ('' none) */
    href: {
      type: String,
      default: ''
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    listOf: listOf
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/SourceBlockedNote.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/SourceBlockedNote.vue



SourceBlockedNotevue_type_script_lang_ts.render = SourceBlockedNotevue_type_template_id_a034c11a_render

/* harmony default export */ var SourceBlockedNote = (SourceBlockedNotevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/UptimePage.vue?vue&type=script&lang=ts





























/**
 * The server's side of an address it never checks (getStatus serverRefuses) before its first check:
 * not checkable, without a check time (it never counts as a recent check)
 */
const REFUSED = {
  outcome: 'not_checkable',
  error: 'blocked',
  note: null,
  httpStatus: null,
  responseMs: null,
  checkedAt: '',
  stale: false
};
const MATOMO_KINDS = ['ui', 'tracker', 'js'];
/**
 * Why the outside cannot check an address, by its error: the outside's own words where this
 * plugin's would be wrong ("blocked by the settings"), else the cause's
 */
const OUTSIDE_REASONS = {
  blocked: 'UiOutsideReasonBlocked',
  http_status: 'UiOutsideReasonProtected',
  content: 'UiOutsideReasonTooLarge'
};
/**
 * A Tag Manager container is a file on the Matomo server: listed and counted with Matomo, not with
 * the website. Its alarm stays the website's (Sentinel U02).
 */
const CONTAINER = 'container';
const ORDER = KIND_ORDER;
/** the answer line names the worst group first, a group without any result last */
const SEVERITY = ['down', 'partial', 'stale', 'not_checkable', 'up', 'none', 'off'];
/**
 * The quiet tool that held the focus before an update, by its label: a new result can move the
 * tools to another answer line, which builds them anew and would drop the focus to the page
 */
const toolFocus = new WeakMap();
/**
 * notes of a result that sent nothing (Outcome::NOTHING_SENT): the server's PHP, Matomo's internet
 * features, a name only PHP's intl converts. Such a result is no check. */
const NOTHING_SENT = ['php_disabled', 'internet_off', 'needs_intl'];
/** notes of a result that cannot be checked for a reason of its own, not a firewall or setting */
const NOT_EXPLAINED = NOTHING_SENT;
const OUTAGES_FIRST = 20;
const OUTAGES_STEP = 50;
const INCIDENT_LIMIT = 100;
const INCIDENT_LIMIT_MAX = 1000;
/** to the middle of a UTC day, just before its noon: the website's day that shows this UTC day */
const NOON = 43199000;
/** results from outside can come this long after their last check (ms): no sign of further ones */
const RESULTS_LATE = 7200000;
/** one empty list for every strip without links */
const NO_LINKS = [];
/* harmony default export */ var UptimePagevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    Sparkline: Sparkline,
    OutageList: OutageList,
    TargetPanel: TargetPanel,
    FeedbackBar: FeedbackBar,
    PromoLine: PromoLine,
    PromoCard: PromoCard,
    HourStrip: HourStrip,
    TrackerStrip: TrackerStrip,
    TargetList: TargetList,
    CopyChip: CopyChip,
    HintLine: HintLine,
    LoginHostLine: LoginHostLine,
    SourceBlockedNote: SourceBlockedNote
  },
  props: {
    config: {
      type: Object,
      required: true
    }
  },
  data() {
    var _this$config$external;
    return {
      loading: true,
      loaded: false,
      failed: false,
      /** the latest load runs for a minute already (ANSWER_LIMIT) */
      slow: false,
      /** how often the data were asked for: only the latest load may say that it failed */
      loads: 0,
      /** the newest load whose data are all there, and the one each answer comes from (taker) */
      shown: 0,
      taken: {},
      /** the outage that can be counted as reachable and the page told already (0: none) */
      outageTold: 0,
      /** "Try again" was used: the focus goes on once the data are there */
      refocus: false,
      /** narrower than a phone: a narrow dashboard column too (is-narrow, the phone rules) */
      narrow: false,
      /** narrower than TIGHT_PX: each side's values under its name (is-tight) */
      tight: false,
      /** narrower than TINY_PX: each strip's uptime under its name (is-tiny) */
      tiny: false,
      /** what screen readers hear about a check: that it runs, then the new freshness */
      announce: '',
      resize: null,
      checking: false,
      checkNote: '',
      /** why the check asked for at the login host's line did not run, shown there */
      hostNote: '',
      /** what the last "Check now" checked, for a line of its own until new data (sayChecked) */
      ownCheck: null,
      /** the websites (0: Matomo) whose automatic first check runs or comes next */
      firstChecks: [],
      /** the number of the running automatic first check, 0 without one: a stopped one is over */
      firstRun: 0,
      firstRuns: 0,
      /** how many checks were asked for: a late answer takes away the reason of its own one only */
      checkRuns: 0,
      /** the check (its run) whose result is said once the data of that load are there */
      checkTold: null,
      /** how many automatic first checks brought their results: the open check targets follow */
      firstFound: 0,
      // addresses just changed: "Checking" and no uptime until their check has run
      checkingKeys: [],
      // a refused "Switch to https": its reason at its row
      switchError: null,
      panelOpen: false,
      /** the address whose change the panel opens with (its key); '' none */
      panelEdit: '',
      whyOpen: false,
      matomo: null,
      site: null,
      matomoUptimeRows: [],
      siteUptimeRows: [],
      matomoTimeline: null,
      siteTimeline: null,
      /** the strips from outside (page, while results from outside come in) */
      matomoOutsideTimeline: null,
      siteOutsideTimeline: null,
      /**
       * outages still open now, for "since when" in the answer line and for the one-sided rule
       * (sides.ts aloneDown); while results from outside come in also those ended since yesterday
       */
      openIncidents: [],
      /**
       * the open outages could not be loaded, or their list was cut at the API's limit: nothing
       * reads as one-sided
       */
      openFailed: false,
      /** the request that went first (api.ts outsideFirst) knew results from outside */
      outsideCame: false,
      /** the results from outside (ms, resultsTime) that whatever is asked from now on knows */
      outsideKnown: Date.parse(((_this$config$external = this.config.external) === null || _this$config$external === void 0 ? void 0 : _this$config$external.resultsAt) || '') || 0,
      /** the period's outages as loaded, newest first (the list shows the first ones) */
      incidents: [],
      /** the outage counted as reachable on this date: its row stays in a folded list; 0: none */
      clearedOutage: 0,
      /** the outage the server no longer counts as reachable: a day had passed; 0: none */
      goneOutage: 0,
      /** the API limit per request; "Show more" raises it */
      incidentLimit: INCIDENT_LIMIT,
      /** a request was cut at its limit: the period has more outages */
      incidentsMore: false,
      outagesShown: OUTAGES_FIRST,
      loadingMore: false,
      /** "Show more" was not answered (any other failure shows Matomo's own notification) */
      moreError: '',
      series: [],
      seriesIsProcessing: true,
      /** the screen's clock: relative times ("checked 3 minutes ago") follow it every minute */
      tick: Date.now(),
      /** when the data came: the measured share counts up to then, also on a page left open */
      dataAt: Date.now(),
      timer: 0,
      uid: `fwum-${Math.random().toString(36).slice(2, 8)}`,
      /** this widget shows the dashboard's one card (cardPlace.ts) */
      cardHere: false,
      /** lets go of the dashboard watch that decides cardHere again (minimise, restore) */
      cardWatch: null
    };
  },
  computed: {
    marks: marks,
    /** of the keys that name a start: a time on a day's page, else a date ("Day") */
    sinceKey() {
      return this.period.period === 'day' ? '' : 'Day';
    },
    period() {
      const parsed = external_CoreHome_["MatomoUrl"].parsed.value;
      return {
        period: String(parsed.period || 'day'),
        date: String(parsed.date || 'today')
      };
    },
    /**
     * The day shown, "2026-11-24" (another period: its date as Matomo has it). "today" and
     * "yesterday" are those of the time the page loaded: left open past midnight, it keeps its day
     */
    shownDay() {
      const {
        date
      } = this.period;
      const back = ['today', 'yesterday'].indexOf(date);
      return back < 0 ? date : shiftDay(dayKey(new Date(this.dataAt).toISOString(), this.config.timezone || ''), -back);
    },
    isPage() {
      return this.config.variant === 'page';
    },
    /**
     * another plugin delivers results checked from outside: shown next to the server's. Asking for
     * the status may have made it fetch them after the page was made, so its answer counts too
     */
    outside() {
      var _this$config$external2, _this$matomo, _this$site;
      return !!((_this$config$external2 = this.config.external) !== null && _this$config$external2 !== void 0 && _this$config$external2.active) || this.outsideCame || !!((_this$matomo = this.matomo) !== null && _this$matomo !== void 0 && _this$matomo.outsideActive) || !!((_this$site = this.site) !== null && _this$site !== void 0 && _this$site.outsideActive);
    },
    /**
     * The source of results from outside stopped: when it last checked an address of the screen
     * (ms); 0 while it delivers, or when it never did. What it measured stays on its days.
     */
    outsideEnd() {
      return this.outside ? 0 : Math.max(...[this.matomo, this.site].map(status => Date.parse((status === null || status === void 0 ? void 0 : status.outsideLastAt) || '') || 0));
    },
    /** the period's outages and gaps as they are known */
    knownIncidents() {
      return this.outside ? this.incidents : knownUntil(this.incidents, this.outsideEnd);
    },
    /** Matomo's group: its switched-on own addresses (interface first), then the containers */
    matomoTargets() {
      var _this$matomo2;
      return [...(((_this$matomo2 = this.matomo) === null || _this$matomo2 === void 0 ? void 0 : _this$matomo2.targets) || []).filter(t => t.enabled && MATOMO_KINDS.includes(t.kind)).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)), ...this.containers.filter(t => t.enabled).sort((a, b) => a.targetKey.localeCompare(b.targetKey))];
    },
    /** the website's group: its switched-on addresses and tracking proxy */
    siteTargets() {
      var _this$site2;
      return (((_this$site2 = this.site) === null || _this$site2 === void 0 ? void 0 : _this$site2.targets) || []).filter(t => t.enabled && t.kind !== CONTAINER).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.targetKey.localeCompare(b.targetKey));
    },
    /** what Matomo's group has from outside */
    matomoOutside() {
      return this.outsideOf(this.matomoTargets, [...this.matomoUptimeRows, ...this.siteUptimeRows], this.matomoOutsideTimeline);
    },
    siteOutside() {
      return this.outsideOf(this.siteTargets, this.siteUptimeRows, this.siteOutsideTimeline);
    },
    /**
     * Some group of the screen has results from outside: both sides show; else the screen is as
     * without results from outside
     */
    showOutside() {
      return this.showMatomo && this.matomoOutside.cells || this.showSite && this.siteOutside.cells;
    },
    /** a registered source that delivers none (not set up yet, or stopped): admins, the page */
    outsidePaused() {
      return this.isPage && !this.config.embedded && !!this.config.external && !this.outside;
    },
    /** ... and when its latest results arrived, where any did */
    outsidePausedText() {
      var _this$config$external3;
      return pausedText((_this$config$external3 = this.config.external) === null || _this$config$external3 === void 0 ? void 0 : _this$config$external3.resultsAt, this.config.language, this.tick);
    },
    showMatomo() {
      return this.config.variant !== 'site' && !this.config.isAnonymous;
    },
    showSite() {
      return this.config.variant !== 'matomo';
    },
    canCheck() {
      // the Matomo widget checks Matomo's own addresses: super users only; while Matomo's internet
      // features are off a check sends nothing either
      const allowed = this.config.variant === 'matomo' ? this.config.isSuperUser : this.config.isAdmin;
      return allowed && !this.config.embedded && !this.config.internetOff;
    },
    /** the server's configuration (settings, PHP functions): super users, never in an embed */
    serverConfigShown() {
      return !!this.config.isSuperUser && !this.config.embedded;
    },
    /** what the server administrator can do: on the page only, not in widgets */
    serverHintsShown() {
      return this.serverConfigShown && this.isPage && !this.config.inWidget;
    },
    /**
     * Cron hints: one muted line under the answer while no system cron runs the checks, around its
     * link to the admin page (%1$s ... %2$s). With gaps (an address of the screen without a recent
     * check from the Matomo server) it names the missing cron as the likely reason. Super users on
     * the page (the server sends cron there only), today only as the other current-state notes,
     * never while Matomo's internet features are off (nothing is sent; that line explains). While
     * results from outside count it speaks of the checks from the Matomo server alone.
     */
    cronHint() {
      const {
        cron
      } = this.config;
      if (!cron || cron.active || !this.serverHintsShown || this.config.internetOff || !this.todaySelected) {
        return null;
      }
      const stale = this.groups.some(g => g.rows.some(r => r.serverOutcome === 'stale'));
      const key = `UiCronPageHint${stale ? 'Stale' : ''}${this.outside ? 'Outside' : ''}`;
      const [before, rest = ''] = Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${key}`, '\u0001', '\u0002').split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return {
        before,
        link,
        after
      };
    },
    /** the PHP functions the checks miss, while an address here reads php_disabled */
    phpDisabledShown() {
      var _this$matomo3, _this$site3;
      if (!this.serverConfigShown || !this.notCheckableRows.some(r => r.serverNote === 'php_disabled')) {
        return [];
      }
      const names = [...(((_this$matomo3 = this.matomo) === null || _this$matomo3 === void 0 ? void 0 : _this$matomo3.disabledPhpFunctions) || []), ...(((_this$site3 = this.site) === null || _this$site3 === void 0 ? void 0 : _this$site3.disabledPhpFunctions) || [])];
      return names.filter((name, i) => names.indexOf(name) === i);
    },
    /**
     * Why the target panel finds nothing while Matomo's internet features are off: the internet
     * line, for super users with the setting. While the first check runs: that it brings the
     * website's address, so nobody types it in as another one
     */
    panelNotice() {
      if (this.firstChecks.includes(this.config.idSite) && !this.siteTargetCount) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFirstCheckLooking');
      }
      if (!this.config.internetOff) {
        return '';
      }
      return Object(external_CoreHome_["translate"])(this.serverConfigShown ? 'FeinwerkUptimeMonitor_UiInternetOff' : 'FeinwerkUptimeMonitor_UiInternetOffNeutral');
    },
    /** those functions are missing because PHP's curl extension is not installed */
    curlMissing() {
      var _this$matomo4, _this$site4;
      return !!((_this$matomo4 = this.matomo) !== null && _this$matomo4 !== void 0 && _this$matomo4.curlExtensionMissing || (_this$site4 = this.site) !== null && _this$site4 !== void 0 && _this$site4.curlExtensionMissing);
    },
    /** the website's Tag Manager containers: shown in the Matomo group */
    containers() {
      var _this$site5;
      return (((_this$site5 = this.site) === null || _this$site5 === void 0 ? void 0 : _this$site5.targets) || []).filter(t => t.kind === CONTAINER);
    },
    matomoRows() {
      const sides = this.matomoOutside.cells;
      return this.matomoTargets.map(t => this.row(t, t.kind === CONTAINER ? this.siteUptimeRows : this.matomoUptimeRows, sides));
    },
    siteRows() {
      const sides = this.siteOutside.cells;
      return this.siteTargets.map(t => this.row(t, this.siteUptimeRows, sides));
    },
    settingsUrl() {
      return `?${external_CoreHome_["MatomoUrl"].stringify({
        module: 'CoreAdminHome',
        action: 'generalSettings'
      })}#/FeinwerkUptimeMonitor`;
    },
    /** Administration > Diagnostic > Uptime Monitor, where super users edit Matomo's addresses */
    adminUrl() {
      return `?${external_CoreHome_["MatomoUrl"].stringify({
        module: 'FeinwerkUptimeMonitor',
        action: 'admin',
        idSite: String(this.config.idSite),
        period: this.period.period,
        date: this.period.date
      })}`;
    },
    /** the cron hint's link: straight to the cron row of that page */
    cronUrl() {
      return `${this.adminUrl}${CRON_HASH}`;
    },
    /**
     * today's page, from a widget: what is down now with its cause, the notes, hints and questions
     * about it show there only, whatever date the dashboard shows
     */
    todayPageUrl() {
      return this.pageUrl('day', 'today');
    },
    /** the website's own targets, on or off (none before a new website's first check run) */
    siteTargetCount() {
      var _this$site6;
      return (((_this$site6 = this.site) === null || _this$site6 === void 0 ? void 0 : _this$site6.targets) || []).filter(t => t.kind !== CONTAINER).length;
    },
    /** a website without an address (an app) and without one set by hand: no check ever comes */
    noAddress() {
      return this.showSite && this.config.hasAddress === false && !this.siteTargetCount;
    },
    /** who may gets the one action that changes it, in the website widget too */
    canAddAddress() {
      return this.noAddress && this.config.isAdmin && !this.config.embedded;
    },
    noAddressText() {
      const text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNoAddress');
      return this.canAddAddress ? `${text} ${Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNoAddressAdd')}` : text;
    },
    /** Matomo's addresses (with the website's containers) exist but every one is switched off */
    matomoAllOff() {
      var _this$matomo5;
      const own = [...(((_this$matomo5 = this.matomo) === null || _this$matomo5 === void 0 ? void 0 : _this$matomo5.targets) || []).filter(t => MATOMO_KINDS.includes(t.kind)), ...this.containers];
      return own.length > 0 && own.every(t => !t.enabled);
    },
    /** an address the server never checks is not checkable at once, no first check */
    nothingChecked() {
      var _this$matomo6, _this$site7;
      const all = [...(((_this$matomo6 = this.matomo) === null || _this$matomo6 === void 0 ? void 0 : _this$matomo6.targets) || []), ...(((_this$site7 = this.site) === null || _this$site7 === void 0 ? void 0 : _this$site7.targets) || [])];
      return all.every(t => !t.states.local && !t.states.external && !(t.enabled && t.serverRefuses));
    },
    /** the groups this screen shows: Matomo (not for anonymous viewers), then the website */
    groups() {
      const out = [];
      if (this.showMatomo) {
        out.push({
          key: 'matomo',
          name: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMatomo'),
          rows: this.matomoRows,
          note: this.matomoAllOff ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAllOffMatomo') : this.firstCheckText(0),
          state: this.groupState(this.matomoRows, this.matomoAllOff, 0),
          cert: this.sharedCert(this.matomoRows),
          outside: this.matomoOutside.cells,
          reason: this.reasonOf(this.matomoRows),
          blocked: this.blockedNote(this.matomoRows)
        });
      }
      if (this.showSite) {
        const note = this.noAddress ? this.noAddressText : this.firstCheckText(this.config.idSite);
        out.push({
          key: 'site',
          name: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiThisWebsite'),
          rows: this.siteRows,
          note: this.siteTargetCount ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAllOffSite') : note,
          state: this.noAddress ? {
            outcome: 'none',
            text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNoAddressState')
          } : this.groupState(this.siteRows, this.siteTargetCount > 0, this.config.idSite),
          cert: this.sharedCert(this.siteRows),
          outside: this.siteOutside.cells,
          reason: this.reasonOf(this.siteRows),
          blocked: this.blockedNote(this.siteRows)
        });
      }
      // a group whose answer line names its one reason leaves it out of its cells; with results
      // from outside so does every server cell on the screen whose reason a line names (an answer
      // line, else the count line)
      const named = this.screenReasons(out);
      return out.map(g => {
        if (this.namesReason(g)) {
          return Object.assign(Object.assign({}, g), {}, {
            rows: g.rows.map(r => this.withReasonAbove(r, 'group'))
          });
        }
        return named.length ? Object.assign(Object.assign({}, g), {}, {
          rows: g.rows.map(r => this.withReasonAbove(r, 'screen', named))
        }) : g;
      });
    },
    /**
     * The reason the count line names for every address the server cannot check; '' when an answer
     * line names one (the count line does not repeat it) or they do not share one
     */
    countReason() {
      if (this.groups.some(g => this.namesReason(g))) {
        return '';
      }
      return this.screenReasons(this.groups)[0] || '';
    },
    /** the opt-in's line, as the admin page's chip */
    internetLine() {
      return INTERNET_LINE;
    },
    /**
     * One answer for the screen: "Everything reachable" when every group answers; else each
     * group's state, the worst first, with since when and why for an outage. On the page a group
     * with exactly one address down names it: "This website: example.com/shop not reachable since
     * 18:06 (HTTP status 404)".
     */
    answer() {
      const {
        groups
      } = this;
      if (!groups.length) {
        return [];
      }
      if (groups.every(g => g.state.outcome === 'up')) {
        return [{
          key: 'all',
          outcome: 'up',
          text: Object(external_CoreHome_["translate"])(this.isPage ? 'FeinwerkUptimeMonitor_UiAllReachable' : 'FeinwerkUptimeMonitor_UiReachable'),
          detail: ''
        }];
      }
      const lines = [...groups].sort((a, b) => SEVERITY.indexOf(a.state.outcome) - SEVERITY.indexOf(b.state.outcome)).map(g => {
        const down = g.rows.filter(r => r.outcome === 'down');
        // red from one address on; amber, and it says so, only while nothing but the Matomo
        // server's own view fails (groupState). One is named, on the page and in the website
        // widget beside it, more are counted ("2 of 4 addresses")
        const one = (this.isPage || this.config.variant === 'site') && down.length === 1;
        const state = one ? Object(external_CoreHome_["translate"])(down[0].serverOnlyDown ? 'FeinwerkUptimeMonitor_UiAddressDownFromServer' : 'FeinwerkUptimeMonitor_UiAddressDown', down[0].label) : g.state.text;
        return {
          key: g.key,
          outcome: g.state.outcome,
          text: this.isPage ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAnswerGroup', g.name, state) : state,
          // nothing of the group can be checked for one reason: it follows in a few words, where
          // an outage's cause goes
          detail: this.namesReason(g) ? withNote('', g.reason).trim() : this.downDetail(g.rows)
        };
      });
      // the worst line first by its own colour (a red one before an amber one), on a tie the
      // groups' order
      return lines.sort((a, b) => SEVERITY.indexOf(a.outcome) - SEVERITY.indexOf(b.outcome));
    },
    /**
     * On a past day or a longer period the answer states that period first, "Nov 24: no outage"
     * (with the measured share below 95 %) or its outages; the current state follows in one muted
     * line (lines). Null today and in the widgets (they show the current state).
     */
    past() {
      if (!this.isPage || this.todaySelected) {
        return null;
      }
      const {
        language
      } = this.config;
      const label = this.periodLabel;
      // only the parts inside the period, overlapping outages of several addresses as one
      const outages = outagesInPeriod(this.knownIncidents);
      if (outages.length) {
        const {
          count,
          seconds,
          atLeast
        } = outageTotals(outages);
        const length = this.outageLength(seconds, atLeast);
        let text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastOutageOne', label, length);
        if (this.incidentsMore) {
          // a cut list: the count is a minimum and the sum is unknown
          text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastOutagesAtLeast', label, String(count));
        } else if (count > 1) {
          text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastOutagesMany', label, String(count), length);
        }
        // the part of that time only the outside saw (a cut list has no sum)
        const only = this.showOutside && !this.incidentsMore ? onlyFromOutside(outages) : 0;
        if (only > 0) {
          text = `${text} ${Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastOnlyOutside', duration(only, language))}`;
        }
        // which addresses, up to three by name (as the admin fold), with the cause when only one
        const keys = outages.map(i => i.targetKey || '').filter((key, n, all) => all.indexOf(key) === n);
        const causes = outages.map(i => causeText(i.cause, i.detail)).filter((cause, n, all) => all.indexOf(cause) === n);
        const names = keys.length <= 3 ? this.namedOutages(outages) : '';
        return {
          key: 'past',
          // a finished outage is no alarm: the warning colour; a running one leads in red (lines)
          outcome: 'warn',
          text,
          detail: names && causes.length === 1 && causes[0] ? withNote(names, causes[0]) : names
        };
      }
      const shares = this.measuredShares;
      if (!shares.length) {
        // nothing measured is no "no outage"; before the first measurement, the day it starts
        const first = this.firstMeasured;
        if (first !== '' && this.periodEnd > 0 && new Date(first).getTime() >= this.periodEnd) {
          const day = dayKey(first, this.config.timezone || '');
          const today = dayKey(new Date(this.tick).toISOString(), this.config.timezone || '');
          // with the year unless it is today's and the viewed period's (a range's last day; today
          // and yesterday have today's)
          const dated = /(\d{4})-\d{2}-\d{2}$/.exec(this.period.date);
          const viewed = dated ? dated[1] : today.slice(0, 4);
          const mark = '\u0001';
          const [before, after = ''] = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastNotMeasuredStart', label, mark).split(mark);
          return {
            key: 'past',
            outcome: 'none',
            text: before,
            detail: '',
            link: {
              text: calendarDay(day, language, viewed === today.slice(0, 4) ? viewed : ''),
              href: this.config.embedded ? '' : this.pageUrl('day', day),
              after
            }
          };
        }
        return {
          key: 'past',
          outcome: 'none',
          text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastNotMeasured', label),
          detail: ''
        };
      }
      const lowest = Math.min(...shares);
      return {
        key: 'past',
        outcome: 'up',
        text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastNoOutage', label),
        detail: this.measuredVisible(lowest) ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMeasured', sharePercent(lowest, language)) : ''
      };
    },
    /** the viewed period has no measurement at all (its answer line stands alone) */
    unmeasured() {
      return !!this.past && this.past.outcome === 'none';
    },
    /**
     * A widget's state is the current one, whatever period the dashboard shows: where its strip has
     * no measured cell in a past period, it says so in the page's words. '' else
     */
    notMeasured() {
      const grey = this.strips.length > 0 && this.strips.every(strip => strip.timeline.cells.every(cell => cell.state === 'none' || cell.state === 'future'));
      return !this.isPage && !this.todaySelected && grey && !this.figures.some(figure => figure.measured !== null) ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastNotMeasured', this.periodLabel) : '';
    },
    /** the first measured moment of the screen's groups (API getTimeline firstMeasured) */
    firstMeasured() {
      const timelines = [this.showMatomo ? this.matomoTimeline : null, this.showSite ? this.siteTimeline : null];
      const firsts = timelines.map(t => t && t.firstMeasured || '').filter(t => t !== '');
      return firsts.length ? firsts.sort()[0] : '';
    },
    /** whether the viewed period reaches now: a past one may hold values measured before */
    reachesNow() {
      return this.periodEnd === 0 || this.periodEnd > this.tick;
    },
    /** the end of the viewed period (ms): after the strips' last cell; 0 without a strip */
    periodEnd() {
      const ends = [this.matomoTimeline, this.siteTimeline].filter(t => !!t && t.cells.length > 0).map(t => new Date(t.cells[t.cells.length - 1].time).getTime() + (t.grain === 'hour' ? 3600000 : 86400000));
      return ends.length ? Math.max(...ends) : 0;
    },
    /** "Nov 24" for a single day (yesterday too), "In this period" for longer ones */
    periodLabel() {
      const today = dayKey(new Date(this.tick).toISOString(), this.config.timezone || '');
      if (this.period.period !== 'day' || !/^\d{4}-\d{2}-\d{2}$/.test(this.shownDay)) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiInThisPeriod');
      }
      return calendarDay(this.shownDay, this.config.language, today.slice(0, 4));
    },
    /** each group's measured share of the period (percent), for the groups that measured any */
    measuredShares() {
      const out = [];
      this.groups.forEach(g => {
        const matomo = g.key === 'matomo';
        const rows = matomo ? [...this.matomoUptimeRows, ...this.siteUptimeRows] : this.siteUptimeRows;
        const uptime = this.uptimeOf(g.rows, rows, matomo ? this.matomoTimeline : this.siteTimeline);
        // with results from outside: the side that measured more of the period
        const outside = g.outside ? this.uptimeOf(g.rows, rows, matomo ? this.matomoOutsideTimeline : this.siteOutsideTimeline, 'external') : null;
        const measured = Math.max(uptime ? uptime.measured : 0, outside ? outside.measured : 0);
        if (measured > 0) {
          out.push(measured);
        }
      });
      return out;
    },
    /** something is not reachable now: on a past day the full "Now" line leads */
    downNow() {
      return this.groups.some(g => g.state.outcome === 'down' || g.state.outcome === 'partial');
    },
    /**
     * The current state of every address of the screen in a few words, for the "Now:" line; one
     * address down is named: "Matomo: Interface not reachable"
     */
    nowState() {
      const {
        groups
      } = this;
      if (groups.length && groups.every(g => g.state.outcome === 'up')) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAllReachable');
      }
      const rows = groups.flatMap(g => g.rows);
      const down = rows.filter(r => r.outcome === 'down');
      if (down.length === 1) {
        return Object(external_CoreHome_["translate"])(down[0].serverOnlyDown ? 'FeinwerkUptimeMonitor_UiAddressDownFromServer' : 'FeinwerkUptimeMonitor_UiAddressDown', this.labels[down[0].key] || down[0].label);
      }
      if (!rows.length) {
        const worst = [...groups].sort((a, b) => SEVERITY.indexOf(a.state.outcome) - SEVERITY.indexOf(b.state.outcome));
        return worst.length ? worst[0].state.text : '';
      }
      return this.groupState(rows, false).text;
    },
    /**
     * The Now line's colour by today's rule: red, amber while everything that is down is so only
     * from the Matomo server
     */
    nowOutcome() {
      return this.groups.some(g => g.state.outcome === 'down') ? 'down' : 'partial';
    },
    /**
     * The answer as shown: today's lines; on a past day, when something is down now, the full
     * "Now" line first (its dot, since when and why, as today's answer line), then that day's
     * answer; else the day first and the current state in one muted "Now:" line. Not checkable, no
     * recent check or not measured are no outage: the day first.
     */
    lines() {
      if (!this.past) {
        return [...this.answer, ...this.checkedLine()];
      }
      const fresh = this.checking || this.freshness !== '';
      const {
        nowExtras
      } = this;
      // between the state and the freshness
      const between = nowExtras.map((extra, i) => Object.assign(Object.assign({}, extra), {}, {
        after: fresh || i < nowExtras.length - 1 ? this.marks.comma : ''
      }));
      if (this.downNow) {
        const rows = this.groups.flatMap(g => g.rows);
        // one rule with today's lines (nowOutcome)
        return [{
          key: 'now',
          outcome: this.nowOutcome,
          text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNow', this.nowState),
          detail: this.downDetail(rows)
        },
        // hints and the tracker's last hour on a muted line of their own, the freshness after them
        ...(nowExtras.length ? [{
          key: 'nowMore',
          outcome: 'now',
          text: '',
          detail: '',
          now: true,
          extras: between
        }] : []), ...this.checkedLine(), this.past];
      }
      const mark = '\u0001';
      const text = fresh ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNowChecked', this.nowQuiet, mark) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNow', this.nowQuiet) + (nowExtras.length ? this.marks.comma : '');
      const [before, after = ''] = text.split(mark);
      return [this.past, {
        key: 'now',
        outcome: 'now',
        text: before,
        detail: '',
        now: true,
        after,
        extras: between
      }, ...this.checkedLine()];
    },
    /**
     * The muted Now line's state. With addresses that cannot be checked now (their line shows today
     * only) they stay in it: "Matomo reachable, 1 address not checkable", "Reachable, 2 addresses
     * not checkable" when every group answers; when nothing can be checked, the state with its
     * short reason. Without them, nowState as before.
     */
    nowQuiet() {
      const rows = this.groups.flatMap(g => g.rows);
      const count = rows.filter(r => r.outcome === 'not_checkable').length;
      if (!count) {
        return this.nowState;
      }
      if (count === rows.length) {
        const reason = this.reasonOf(rows);
        return reason ? withNote(this.nowState, reason) : this.nowState;
      }
      const shown = this.groups.filter(g => g.rows.length);
      const up = shown.filter(g => g.state.outcome === 'up');
      let state = this.nowState;
      if (up.length === shown.length) {
        state = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiReachable');
      } else if (up.length) {
        state = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiGroupReachable', listOf(up.map(g => g.name), this.config.language));
      }
      return count === 1 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNowNotCheckableOne', state) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNowNotCheckableMany', state, String(count));
    },
    /**
     * The other host the interface's check ended on, for the question under the headline: super
     * users, on the page itself, whatever date it shows (the headline names what is down now)
     */
    askedHost() {
      var _this$matomo7;
      return this.serverHintsShown && ((_this$matomo7 = this.matomo) === null || _this$matomo7 === void 0 ? void 0 : _this$matomo7.suggestedLoginHost) || '';
    },
    /**
     * The host the settings name by now, while the interface is down only because its last check
     * did not use it yet; '' again after the next one, whatever it finds: the headline says it then
     */
    pendingHost() {
      var _this$matomo8;
      return this.serverHintsShown && this.canCheck && ((_this$matomo8 = this.matomo) === null || _this$matomo8 === void 0 ? void 0 : _this$matomo8.loginHostPending) || '';
    },
    /**
     * the interface counted as not reachable only for the missing login host, and that can be
     * changed: not once it was, or the server refused it
     */
    loginOutage() {
      var _this$matomo9;
      const outage = this.serverHintsShown && ((_this$matomo9 = this.matomo) === null || _this$matomo9 === void 0 ? void 0 : _this$matomo9.loginHostOutage) || null;
      return outage && ![this.clearedOutage, this.goneOutage].includes(outage.idIncident) ? outage : null;
    },
    /**
     * The page said nothing about that outage yet, and the list that tells whether it is today's
     * only one is on its way: nothing about it until then, else the whole sentence would stand
     * there first and the link alone a moment later. A list that takes long or fails is not waited
     * for
     */
    loginOutageAwaited() {
      var _this$loginOutage;
      return this.loading && !this.slow && ((_this$loginOutage = this.loginOutage) === null || _this$loginOutage === void 0 ? void 0 : _this$loginOutage.idIncident) !== this.outageTold && (this.taken.matomo || 0) > (this.taken.incidents || 0);
    },
    /** from when to when, and where to count it as reachable, around the link there */
    loginOutageWords() {
      var _this$earlierToday;
      if (!this.loginOutage || this.loginOutageAwaited) {
        return null;
      }
      if ((_this$earlierToday = this.earlierToday) !== null && _this$earlierToday !== void 0 && _this$earlierToday.loginHost) {
        // the line above says the rest
        const link = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostOutageInList');
        return {
          before: '',
          link,
          after: ''
        };
      }
      const {
        start,
        end
      } = this.loginOutage;
      const {
        language,
        timezone
      } = this.config;
      const [before, rest = ''] = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostOutageSpan', timeSpan(start, end, language, timezone || ''), '\u0001', '\u0002').split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return {
        before,
        link,
        after
      };
    },
    /** the page of the day on which that outage began */
    loginOutageDay() {
      return this.loginOutage ? this.pageUrl('day', dayKey(this.loginOutage.start, this.config.timezone || '')) : '';
    },
    /** the answer line that carries the freshness: the first one of a group with results */
    freshnessLine() {
      if (this.past) {
        // the "Now" line: first when something is down, else under the day's answer; the last one
        // of its lines
        return this.downNow && !this.nowExtras.length ? 0 : 1;
      }
      const checked = key => this.groups.some(g => g.key === key && g.rows.some(r => r.checkedAt !== ''));
      const index = this.answer.findIndex(line => line.key === 'all' || checked(line.key));
      return Math.max(0, index);
    },
    /** "checked 3 minutes ago" beside the answer: the check that line speaks of */
    freshness() {
      var _this$answer$this$fre;
      if (this.past) {
        return this.freshnessOf(this.downNow ? this.groups.filter(g => g.state.outcome === 'down' || g.state.outcome === 'partial') : this.groups);
      }
      const key = (_this$answer$this$fre = this.answer[this.freshnessLine]) === null || _this$answer$this$fre === void 0 ? void 0 : _this$answer$this$fre.key;
      const own = this.groups.filter(g => g.key === key);
      return this.freshnessOf(own.length ? own : this.groups);
    },
    /** each address's name without its group ("Interface", "www.example.com") */
    names() {
      var _this$matomo10, _this$site8;
      return targetLabels([...(((_this$matomo10 = this.matomo) === null || _this$matomo10 === void 0 ? void 0 : _this$matomo10.targets) || []), ...(((_this$site8 = this.site) === null || _this$site8 === void 0 ? void 0 : _this$site8.targets) || [])]);
    },
    labels() {
      var _this$matomo11, _this$site9;
      const out = {};
      (((_this$matomo11 = this.matomo) === null || _this$matomo11 === void 0 ? void 0 : _this$matomo11.targets) || []).forEach(t => {
        out[t.targetKey] = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMatomoTarget', this.names[t.targetKey]);
      });
      (((_this$site9 = this.site) === null || _this$site9 === void 0 ? void 0 : _this$site9.targets) || []).forEach(t => {
        // a container is listed with Matomo: named so in the outage list too
        const name = this.names[t.targetKey];
        out[t.targetKey] = t.kind === CONTAINER ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMatomoTarget', name) : name;
      });
      return out;
    },
    /** uptime Matomo, uptime website, the tracker's processing time, the soonest certificate */
    figures() {
      const out = [];
      // the page shows the uptime of each group at the end of its strip; without a strip here
      const stripped = key => this.isPage && this.strips.some(s => s.key === key);
      const matomo = this.showMatomo && !stripped('matomo') ? this.groupUptimes(this.matomoRows, [...this.matomoUptimeRows, ...this.siteUptimeRows], [this.matomoTimeline, this.matomoOutsideTimeline], this.matomoOutside) : [];
      matomo.forEach((uptime, i) => out.push(Object.assign({
        key: i ? 'matomo-outside' : 'matomo',
        label: Object(external_CoreHome_["translate"])(this.isPage ? 'FeinwerkUptimeMonitor_UiUptimeMatomo' : 'FeinwerkUptimeMonitor_UiUptime')
      }, uptime)));
      const site = this.showSite && !stripped('site') ? this.groupUptimes(this.siteRows, this.siteUptimeRows, [this.siteTimeline, this.siteOutsideTimeline], this.siteOutside) : [];
      site.forEach((uptime, i) => out.push(Object.assign({
        key: i ? 'site-outside' : 'site',
        label: Object(external_CoreHome_["translate"])(this.isPage ? 'FeinwerkUptimeMonitor_UiUptimeWebsite' : 'FeinwerkUptimeMonitor_UiUptime')
      }, uptime)));
      if (this.isPage && this.past) {
        // a past period: the current values are in the "Now" line (nowTracker); the period's own
        // median is at the end of the tracker row, here only without that row
        if (!this.trackerRow && this.trackerMedian) {
          out.push(this.periodTracker);
        }
        return out;
      }
      if (this.trackerTime) {
        out.push({
          key: 'tracker',
          label: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiTrackerProcessing'),
          value: this.trackerTime,
          sub: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMedianLastHour'),
          level: this.trackerSlow ? 'warning' : '',
          measured: null,
          side: '',
          note: this.trackerSlow ? this.limitNote : null,
          subTitle: this.lastHour
        });
      } else if (this.isPage) {
        // no tracking in the last hour: the median of the period shown, named as such
        if (this.trackerMedian) {
          out.push(this.periodTracker);
        }
      } else if (this.showMatomo && this.sparkValues.length > 1) {
        // no tracking traffic in the last hour: the endpoint's response times per hour
        out.push({
          key: 'tracker',
          label: this.sparkLabel,
          value: '',
          sub: '',
          level: '',
          measured: null,
          side: ''
        });
      }
      const rows = this.groups.flatMap(g => g.rows);
      const withCert = rows.filter(r => r.certDays !== null);
      if (withCert.length) {
        const soonest = withCert.reduce((a, b) => {
          var _b$certDays, _a$certDays;
          return ((_b$certDays = b.certDays) !== null && _b$certDays !== void 0 ? _b$certDays : 0) < ((_a$certDays = a.certDays) !== null && _a$certDays !== void 0 ? _a$certDays : 0) ? b : a;
        });
        out.push(Object.assign(Object.assign({
          key: 'cert',
          label: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCertificate'),
          value: soonest.cert
        }, this.certFigureSub(rows, withCert, soonest)), {}, {
          level: soonest.certLevel,
          measured: null,
          side: ''
        }));
      }
      return out;
    },
    /** the tracker's median of the period shown, named as such */
    periodTracker() {
      return {
        key: 'tracker',
        label: this.trackerLabel,
        value: this.trackerMedian,
        sub: this.trackerMedianLabel,
        level: '',
        measured: null,
        side: ''
      };
    },
    /**
     * The page of a past day or period answers for that period: the tracker's last hour is said in
     * its "Now" line, not as a key figure (the certificates are in the table).
     */
    nowTracker() {
      if (!this.isPage || !this.past || !this.showMatomo || !this.trackerTime) {
        return null;
      }
      const text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNowTracker', this.trackerTime);
      const {
        before,
        limit,
        after
      } = this.limitNote;
      return {
        text: keepUnits(this.trackerSlow ? joined(text, `${before}${limit}${after}`) : text),
        title: this.lastHour,
        slow: this.trackerSlow
      };
    },
    /**
     * What else is said about now on the page of a past period: the hints under today's addresses
     * (a link to today), the tracker's last hour.
     */
    nowExtras() {
      const out = [];
      // every hint the page shows today, the outside's too (the admin overview counts only the
      // server's: those ask the owner of the Matomo server); only users with admin access get hints
      const hints = this.isPage && this.past ? this.groups.flatMap(g => g.rows).filter(r => r.hinted).length : 0;
      if (hints) {
        out.push({
          key: 'hints',
          text: hintCount(hints),
          href: this.config.embedded ? '' : this.pageUrl('day', 'today')
        });
      }
      if (this.nowTracker) {
        out.push(Object.assign({
          key: 'tracker'
        }, this.nowTracker));
      }
      return out;
    },
    /** the 60 minutes behind the tracker's last hour: "7:33 PM to 8:33 PM" */
    lastHour() {
      var _this$matomo12;
      const processing = (_this$matomo12 = this.matomo) === null || _this$matomo12 === void 0 ? void 0 : _this$matomo12.processing;
      if (!processing || !processing.from || !processing.to) {
        return '';
      }
      const clock = iso => hourOf(iso, this.config.language, this.config.timezone || '');
      return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiTimeSpan', clock(processing.from), clock(processing.to));
    },
    /** the median processing time of real tracking requests in the last hour */
    trackerTime() {
      var _this$matomo13;
      const processing = (_this$matomo13 = this.matomo) === null || _this$matomo13 === void 0 ? void 0 : _this$matomo13.processing;
      if (processing && processing.samples > 0 && processing.p50Ms !== null) {
        return milliseconds(processing.p50Ms, this.config.language);
      }
      return '';
    },
    /**
     * The last hour's median is above the super users' limit, as the server judges it (getStatus
     * processing.slow, the rule of Sentinel's check U04). The period's median and the checks'
     * response times are never measured by it.
     */
    trackerSlow() {
      var _this$matomo14;
      const processing = (_this$matomo14 = this.matomo) === null || _this$matomo14 === void 0 ? void 0 : _this$matomo14.processing;
      return !!processing && processing.slow === true && typeof processing.limitMs === 'number';
    },
    /** the note under a slow tracker figure, split around the limit so it can be a link */
    limitNote() {
      var _this$matomo$processi, _this$matomo15;
      const mark = '\u0001';
      const [before, after = ''] = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAboveLimit', mark).split(mark);
      const limit = milliseconds((_this$matomo$processi = (_this$matomo15 = this.matomo) === null || _this$matomo15 === void 0 || (_this$matomo15 = _this$matomo15.processing) === null || _this$matomo15 === void 0 ? void 0 : _this$matomo15.limitMs) !== null && _this$matomo$processi !== void 0 ? _this$matomo$processi : null, this.config.language);
      return {
        before,
        limit,
        after
      };
    },
    /**
     * How long the tracker was above the limit in the period shown, "12 hours above 1,000 ms":
     * the row's hours the server judges slow (getResponseTimes slow, the rule of the key figure
     * applied to each cell), for longer periods the slow hours of its days (slowHours), so a slow
     * morning counts although the day's median is fine. With days older than 90 days, whose hourly
     * values are gone, the days with a slow hour or median ("on 2 days at times above"). '' when
     * none is, for the checks' response times (the limit is the processing time's) and without the
     * limit.
     */
    trackerSlowCells() {
      const ms = this.trackerLimitText;
      if (!this.trackerRow || ms === '') {
        return '';
      }
      const points = this.trackerRow.points.filter(point => !!point);
      const hourly = this.trackerRow.timeline.grain === 'hour';
      const known = hourly ? [] : points.filter(point => typeof point.slowHours === 'number');
      // by hours while every day has them, also every day slow by its median (with few requests per
      // hour no hour counts, the day can)
      const byHours = known.length > 0 && known.length === points.length && points.every(point => point.slow !== true || (point.slowHours || 0) > 0);
      const count = byHours ? points.reduce((sum, point) => sum + (point.slowHours || 0), 0) : points.filter(point => point.slow === true || !!point.slowHours).length;
      if (!count) {
        return '';
      }
      // a longer period, the hours of only some of its days known: the days with any slow hour;
      // days slow by their own median are simply "days above"
      const counted = points.filter(point => point.slow === true || !!point.slowHours);
      const bySlowDays = counted.every(point => point.slow === true);
      const partly = known.length && !bySlowDays ? 'Partly' : 'Days';
      const unit = hourly || byHours ? 'Hours' : partly;
      const text = count === 1 ? Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiAboveLimit${unit}One`, ms) : Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiAboveLimit${unit}Many`, String(count), ms);
      // "above 1,000 ms" stays together, as "12 hours" does
      return keepHyphens(keepUnits(text.replace(` ${ms}`, `\u00a0${ms}`)));
    },
    /** a longer period on the page: an outage's start leads to the page of its day */
    outageDayLink() {
      if (!this.isPage || this.config.embedded || this.period.period === 'day') {
        return undefined;
      }
      const timezone = this.config.timezone || '';
      return iso => this.pageUrl('day', dayKey(iso, timezone));
    },
    /** today's date in the website's timezone */
    todayDate() {
      return dayKey(new Date(this.tick).toISOString(), this.config.timezone || '');
    },
    /**
     * For a strip the page of each of its days, '' for the days after now and the ones that were
     * not measured. A UTC day leads to the website's day on which its first outage begins (a UTC
     * day holds hours of two of them), else to the day that shows it, the running one at most to
     * the website's today. None for hours, for the one day the page shows, in the small widgets
     * and in an embed. The list of a strip stays the same one until the strip changes: a new one
     * would draw all its cells again.
     */
    dayLinks() {
      const {
        todayDate
      } = this;
      const linked = this.isPage && !this.config.embedded && this.period.period !== 'day';
      const lists = new Map();
      const matomo = [this.matomoTimeline, this.matomoOutsideTimeline];
      const timezone = this.config.timezone || '';
      const outages = outagesInPeriod(this.knownIncidents).map(i => ({
        group: groupOf(i),
        start: new Date(i.start).getTime(),
        end: i.end === null ? Infinity : new Date(i.end).getTime()
      })).sort((a, b) => a.start - b.start);
      return timeline => {
        if (!linked || timeline.grain !== 'day') {
          return NO_LINKS;
        }
        const known = lists.get(timeline);
        if (known) {
          return known;
        }
        const {
          cells
        } = timeline;
        const utc = timeline.days === 'utc';
        const group = matomo.includes(timeline) ? 'matomo' : 'site';
        const links = cells.map((cell, i) => {
          if (cell.state === 'future' || cell.state === 'none') {
            return '';
          }
          const start = new Date(cell.time).getTime();
          const next = i + 1 < cells.length ? cells[i + 1].time : timeline.end || '';
          const stop = next ? new Date(next).getTime() : start + 86400000;
          const outage = !utc || cell.state === 'up' ? undefined : outages.find(o => o.group === group && o.start < stop && o.end >= start);
          const day = outage ? dayKey(new Date(Math.max(start, outage.start)).toISOString(), timezone) : dayKey(utc ? new Date(start + NOON).toISOString() : cell.time, timezone);
          return this.pageUrl('day', day < todayDate ? day : todayDate);
        });
        lists.set(timeline, links);
        return links;
      };
    },
    /** a day or two whose hourly values are gone: the strip has one cell per day */
    hoursGone() {
      const timeline = this.trackerRow ? this.trackerRow.timeline : this.siteTimeline || this.matomoTimeline;
      return this.isPage && !!timeline && timeline.grain === 'day' && timeline.cells.length <= 2 && !this.unmeasured;
    },
    /** the limit the tracker row is judged by; null for the checks' response times */
    trackerLimit() {
      var _this$matomo$processi2, _this$matomo16;
      return this.seriesIsProcessing ? (_this$matomo$processi2 = (_this$matomo16 = this.matomo) === null || _this$matomo16 === void 0 || (_this$matomo16 = _this$matomo16.processing) === null || _this$matomo16 === void 0 ? void 0 : _this$matomo16.limitMs) !== null && _this$matomo$processi2 !== void 0 ? _this$matomo$processi2 : null : null;
    },
    trackerLimitText() {
      return milliseconds(this.trackerLimit, this.config.language);
    },
    sparkValues() {
      return this.series.map(p => p.p50Ms);
    },
    sparkLabel() {
      return Object(external_CoreHome_["translate"])(this.seriesIsProcessing ? 'FeinwerkUptimeMonitor_UiResponseTime' : 'FeinwerkUptimeMonitor_UiEndpointTime');
    },
    /** the page's row under the strips: in the cells of the strip above it; null without a value */
    trackerRow() {
      const timeline = [this.showSite ? this.siteTimeline : null, this.matomoTimeline].find(t => !!t && t.cells.length > 0);
      if (!this.isPage || !this.showMatomo || this.unmeasured || !timeline) {
        return null;
      }
      const points = placePoints(timeline, this.series);
      if (!points.some(point => point !== null)) {
        return null;
      }
      const days = timeline.grain === 'day' ? 'Days' : '';
      return {
        timeline,
        points,
        failed: placeFailed(timeline, this.series),
        what: Object(external_CoreHome_["translate"])(this.seriesIsProcessing ? 'FeinwerkUptimeMonitor_UiTrackerRowProcessing' : 'FeinwerkUptimeMonitor_UiTrackerRowChecks'),
        label: Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${this.seriesIsProcessing ? 'UiResponseTime' : 'UiEndpointTime'}${days}`)
      };
    },
    /**
     * The median of the period shown: the median of the hours' (days') medians, named as that. No
     * true one is stored for a period (a day's own value is the median of its requests).
     */
    trackerMedian() {
      const points = this.trackerRow ? this.trackerRow.points : this.series;
      const values = points.map(point => point ? point.p50Ms : null).filter(ms => ms !== null);
      return milliseconds(medianOf(values), this.config.language);
    },
    trackerMedianLabel() {
      const {
        period
      } = this.period;
      // without the row (a past period without any check, no strips) no hours or days are shown
      const shown = this.trackerRow ? 'Shown' : 'Measured';
      if (this.trackerRow && this.trackerRow.timeline.grain === 'day' && this.trackerRow.timeline.cells.length === 1) {
        // one day: its own median
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLegendTracker');
      }
      const hours = this.trackerRow ? this.trackerRow.timeline.grain === 'hour' : period === 'day';
      return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiMedian${hours ? 'Hours' : 'Days'}${shown}`);
    },
    trackerLabel() {
      return Object(external_CoreHome_["translate"])(this.seriesIsProcessing ? 'FeinwerkUptimeMonitor_UiTrackerProcessing' : 'FeinwerkUptimeMonitor_UiEndpointTimeFigure');
    },
    /** the screen shows processing times (the note on queued tracking is about them) */
    processingShown() {
      return this.trackerTime !== '' || this.isPage && this.seriesIsProcessing && this.trackerMedian !== '';
    },
    percent95() {
      return percent(95, this.config.language, 0);
    },
    strips() {
      const out = [];
      const add = (key, name, timelines, rows, uptimeRows, outside) => {
        const [local, external] = timelines;
        if (!this.isPage) {
          // a widget's one strip from both sides while the outside measured the group: a cell is up
          // only when every side found every address up (as getTimeline source=all)
          const both = outside.strip && !!local && !!external;
          const timeline = both && local && external ? combineTimelines(local, external) : local;
          if (timeline && timeline.cells.length) {
            out.push({
              key,
              name,
              label: name,
              vantage: '',
              first: true,
              timeline,
              targets: Math.max(1, this.measurableCount(rows, 'local') + (both ? this.measurableCount(rows, 'external') : 0)),
              uptime: null,
              lane: false,
              axis: true,
              next: false
            });
          }
          return;
        }
        const sides = [[key, local, 'local', this.showOutside ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromServer') : '', '', false]];
        if (this.showOutside && outside.strip) {
          sides.push([`${key}-outside`, external, 'external', this.outsideVantage(rows, external), this.outsideVantage(rows, external, true), true]);
        }
        let first = true;
        const start = out.length;
        sides.forEach(([id, timeline, source, vantage, shown, lane]) => {
          if (timeline && timeline.cells.length) {
            out.push({
              key: id,
              name,
              label: joined(name, vantage),
              vantage: lane ? shown : '',
              first,
              timeline,
              targets: this.measurable(rows, source),
              uptime: this.uptimeOf(rows, uptimeRows, timeline, source),
              lane,
              axis: true,
              next: false
            });
            first = false;
          }
        });
        // of a group's two uptimes the lower one is bold, whichever row it is on, as in the widgets
        // and the table; the other muted; the server's bold on a tie
        const [server, lane] = out.slice(start).map(strip => strip.uptime);
        if (server && lane) {
          const laneLower = lane.value !== server.value && lane.uptime < server.uptime;
          server.muted = laneLower;
          lane.muted = !laneLower;
        }
      };
      if (this.showMatomo) {
        add('matomo', Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMatomo'), [this.matomoTimeline, this.matomoOutsideTimeline], this.matomoRows, [...this.matomoUptimeRows, ...this.siteUptimeRows], this.matomoOutside);
      }
      if (this.showSite && !this.noAddress) {
        add('site', Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiThisWebsite'), [this.siteTimeline, this.siteOutsideTimeline], this.siteRows, this.siteUptimeRows, this.siteOutside);
      }
      if (this.isPage) {
        // the page's one time axis with its marks: under the tracker row when there is one, else
        // under the last strip (the last lane); with results from outside each group after the
        // first set apart
        out.forEach((strip, i) => {
          Object.assign(strip, {
            axis: !this.trackerRow && i === out.length - 1,
            next: this.showOutside && i > 0 && strip.first
          });
        });
      }
      return out;
    },
    /**
     * How the uptimes of the page's strips were measured, said once under their time axis:
     * "Measured since 4:18 AM, 5 checks, about one per hour." Since when only where the measuring
     * began inside the period shown (the first of the strips, without one whose name says it: "from
     * outside, Dec 23 to 25"), the checks only where the Matomo server made few (measuredWords),
     * without the strips that count for themselves (countsApart); where "Check now" made one more
     * for one of the others, "24 to 25 checks". start, most: its start and the highest number, else
     * 0; what is different for one strip stands at its end
     */
    basis() {
      const {
        language
      } = this.config;
      const all = this.isPage ? this.strips : [];
      const measured = lane => all.filter(s => s.lane === lane).map(s => s.uptime).filter(u => !!u);
      const server = measured(false);
      const starts = [...server, ...measured(true)].filter(u => !u.sided).map(u => u.start);
      const start = starts.length && starts.every(t => t > 0) ? Math.min(...starts) : 0;
      const highest = Math.max(0, ...server.map(u => u.checks));
      const together = server.filter(u => !this.countsApart(u, start, highest));
      const counted = together.length > 0 && together.every(u => u.counted);
      const most = counted ? Math.max(...together.map(u => u.checks)) : 0;
      let words = '';
      if (counted) {
        const least = Math.min(...together.map(u => u.checks));
        words = together.every(u => u.hourly) ? checksHourly(least, language, most) : checkCount(least, language, most);
      }
      const since = start ? Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiMeasuredSince${this.sinceKey}`, this.startText(start)) : '';
      // one sentence; the checks from outside are not counted here, so with them a second one names
      // the side
      const parts = (this.showOutside ? [since, words && Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiChecksOfServer', words)] : [joined(since, words)]).filter(part => part !== '').map(withStop);
      return {
        start,
        most,
        text: parts.join(' ')
      };
    },
    /** the strips by group, a group's strip and its lane from outside together */
    stripBlocks() {
      const out = [];
      this.strips.forEach(strip => {
        const last = out[out.length - 1];
        if (last && !strip.first) {
          last.strips.push(strip);
        } else {
          out.push({
            key: strip.key,
            strips: [strip]
          });
        }
      });
      return out;
    },
    hasCerts() {
      return this.groups.some(g => g.rows.some(r => r.cert !== ''));
    },
    /** a period without any measurement shows no empty Uptime column */
    hasUptime() {
      return this.groups.some(g => g.rows.some(r => r.uptime !== '' || !!r.outside && r.outside.uptime !== ''));
    },
    /** the same columns with and without results from outside */
    columnCount() {
      return 1 + (this.past ? 0 : 1) + (this.hasUptime ? 1 : 0) + (this.hasCerts ? 1 : 0);
    },
    /** the widget's one group */
    widgetGroup() {
      return this.groups.length ? this.groups[0] : null;
    },
    /** the selected period is the single day of today, in the website's timezone */
    todaySelected() {
      return this.period.period === 'day' && this.shownDay === dayKey(new Date(this.tick).toISOString(), this.config.timezone || '');
    },
    /** the quiet icons: admins of the website, not in an embed */
    showTools() {
      return this.isPage && this.config.isAdmin && !this.config.embedded;
    },
    checkLabel() {
      return Object(external_CoreHome_["translate"])(this.checking ? 'FeinwerkUptimeMonitor_UiChecking' : 'FeinwerkUptimeMonitor_UiCheckNow');
    },
    /** the website widget: which of the website's containers are down (they count with Matomo) */
    containerNote() {
      // anonymous viewers never see a container: it belongs to Matomo's group
      if (this.config.variant !== 'site' || this.config.isAnonymous) {
        return '';
      }
      // the containers as Matomo's group lists them: their state from both sides (row())
      const keys = this.containers.filter(t => t.enabled).map(t => t.targetKey);
      const failing = this.matomoRows.filter(r => keys.includes(r.key) && r.outcome === 'down');
      if (!failing.length) {
        return '';
      }
      const names = listOf(failing.map(r => r.label), this.config.language);
      // every one of them only from the Matomo server, while the outside reaches it (one rule with
      // the rows, sides.ts serverOnlyDown)
      const side = this.outside && failing.every(r => r.serverOnlyDown) ? 'FromServer' : '';
      return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiContainerDown${failing.length === 1 ? 'One' : 'Many'}${side}`, names);
    },
    widgetDown() {
      return !!this.widgetGroup && this.widgetGroup.rows.some(r => r.outcome === 'down');
    },
    /** a widget with an outage lists only the failing addresses */
    widgetRows() {
      return this.listedOf(this.widgetGroup);
    },
    /** the widget's count of the listed addresses only the outside's second address reached */
    widgetBlocked() {
      return this.blockedNote(this.widgetRows);
    },
    notCheckableRows() {
      const rows = this.isPage ? this.groups.flatMap(g => g.rows) : this.widgetRows;
      return rows.filter(r => r.outcome === 'not_checkable');
    },
    notCheckableCount() {
      return this.notCheckableRows.length;
    },
    /** addresses this server cannot reach (firewall, private address, password): general reason */
    notCheckableUnreached() {
      return this.notCheckableRows.some(r => !r.tooLarge);
    },
    /** Tag Manager containers larger than the 4 MB the check reads: their own reason */
    notCheckableTooLarge() {
      return this.notCheckableRows.some(r => r.tooLarge);
    },
    /**
     * the general reasons (firewall, private address, password) and the link to allow private
     * addresses fit: not for a container too large, nor where nothing was sent (the server's PHP,
     * Matomo's internet features: the admin page and the internet line say why), nor for a name
     * that needs PHP's intl (its own reason); users without the notes get no general reason for
     * these either (serverOwnReason)
     */
    notCheckableExplained() {
      return this.notCheckableRows.some(r => !r.tooLarge && !r.serverOwnReason && !NOT_EXPLAINED.includes(r.serverNote || ''));
    },
    /** a name only PHP's intl converts safely, on a server without it: its own reason */
    notCheckableNeedsIntl() {
      return this.notCheckableRows.some(r => r.serverNote === 'needs_intl');
    },
    /** a reason to show under "Why?" */
    whyAvailable() {
      return this.notCheckableExplained || this.notCheckableTooLarge || this.notCheckableNeedsIntl;
    },
    /** of those this server cannot reach, the ones the outside cannot check either */
    notCheckableOutsideToo() {
      return this.notCheckableRows.filter(r => !r.tooLarge && !!r.outside && r.outside.outcome === 'not_checkable');
    },
    /** no side can check any of them (the answer line says so too) */
    notCheckableEither() {
      const unreached = this.notCheckableRows.filter(r => !r.tooLarge);
      return unreached.length > 0 && this.notCheckableOutsideToo.length === unreached.length;
    },
    /** "Why?": the reasons of the addresses that cannot be checked, each once */
    whyText() {
      const parts = [];
      if (this.notCheckableExplained) {
        parts.push(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableHelp'));
        // next to the link "Allow private addresses" this sentence would repeat it
        if (!(this.config.isSuperUser && !this.config.embedded) && !this.config.allowPrivate) {
          parts.push(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableSettings'));
        }
        // the outside's reasons for those it cannot check either
        if (this.notCheckableOutsideToo.length) {
          parts.push(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableOutsideHelp'));
        }
      }
      if (this.notCheckableTooLarge) {
        parts.push(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableTooLarge'));
      }
      if (this.notCheckableNeedsIntl) {
        parts.push(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableNeedsIntl'));
        // what the server administrator can do
        if (this.serverHintsShown) {
          parts.push(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableNeedsIntlHint'));
        }
      }
      // "4 MB" stays together
      return keepUnits(parts.join(' '));
    },
    /**
     * Only too large containers, which no server could check: without "from this server"; while
     * results from outside show, "from the Matomo server"
     */
    notCheckableText() {
      // with results from outside, the one cause of them all, once
      const reason = this.countReason;
      if (reason) {
        return this.notCheckableCount === 1 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableOneFromServerCause', reason) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableManyFromServerCause', String(this.notCheckableCount), reason);
      }
      const anywhere = !this.notCheckableUnreached;
      // no side can check them: both named, as in the answer line
      const side = this.showOutside ? 'FromServer' : '';
      let keys = [`UiNotCheckableOne${side}`, `UiNotCheckableMany${side}`];
      if (anywhere) {
        keys = ['UiCannotCheckOne', 'UiCannotCheckMany'];
      } else if (this.notCheckableEither) {
        keys = ['UiCannotCheckEitherOne', 'UiCannotCheckEitherMany'];
      }
      return this.notCheckableCount === 1 ? Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${keys[0]}`) : Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${keys[1]}`, String(this.notCheckableCount));
    },
    /**
     * Today: the outages that ended earlier, "Earlier today: 1 outage, 12 min (3:20 AM,
     * www.example.com)", the time of a single one leading to its row, the count of several (lead,
     * link) to the outage list; loginHost: the only one is that of the missing login host, and all
     * of it was today, so this line tells it instead of a second one (the link under it leads to
     * the row, not the time too); null without any, on a past day and in the widgets
     */
    earlierToday() {
      var _this$loginOutage2;
      if (!this.isPage || !this.todaySelected) {
        return null;
      }
      const rows = this.outageList.filter(row => row.type === 'outage' && !row.open);
      if (!rows.length) {
        return null;
      }
      const {
        language
      } = this.config;
      const label = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiEarlierToday');
      const incidents = rows.flatMap(row => row.incidents);
      const {
        count,
        seconds,
        atLeast
      } = outageTotals(incidents);
      const length = this.outageLength(seconds, atLeast);
      let text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastOutageOne', label, length);
      if (this.incidentsMore) {
        text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastOutagesAtLeast', label, String(count));
      } else if (count > 1) {
        text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiPastOutagesMany', label, String(count), length);
      }
      const single = rows.length === 1 && count === 1;
      const keys = incidents.map(i => i.targetKey || '').filter((key, n, all) => all.indexOf(key) === n);
      // several: the words after "Earlier today:" lead to today's newest of them in the list (the
      // label and colon stay text)
      const [lead, link] = single ? ['', ''] : splitAfter(text, label);
      const [first] = incidents;
      return {
        loginHost: incidents.length === 1 && !this.incidentsMore && first.idIncident === ((_this$loginOutage2 = this.loginOutage) === null || _this$loginOutage2 === void 0 ? void 0 : _this$loginOutage2.idIncident) && first.startInPeriod === first.start,
        text,
        lead,
        link,
        time: single ? keepUnits(clockOrDate(rows[0].start, language, this.config.timezone || '', this.tick)) : '',
        key: rows[0].key,
        names: keys.length <= 3 ? this.namedOutages(incidents) : ''
      };
    },
    /** the outage list's rows, overlapping outages of one group as one */
    outageList() {
      return outageRows(this.knownIncidents, !!this.past);
    },
    shownOutages() {
      // with a cut request, only the first `limit` of the merged list are surely the newest
      const cap = this.incidentsMore ? Math.min(this.outagesShown, this.incidentLimit) : this.outagesShown;
      // never folded: the row with the button that counts it as reachable, and after the click too
      return this.outageList.filter((row, n) => n < cap || this.serverHintsShown && row.clearable > 0 || row.incidents.some(i => i.idIncident === this.clearedOutage));
    },
    /** for the one sentence about Uptime Monitor Pro under the newest gap; '' none */
    proUrl() {
      return this.outside ? '' : this.config.proUrl || '';
    },
    /** the outage list shows that sentence */
    proShown() {
      return this.isPage && this.proUrl !== '' && this.shownOutages.some(row => row.type === 'gap');
    },
    canShowMore() {
      // more of the loaded list, or a larger request; at the API's limit a cut list ends here
      const moreLoaded = this.shownOutages.length < this.outageList.length && !(this.incidentsMore && this.outagesShown >= this.incidentLimit && this.incidentLimit >= INCIDENT_LIMIT_MAX);
      return moreLoaded || this.incidentsMore && this.incidentLimit < INCIDENT_LIMIT_MAX;
    }
  },
  watch: {
    /**
     * told once, that outage stays told while the data load anew; not while the page shows only
     * that its data could not be loaded
     */
    loginOutageWords(words) {
      if (words && this.loginOutage && !this.failed) {
        this.outageTold = this.loginOutage.idIncident;
      }
    },
    period(now, before) {
      if (now.period === before.period && now.date === before.date) {
        // something else of the page's address, such as a popover: these data stay
        return;
      }
      this.outagesShown = OUTAGES_FIRST;
      this.incidentLimit = INCIDENT_LIMIT;
      this.clearedOutage = 0;
      // Matomo aborts what runs when the date changes, and an aborted request may never answer
      this.stopFirstChecks();
      if (this.loaded) {
        this.load();
      } else {
        // in place of the first load, so the first check follows this one
        this.start();
      }
    }
  },
  mounted() {
    api.screenMade(this.outsideKnown);
    this.start();
    // the page and the widgets follow their own width, not the screen's: Matomo's default dashboard
    // has three columns, about 370 px each (the big widget looked broken there)
    if (this.$el instanceof HTMLElement) {
      this.resize = observeNarrow(this.$el, (narrow, width) => {
        this.narrow = narrow;
        this.tiny = width < TINY_PX;
        this.tight = width < TIGHT_PX;
      });
      this.cardHere = ownsDashboardCard(this.$el);
      // a widget minimised or restored, added or removed: every widget decides again, so the
      // card moves to the new owner and there is never a second one
      this.cardWatch = watchDashboardCard(this.$el, owns => {
        this.cardHere = owns;
      });
    }
    this.timer = window.setInterval(() => {
      var _this$$el;
      // Matomo 5's dashboard reload replaces a widget's HTML without unmounting the app
      if (!((_this$$el = this.$el) !== null && _this$$el !== void 0 && _this$$el.isConnected)) {
        window.clearInterval(this.timer);
        return;
      }
      this.tick = Date.now();
    }, 60000);
  },
  beforeUpdate() {
    const root = this.$el;
    const active = document.activeElement;
    toolFocus.set(root, active && active.classList.contains('fwum-tool') && root.contains(active) ? active.getAttribute('aria-label') || '' : '');
  },
  updated() {
    const root = this.$el;
    const label = toolFocus.get(root);
    if (label && (!document.activeElement || document.activeElement === document.body)) {
      const again = Array.from(root.querySelectorAll('.fwum-tool')).find(tool => tool.getAttribute('aria-label') === label);
      if (again) {
        again.focus();
      }
    }
  },
  beforeUnmount() {
    this.stopFirstChecks();
    window.clearInterval(this.timer);
    if (this.resize) {
      this.resize.disconnect();
    }
    if (this.cardWatch) {
      this.cardWatch();
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    breakParts: breakParts,
    keepHyphens: keepHyphens,
    sideWords: sideWords,
    stopOf: stopOf,
    /**
     * Why the server sends nothing for an address, in a few words. The server's configuration for
     * super users only, never in an embed: everyone else reads that the checks are switched off,
     * and nothing about PHP. A name that needs intl: for everyone who reads the note (admins of
     * the website, super users for Matomo's own addresses), as its reason behind "Why?" is.
     */
    shortReason(note) {
      if (note === 'needs_intl') {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiShortCauseNeedsIntl');
      }
      if (note === 'internet_off') {
        return Object(external_CoreHome_["translate"])(this.serverConfigShown ? 'FeinwerkUptimeMonitor_UiShortCauseInternetOff' : 'FeinwerkUptimeMonitor_UiShortCauseChecksOff');
      }
      if (note === 'php_disabled' && this.serverConfigShown) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiShortCausePhpDisabled');
      }
      return '';
    },
    /**
     * The one short reason that every address of rows that cannot be checked shares; '' when they
     * differ, one has none (a firewall, a container too large) or the outside cannot check it
     * either (the line then names both sides)
     */
    reasonOf(rows) {
      const reasons = rows.filter(r => r.outcome === 'not_checkable').map(r => r.outside && r.outside.outcome === 'not_checkable' ? '' : r.server.reason || '');
      return reasons.length && reasons.every(r => r !== '' && r === reasons[0]) ? reasons[0] : '';
    },
    /** the group's answer line names the one reason nothing of it can be checked */
    namesReason(group) {
      return group.state.outcome === 'not_checkable' && group.reason !== '';
    },
    /**
     * With results from outside, the short reasons a line on the screen names, so that the server's
     * cells with one of them leave it out: each answer line's, else the count line's, the one
     * reason every address it counts shares (reasonOf). None on a past day (no count line, no
     * Response cells) and without results from outside (each cell names its own)
     */
    screenReasons(groups) {
      // a past day as past() has it, without reading it: its answer reads the groups
      const pastDay = this.isPage && !this.todaySelected;
      if (!this.showOutside || pastDay) {
        return [];
      }
      const answered = groups.filter(g => this.namesReason(g)).map(g => g.reason);
      if (answered.length) {
        return answered.filter((r, i) => answered.indexOf(r) === i);
      }
      const rows = this.isPage ? groups.flatMap(g => g.rows) : this.listedOf(groups[0] || null);
      const counted = this.reasonOf(rows);
      return counted ? [counted] : [];
    },
    /** the addresses a widget lists of its group: only the failing ones while one is down */
    listedOf(group) {
      if (!group) {
        return [];
      }
      const down = group.rows.filter(r => r.outcome === 'down');
      return down.length ? down : group.rows;
    },
    /**
     * An address of a group whose answer line names its reason (namesReason, 'group') says only
     * "Not checkable"; its words with the reason become the cell's tooltip. 'screen' (another
     * group's answer line or the count line names the reason): a server that cannot check the
     * address for one of those reasons says "Not checkable from the Matomo server" in one line and
     * "Not checkable" on its side line, also where the outside reaches it, the reason in the
     * tooltip. The reason stays on the server's side for the past day's Now line (reasonOf).
     */
    withReasonAbove(row, where, reasons = []) {
      const cannot = where === 'group' ? row.outcome === 'not_checkable' : row.server.outcome === 'not_checkable' && reasons.includes(row.server.reason || '');
      if (!cannot || !row.server.reason) {
        return row;
      }
      const server = Object.assign(Object.assign({}, row.server), {}, {
        reasonAbove: where
      });
      if (row.outcome !== 'not_checkable') {
        // the outside reaches it: the row's own words are the outside's, the server's side line
        // leaves the reason to the line that names it
        return Object.assign(Object.assign({}, row), {}, {
          server,
          textTitle: namedCause(row.server)
        });
      }
      return Object.assign(Object.assign({}, row), {}, {
        server,
        text: this.showOutside ? responseLines(server, row.outside)[0].text : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableShort'),
        textTitle: row.text
      });
    },
    measuredVisible: measuredVisible,
    /**
     * How much of a period was measured, beside its uptime: the share, seen where it matters; with
     * few checks (timeline.ts fewChecks) how many there were instead, always seen, with "about one
     * per hour" where that is sure and the share where it matters. checks 0: not known. measured:
     * the share since the measuring began; since: that beginning for the tooltip, '' where it lies
     * before the period
     */
    measuredWords(measured, since = '', seconds = 0, checks = 0, targets = 1) {
      const {
        language
      } = this.config;
      const words = share => Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMeasured', sharePercent(share, language));
      const matters = this.measuredVisible(measured);
      const missed = matters ? words(measured) : '';
      if (!fewChecks(seconds, targets, checks)) {
        return {
          sub: words(measured),
          brief: words(measured),
          shown: matters,
          counted: false,
          title: joined(words(measured), since),
          missed,
          hourly: false,
          checks
        };
      }
      const hourly = !matters && hourlyChecks(seconds, targets, checks);
      const number = checkCount(checks, language);
      const count = hourly ? checksHourly(checks, language) : number;
      return {
        sub: matters ? joined(count, missed) : count,
        brief: matters ? joined(number, missed) : number,
        shown: true,
        counted: true,
        title: joined(count, words(measured), since),
        missed,
        hourly,
        checks
      };
    },
    /** a start inside the period shown: the time of a single day, else its date */
    startText(start) {
      const iso = new Date(start).toISOString();
      const {
        language,
        timezone
      } = this.config;
      return this.period.period === 'day' ? keepUnits(hourOf(iso, language, timezone || '')) : calendarDay(dayKey(iso, timezone || ''), language, this.todayDate.slice(0, 4));
    },
    /** "since 4:18 AM", "since Dec 20", on one line (some languages: an article before a date) */
    sinceText(start) {
      return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiSince${this.sinceKey}`, this.startText(start)).replace(/ /g, '\u00a0');
    },
    /**
     * A strip that began at least an hour after the first one (on another day, where the line under
     * the time axis names the day): it says since when itself, unless its name does
     */
    startsLater(uptime, start) {
      return !uptime.sided && uptime.start > 0 && uptime.start - start >= 3600000 && !(start && this.startText(uptime.start) === this.startText(start));
    },
    /** it also counts its checks itself, as one that had less than half as many as another */
    countsApart(uptime, start, highest) {
      return this.startsLater(uptime, start) || uptime.counted && uptime.checks * 2 < highest;
    },
    /**
     * What a strip's end says besides its uptime: only what the line under the time axis does not
     * (basis): a start of its own at least an hour later (on another day, where the line names the
     * day), checks counted for this strip alone, and the measured share where time was missed after
     * the start. '' else (the tooltip and screen readers have the number of checks and the share)
     */
    ownMeasure(strip) {
      const {
        uptime
      } = strip;
      if (!uptime) {
        return '';
      }
      const parts = [];
      const {
        start,
        most
      } = this.basis;
      if (this.startsLater(uptime, start)) {
        parts.push(this.sinceText(uptime.start));
      }
      if (uptime.counted && (!most || this.countsApart(uptime, start, most))) {
        // the number alone: the rhythm is the runs', which the line names
        parts.push(checkCount(uptime.checks, this.config.language));
      }
      if (uptime.missed) {
        parts.push(uptime.missed);
      }
      return joined(...parts);
    },
    /**
     * The question stands under the headline that says that the interface is down: Matomo's, or a
     * past day's "Now" line with what belongs to it (its muted second line, where it has one)
     */
    asksHere(line) {
      return line.key === 'matomo' || line.key === (this.downNow && this.nowExtras.length ? 'nowMore' : 'now');
    },
    /** the certificate all rows share (same days and level), else null */
    sharedCert(rows) {
      const first = rows[0];
      if (!first || first.certDays === null) {
        return null;
      }
      const same = rows.every(r => r.certDays === first.certDays && r.certLevel === first.certLevel);
      return same ? {
        text: first.cert,
        level: first.certLevel
      } : null;
    },
    /** all that a load (run) shows, asked for at once; resolves when it is there */
    askAll(run, period) {
      const {
        idSite
      } = this.config;
      const take = this.taker(run);
      const requests = [];
      const open = [];
      // without the outages open now nothing reads as one-sided (fail closed)
      let openFailed = false;
      const noneOpen = () => {
        openFailed = true;
        return [];
      };
      // with results from outside also the outages ended since yesterday (the one-sided rule); a
      // list cut at the limit is not known either. Without a source the request for the outages
      // open now, as before
      const current = (id, timezoneOf) => (this.outside ? api.recentIncidents(id, timezoneOf).then(list => {
        if (list.length >= RECENT_LIMIT) {
          openFailed = true;
        }
        return list;
      }) : api.openIncidents(id, timezoneOf)).catch(noneOpen);
      const uptimes = [];
      const uptimeRows = (id, timezoneOf = 0) => {
        const rows = api.uptime(id, period, timezoneOf);
        uptimes.push(rows);
        return rows;
      };
      // a group's strip from outside; none (null) where that was not measured
      const lane = (group, measured = true) => {
        const strip = measured ? api.timeline(idSite, period, group === 'site' ? 'website' : group, 'external') : Promise.resolve(null);
        return strip.catch(() => null).then(take(`${group}Outside`, t => {
          this[group === 'site' ? 'siteOutsideTimeline' : 'matomoOutsideTimeline'] = t;
        }));
      };
      if (this.showMatomo) {
        requests.push(api.status(0).then(take('matomo', s => {
          this.matomo = s;
        })));
        requests.push(uptimeRows(0, idSite).then(take('matomoUptime', r => {
          this.matomoUptimeRows = r;
        })));
        requests.push(this.loadSeries(period, take));
        // the strip is an addition: without it the page still answers
        requests.push(api.timeline(idSite, period, 'matomo').catch(() => null).then(take('matomoTimeline', t => {
          this.matomoTimeline = t;
        })));
        // the widgets too, for their strip and uptime from both sides
        if (this.outside) {
          requests.push(lane('matomo'));
        }
        open.push(current(0, idSite));
      }
      // the website's targets also for the Matomo widget: its containers belong to Matomo's group
      if (this.showSite) {
        requests.push(api.status(idSite).then(take('site', s => {
          this.site = s;
        })));
        requests.push(uptimeRows(idSite).then(take('siteUptime', r => {
          this.siteUptimeRows = r;
        })));
        open.push(current(idSite, 0));
      } else if (this.showMatomo && idSite > 0) {
        // the Matomo widget: the website's containers are an addition, a failure leaves the rest
        requests.push(api.status(idSite).then(take('site', s => {
          this.site = s;
        })).catch(() => undefined));
        requests.push(uptimeRows(idSite).then(take('siteUptime', r => {
          this.siteUptimeRows = r;
        })).catch(() => undefined));
        open.push(current(idSite, 0));
      }
      if (this.showSite) {
        requests.push(api.timeline(idSite, period, 'website').catch(() => null).then(take('siteTimeline', t => {
          this.siteTimeline = t;
        })));
        if (this.outside) {
          requests.push(lane('site'));
        }
      }
      if (!this.outside) {
        // no source now: what one measured in the period before it stopped, and nothing is asked
        // for where none did
        const groups = [...(this.showMatomo ? ['matomo'] : []), ...(this.showSite ? ['site'] : [])];
        requests.push(Promise.all(uptimes).catch(() => []).then(lists => Promise.all(groups.map(group => lane(group, lists.some(rows => rows.some(r => measuredOutside(r, group))))))));
      }
      requests.push(Promise.all(open).then(take('open', lists => {
        this.openIncidents = [].concat(...lists);
        this.openFailed = openFailed;
      })));
      if (this.isPage) {
        requests.push(this.loadIncidents(take));
      }
      return Promise.all(requests);
    },
    /**
     * askAll, and once more when results from outside arrived meanwhile, as another request fetched
     * them (the cron, another tab): some of the answers may be from before them, others not. ask:
     * one request after all the others tells whether any arrived; not while the one that went
     * first still has no answer, which tells the same (later). Nothing of this without results
     * from outside
     */
    askWhole(run, period, ask) {
      const {
        outside
      } = this;
      return this.askAll(run, period).then(() => ask && this.outside ? api.outsideNow(this.config.idSite, this.outsideKnown) : 0).then(arrived => {
        const newest = Math.max(arrived, resultsTime(this.matomo), resultsTime(this.site));
        if (run !== this.loads || !this.outside || outside && newest <= this.outsideKnown) {
          return undefined;
        }
        this.outsideKnown = Math.max(newest, this.outsideKnown);
        // they come in again since the page was made, so it did not ask which outages from
        // outside are open: until these are there nothing reads as failing on one side alone
        this.openFailed = this.openFailed || !outside;
        // a request another widget sent before them may still run; a failure leaves what is
        // there: the first round's answers, so nobody waits long and late ones still come in
        api.askAnew();
        return withinLimit(this.askAll(run, period), SHORT_LIMIT).catch(() => undefined);
      });
    },
    /**
     * Loads the screen's data; resolves with whether they came within a minute. Later ones count as
     * well, whenever they come; until then the screen says that it takes long (slow) and keeps what
     * it shows. first: the first check follows the data (start).
     */
    load(first = false) {
      var _this$$el2;
      if (this.loaded && !((_this$$el2 = this.$el) !== null && _this$$el2 !== void 0 && _this$$el2.isConnected)) {
        // a detached copy after a dashboard reload: the new one loads for itself
        return Promise.resolve(false);
      }
      this.loads += 1;
      const run = this.loads;
      this.loading = true;
      this.failed = false;
      this.slow = false;
      // a refused "Switch to https" says why until the screen loads again
      this.switchError = null;
      const {
        period
      } = this;
      // what may bring new results from outside goes first, so all of the screen knows them
      const {
        first: fetched,
        later
      } = this.config.outsideFetches ? api.outsideFirst(this.config.idSite) : {
        first: null,
        later: null
      };
      const asked = fetched ? fetched.then(arrived => {
        this.outsideCame = !!arrived;
        this.outsideKnown = Math.max(arrived || 0, this.outsideKnown);
        return this.askWhole(run, period, arrived !== null);
      }) : this.askWhole(run, period, !!this.config.outsideFetches);
      const data = asked.then(() => {
        var _this$$el3;
        if (run < this.shown) {
          // the data of a newer load are there already
          return true;
        }
        this.shown = run;
        this.loaded = true;
        this.loading = false;
        this.failed = false;
        this.slow = false;
        this.ownCheck = null;
        // the running strip cell and the measured share count up to the time of these data
        this.tick = Date.now();
        this.dataAt = this.tick;
        if (this.checkTold && run >= this.checkTold.from) {
          this.tellChecked(this.checkTold);
        }
        const {
          refocus
        } = this;
        this.refocus = false;
        // a page that Matomo took away meanwhile leaves it to the next one
        const here = this.isPage && !!((_this$$el3 = this.$el) !== null && _this$$el3 !== void 0 && _this$$el3.isConnected);
        const idIncident = here ? awaitedOutage(this.period) : 0;
        this.$nextTick(() => {
          this.showAwaitedOutage(idIncident);
          if (refocus) {
            // only where the way to that row did not take the focus
            this.focusAfterChange(true);
          }
        });
        if (first) {
          this.firstCheck();
        }
        return true;
      }, () => {
        // nothing over the data of a newer load, or of an older one that came meanwhile
        if (run === this.loads && this.loading) {
          this.failed = true;
          this.loading = false;
          this.slow = false;
        }
        return false;
      });
      if (later) {
        data.then(() => later).then(arrived => this.showNewer(run, arrived));
      }
      return withinLimit(data).catch(() => {
        // not while the data of an older load are there meanwhile
        this.slow = this.loading && run === this.loads;
        return false;
      });
    },
    /** the first load of the page, then what was never checked */
    start() {
      this.load(true);
    },
    /**
     * For the answers of one load (run): each is written unless a newer load brought the same one
     * already, whatever arrives last. So nothing older ever takes the place of what is newer.
     */
    taker(run) {
      return (key, write) => value => {
        if (run >= (this.taken[key] || 0)) {
          this.taken[key] = run;
          write(value);
        }
      };
    },
    /**
     * New results from outside that arrived only after the data of a load (run) were there: they
     * load once more, while the screen keeps what it shows; once for the same results
     */
    showNewer(run, arrived) {
      if (run === this.loads && this.loaded && !this.failed && arrived > this.outsideKnown) {
        this.outsideKnown = arrived;
        api.askAnew();
        this.load();
      }
    },
    /**
     * "Try again" after a load that failed, or while one takes long: that one still counts, but
     * nothing waits for its requests once more, as one may be lost
     */
    retry() {
      api.askAnew();
      // the button goes: its focus to the pencil, or the headline, once the data are there
      this.refocus = true;
      this.load(!this.loaded);
    },
    /**
     * The first check by itself: the website, then for super users Matomo's own addresses, each
     * only where nothing was ever checked and once per browser page (firstCheck.ts), on the page
     * itself for users who may check. The results show as they come; on a past date without any
     * measurement they are on today's page, which goes on (firstResults). Refused (once a minute,
     * another run going), failed or without an answer: no more of it, the page loads once more,
     * says and offers what it does without.
     */
    firstCheck() {
      if (!this.loaded || this.failed || this.checking || !this.isPage || this.config.inWidget || !this.canCheck) {
        return Promise.resolve();
      }
      // one that runs already: Matomo built the page anew meanwhile
      const queue = this.neverCheckedIds().filter(id => !firstCheckAsked(id) || firstCheckRuns(id));
      if (!queue.length) {
        return Promise.resolve();
      }
      this.firstRuns += 1;
      const run = this.firstRuns;
      this.firstRun = run;
      // else stopped: the page was left, or its date changed
      const goesOn = () => {
        var _this$$el4;
        return this.firstRun === run && !!((_this$$el4 = this.$el) !== null && _this$$el4 !== void 0 && _this$$el4.isConnected);
      };
      this.firstChecks = queue;
      this.checking = true;
      this.announce = this.checkLabel;
      // asked for by this page alone, on the date it shows: only its first one may lead to today
      const own = !queue.some(firstCheckAsked);
      let checks = Promise.resolve(true);
      queue.forEach((id, i) => {
        checks = checks.then(next => next && goesOn() ? this.firstResults(id, goesOn, own && i === 0) : false);
      });
      return checks.catch(() => false).then(done => {
        if (!goesOn()) {
          return undefined;
        }
        if (done) {
          this.stopFirstChecks();
          this.announce = this.freshness;
          return undefined;
        }
        // the rest of the queue neither, on no later page; the text and the button before the load,
        // which may never be answered either
        queue.forEach(skipFirstCheck);
        this.stopFirstChecks();
        return this.load().then(() => undefined);
      });
    },
    /** the website and, for super users, Matomo (0), where nothing was ever checked */
    neverCheckedIds() {
      var _this$site10, _this$matomo17;
      const site = (((_this$site10 = this.site) === null || _this$site10 === void 0 ? void 0 : _this$site10.targets) || []).filter(t => t.kind !== CONTAINER);
      const matomo = (((_this$matomo17 = this.matomo) === null || _this$matomo17 === void 0 ? void 0 : _this$matomo17.targets) || []).filter(t => MATOMO_KINDS.includes(t.kind));
      // without an address (an app) no check ever finds one
      const siteWaits = neverChecked(site) && (site.length > 0 || this.config.hasAddress !== false);
      return [...(siteWaits ? [this.config.idSite] : []), ...(this.showMatomo && this.config.isSuperUser && neverChecked(matomo) ? [0] : [])];
    },
    /**
     * One website's first check, then its results on the screen; false: no more of it. toToday: on
     * a past date without any measurement today's page opens, where the results are; never while
     * the check targets are open (what was typed there would be gone). Else the page says where
     * the measurements start, with the link.
     */
    firstResults(id, goesOn, toToday) {
      return (firstCheckAsked(id) ? this.awaitFirstCheck(id, goesOn) : askFirstCheck(id)).then(ran => {
        if (!ran || !goesOn()) {
          return false;
        }
        this.firstChecks = this.firstChecks.filter(other => other !== id);
        // what held the focus in the empty state is gone with it
        const root = this.$el;
        const empty = root.querySelector('.fwum-empty');
        const focused = !!empty && empty.contains(document.activeElement);
        return this.load().then(there => this.$nextTick().then(() => there)).then(there => {
          this.firstFound += 1;
          if (focused && !root.querySelector('.fwum-empty')) {
            this.focusAfterChange();
          }
          if (toToday && goesOn() && there && !this.panelOpen && this.unmeasured && this.toDay('today')) {
            // the new page goes on with what is left
            this.stopFirstChecks();
            return false;
          }
          return there;
        });
      });
    },
    /**
     * A first check that another page of this browser page asked for: Matomo aborted its request,
     * the server goes on. Looks every few seconds whether the results are there; a look that fails
     * or stays without an answer (withinLimit) found none. False once its time is over.
     */
    awaitFirstCheck(id, goesOn) {
      return new Promise(resolve => {
        window.setTimeout(() => resolve(), LOOK_AGAIN);
      }).then(() => {
        if (!goesOn()) {
          return false;
        }
        const runs = firstCheckRuns(id);
        return withinLimit(api.statusQuietly(id)).then(({
          targets
        }) => !neverChecked(targets.filter(t => t.kind !== CONTAINER))).catch(() => false).then(there => {
          if (there) {
            return true;
          }
          return runs ? this.awaitFirstCheck(id, goesOn) : false;
        });
      });
    },
    stopFirstChecks() {
      if (this.firstRun) {
        this.firstRun = 0;
        this.firstChecks = [];
        this.checking = false;
        this.announce = '';
      }
    },
    /** what is said about websites (0: Matomo) without any check: that it runs, or when it comes */
    firstCheckText(...ids) {
      return Object(external_CoreHome_["translate"])(ids.some(id => this.firstChecks.includes(id)) ? 'FeinwerkUptimeMonitor_UiFirstCheckRunning' : 'FeinwerkUptimeMonitor_UiFirstCheck');
    },
    loadIncidents(take) {
      const {
        idSite
      } = this.config;
      const {
        period
      } = this;
      const limit = this.incidentLimit;
      const matomoIncidents = this.showMatomo ? api.incidents(0, period, idSite, limit) : Promise.resolve([]);
      return Promise.all([api.incidents(idSite, period, 0, limit), matomoIncidents]).then(take('incidents', ([own, matomo]) => {
        this.incidentsMore = own.length >= limit || matomo.length >= limit;
        // a container is listed in Matomo's group: not shown to viewers without it (anonymous)
        const site = this.showMatomo ? own : own.filter(i => i.kind !== CONTAINER);
        this.incidents = [...site, ...matomo].sort((a, b) => b.start.localeCompare(a.start));
      }));
    },
    /** "Show more": the next outages, loading up to the API's limit when a list was cut */
    showMoreOutages() {
      const next = this.outagesShown + OUTAGES_STEP;
      this.moreError = '';
      if (this.incidentsMore && next > this.incidentLimit && this.incidentLimit < INCIDENT_LIMIT_MAX) {
        this.loadingMore = true;
        this.incidentLimit = INCIDENT_LIMIT_MAX;
        withinLimit(this.loadIncidents(this.taker(this.loads))).then(() => {
          this.outagesShown = next;
        }).catch(e => {
          this.incidentLimit = INCIDENT_LIMIT;
          this.moreError = e === NO_ANSWER ? errorText(e) : '';
        }).finally(() => {
          this.loadingMore = false;
        });
        return;
      }
      this.outagesShown = next;
    },
    loadSeries(period, take) {
      const zone = this.config.idSite;
      // the page's row: one value for each cell of the strip
      const grain = this.isPage ? 'timeline' : '';
      const write = take('series', ([points, processing]) => {
        this.series = points;
        this.seriesIsProcessing = processing;
      });
      // only an answer without a value says that there was no tracking; a request that failed shows
      // nothing instead (no row, no figure of the checks)
      return api.responseTimes(0, period, 'processing', zone, grain).then(points => points.some(p => p.p50Ms !== null) ? [points, true] : api.responseTimes(0, period, 'tracker', zone, grain).then(tracker => [tracker.filter(p => p.source === 'local'), false])).catch(() => [[], true]).then(write);
    },
    /**
     * The time of the checks these groups' state comes from, the oldest of them: with addresses
     * that are not reachable the last check of each that found it so (the side that reaches one
     * says nothing about that, nor does a check of others, as a website's container about Matomo's
     * interface), else that of every address
     */
    freshnessOf(groups) {
      const rows = groups.flatMap(g => g.rows);
      const down = rows.map(r => [r.server, r.outside].map(side => side && side.outcome === 'down' ? side.checkedAt || '' : '').sort().pop() || '');
      const oldest = times => times.filter(at => at !== '').sort()[0] || '';
      return this.checkedText(oldest(down) || oldest(rows.map(r => r.checkedAt)));
    },
    checkedText(at) {
      return at ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiChecked', ago(at, this.config.language, this.tick)) : '';
    },
    /** another group's line: when it was checked, where that was not at the first line's time */
    ownFreshness(line) {
      const own = this.past ? '' : this.freshnessOf(this.groups.filter(g => g.key === line.key));
      return own === this.freshness ? '' : own;
    },
    /**
     * What the check of these websites (0: Matomo) brought and when the Matomo server made it: the
     * website, which is checked last, else Matomo's own addresses, else the website's containers,
     * which count with Matomo and say nothing about its addresses
     */
    checkedOf(ids) {
      const site = this.groups.find(g => g.key === 'site');
      const matomo = this.groups.find(g => g.key === 'matomo');
      const website = ids.includes(this.config.idSite);
      const contained = r => this.containers.some(t => t.targetKey === r.key);
      const containers = website ? ((matomo === null || matomo === void 0 ? void 0 : matomo.rows) || []).filter(contained) : [];
      const own = ids.includes(0) ? ((matomo === null || matomo === void 0 ? void 0 : matomo.rows) || []).filter(r => !contained(r)) : [];
      const part = (name, rows, group) => ({
        name,
        at: rows.map(r => r.server.checkedAt || '').sort().pop() || '',
        outside: !!(group !== null && group !== void 0 && group.outside)
      });
      // three names and more make a long line
      const called = containers.length > 2 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiContainersCount', String(containers.length)) : listOf(containers.map(r => this.names[r.key]), this.config.language);
      const parts = [part((site === null || site === void 0 ? void 0 : site.name) || '', website ? (site === null || site === void 0 ? void 0 : site.rows) || [] : [], site), part((matomo === null || matomo === void 0 ? void 0 : matomo.name) || '', own, matomo), part(called, containers, matomo)];
      return parts.find(({
        at
      }) => at !== '') || parts[0];
    },
    /** "This website: checked this minute" */
    checkedWords({
      name,
      at,
      outside
    }) {
      const time = this.checkedText(at);
      return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAnswerGroup', name, outside ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiValueFromServer', time) : time);
    },
    /**
     * A check of these websites is done and its data are there: the time a screen reader hears
     * stands on the page too, and names what was checked wherever it is not the headline's own.
     * Where no line of the answer has it (the one about every address keeps the older time of those
     * not checked, an address down only from outside that of the outside's check), a muted line
     * says the same (checkedLine). Settled here, once: the minutes go on, and two times of the same
     * check change their words one after the other. quiet: named, but without a line, as the
     * changed row shows its result
     */
    sayChecked(ids, quiet) {
      const check = this.checkedOf(ids);
      const time = this.checkedText(check.at);
      const named = time !== '' && (quiet || time !== this.freshness);
      const shown = !this.past && this.answer.some(line => this.ownFreshness(line) === time);
      this.ownCheck = named && !quiet && !shown ? check : null;
      this.announce = named ? this.checkedWords(check) : time;
    },
    checkedLine() {
      return !this.ownCheck ? [] : [{
        key: 'checked',
        outcome: 'now',
        text: this.checkedWords(this.ownCheck),
        detail: '',
        now: true
      }];
    },
    /**
     * What "Check now" checks, one after the other: on the page the website, for super users
     * Matomo's own addresses first, as the answer speaks of both; the Matomo widget lists the
     * website's containers too, which are checked with the website. quiet: only the changed address
     */
    checkedSites(quiet) {
      const {
        idSite,
        isSuperUser
      } = this.config;
      if (this.showSite) {
        return this.showMatomo && isSuperUser && !quiet ? [0, idSite] : [idSite];
      }
      return idSite > 0 && this.containers.some(t => t.enabled) ? [0, idSite] : [0];
    },
    /**
     * The data anew after a check of these websites. What it brought is said once they are there,
     * whenever that is; until then nothing, as the old ones name the time of an older check
     */
    loadChecked(run, ids, quiet, atHost) {
      const loaded = this.load();
      const from = this.loads;
      this.checkTold = {
        from,
        run,
        ids,
        quiet,
        atHost
      };
      return loaded.then(there => {
        var _this$checkTold;
        if (!there && ((_this$checkTold = this.checkTold) === null || _this$checkTold === void 0 ? void 0 : _this$checkTold.from) === from) {
          this.announce = '';
        }
      });
    },
    tellChecked({
      run,
      ids,
      quiet,
      atHost
    }) {
      this.checkTold = null;
      // a newer one that still runs says it itself
      if (run === this.checkRuns || !this.checking) {
        this.sayChecked(ids, quiet);
      }
      if (atHost && !this.checking) {
        // late: the button at the login host went only now
        this.$nextTick(() => this.focusAnswer(true));
      }
    },
    /** what the last click brought is old with the next one */
    clearNotes() {
      this.checkNote = '';
      this.hostNote = '';
      this.checkTold = null;
    },
    /** the button at the login host: its line goes with the result, the focus to the headline */
    checkLoginHost() {
      this.checkNow(false, true).then(() => this.$nextTick()).then(() => this.focusAnswer());
    },
    /**
     * quiet: the check after a change of an address, which nobody asked for: when it is refused
     * (once a minute, another run going) a calm line says when the address is checked instead.
     * atHost: asked for at the login host's line, so a refusal stands there, and once the line is
     * gone nowhere: what it asked for has happened
     */
    checkNow(quiet = false, atHost = false) {
      // aria-disabled keeps the focus on the button: the click is ignored here instead; a change
      // saved while a check runs is checked by the next one
      if (this.checking) {
        if (quiet) {
          this.checkNote = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckLater');
        }
        return Promise.resolve();
      }
      this.checking = true;
      this.announce = this.checkLabel;
      this.clearNotes();
      this.checkRuns += 1;
      const run = this.checkRuns;
      const checked = [];
      // what was not checked and why; recent: it was checked within the last minute
      const refused = [];
      let lost = false;
      const each = id => {
        // without an answer to the first request the second one would only take as long again
        if (lost) {
          return undefined;
        }
        const check = api.checkNow(id);
        return withinLimit(check).then(answer => {
          if (answer.locked) {
            const why = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckBusy');
            refused.push({
              id,
              why,
              recent: false
            });
          } else {
            checked.push(id);
          }
        }).catch(e => {
          refused.push({
            id,
            why: errorText(e),
            recent: checkedJustNow(e)
          });
          lost = e === NO_ANSWER;
          if (lost) {
            // a slow one after all: its result counts whenever it comes
            check.then(({
              locked
            }) => {
              if (!locked) {
                this.lateCheck(id, quiet, run, atHost);
              }
            }, () => undefined);
          }
        });
      };
      const sites = this.checkedSites(quiet);
      return sites.reduce((before, id) => before.then(() => each(id)), Promise.resolve()).then(() => checked.length ? this.loadChecked(run, checked, quiet, atHost) : undefined).then(() => {
        // said next to the button, the first reason. With another one checked, what was checked
        // within the last minute is as new; only a login host that still waits for the next
        // check of Matomo needs to know
        const said = refused.find(({
          id,
          recent
        }) => !checked.length || !recent || id === 0 && this.pendingHost !== '');
        if (said && atHost) {
          this.hostNote = this.pendingHost !== '' ? said.why : '';
        } else if (said) {
          this.checkNote = quiet ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckLater') : said.why;
        }
        if (!checked.length || this.announce === this.checkLabel) {
          // no longer "Checking": the note says why, and the line about the check before is still
          // so; or another click came before the new data, which then say nothing of the check
          this.announce = '';
        }
      }).finally(() => {
        this.checking = false;
      });
    },
    /** a check answered after the screen no longer waited for it: its result, not the reason */
    lateCheck(id, quiet, run, atHost) {
      // the sentence of a newer one stays
      if (run === this.checkRuns) {
        this.clearNotes();
      }
      this.loadChecked(run, [id], quiet, atHost);
    },
    /**
     * later: closed while a change was being saved, so the page waits for its answer; the panel may
     * be open again by then
     */
    onPanelClose(outcome, later) {
      this.panelOpen = false;
      if (later) {
        later.then(this.afterPanel);
      } else {
        this.afterPanel(outcome);
      }
    },
    /** an address changed in the panel is checked at once, where the user may check */
    afterPanel([changed, addressChanged, keys]) {
      if (changed) {
        const checking = addressChanged && this.canCheck ? keys : [];
        this.startChecking(checking);
        // the new address at once ("not checked yet"), then its check
        this.load().then(() => this.$nextTick(() => this.focusAfterChange())).then(() => addressChanged && this.canCheck ? this.checkNow(true) : undefined).finally(() => this.stopChecking(checking));
      } else {
        // its button may be gone by then: the first check's results took the empty state's place
        this.$nextTick(() => this.focusAfterChange());
      }
    },
    /** an address row of the screen, focused (into view where needed); false when not shown */
    focusRow(key) {
      const rows = this.$el.querySelectorAll('[data-fwum-row]');
      const row = Array.from(rows).find(element => element.dataset.fwumRow === key);
      if (!row) {
        return false;
      }
      row.setAttribute('tabindex', '-1');
      row.addEventListener('blur', () => row.removeAttribute('tabindex'), {
        once: true
      });
      row.focus();
      return true;
    },
    /** the row of the outage list that holds an outage, also a folded one */
    outageRowOf(idIncident) {
      return this.outageList.find(row => row.incidents.some(i => i.idIncident === idIncident));
    },
    /** the focus on that row, where its button had it; the page stays where it is scrolled to */
    focusOutage(idIncident) {
      var _this$outageRowOf;
      const row = this.outageElement(((_this$outageRowOf = this.outageRowOf(idIncident)) === null || _this$outageRowOf === void 0 ? void 0 : _this$outageRowOf.key) || '');
      if (row && (!document.activeElement || document.activeElement === document.body)) {
        this.focusOnce(row);
      }
    },
    /** the row a link on another date led to, unless the focus is on anything but it by now */
    showAwaitedOutage(idIncident) {
      const active = document.activeElement;
      if (idIncident && (!active || active === document.body || active.dataset.fwumLeadsTo)) {
        var _this$outageRowOf2;
        this.showOutage(((_this$outageRowOf2 = this.outageRowOf(idIncident)) === null || _this$outageRowOf2 === void 0 ? void 0 : _this$outageRowOf2.key) || '');
      }
    },
    outageElement(key) {
      const rows = this.$el.querySelectorAll('[data-fwum-outage]');
      return Array.from(rows).find(element => element.dataset.fwumOutage === key);
    },
    /** focusable only while it holds the focus */
    focusOnce(element) {
      element.setAttribute('tabindex', '-1');
      element.addEventListener('blur', () => element.removeAttribute('tabindex'), {
        once: true
      });
      element.focus({
        preventScroll: true
      });
    },
    /**
     * The link in the line about the login host: to the outage's row where the list shows it, else
     * to its day (onDayClick); a new tab or window takes the day's address. Not on to the button in
     * the row, which stays one step away
     */
    showLoginOutage(event) {
      var _this$loginOutage3;
      const row = this.outageRowOf(((_this$loginOutage3 = this.loginOutage) === null || _this$loginOutage3 === void 0 ? void 0 : _this$loginOutage3.idIncident) || 0);
      if (row && event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
        event.preventDefault();
        this.showOutage(row.key);
      }
    },
    /** the outage's row in the list, focused (it scrolls into view); else the list */
    showOutage(key) {
      const row = this.outageElement(key) || this.$el.querySelector('.fwum-outages');
      if (!row) {
        return;
      }
      // in the middle of the window, so the jump is seen (at the lower edge its ring is cut off)
      this.focusOnce(row);
      if (typeof row.scrollIntoView === 'function') {
        row.scrollIntoView({
          block: 'center'
        });
      }
    },
    /**
     * After a change the button that started it is gone with its hint: the focus to the pencil, in
     * a widget (no pencil) to its answer, focusable only while it holds the focus (a click on the
     * card's text then focuses nothing). stay: after "Try again" the data may come a minute later,
     * so the page stays where it was scrolled to meanwhile
     */
    focusAfterChange(stay = false) {
      const root = this.$el;
      const pencils = root.querySelectorAll('.fwum-tool');
      if (document.activeElement !== document.body && document.activeElement) {
        return;
      }
      if (pencils.length) {
        pencils[pencils.length - 1].focus({
          preventScroll: stay
        });
      } else {
        this.focusAnswer(stay);
      }
    },
    /** the focus on the headline, where nothing else has it */
    focusAnswer(stay = false) {
      const root = this.$el;
      // a website whose only address changed shows its first-check state until the check
      const answer = root.querySelector('.fwum-answer') || root.querySelector('.fwum-empty');
      if (answer && (!document.activeElement || document.activeElement === document.body)) {
        answer.setAttribute('tabindex', '-1');
        answer.addEventListener('blur', () => answer.removeAttribute('tabindex'), {
          once: true
        });
        answer.focus({
          preventScroll: stay
        });
      }
    },
    /**
     * "Switch to https" at an address set by hand that works only with https: saved at once,
     * the row says "Checking" until its check has run; the panel stays at the pencil
     */
    switchToHttps(row) {
      if (!row.hintHttps) {
        return;
      }
      this.clearNotes();
      this.switchError = null;
      const checking = this.canCheck ? [row.key] : [];
      this.startChecking(checking);
      api.updateTarget(this.config.idSite, row.key, row.hintHttps, '').then(() => this.load())
      // the focus stays at the changed row, where its "Checking" and then its result show
      .then(() => this.$nextTick(() => this.focusRow(row.key) || this.focusAfterChange())).then(() => this.canCheck ? this.checkNow(true) : undefined).then(() => this.stopChecking(checking)).catch(e => {
        // not saved: the reason at the row, the focus back on the button (shown again)
        this.switchError = {
          key: row.key,
          text: `${Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiSwitchFailed')} ${errorText(e)}`
        };
        this.stopChecking(checking);
        this.$nextTick(() => {
          const again = Array.from(this.$el.querySelectorAll('[data-fwum-switch]')).find(button => button.dataset.fwumSwitch === row.key);
          if (again) {
            again.focus();
          }
        });
        if (e === NO_ANSWER) {
          this.afterLostSwitch(row.key);
        }
      });
    },
    /** the switch to https may be saved all the same: the page anew, and its hint is gone then */
    afterLostSwitch(key) {
      const said = this.switchError;
      const data = this.load();
      // unlike a refusal it stays until the page knows
      this.switchError = said;
      data.then(loaded => {
        const row = this.siteRows.find(r => r.key === key);
        if (!loaded || row !== null && row !== void 0 && row.hintHttps || this.switchError !== said) {
          return undefined;
        }
        this.switchError = null;
        this.$nextTick(() => this.focusAfterChange());
        return this.canCheck ? this.checkNow(true) : undefined;
      });
    },
    /**
     * The login host was saved and the interface checked at once: its result, and the focus on the
     * headline, since the question with its button is gone from there. While another run was going
     * the next one checks it: the line under the headline says so (pendingHost), else a note.
     */
    onLoginHostSaved(locked) {
      this.clearNotes();
      this.load().then(() => this.showHostSaved(locked));
    },
    showHostSaved(locked) {
      const saved = locked ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostSaved') : '';
      this.checkNote = this.pendingHost ? '' : saved;
      this.announce = this.pendingHost ? saved : '';
      this.$nextTick(() => this.focusAnswer());
    },
    /** the answer to that click was lost: saved, once the new data no longer ask about the host */
    afterLostHost(host) {
      return this.load().then(loaded => {
        if (!loaded || this.askedHost === host) {
          return loaded ? false : null;
        }
        this.clearNotes();
        this.showHostSaved(!!this.pendingHost);
        return true;
      });
    },
    /** that outage counts as reachable now: every number anew, its row stays with the focus */
    onOutageCleared(idIncident) {
      this.checkNote = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostOutageCleared');
      this.clearedOutage = idIncident;
      this.load();
    },
    /** the answer to that click was lost: counted, once the new data have its row as cleared */
    afterLostClear(idIncident) {
      return this.load().then(loaded => {
        var _this$outageRowOf3;
        if (!loaded || ((_this$outageRowOf3 = this.outageRowOf(idIncident)) === null || _this$outageRowOf3 === void 0 ? void 0 : _this$outageRowOf3.type) !== 'cleared') {
          return loaded ? false : null;
        }
        this.checkNote = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostOutageCleared');
        this.clearedOutage = idIncident;
        return true;
      });
    },
    /** it can no longer be counted: its row says so, and the line that leads there goes */
    onOutageGone(idIncident) {
      this.goneOutage = idIncident;
      this.$nextTick(() => this.focusOutage(idIncident));
    },
    /** its button went with the new data, counted here or in another tab: the row has the focus */
    onOutageLeft(idIncident) {
      var _this$outageRowOf4;
      if (((_this$outageRowOf4 = this.outageRowOf(idIncident)) === null || _this$outageRowOf4 === void 0 ? void 0 : _this$outageRowOf4.type) === 'cleared') {
        // stays in a folded list, as after a click here
        this.clearedOutage = idIncident;
      }
      this.$nextTick(() => this.focusOutage(idIncident));
    },
    /** these addresses say "Checking" until stopChecking(); other flows keep theirs */
    startChecking(keys) {
      this.checkingKeys = [...this.checkingKeys, ...keys];
    },
    stopChecking(keys) {
      const left = [...this.checkingKeys];
      keys.forEach(key => {
        const at = left.indexOf(key);
        if (at >= 0) {
          left.splice(at, 1);
        }
      });
      this.checkingKeys = left;
    },
    /**
     * One address of a group; sides: the group shows results from outside, so the address has its
     * outside side. On a screen with results from outside the server's words are short ("Not
     * checkable") and the cells name the side where needed (sides.ts)
     */
    row(target, uptimeRows, sides = false) {
      var _of$uptimePercent, _of, _of$uptimePercent2, _of2, _this$matomo18;
      const of = source => uptimeRows.find(r => r.targetKey === target.targetKey && r.source === source);
      // an address this server never checks: not checkable before its first check too (no time)
      const local = target.states.local || (target.serverRefuses ? REFUSED : undefined);
      const twoSided = this.showOutside;
      // one of Matomo's own addresses: its interface, tracker and JavaScript tracker, and a Tag
      // Manager container on Matomo's default address (Target::isInstanceAddress())
      const instance = MATOMO_KINDS.includes(target.kind) || target.kind === CONTAINER && target.urlSource === 'default';
      // whether this user reads the notes the page guesses from: Matomo's own come from idSite 0; a
      // container's size (too_large) is for the website's admins also on Matomo's address
      const notes = this.config.notes ? this.config.notes[MATOMO_KINDS.includes(target.kind) ? 'matomo' : 'site'] : true;
      const server = this.vantage(local, of('local'), twoSided, false, notes);
      // once its source stopped only what it measured in the period, no state
      const fromOutside = this.outside ? target.states.external : undefined;
      const outside = sides ? this.vantage(fromOutside, of('external'), true, true) : null;
      // an address the outside cannot check (a private address, a port it does not check) adds
      // nothing to the dot, the answer and the freshness; its cell still says so
      const counted = outside && outside.outcome !== 'not_checkable' ? outside : null;
      const outcome = combined(server.outcome, outside ? outside.outcome : null);
      // each side's outage open for the address and since when (sides.ts aloneDown); not known when
      // they could not be loaded
      const outages = external => this.openIncidents.filter(i => i.type === 'outage' && i.targetKey === target.targetKey && i.source === 'external' === external);
      const opened = external => outages(external).filter(i => i.open).map(i => i.start).sort();
      // the end of each side's latest ended outage and the server's margin
      const ended = external => outages(external).map(i => i.open ? '' : i.end || '').sort().pop() || '';
      const margin = this.config.external && typeof this.config.external.sidesMargin === 'number' ? this.config.external.sidesMargin : SIDES_MARGIN_SECONDS;
      const known = !this.openFailed;
      const serverOpen = opened(false);
      const serverSide = {
        key: 'server',
        outcome: server.outcome,
        text: server.text,
        uptime: server.uptime,
        percent: (_of$uptimePercent = (_of = of('local')) === null || _of === void 0 ? void 0 : _of.uptimePercent) !== null && _of$uptimePercent !== void 0 ? _of$uptimePercent : null,
        tooLarge: server.tooLarge,
        reason: server.reason,
        // a result for which nothing was sent is no check
        checkedAt: server.sentNothing ? '' : server.checkedAt,
        downSince: serverOpen.length ? serverOpen[0] : '',
        outageOpen: known ? serverOpen.length > 0 : undefined,
        outageEnd: ended(false),
        margin
      };
      const outsideOpen = opened(true);
      const outsideSide = outside ? {
        key: 'outside',
        outcome: outside.outcome,
        text: outside.text,
        uptime: outside.uptime,
        percent: (_of$uptimePercent2 = (_of2 = of('external')) === null || _of2 === void 0 ? void 0 : _of2.uptimePercent) !== null && _of$uptimePercent2 !== void 0 ? _of$uptimePercent2 : null,
        title: outside.title,
        checkedAt: outside.checkedAt,
        downSince: outsideOpen.length ? outsideOpen[0] : '',
        outageOpen: known ? outsideOpen.length > 0 : undefined,
        outageEnd: ended(true),
        margin
      } : null;
      // a past day's dot follows that day's results from outside whenever there are any, also when
      // the outside cannot check the address now
      const day = outside && outside.dayOutcome !== 'none' ? outside : null;
      let {
        dayOutcome
      } = server;
      if (day && (server.dayOutcome === 'partial' || day.dayOutcome === 'partial')) {
        dayOutcome = 'partial';
      } else if (day && day.dayOutcome === 'up') {
        dayOutcome = 'up';
      }
      // a past day's address says nothing about now: there the "Now" line counts the hints; the
      // Matomo server's hint (it may ask for a change), and whether only the outside's second
      // address reached it (a marker; its group says the rest once)
      const hint = hintOf(local);
      const blocked = sides ? blockedOf(fromOutside, instance) : '';
      const row = Object.assign(Object.assign(Object.assign({
        key: target.targetKey,
        label: this.names[target.targetKey],
        outcome,
        // down only from the Matomo server while the outside reaches it: amber, still down
        tone: toneOf(serverSide, outsideSide),
        serverOnlyDown: serverOnlyDown(serverSide, outsideSide),
        // one line's words; with results from outside the first line of the cell
        text: twoSided ? responseLines(serverSide, outsideSide)[0].text : server.text,
        // the address as entered, an international name also in its ASCII form
        title: addressTitle(target.url, this.names[target.targetKey]),
        uptime: server.uptime,
        cert: target.certificate ? this.certText(target.certificate) : '',
        certLevel: target.certificate ? target.certificate.level : '',
        certDays: target.certificate ? target.certificate.daysLeft : null,
        // the newer of the two sides' current results
        checkedAt: [serverSide.checkedAt, counted ? counted.checkedAt : ''].sort().pop() || '',
        host: hostOf(target.url),
        // a past day's dot follows that day's uptime: all of it, part of it, nothing measured
        dayOutcome,
        tooLarge: server.tooLarge,
        serverNote: server.note,
        serverOwnReason: server.ownReason,
        hint: !this.past && hint ? hint.text : '',
        blocked: !this.past ? blocked : '',
        hintHref: !this.past && hint && hint.change ? this.changeUrl(target) : '',
        hintEdit: !this.past && !!hint && hint.change && this.config.isAdmin && !this.config.embedded && target.urlSource !== 'default',
        hintHttps: hint && hint.change && target.url ? httpsOf(target.url) : undefined,
        hinted: !!hint || blocked !== ''
      }, target.kind === 'ui' && this.serverHintsShown && !this.past ? {
        loginHost: ((_this$matomo18 = this.matomo) === null || _this$matomo18 === void 0 ? void 0 : _this$matomo18.loginHostInUse) || ''
      } : {}), {}, {
        serverOutcome: server.outcome
      }, this.causeOf(serverSide, counted ? outsideSide : null)), {}, {
        server: serverSide,
        outside: outsideSide
      });
      // just changed: its old result and uptime belong to the address before; or a first check runs
      const first = outcome === 'none' && this.firstChecks.includes(MATOMO_KINDS.includes(target.kind) ? 0 : this.config.idSite);
      if (first || this.checkingKeys.includes(target.targetKey)) {
        const checkingText = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiChecking');
        return Object.assign(Object.assign({}, row), {}, {
          outcome: 'none',
          tone: 'none',
          text: checkingText,
          textTitle: undefined,
          uptime: '',
          hint: '',
          blocked: '',
          hintHref: '',
          hintEdit: false,
          loginHost: '',
          // with results from outside the cells read the sides: both wait for the new address too
          server: Object.assign(Object.assign({}, row.server), {}, {
            outcome: 'none',
            text: checkingText,
            uptime: '',
            percent: null
          }),
          outside: row.outside ? Object.assign(Object.assign({}, row.outside), {}, {
            outcome: 'none',
            text: checkingText,
            uptime: '',
            percent: null
          }) : row.outside
        });
      }
      return row;
    },
    /**
     * One side of an address: its current state in a few words and its uptime in the period.
     * short: both sides show (their headings say from where); fromOutside: the outside's side
     */
    vantage(state, uptime, short = false, fromOutside = false, notes = true) {
      const {
        language,
        timezone
      } = this.config;
      let outcome = state ? state.outcome : 'none';
      let text = '';
      let title = '';
      let reason = '';
      if (!state) {
        // no result from outside may never come (a limit, an address it skips): not "yet"
        text = Object(external_CoreHome_["translate"])(fromOutside ? 'FeinwerkUptimeMonitor_UiNotChecked' : 'FeinwerkUptimeMonitor_UiNotMeasuredYet');
      } else if (state.stale) {
        outcome = 'stale';
        text = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNoRecentCheck', dateTime(state.checkedAt, language, timezone || ''));
      } else if (state.outcome === 'up') {
        text = milliseconds(state.responseMs, language);
      } else if (state.outcome === 'not_checkable') {
        // a container larger than 4 MB says so in a few words
        // both sides shown: their headings say from where, the cell says it in two words
        let words = Object(external_CoreHome_["translate"])(short ? 'FeinwerkUptimeMonitor_UiNotCheckableShort' : 'FeinwerkUptimeMonitor_UiNotCheckable');
        // the server's short reason; with both sides on the screen in its own field (sides.ts
        // sideWords), so the sides agree and split as before
        // a note withheld from this user: when nothing was sent and the page says that Matomo's
        // internet features are off, the short reason says so as the page does
        const withheldOff = state.note === null && state.error === null && this.config.internetOff;
        reason = fromOutside ? '' : this.shortReason(withheldOff ? 'internet_off' : state.note);
        if (reason && !short) {
          words = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableCause', reason);
        }
        if (state.note === 'too_large') {
          // "(over 4 MB)" stays whole
          words = keepBrackets(keepUnits(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiTooLargeToCheck')));
        }
        text = words;
        if (fromOutside) {
          title = this.outsideReason(state);
        }
      } else {
        text = causeText(state.error, state.httpStatus !== null ? `HTTP ${state.httpStatus}` : null);
      }
      let dayOutcome = 'none';
      if (uptime && uptime.uptimePercent !== null) {
        dayOutcome = uptime.uptimePercent >= 100 ? 'up' : 'partial';
      }
      return {
        outcome,
        text,
        uptime: uptime && uptime.uptimePercent !== null ? percent(uptime.uptimePercent, language, 2) : '',
        dayOutcome,
        checkedAt: state && !state.stale ? state.checkedAt : '',
        tooLarge: !!state && !state.stale && state.outcome === 'not_checkable' && state.note === 'too_large',
        note: state && !state.stale && state.outcome === 'not_checkable' ? state.note : null,
        sentNothing: !fromOutside && !!state && !state.stale && state.outcome === 'not_checkable' && (NOTHING_SENT.includes(state.note || '') || state.error === null),
        ownReason: !fromOutside && !!state && !state.stale && state.outcome === 'not_checkable' && (NOT_EXPLAINED.includes(state.note || '') || state.note === 'too_large' || state.error === null || !notes && state.error === 'content'),
        title,
        reason
      };
    },
    /** "Not checkable from outside: a private or reserved address, or a port ..." */
    outsideReason(state) {
      const key = state.error ? OUTSIDE_REASONS[state.error] : undefined;
      const reason = key ? Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${key}`) : causeText(state.error, null);
      return reason ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableFromOutsideWhy', reason) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableFromOutside');
    },
    /** how long outages lasted; "at least" where nobody saw the end of one of them */
    outageLength(seconds, atLeast) {
      const length = duration(seconds, this.config.language);
      return atLeast ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutageAtLeast', length) : length;
    },
    /**
     * What a group has from outside (only while a source of such results is active): a strip when
     * the outside measured some of the period; its cells when it has any result for one of its
     * addresses (also that it cannot check it), an uptime in the period or a strip
     */
    outsideOf(targets, uptimeRows, timeline) {
      const strip = !!timeline && timeline.cells.some(c => c.state !== 'future' && c.measuredSeconds > 0);
      const keys = targets.map(t => t.targetKey);
      const cells = strip || this.outside && targets.some(t => !!t.states.external) || uptimeRows.some(r => measuredOutside(r) && keys.includes(r.targetKey));
      return {
        cells,
        strip
      };
    },
    /**
     * "from outside", or "from outside, 1 of 4 addresses" when it covers less than the server;
     * short: the lane's label, "from outside (1 of 4)", its brackets kept together
     */
    outsideVantage(rows, timeline, short = false) {
      const outside = this.measurableCount(rows, 'external');
      if (this.outside && rows.length > 1 && outside < this.measurableCount(rows, 'local')) {
        if (short) {
          return keepBrackets(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromOutsideShare', String(outside), String(rows.length)));
        }
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromOutsidePart', String(outside), String(rows.length));
      }
      return this.outsideName(timeline, this.measurable(rows, 'external'));
    },
    /**
     * A lane's label in two parts, "from outside " and "until Nov 26" or "(1 of 2)": the second one
     * stays together. '' and all of it in a language that begins with the day.
     */
    laneParts(label) {
      const from = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromOutside');
      return splitAfter(label, label.startsWith(from) ? from : from.split(' ')[0]);
    },
    /**
     * a figure's side in two parts, "from outside " and "until 6:09 PM" or "Nov 24 to 26": the
     * second one stays together; all of it and '' where nothing follows "from outside"
     */
    sideParts(side) {
      const [lead, rest] = splitAfter(side, Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromOutside'));
      return lead ? [lead, rest] : [rest, ''];
    },
    /**
     * "from outside"; in the period in which its source stopped "from outside until 6:09 PM", and
     * where it began in it too "from outside, 8:10 AM to 6:09 PM", "from outside, Nov 24 to 26"
     * (timeline: the group's strip from outside; targets: the addresses it sums)
     */
    outsideName(timeline, targets) {
      const end = this.outsideEndOf(timeline, targets);
      const outside = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromOutside');
      if (!end) {
        return outside;
      }
      const {
        language,
        timezone
      } = this.config;
      const year = this.todayDate.slice(0, 4);
      // within one minute both ends of a day's page read the same: only the end
      if (!end.began || !end.day && this.startText(end.began) === this.startText(end.at)) {
        return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiFromOutsideUntil${this.sinceKey}`, end.day ? calendarDay(end.day, language, year) : this.startText(end.at));
      }
      return joined(outside, end.day ? daySpan(dayKey(new Date(end.began).toISOString(), timezone || ''), end.day, language, year) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiTimeSpan', this.startText(end.began), this.startText(end.at)));
    },
    /**
     * Until when the outside measured, where it stopped inside the period, else null, also where
     * its checks went on after the period: what is missing at its end is a gap then (unless an
     * outage was open there when the checks of its address ended). The strip tells: its last
     * measured day, as the strip names it (day; '' on a day's page, which names the time), or the
     * end of its last measured hour. More exact inside it: the end of an outage that was open then,
     * its day or time as the list of outages says it, or for an hour the time the API gives (the
     * last check, or when the last results came, which can be hours after that check). at (ms): up
     * to there its measured share counts; where only the day is known, as far into it as it was
     * measured. began (ms): when it began to measure inside the period, else 0
     */
    outsideEndOf(timeline, targets) {
      var _cells$last, _cells;
      if (this.outside || !timeline) {
        return null;
      }
      const {
        cells,
        end,
        grain
      } = timeline;
      const last = cells.map(c => c.measuredSeconds > 0).lastIndexOf(true);
      const missing = last < cells.length - 1;
      const stopped = missing && !(this.outsideEnd > Date.parse(end || '') + RESULTS_LATE);
      // the hours are those of UTC: where the website's begin at half past, one lies in two cells
      const from = Math.floor(Date.parse(((_cells$last = cells[last]) === null || _cells$last === void 0 ? void 0 : _cells$last.time) || '') / 3600000) * 3600000;
      let to = Date.parse(((_cells = cells[last + 1]) === null || _cells === void 0 ? void 0 : _cells.time) || end || '');
      if (grain === 'hour' && missing && cells[last + 1].state !== 'future') {
        // the next cell has not measured: that hour was the last one
        to = from + 3600000;
      }
      to = Math.min(this.tick, to);
      const inside = time => time > from && time <= to;
      // an outage that was open when the checks of its address ended; the others may have gone on
      const outage = this.knownIncidents.filter(i => missing && i.source === 'external' && i.openAtEnd).map(i => Date.parse(i.end || '')).find(inside);
      const exact = outage || (inside(this.outsideEnd) ? this.outsideEnd : 0);
      // measured to the period's end; or a day's page with days only, which tell no time
      if (last < 0 || !exact && (!stopped || grain === 'day' && !this.sinceKey)) {
        return null;
      }
      const at = Math.max(exact || to, Date.parse(cells[0].time));
      const dayAt = (time, timezone) => dayKey(new Date(time).toISOString(), timezone);
      const timezone = this.config.timezone || '';
      let began = Date.parse(timeline.measuredSince || '') || 0;
      if (began >= from) {
        // it began in the hour (or day) in which it ended. The API knows of that hour only how long
        // it was measured, and counts back from the hour's end or from now: here from the end
        const measured = cells.reduce((sum, c) => sum + c.measuredSeconds, 0) / targets;
        began = Math.max(from, Date.parse(cells[0].time), Math.min(began, at - 1000 * measured));
      }
      if (!this.sinceKey) {
        return {
          began,
          at,
          day: ''
        };
      }
      const start = Date.parse(cells[last].time);
      return {
        began,
        at: exact ? at : Math.min(at, start + 1000 * cells[last].measuredSeconds / targets),
        // days of UTC: that outage's end can be on the website's next day; that hour can be the one
        // of the end, on the day before
        day: outage ? dayAt(at, timezone) : dayAt(Math.min(exact || Infinity, start), timeline.days === 'utc' ? 'UTC' : timezone)
      };
    },
    /**
     * What failed, for the answer line, and where: the server's words, else the outside's; with
     * results from outside the side that alone finds the address down (sides.ts aloneDown, so no
     * side is named while the other has not checked it since the failure began or still sees an
     * outage of its own)
     */
    causeOf(server, outside) {
      if (!outside || server.outcome === 'down') {
        return {
          cause: server.text,
          causeSide: this.outside && outside && aloneDown(server, outside) ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromServer') : ''
        };
      }
      if (outside.outcome !== 'down') {
        return {
          cause: server.text,
          causeSide: ''
        };
      }
      return {
        cause: outside.text,
        causeSide: aloneDown(outside, server) ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromOutside') : ''
      };
    },
    /**
     * The sides of a table row they disagree on, in order, for its sub-rows (sides.ts split, the
     * narrow list's rule); null where one line says it all
     */
    splitOf(row) {
      return this.showOutside && row.outside ? split(row.server, row.outside, !!this.past) : null;
    },
    /**
     * the marker of a row the sides disagree on belongs to the outside, which found it: under the
     * sub-row "From outside", as the narrow list puts it after those words; the server's hint (it
     * may ask to change the address) stays under the address
     */
    markerUnderSide(row) {
      return !!row.blocked && !!this.splitOf(row);
    },
    /** the note of these addresses that only the outside's second address reached; null for none */
    blockedNote(rows) {
      var _this$config$external4;
      return blockedNoteOf(rows.map(r => r.blocked), ((_this$config$external4 = this.config.external) === null || _this$config$external4 === void 0 ? void 0 : _this$config$external4.firstAddresses) || [], this.config.language);
    },
    /** a sub-row's name, "Matomo server" or "From outside" (the server's name whole) */
    sideName(side) {
      return keepServer(Object(external_CoreHome_["translate"])(side.key === 'server' ? 'FeinwerkUptimeMonitor_UiSourceServer' : 'FeinwerkUptimeMonitor_UiSourceOutside'));
    },
    /** a sub-row's uptime; "Not measured" on a past day where nothing was */
    subUptime(side) {
      return this.uptimeOrNone(side.uptime);
    },
    /** an Uptime cell's value; "Not measured" on a past day where nothing was */
    uptimeOrNone(uptime) {
      return uptime || (this.past ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotMeasured') : '');
    },
    /**
     * the outside's words while its source delivers, also "Not checked" for an address it checks
     * no longer (the narrow list, without cells, leaves them out); once it stopped no words
     */
    hasWords(side) {
      return side.key === 'server' || this.outside || speaks(side);
    },
    /**
     * A sub-row's response in red for a failure, amber when only the Matomo server finds the
     * address down; muted for a side's "up" that the one-sided rule does not count; '' otherwise
     */
    failureTone(side, row) {
      const other = side.key === 'server' ? row.outside : row.server;
      const tone = sideTone(side, other);
      if (tone === 'down' || tone === 'partial') {
        return `is-${tone}`;
      }
      return uncounted(side, other) ? 'fwum-line--muted' : '';
    },
    /** the Response cell's lines (sides.ts) */
    responseLinesOf(row) {
      return responseLines(row.server, row.outside);
    },
    /** an agreeing row's value from outside, for screen readers (sides.ts aside) */
    asideOf(row) {
      return aside(row.server, row.outside);
    },
    /** a figure row's words around its value: "100 % Uptime", "Certificate 63 days" */
    rowWords(figure) {
      if (figure.key === 'cert') {
        const mark = '\u0001';
        const [before, after = ''] = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCertificateValue', mark).split(mark);
        return {
          before,
          after
        };
      }
      if (!figure.value) {
        return {
          before: figure.label,
          after: ''
        };
      }
      return {
        before: '',
        after: ` ${figure.label}`
      };
    },
    /**
     * What a row says after its value besides the side, in pieces that may wrap. The soonest
     * certificate names its address where the others have another one: the list below may show
     * only what is down
     */
    rowSub(figure) {
      var _figure$brief;
      if (!figure.sub || !this.subSeen(figure) || figure.shared) {
        return [];
      }
      return figure.key === 'cert' ? breakParts(figure.sub) : [(_figure$brief = figure.brief) !== null && _figure$brief !== void 0 ? _figure$brief : figure.sub];
    },
    /** one strip's HourStrip (a row, or a pair's strip on a narrow page) */
    stripProps(strip) {
      return {
        cells: strip.timeline.cells,
        grain: strip.timeline.grain,
        days: strip.timeline.days || '',
        name: strip.label,
        language: this.config.language,
        timezone: this.config.timezone || '',
        targets: strip.targets,
        small: !this.isPage,
        lane: strip.lane,
        axis: strip.axis,
        // the page's axis has the tracker row's marks, every second one on a narrow page
        marks: this.isPage,
        narrow: this.narrow,
        now: this.tick,
        end: strip.timeline.end || '',
        hrefs: this.dayLinks(strip.timeline)
      };
    },
    /** the target panel, with one address's change open */
    openPanel(key) {
      this.clearNotes();
      this.panelEdit = key;
      this.panelOpen = true;
    },
    /** the Uptime cell's lines (sides.ts) */
    uptimeLinesOf(row) {
      return uptimeLines(row.server, row.outside, !!this.past);
    },
    /**
     * What each side says, as the Response cell's tooltip (the detail one line leaves out); the
     * outside's reason when it cannot check the address; the server's words with the reason the
     * group's answer line names (textTitle)
     */
    responseTitle(row) {
      if (!row.outside) {
        return row.textTitle || undefined;
      }
      const outside = row.outside.outcome === 'not_checkable' && row.outside.title ? row.outside.title : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckedFromOutsideValue', row.outside.text);
      const server = row.textTitle || Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckedFromServerValue', row.server.text);
      return `${server}\n${outside}`;
    },
    /**
     * The certificate figure under its days: the host when the figure stands for all the addresses
     * and every one of them has that host (viewers get Matomo's addresses without their URLs, so no
     * host names them all), else the address whose certificate expires first. In a widget also when
     * an address has no certificate (http): its list may show only that one
     */
    certFigureSub(rows, withCert, soonest) {
      const shared = withCert.every(r => r.certDays === soonest.certDays && r.certLevel === soonest.certLevel) && (this.isPage || withCert.length === rows.length);
      if (shared) {
        return {
          sub: withCert.every(r => r.host === soonest.host) ? soonest.host : '',
          shared
        };
      }
      return {
        sub: this.isPage ? this.labels[soonest.key] || soonest.label : soonest.label,
        shared
      };
    },
    /**
     * A group's answer: not reachable only when nothing answered; a partial failure is counted
     * (format.ts sidedStatusOf, the same rule as the admin overview). idSite: the group's (0:
     * Matomo), to know whether its first check runs.
     */
    groupState(rows, allOff, idSite = -1) {
      if (this.firstChecks.includes(idSite) && rows.every(r => r.outcome === 'none')) {
        // its first check runs or comes next
        return {
          outcome: 'none',
          text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiChecking')
        };
      }
      if (!rows.length) {
        return allOff ? {
          outcome: 'off',
          text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAllOff')
        } : {
          outcome: 'none',
          text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotMeasuredYet')
        };
      }
      const count = outcome => rows.filter(r => r.outcome === outcome).length;
      // every address that is down only from the Matomo server, while the outside reaches it:
      // amber, "not reachable from the Matomo server"; the answer line's cause names the side else
      // while results from outside show, "Not checkable from the Matomo server", as the cells
      const state = sidedStatusOf({
        total: rows.length,
        off: 0,
        up: count('up'),
        down: count('down'),
        stale: count('stale'),
        notCheckable: count('not_checkable')
      }, rows.filter(r => r.serverOnlyDown).length, 0, this.showOutside);
      // neither side can check any of them: both named in one sentence (not when the outside has
      // no result yet or an old one)
      if (state.outcome === 'not_checkable' && this.showOutside && rows.every(r => r.outcome !== 'not_checkable' || !!r.outside && r.outside.outcome === 'not_checkable')) {
        return {
          outcome: state.outcome,
          text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableEither')
        };
      }
      return state;
    },
    /**
     * "since 10:42 (no connection)": the oldest open outage of the failing addresses; what failed
     * and where ("HTTP status 502, from outside") each only when it is the same for all of them
     */
    downDetail(rows) {
      const down = rows.filter(r => r.outcome === 'down');
      if (!down.length) {
        return '';
      }
      const keys = down.map(r => r.key);
      const starts = this.openIncidents.filter(i => i.open && i.type === 'outage' && keys.includes(i.targetKey || '')).map(i => i.start).sort();
      const parts = [];
      if (starts.length) {
        // the clock alone only while today is selected: else "since 22:06" reads as that day
        const since = this.todaySelected ? keepUnits(clockOrDate(starts[0], this.config.language, this.config.timezone || '', this.tick)) : dateTime(starts[0], this.config.language, this.config.timezone || '');
        const clock = this.todaySelected && dayKey(starts[0], this.config.timezone || '') === this.todayDate;
        parts.push(Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiSince${clock ? '' : 'Day'}`, since));
      }
      const shared = of => down.every(r => of(r) === of(down[0])) ? of(down[0]) : '';
      // when every one of them fails only from the Matomo server, the line before names the side
      const side = down.every(r => r.serverOnlyDown) ? '' : shared(r => r.causeSide || '');
      const cause = joined(shared(r => {
        var _r$cause;
        return (_r$cause = r.cause) !== null && _r$cause !== void 0 ? _r$cause : r.text;
      }), side);
      if (cause) {
        parts.push(withNote('', cause).trim());
      }
      return parts.join(' ');
    },
    /**
     * The group's uptime from its hour strip: reachable seconds / measured seconds of the cells up
     * to now, exact and the same as the strip by construction; measured share = measured seconds /
     * seconds of the period up to now of the addresses this server can check, as the strip's
     * tooltip counts. Without the strip: the addresses' uptimes weighted by how long each was
     * measured, rounded to 3 decimals (float sums never show 99.99 % for 100 %). counted: the
     * number of checks instead of the share where they are few (measuredWords). Once the checks
     * from outside have stopped, their share in words is that of the time up to there, as the time
     * after it was not missed; measured stays the share of the period.
     */
    uptimeOf(rows, uptimeRows, timeline, source = 'local', counted = true) {
      const {
        language
      } = this.config;
      if (timeline && timeline.cells.length) {
        const targets = this.measurable(rows, source);
        const end = source === 'external' ? this.outsideEndOf(timeline, targets) : null;
        const known = end && end.began ? Object.assign(Object.assign({}, timeline), {}, {
          measuredSince: new Date(end.began).toISOString()
        }) : timeline;
        const totals = stripTotals(known, this.dataAt, targets);
        if (totals.uptime === null) {
          return null;
        }
        const named = end ? stripTotals(known, end.at, targets) : totals;
        const since = totals.start && !(end && end.began) ? this.sinceText(totals.start) : '';
        return Object.assign(Object.assign({
          value: percent(totals.uptime, language, 2)
        }, this.measuredWords(named.measured, since, totals.seconds, counted ? totals.checks : 0, targets)), {}, {
          level: '',
          measured: totals.measured,
          uptime: totals.uptime,
          start: totals.start,
          sided: !!end && end.began > 0
        });
      }
      const keys = rows.map(r => r.key);
      const own = uptimeRows.filter(r => r.source === source && keys.includes(r.targetKey));
      // an address without a measurement has no weight
      const weight = own.reduce((sum, r) => sum + measuredShare(r), 0);
      if (!weight) {
        return null;
      }
      const up = own.reduce((sum, r) => {
        var _r$uptimePercent;
        return sum + ((_r$uptimePercent = r.uptimePercent) !== null && _r$uptimePercent !== void 0 ? _r$uptimePercent : 0) * measuredShare(r);
      }, 0);
      // measured as the strip counts a cell: when any of the addresses was measured (an
      // address that cannot be checked from this server adds nothing)
      const coverage = Math.max(...own.map(measuredShare));
      const value = Math.round(up / weight * 1000) / 1000;
      return Object.assign(Object.assign({
        value: percent(value, language, 2)
      }, this.measuredWords(coverage)), {}, {
        level: '',
        measured: coverage,
        uptime: value,
        start: 0,
        sided: false
      });
    },
    /**
     * A group's uptime figure: the server's, or the outside's when the group has results from
     * outside and that side is lower (or the only one), named "from outside". Where the outside
     * measured some of the period and its checks have stopped since, both, each with its side:
     * the lower one alone would stand for a time it did not see, and the server's alone would hide
     * an outage only the outside saw
     */
    groupUptimes(rows, uptimeRows, timelines, outside) {
      // one figure for both sides leaves out how many checks the server made: the outside measured
      // the group too, and far more often
      const server = this.uptimeOf(rows, uptimeRows, timelines[0], 'local', !outside.strip || !this.outside);
      const other = outside.cells ? this.uptimeOf(rows, uptimeRows, outside.strip ? timelines[1] : null, 'external') : null;
      const both = !!server && !!other && !this.outside;
      const out = [];
      if (server && (both || !other || other.uptime >= server.uptime)) {
        const side = both ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiFromServer') : '';
        out.push(Object.assign(Object.assign({}, this.sinceStart(server)), {}, {
          side
        }));
      }
      if (other && (both || !out.length)) {
        out.push(Object.assign(Object.assign({}, this.sinceStart(other)), {}, {
          side: this.outsideName(timelines[1], this.measurable(rows, 'external'))
        }));
      }
      return out;
    },
    /**
     * A figure has no line under a time axis: where the measuring began inside the period, it says
     * since when itself, so 100 % never stands for days before the first check
     */
    sinceStart(uptime) {
      if (!uptime.start || uptime.sided) {
        return uptime;
      }
      const since = this.sinceText(uptime.start);
      return Object.assign(Object.assign({}, uptime), {}, {
        sub: uptime.shown ? joined(since, uptime.sub) : since,
        brief: uptime.shown ? joined(since, uptime.brief) : since,
        shown: true
      });
    },
    /** a figure's second line is seen: always, an uptime's only where it matters */
    subSeen(figure) {
      return figure.measured === null || !!figure.shown;
    },
    /**
     * the addresses a strip cell sums: those this server cannot check measure nothing; from
     * outside, those checked from outside that can be checked
     */
    measurable(rows, source = 'local') {
      return Math.max(1, this.measurableCount(rows, source));
    },
    /**
     * measurable() without its floor of 1: from outside, the addresses with a result it can check
     * now, and on a past day those with an uptime that day (today an address the outside stopped
     * checking has hours earlier today, but no longer counts). Today without any such result (the
     * outside stopped checking all of them), those with an uptime today: never "0 of 2 addresses"
     * next to a measured lane
     */
    measurableCount(rows, source) {
      if (source === 'external') {
        const current = r => !!r.outside && r.outside.outcome !== 'none' && r.outside.outcome !== 'not_checkable';
        const measured = r => !!r.outside && r.outside.uptime !== '';
        if (this.past) {
          return rows.filter(r => current(r) || measured(r)).length;
        }
        const now = rows.filter(current).length;
        return now > 0 ? now : rows.filter(measured).length;
      }
      return rows.filter(r => (r.serverOutcome || r.outcome) !== 'not_checkable').length;
    },
    certText(cert) {
      if (cert.level === 'expired') {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCertificateExpired');
      }
      return keepUnits(cert.daysLeft === 1 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCertificateDay') : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCertificateDays', String(cert.daysLeft)));
    },
    /**
     * Where an admin of the website changes an address stored with http: Matomo's default comes
     * from the website's URL (Administration > Websites > Manage, the link opens the website's
     * form), so it changes there; one set by hand in the target panel (hintEdit), also from a
     * widget. '' for everyone else and in an embed.
     */
    changeUrl(target) {
      if (!this.config.isAdmin || this.config.embedded) {
        return '';
      }
      if (target.urlSource !== 'default') {
        return '';
      }
      return `?${external_CoreHome_["MatomoUrl"].stringify({
        module: 'SitesManager',
        action: 'index',
        idSite: String(this.config.idSite),
        period: this.period.period,
        date: this.period.date
      })}#?editsiteid=${this.config.idSite}`;
    },
    /** Visitors > Uptime of this website for a period and date */
    pageUrl(period, date) {
      const params = {
        idSite: String(this.config.idSite),
        period,
        date
      };
      // a chosen segment stays, as with Matomo's period selector
      const {
        segment
      } = external_CoreHome_["MatomoUrl"].parsed.value;
      return `?${external_CoreHome_["MatomoUrl"].stringify(Object.assign({
        module: 'CoreHome',
        action: 'index'
      }, params))}#?${external_CoreHome_["MatomoUrl"].stringify(Object.assign(Object.assign({}, params), {}, {
        category: 'General_Visitors',
        subcategory: 'FeinwerkUptimeMonitor_Uptime'
      }, typeof segment === 'string' && segment !== '' ? {
        segment
      } : {}))}`;
    },
    /**
     * A day's link on Visitors > Uptime itself (the strips, the tooltip after a tap, an outage's
     * start): a plain click changes only the address's hash, as Matomo's period selector does, so
     * the page is not loaded anew; a new tab or window takes the link as it is.
     */
    onDayClick(event) {
      var _event$target, _event$target$closest;
      const link = (_event$target = event.target) === null || _event$target === void 0 || (_event$target$closest = _event$target.closest) === null || _event$target$closest === void 0 ? void 0 : _event$target$closest.call(_event$target, 'a.fwum-strip__link, a.fwum-strip__tip--link, a.fwum-day-link');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !this.isPage || this.config.inWidget || this.config.embedded) {
        return;
      }
      const hash = (link.getAttribute('href') || '').split('#?')[1] || '';
      const date = new URLSearchParams(hash).get('date');
      if (!date || !this.toDay(date)) {
        return;
      }
      awaitOutage(Number(link.dataset.fwumLeadsTo) || 0, date);
      event.preventDefault();
      // the card's top in view (a link far down on a phone), as a new page would be
      const card = this.$el;
      const {
        top
      } = card.getBoundingClientRect();
      if (top < 0) {
        window.scrollBy(0, top);
      }
    },
    /**
     * This page for a day: only the address's hash changes, as with Matomo's period selector; false
     * where that is not possible
     */
    toDay(date) {
      if (!external_CoreHome_["MatomoUrl"].hashParsed || !external_CoreHome_["MatomoUrl"].updateHash) {
        return false;
      }
      // a comparison belongs to the period it was made for, as with Matomo's period selector
      const rest = Object.assign({}, external_CoreHome_["MatomoUrl"].hashParsed.value);
      delete rest.comparePeriods;
      delete rest.compareDates;
      delete rest.comparePeriodType;
      external_CoreHome_["MatomoUrl"].updateHash(Object.assign(Object.assign({}, rest), {}, {
        period: 'day',
        date
      }));
      return true;
    },
    /**
     * The addresses of the day's outages, each group named once, "Matomo: JavaScript tracker,
     * Interface and Tracker endpoint", then the website's
     */
    namedOutages(outages) {
      const {
        language
      } = this.config;
      const matomo = [];
      const site = [];
      // in the order of the outage list's row (OutageList what()): by kind, then key
      outages.filter((i, n, all) => all.findIndex(o => o.targetKey === i.targetKey) === n).sort((a, b) => KIND_ORDER.indexOf(a.kind || '') - KIND_ORDER.indexOf(b.kind || '') || (a.targetKey || '').localeCompare(b.targetKey || '')).forEach(i => {
        const name = this.names[i.targetKey || ''] || i.targetKey || '';
        (groupOf(i) === 'matomo' ? matomo : site).push(name);
      });
      const parts = [];
      if (matomo.length) {
        parts.push(Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiMatomoTarget', listOf(matomo, language)));
      }
      if (site.length) {
        parts.push(listOf(site, language));
      }
      return parts.join(this.marks.semicolon);
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/UptimePage.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/UptimePage.vue



UptimePagevue_type_script_lang_ts.render = render

/* harmony default export */ var UptimePage = (UptimePagevue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/AdminPage.vue?vue&type=template&id=421146d6

const AdminPagevue_type_template_id_421146d6_hoisted_1 = ["lang"];
const AdminPagevue_type_template_id_421146d6_hoisted_2 = {
  key: 0,
  class: "fwum-checks fwum-admin__server"
};
const AdminPagevue_type_template_id_421146d6_hoisted_3 = {
  key: 0,
  class: "fwum-admin__php is-warn"
};
const AdminPagevue_type_template_id_421146d6_hoisted_4 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-warning",
  "aria-hidden": "true"
}, null, -1);
const AdminPagevue_type_template_id_421146d6_hoisted_5 = {
  class: "fwum-muted"
};
const AdminPagevue_type_template_id_421146d6_hoisted_6 = {
  key: 1,
  class: "fwum-admin__internet is-warn"
};
const AdminPagevue_type_template_id_421146d6_hoisted_7 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-warning",
  "aria-hidden": "true"
}, null, -1);
const AdminPagevue_type_template_id_421146d6_hoisted_8 = {
  class: "fwum-muted"
};
const AdminPagevue_type_template_id_421146d6_hoisted_9 = {
  key: 2,
  class: "fwum-admin__transport is-info"
};
const AdminPagevue_type_template_id_421146d6_hoisted_10 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-info",
  "aria-hidden": "true"
}, null, -1);
const AdminPagevue_type_template_id_421146d6_hoisted_11 = {
  key: 3,
  class: "fwum-admin__https is-info"
};
const AdminPagevue_type_template_id_421146d6_hoisted_12 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-info",
  "aria-hidden": "true"
}, null, -1);
const AdminPagevue_type_template_id_421146d6_hoisted_13 = {
  class: "fwum-muted"
};
const AdminPagevue_type_template_id_421146d6_hoisted_14 = {
  class: "fwum-muted"
};
const AdminPagevue_type_template_id_421146d6_hoisted_15 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_16 = {
  class: "fwum-admin__first",
  role: "status"
};
const AdminPagevue_type_template_id_421146d6_hoisted_17 = {
  key: 0,
  class: "fwum-note"
};
const AdminPagevue_type_template_id_421146d6_hoisted_18 = {
  key: 1,
  class: "fwum-note"
};
const AdminPagevue_type_template_id_421146d6_hoisted_19 = {
  key: 2,
  class: "fwum-sr"
};
const AdminPagevue_type_template_id_421146d6_hoisted_20 = {
  key: 3,
  class: "fwum-note"
};
const AdminPagevue_type_template_id_421146d6_hoisted_21 = {
  class: "fwum-slow",
  role: "status"
};
const AdminPagevue_type_template_id_421146d6_hoisted_22 = {
  class: "fwum-muted"
};
const AdminPagevue_type_template_id_421146d6_hoisted_23 = {
  key: 1,
  class: "fwum-loading",
  "aria-busy": "true"
};
const AdminPagevue_type_template_id_421146d6_hoisted_24 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "loadingPiwik"
}, [/*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("img", {
  src: "plugins/Morpheus/images/loading-blue.gif",
  alt: ""
})], -1);
const AdminPagevue_type_template_id_421146d6_hoisted_25 = [AdminPagevue_type_template_id_421146d6_hoisted_24];
const AdminPagevue_type_template_id_421146d6_hoisted_26 = {
  key: 2,
  class: "fwum-error",
  role: "alert"
};
const AdminPagevue_type_template_id_421146d6_hoisted_27 = {
  key: 0,
  class: "fwum-note"
};
const AdminPagevue_type_template_id_421146d6_hoisted_28 = {
  key: 3,
  class: "fwum-table-wrap"
};
const AdminPagevue_type_template_id_421146d6_hoisted_29 = ["id"];
const AdminPagevue_type_template_id_421146d6_hoisted_30 = {
  class: "fwum-admin__name"
};
const AdminPagevue_type_template_id_421146d6_hoisted_31 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_32 = {
  key: 1
};
const AdminPagevue_type_template_id_421146d6_hoisted_33 = ["data-fwum-pencil", "title", "aria-label", "onClick"];
const AdminPagevue_type_template_id_421146d6_hoisted_34 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-edit",
  "aria-hidden": "true"
}, null, -1);
const AdminPagevue_type_template_id_421146d6_hoisted_35 = [AdminPagevue_type_template_id_421146d6_hoisted_34];
const AdminPagevue_type_template_id_421146d6_hoisted_36 = {
  key: 0,
  class: "fwum-admin__byhand fwum-admin__saved"
};
const AdminPagevue_type_template_id_421146d6_hoisted_37 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_38 = ["aria-label", "onClick"];
const AdminPagevue_type_template_id_421146d6_hoisted_39 = {
  key: 0,
  class: "fwum-admin__meta fwum-muted"
};
const AdminPagevue_type_template_id_421146d6_hoisted_40 = ["title"];
const AdminPagevue_type_template_id_421146d6_hoisted_41 = ["id"];
const AdminPagevue_type_template_id_421146d6_hoisted_42 = {
  scope: "col"
};
const AdminPagevue_type_template_id_421146d6_hoisted_43 = {
  scope: "col"
};
const AdminPagevue_type_template_id_421146d6_hoisted_44 = {
  key: 0,
  scope: "col"
};
const AdminPagevue_type_template_id_421146d6_hoisted_45 = {
  scope: "col"
};
const AdminPagevue_type_template_id_421146d6_hoisted_46 = {
  class: "fwum-admin__name"
};
const AdminPagevue_type_template_id_421146d6_hoisted_47 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_48 = {
  key: 1
};
const AdminPagevue_type_template_id_421146d6_hoisted_49 = ["data-fwum-pencil", "title", "aria-label", "onClick"];
const AdminPagevue_type_template_id_421146d6_hoisted_50 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-edit",
  "aria-hidden": "true"
}, null, -1);
const AdminPagevue_type_template_id_421146d6_hoisted_51 = [AdminPagevue_type_template_id_421146d6_hoisted_50];
const AdminPagevue_type_template_id_421146d6_hoisted_52 = {
  key: 0,
  class: "fwum-admin__byhand fwum-admin__saved"
};
const AdminPagevue_type_template_id_421146d6_hoisted_53 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_54 = ["aria-label", "onClick"];
const AdminPagevue_type_template_id_421146d6_hoisted_55 = ["title"];
const AdminPagevue_type_template_id_421146d6_hoisted_56 = {
  key: 2,
  class: "fwum-nc"
};
const AdminPagevue_type_template_id_421146d6_hoisted_57 = {
  ref: "folded",
  class: "fwum-note",
  tabindex: "-1"
};
const AdminPagevue_type_template_id_421146d6_hoisted_58 = ["aria-expanded", "aria-controls"];
const AdminPagevue_type_template_id_421146d6_hoisted_59 = ["aria-expanded", "aria-controls"];
const AdminPagevue_type_template_id_421146d6_hoisted_60 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_61 = ["id"];
const AdminPagevue_type_template_id_421146d6_hoisted_62 = {
  key: 4,
  class: "fwum-muted"
};
const AdminPagevue_type_template_id_421146d6_hoisted_63 = {
  class: "fwum-checks"
};
const AdminPagevue_type_template_id_421146d6_hoisted_64 = ["aria-busy"];
const AdminPagevue_type_template_id_421146d6_hoisted_65 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_66 = {
  key: 0
};
const AdminPagevue_type_template_id_421146d6_hoisted_67 = {
  class: "fwum-checks__senders"
};
const AdminPagevue_type_template_id_421146d6_hoisted_68 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("dt", null, "Feinwerk Sentinel", -1);
const AdminPagevue_type_template_id_421146d6_hoisted_69 = ["aria-expanded", "aria-controls"];
const AdminPagevue_type_template_id_421146d6_hoisted_70 = ["id"];
const AdminPagevue_type_template_id_421146d6_hoisted_71 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_72 = {
  key: 1
};
const AdminPagevue_type_template_id_421146d6_hoisted_73 = {
  class: "fwum-muted"
};
const AdminPagevue_type_template_id_421146d6_hoisted_74 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_75 = {
  key: 2
};
const AdminPagevue_type_template_id_421146d6_hoisted_76 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_77 = {
  key: 3
};
const AdminPagevue_type_template_id_421146d6_hoisted_78 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_79 = {
  key: 4
};
const AdminPagevue_type_template_id_421146d6_hoisted_80 = ["href"];
const AdminPagevue_type_template_id_421146d6_hoisted_81 = {
  key: 0,
  class: "fwum-checks__limit is-info"
};
const AdminPagevue_type_template_id_421146d6_hoisted_82 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "icon-info",
  "aria-hidden": "true"
}, null, -1);
const AdminPagevue_type_template_id_421146d6_hoisted_83 = ["href"];
function AdminPagevue_type_template_id_421146d6_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_CopyChip = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("CopyChip");
  const _component_LoginHostOutage = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("LoginHostOutage");
  const _component_AdminStatus = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("AdminStatus");
  const _component_LoginHostLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("LoginHostLine");
  const _component_ContentBlock = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ContentBlock");
  const _component_CronRow = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("CronRow");
  const _component_ProLine = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("ProLine");
  const _component_TargetPanel = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("TargetPanel");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", {
    class: "fwum-admin",
    lang: _ctx.config.language || undefined
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ContentBlock, {
    "content-title": _ctx.translate('FeinwerkUptimeMonitor_MenuTitle')
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.outside ? 'FeinwerkUptimeMonitor_UiAdminIntroOutside' : 'FeinwerkUptimeMonitor_UiAdminIntro')), 1), _ctx.phpDisabled.length || _ctx.config.internetOff || _ctx.config.httpsRedirect || _ctx.transportText ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", AdminPagevue_type_template_id_421146d6_hoisted_2, [_ctx.phpDisabled.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", AdminPagevue_type_template_id_421146d6_hoisted_3, [AdminPagevue_type_template_id_421146d6_hoisted_4, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdminPhpDisabled', _ctx.phpDisabled.join(', '))), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", AdminPagevue_type_template_id_421146d6_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.config.curlMissing ? 'FeinwerkUptimeMonitor_UiAdminCurlMissingHint' : 'FeinwerkUptimeMonitor_UiAdminPhpDisabledHint')), 1)])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.config.internetOff ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", AdminPagevue_type_template_id_421146d6_hoisted_6, [AdminPagevue_type_template_id_421146d6_hoisted_7, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiInternetOff')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", AdminPagevue_type_template_id_421146d6_hoisted_8, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdminInternetOffHint')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_CopyChip, {
      class: "fwum-chip",
      line: _ctx.internetLine
    }, null, 8, ["line"])])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.transportText ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", AdminPagevue_type_template_id_421146d6_hoisted_9, [AdminPagevue_type_template_id_421146d6_hoisted_10, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.transportText), 1)])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.config.httpsRedirect ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", AdminPagevue_type_template_id_421146d6_hoisted_11, [AdminPagevue_type_template_id_421146d6_hoisted_12, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdminHttpsRedirect')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", AdminPagevue_type_template_id_421146d6_hoisted_13, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdminHttpsRedirectHint')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_CopyChip, {
      class: "fwum-chip",
      line: _ctx.httpsLine
    }, null, 8, ["line"]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", AdminPagevue_type_template_id_421146d6_hoisted_14, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trackerFacts.before), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
      href: _ctx.settingsUrl
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trackerFacts.link), 9, AdminPagevue_type_template_id_421146d6_hoisted_15), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.trackerFacts.after), 1)])])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", AdminPagevue_type_template_id_421146d6_hoisted_16, [_ctx.firstState === 'running' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", AdminPagevue_type_template_id_421146d6_hoisted_17, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiFirstCheckRunning')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.firstRest ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", AdminPagevue_type_template_id_421146d6_hoisted_18, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAdminFirstCheckRest', String(_ctx.firstLimit))), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.heard || _ctx.savedLine || _ctx.firstDone ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", AdminPagevue_type_template_id_421146d6_hoisted_19, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.heard || _ctx.savedLine || _ctx.firstDone), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.note || _ctx.topLine ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", AdminPagevue_type_template_id_421146d6_hoisted_20, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.note || _ctx.topLine), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.loginOutage ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_LoginHostOutage, {
      key: _ctx.loginOutage.idIncident,
      class: "fwum-note",
      "id-incident": _ctx.loginOutage.idIncident,
      start: _ctx.loginOutage.start,
      end: _ctx.loginOutage.end,
      alone: "",
      language: _ctx.config.language,
      timezone: "UTC",
      zone: "UTC",
      "after-lost": _ctx.afterLostClear,
      onCleared: _cache[0] || (_cache[0] = $event => _ctx.onLoginOutageCleared(_ctx.loginOutage.idIncident)),
      onGone: _cache[1] || (_cache[1] = $event => _ctx.$nextTick(() => _ctx.focusPencil(0))),
      onLeft: _cache[2] || (_cache[2] = $event => _ctx.$nextTick(() => _ctx.focusPencil(0, true)))
    }, null, 8, ["id-incident", "start", "end", "language", "after-lost"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", AdminPagevue_type_template_id_421146d6_hoisted_21, [_ctx.slow ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", AdminPagevue_type_template_id_421146d6_hoisted_22, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoadSlow')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "btn btn-outline btn-small",
      onClick: _cache[3] || (_cache[3] = (...args) => _ctx.retry && _ctx.retry(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiRetry')), 1)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), _ctx.loading && !_ctx.rows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", AdminPagevue_type_template_id_421146d6_hoisted_23, AdminPagevue_type_template_id_421146d6_hoisted_25)) : _ctx.failed ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", AdminPagevue_type_template_id_421146d6_hoisted_26, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLoadFailed')), 1), _ctx.failedText ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", AdminPagevue_type_template_id_421146d6_hoisted_27, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.failedText), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      ref: "retry",
      type: "button",
      class: "btn btn-outline",
      onClick: _cache[4] || (_cache[4] = (...args) => _ctx.retry && _ctx.retry(...args))
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiRetry')), 513)])) : _ctx.rows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", AdminPagevue_type_template_id_421146d6_hoisted_28, [_ctx.narrow ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("ul", {
      key: 0,
      id: `${_ctx.uid}-table`,
      class: "fwum-admin__list",
      role: "list"
    }, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.visibleRows, row => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
        key: row.idSite
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", AdminPagevue_type_template_id_421146d6_hoisted_30, [row.idSite > 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
        key: 0,
        href: _ctx.pageUrl(row.idSite)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.name), 9, AdminPagevue_type_template_id_421146d6_hoisted_31)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", AdminPagevue_type_template_id_421146d6_hoisted_32, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.name), 1)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "btn-flat fwum-icon-only",
        "data-fwum-pencil": row.idSite,
        title: _ctx.translate('FeinwerkUptimeMonitor_UiEditTargetsOf', row.name),
        "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiEditTargetsOf', row.name),
        onClick: $event => _ctx.openPanel(row)
      }, AdminPagevue_type_template_id_421146d6_hoisted_35, 8, AdminPagevue_type_template_id_421146d6_hoisted_33)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-admin__status", `is-${_ctx.status(row).outcome}`])
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_AdminStatus, {
        row: row,
        status: _ctx.status(row),
        language: _ctx.config.language,
        "any-site": _ctx.anySite
      }, null, 8, ["row", "status", "language", "any-site"]), _ctx.savedLine && row.idSite === _ctx.savedSite ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", AdminPagevue_type_template_id_421146d6_hoisted_36, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.savedLine), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(row.trackerSetByHand || [], kind => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
          key: kind,
          class: "fwum-admin__byhand fwum-muted"
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.byHandFacts(kind).before), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
          href: _ctx.settingsUrl
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.byHandFacts(kind).link), 9, AdminPagevue_type_template_id_421146d6_hoisted_37), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.byHandFacts(kind).after) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
          type: "button",
          class: "fwum-link-button",
          "aria-label": _ctx.useAgainLabel(kind),
          onClick: $event => _ctx.openReset(row, kind)
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiUseSettingAgain')), 9, AdminPagevue_type_template_id_421146d6_hoisted_38)]);
      }), 128)), row.idSite === 0 && _ctx.loginHost ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_LoginHostLine, {
        key: _ctx.pendingHost ? `pending ${_ctx.pendingHost}` : _ctx.loginHost,
        class: "fwum-admin__byhand fwum-muted",
        host: _ctx.loginHost,
        "in-use": !_ctx.askedHost && !_ctx.pendingHost,
        pending: !!_ctx.pendingHost,
        checking: _ctx.checkingHost,
        note: _ctx.hostNote,
        fixed: !!_ctx.config.loginHostFixed,
        "settings-url": _ctx.settingsUrl,
        "after-lost": _ctx.afterLostHost,
        onSaved: _ctx.onLoginHostSaved,
        onCheck: _ctx.checkLoginHost
      }, null, 8, ["host", "in-use", "pending", "checking", "note", "fixed", "settings-url", "after-lost", "onSaved", "onCheck"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2), row.certificateDaysLeft !== null || row.lastCheckedAt ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", AdminPagevue_type_template_id_421146d6_hoisted_39, [row.certificateDaysLeft !== null ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: 0,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-admin__cert", _ctx.certClass(row)])
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCertificateValue', _ctx.certText(row.certificateDaysLeft))), 3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), row.lastCheckedAt ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
        key: 1,
        title: _ctx.when(row.lastCheckedAt, row.timezone)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiChecked', _ctx.since(row.lastCheckedAt))), 9, AdminPagevue_type_template_id_421146d6_hoisted_40)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]);
    }), 128))], 8, AdminPagevue_type_template_id_421146d6_hoisted_29)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("table", {
      key: 1,
      id: `${_ctx.uid}-table`,
      class: "entityTable dataTable fwum-admin__table"
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("thead", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tr", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", AdminPagevue_type_template_id_421146d6_hoisted_42, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiSiteName')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", AdminPagevue_type_template_id_421146d6_hoisted_43, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiStatus')), 1), _ctx.hasCerts ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("th", AdminPagevue_type_template_id_421146d6_hoisted_44, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCertificate')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("th", AdminPagevue_type_template_id_421146d6_hoisted_45, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiLastCheck')), 1)])]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("tbody", null, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.visibleRows, row => {
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("tr", {
        key: row.idSite
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", AdminPagevue_type_template_id_421146d6_hoisted_46, [row.idSite > 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
        key: 0,
        href: _ctx.pageUrl(row.idSite)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.name), 9, AdminPagevue_type_template_id_421146d6_hoisted_47)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", AdminPagevue_type_template_id_421146d6_hoisted_48, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.name), 1)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "btn-flat fwum-icon-only",
        "data-fwum-pencil": row.idSite,
        title: _ctx.translate('FeinwerkUptimeMonitor_UiEditTargetsOf', row.name),
        "aria-label": _ctx.translate('FeinwerkUptimeMonitor_UiEditTargetsOf', row.name),
        onClick: $event => _ctx.openPanel(row)
      }, AdminPagevue_type_template_id_421146d6_hoisted_51, 8, AdminPagevue_type_template_id_421146d6_hoisted_49)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", {
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-admin__status", `is-${_ctx.status(row).outcome}`])
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_AdminStatus, {
        row: row,
        status: _ctx.status(row),
        language: _ctx.config.language,
        "any-site": _ctx.anySite
      }, null, 8, ["row", "status", "language", "any-site"]), _ctx.savedLine && row.idSite === _ctx.savedSite ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", AdminPagevue_type_template_id_421146d6_hoisted_52, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.savedLine), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(row.trackerSetByHand || [], kind => {
        return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", {
          key: kind,
          class: "fwum-admin__byhand fwum-muted"
        }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.byHandFacts(kind).before), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
          href: _ctx.settingsUrl
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.byHandFacts(kind).link), 9, AdminPagevue_type_template_id_421146d6_hoisted_53), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.byHandFacts(kind).after) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' '), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
          type: "button",
          class: "fwum-link-button",
          "aria-label": _ctx.useAgainLabel(kind),
          onClick: $event => _ctx.openReset(row, kind)
        }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiUseSettingAgain')), 9, AdminPagevue_type_template_id_421146d6_hoisted_54)]);
      }), 128)), row.idSite === 0 && _ctx.loginHost ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_LoginHostLine, {
        key: _ctx.pendingHost ? `pending ${_ctx.pendingHost}` : _ctx.loginHost,
        class: "fwum-admin__byhand fwum-muted",
        host: _ctx.loginHost,
        "in-use": !_ctx.askedHost && !_ctx.pendingHost,
        pending: !!_ctx.pendingHost,
        checking: _ctx.checkingHost,
        note: _ctx.hostNote,
        fixed: !!_ctx.config.loginHostFixed,
        "settings-url": _ctx.settingsUrl,
        "after-lost": _ctx.afterLostHost,
        onSaved: _ctx.onLoginHostSaved,
        onCheck: _ctx.checkLoginHost
      }, null, 8, ["host", "in-use", "pending", "checking", "note", "fixed", "settings-url", "after-lost", "onSaved", "onCheck"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 2), _ctx.hasCerts ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("td", {
        key: 0,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-admin__cert", _ctx.certClass(row)])
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.certText(row.certificateDaysLeft)), 3)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("td", {
        class: "fwum-admin__when",
        title: row.lastCheckedAt ? _ctx.when(row.lastCheckedAt, row.timezone) : ''
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(row.lastCheckedAt ? _ctx.since(row.lastCheckedAt) : ''), 9, AdminPagevue_type_template_id_421146d6_hoisted_55)]);
    }), 128))])], 8, AdminPagevue_type_template_id_421146d6_hoisted_41)), _ctx.foldedRows.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", AdminPagevue_type_template_id_421146d6_hoisted_56, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", AdminPagevue_type_template_id_421146d6_hoisted_57, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.foldedText) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwum-link-button",
      "aria-expanded": _ctx.showFolded ? 'true' : 'false',
      "aria-controls": `${_ctx.uid}-table`,
      onClick: _cache[5] || (_cache[5] = $event => _ctx.showFolded = !_ctx.showFolded)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.showFolded ? 'FeinwerkUptimeMonitor_UiHide' : 'FeinwerkUptimeMonitor_UiShow')), 9, AdminPagevue_type_template_id_421146d6_hoisted_58), _ctx.foldWhy ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
      type: "button",
      class: "fwum-link-button",
      "aria-expanded": _ctx.whyOpen ? 'true' : 'false',
      "aria-controls": `${_ctx.uid}-why`,
      onClick: _cache[6] || (_cache[6] = $event => _ctx.whyOpen = !_ctx.whyOpen)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiWhy')), 9, AdminPagevue_type_template_id_421146d6_hoisted_59), !_ctx.config.allowPrivate ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 0,
      href: _ctx.settingsUrl
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAllowPrivate')), 9, AdminPagevue_type_template_id_421146d6_hoisted_60)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 512), _ctx.foldWhy ? Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])((Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", {
      key: 0,
      id: `${_ctx.uid}-why`,
      class: "fwum-note fwum-nc__why"
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.foldedWhy), 9, AdminPagevue_type_template_id_421146d6_hoisted_61)), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vShow"], _ctx.whyOpen]]) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])) : !_ctx.loading && _ctx.firstState !== 'running' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", AdminPagevue_type_template_id_421146d6_hoisted_62, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiFirstCheck')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]),
    _: 1
  }, 8, ["content-title"]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ContentBlock, {
    "content-title": _ctx.translate('FeinwerkUptimeMonitor_UiChecksAndAlerts')
  }, {
    default: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withCtx"])(() => [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("ul", AdminPagevue_type_template_id_421146d6_hoisted_63, [(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.statusRows, name => {
      var _ctx$config$external, _ctx$config$external2, _ctx$config$external3;
      return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: name
      }, [name === 'cron' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_CronRow, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["mergeProps"])({
        key: 0,
        id: _ctx.cronRow,
        ref_for: true,
        ref: "cron"
      }, _ctx.cronProps), null, 16, ["id"])) : name === 'outside' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
        key: 1,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-checks__outside", `is-${_ctx.outsideTone}`])
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.ICONS[_ctx.outsideTone]),
        "aria-hidden": "true"
      }, null, 2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", {
        "aria-busy": _ctx.undecided ? 'true' : undefined
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.outsideRowText) + " ", 1), (_ctx$config$external = _ctx.config.external) !== null && _ctx$config$external !== void 0 && _ctx$config$external.settingsUrl && !_ctx.alertsNobody ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
        key: 0,
        href: _ctx.config.external.settingsUrl
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOutsideSettings')), 9, AdminPagevue_type_template_id_421146d6_hoisted_65)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, AdminPagevue_type_template_id_421146d6_hoisted_64)])], 2)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
        key: 2,
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-checks__alerts", `is-${_ctx.alertsTone}`])
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
        class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.ICONS[_ctx.alertsTone]),
        "aria-hidden": "true"
      }, null, 2), _ctx.outsideAlerts ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", AdminPagevue_type_template_id_421146d6_hoisted_66, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAlertsFromTwo')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("dl", AdminPagevue_type_template_id_421146d6_hoisted_67, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("dt", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])((_ctx$config$external2 = _ctx.config.external) === null || _ctx$config$external2 === void 0 ? void 0 : _ctx$config$external2.name), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("dd", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.pausedUntil ? _ctx.translate('FeinwerkUptimeMonitor_UiAlertsFromProPaused', _ctx.pausedUntil) : _ctx.translate('FeinwerkUptimeMonitor_UiAlertsFromPro')), 1)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", null, [AdminPagevue_type_template_id_421146d6_hoisted_68, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("dd", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAlertsFromSentinel')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
        type: "button",
        class: "fwum-link-button",
        "aria-expanded": _ctx.recipientsOpen ? 'true' : 'false',
        "aria-controls": `${_ctx.uid}-recipients`,
        onClick: _cache[7] || (_cache[7] = $event => _ctx.recipientsOpen = !_ctx.recipientsOpen)
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiAlertsWhoGets')), 9, AdminPagevue_type_template_id_421146d6_hoisted_69), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", {
        id: `${_ctx.uid}-recipients`,
        class: "fwum-muted"
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sentinelFacts.before), 1), _ctx.config.sentinelSettings && _ctx.sentinelFacts.link ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
        key: 0,
        href: _ctx.config.sentinelSettings
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sentinelFacts.link), 9, AdminPagevue_type_template_id_421146d6_hoisted_71)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 1
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sentinelFacts.link), 1)], 64)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sentinelFacts.after), 1)], 8, AdminPagevue_type_template_id_421146d6_hoisted_70), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vShow"], _ctx.recipientsOpen]])])])])])) : _ctx.config.sentinel === 'active' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", AdminPagevue_type_template_id_421146d6_hoisted_72, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiSentinelActive')), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", AdminPagevue_type_template_id_421146d6_hoisted_73, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sentinelFacts.before), 1), _ctx.config.sentinelSettings && _ctx.sentinelFacts.link ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
        key: 0,
        href: _ctx.config.sentinelSettings
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sentinelFacts.link), 9, AdminPagevue_type_template_id_421146d6_hoisted_74)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
        key: 1
      }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sentinelFacts.link), 1)], 64)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.sentinelFacts.after), 1)])])) : _ctx.alertsNobody ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", AdminPagevue_type_template_id_421146d6_hoisted_75, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.nobodyText) + " ", 1), (_ctx$config$external3 = _ctx.config.external) !== null && _ctx$config$external3 !== void 0 && _ctx$config$external3.settingsUrl ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
        key: 0,
        href: _ctx.config.external.settingsUrl
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOutsideSettings')), 9, AdminPagevue_type_template_id_421146d6_hoisted_76)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])])) : _ctx.config.sentinel === 'old' ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", AdminPagevue_type_template_id_421146d6_hoisted_77, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiSentinelOld', _ctx.config.sentinelVersion || '')) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
        href: _ctx.pluginsUrl
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiSentinelPluginsLink')), 9, AdminPagevue_type_template_id_421146d6_hoisted_78)])])) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("div", AdminPagevue_type_template_id_421146d6_hoisted_79, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(_ctx.sentinelKey)) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
        href: _ctx.sentinelUrl,
        target: "_blank",
        rel: "noopener"
      }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiSentinelLink')), 9, AdminPagevue_type_template_id_421146d6_hoisted_80)])]))], 2))], 64);
    }), 128)), !_ctx.outside && !_ctx.undecided ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", AdminPagevue_type_template_id_421146d6_hoisted_81, [AdminPagevue_type_template_id_421146d6_hoisted_82, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiOwnOutage')), 1), _ctx.config.proUrl ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 0
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(' ')), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_ProLine, {
      url: _ctx.config.proUrl,
      trial: _ctx.config.proTrial
    }, null, 8, ["url", "trial"])], 64)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])])])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)]), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("a", {
      href: _ctx.settingsUrl
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiSettings')), 9, AdminPagevue_type_template_id_421146d6_hoisted_83)])]),
    _: 1
  }, 8, ["content-title"]), _ctx.panelSite !== null ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createBlock"])(_component_TargetPanel, {
    key: 0,
    "id-site": _ctx.panelSite,
    "site-name": _ctx.panelName,
    notice: _ctx.config.internetOff ? _ctx.translate('FeinwerkUptimeMonitor_UiInternetOff') : '',
    "reset-key": _ctx.panelRemove,
    checks: !_ctx.config.internetOff,
    onClose: _ctx.onPanelClose
  }, null, 8, ["id-site", "site-name", "notice", "reset-key", "checks", "onClose"])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 8, AdminPagevue_type_template_id_421146d6_hoisted_1);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/AdminPage.vue?vue&type=template&id=421146d6

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/AdminStatus.vue?vue&type=template&id=42f3e8f1

const AdminStatusvue_type_template_id_42f3e8f1_hoisted_1 = {
  class: "fwum-cell-label"
};
const AdminStatusvue_type_template_id_42f3e8f1_hoisted_2 = /*#__PURE__*/Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
  class: "fwum-dot",
  "aria-hidden": "true"
}, null, -1);
const AdminStatusvue_type_template_id_42f3e8f1_hoisted_3 = {
  key: 0,
  class: "fwum-admin__containers"
};
const AdminStatusvue_type_template_id_42f3e8f1_hoisted_4 = {
  key: 1,
  class: "fwum-admin__containers"
};
const AdminStatusvue_type_template_id_42f3e8f1_hoisted_5 = ["href"];
const AdminStatusvue_type_template_id_42f3e8f1_hoisted_6 = {
  key: 2,
  class: "fwum-admin__hints fwum-muted"
};
const AdminStatusvue_type_template_id_42f3e8f1_hoisted_7 = ["href"];
function AdminStatusvue_type_template_id_42f3e8f1_render(_ctx, _cache, $props, $setup, $data, $options) {
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", AdminStatusvue_type_template_id_42f3e8f1_hoisted_1, [AdminStatusvue_type_template_id_42f3e8f1_hoisted_2, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.status.text) + Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.row.hints ? ' ' : ''), 1)]), _ctx.row.containersDown && _ctx.row.containersDown.length > 3 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", AdminStatusvue_type_template_id_42f3e8f1_hoisted_3, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate(`FeinwerkUptimeMonitor_UiAdminContainersDownMany${_ctx.status.side || ''}`, String(_ctx.row.containersDown.length))), 1)) : _ctx.row.containersDown && _ctx.row.containersDown.length ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", AdminStatusvue_type_template_id_42f3e8f1_hoisted_4, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.containerLine.before), 1), (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["renderList"])(_ctx.containerLine.parts, (part, i) => {
    return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: i
    }, [part.index >= 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
      key: 0,
      href: _ctx.pageUrl(_ctx.row.containersDown[part.index].idSite)
    }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part.text), 9, AdminStatusvue_type_template_id_42f3e8f1_hoisted_5)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
      key: 1
    }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(part.text), 1)], 64))], 64);
  }), 128)), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.containerLine.after), 1)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), _ctx.row.hints ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("span", AdminStatusvue_type_template_id_42f3e8f1_hoisted_6, [_ctx.row.idSite > 0 || _ctx.anySite > 0 ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("a", {
    key: 0,
    href: _ctx.pageUrl(_ctx.row.idSite || _ctx.anySite)
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.hintCount(_ctx.row.hints)), 9, AdminStatusvue_type_template_id_42f3e8f1_hoisted_7)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.hintCount(_ctx.row.hints)), 1)], 64))])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)], 64);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/AdminStatus.vue?vue&type=template&id=42f3e8f1

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/AdminStatus.vue?vue&type=script&lang=ts





/* harmony default export */ var AdminStatusvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  props: {
    row: {
      type: Object,
      required: true
    },
    /**
     * the row's status; side FromServer or FromOutside when it names the side of a one-sided
     * failure
     */
    status: {
      type: Object,
      required: true
    },
    language: {
      type: String,
      default: ''
    },
    /** a website whose page shows Matomo's own addresses */
    anySite: {
      type: Number,
      default: 0
    }
  },
  computed: {
    /**
     * "Tag Manager container of A not reachable", "Tag Manager containers of A, B and C not
     * reachable" around its links (fr "du site A", "des sites A et B")
     */
    containerLine() {
      const mark = '\u0001';
      const names = (this.row.containersDown || []).map(s => s.name);
      // the status above names the side of a one-sided failure: the containers fail on that side
      const side = this.status.side || '';
      const [before, after = ''] = Object(external_CoreHome_["translate"])(names.length > 1 ? `FeinwerkUptimeMonitor_UiAdminContainersDownSeveral${side}` : `FeinwerkUptimeMonitor_UiAdminContainersDown${side}`, mark).split(mark);
      return {
        before,
        after,
        parts: listParts(names, this.language)
      };
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    hintCount: hintCount,
    pageUrl: uptimePageToday
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/AdminStatus.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/AdminStatus.vue



AdminStatusvue_type_script_lang_ts.render = AdminStatusvue_type_template_id_42f3e8f1_render

/* harmony default export */ var AdminStatus = (AdminStatusvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-babel/node_modules/cache-loader/dist/cjs.js??ref--13-0!./node_modules/@vue/cli-plugin-babel/node_modules/thread-loader/dist/cjs.js!./node_modules/babel-loader/lib!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist/templateLoader.js??ref--6!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/CronRow.vue?vue&type=template&id=2fc10b9e

const CronRowvue_type_template_id_2fc10b9e_hoisted_1 = {
  key: 0
};
const CronRowvue_type_template_id_2fc10b9e_hoisted_2 = {
  key: 0
};
const CronRowvue_type_template_id_2fc10b9e_hoisted_3 = ["aria-expanded", "aria-controls"];
const CronRowvue_type_template_id_2fc10b9e_hoisted_4 = ["id"];
const CronRowvue_type_template_id_2fc10b9e_hoisted_5 = {
  key: 2,
  class: "fwum-muted"
};
function CronRowvue_type_template_id_2fc10b9e_render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_CopyChip = Object(external_commonjs_vue_commonjs2_vue_root_Vue_["resolveComponent"])("CopyChip");
  return Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("li", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(["fwum-checks__cron", `is-${_ctx.tone}`]),
    tabindex: "-1"
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("span", {
    class: Object(external_commonjs_vue_commonjs2_vue_root_Vue_["normalizeClass"])(_ctx.icon),
    "aria-hidden": "true"
  }, null, 2), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", null, [_ctx.text ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", CronRowvue_type_template_id_2fc10b9e_hoisted_1, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.text), 1)) : (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])(external_commonjs_vue_commonjs2_vue_root_Vue_["Fragment"], {
    key: 1
  }, [_ctx.brief ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", CronRowvue_type_template_id_2fc10b9e_hoisted_2, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createTextVNode"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.brief) + " ", 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("button", {
    type: "button",
    class: "fwum-link-button",
    "aria-expanded": _ctx.open ? 'true' : 'false',
    "aria-controls": `${_ctx.uid}-cron`,
    onClick: _cache[0] || (_cache[0] = $event => _ctx.open = !_ctx.open)
  }, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCronSetUp')), 9, CronRowvue_type_template_id_2fc10b9e_hoisted_3)])) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["withDirectives"])(Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("div", {
    id: `${_ctx.uid}-cron`
  }, [Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementVNode"])("p", null, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.help), 1), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createVNode"])(_component_CopyChip, {
    class: "fwum-cron",
    line: _ctx.line
  }, null, 8, ["line"])], 8, CronRowvue_type_template_id_2fc10b9e_hoisted_4), [[external_commonjs_vue_commonjs2_vue_root_Vue_["vShow"], !_ctx.brief || _ctx.open]])], 64)), _ctx.internetOff ? (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["openBlock"])(), Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createElementBlock"])("p", CronRowvue_type_template_id_2fc10b9e_hoisted_5, Object(external_commonjs_vue_commonjs2_vue_root_Vue_["toDisplayString"])(_ctx.translate('FeinwerkUptimeMonitor_UiCronInternetOff')), 1)) : Object(external_commonjs_vue_commonjs2_vue_root_Vue_["createCommentVNode"])("", true)])], 2);
}
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/CronRow.vue?vue&type=template&id=2fc10b9e

// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/CronRow.vue?vue&type=script&lang=ts



/* harmony default export */ var CronRowvue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    CopyChip: CopyChip
  },
  props: {
    /** ok, warn or info, and its icon's class */
    tone: {
      type: String,
      default: 'info'
    },
    icon: {
      type: String,
      default: 'icon-info'
    },
    /** a system cron runs the checks, and how often; '' while none does */
    text: {
      type: String,
      default: ''
    },
    /** else how to set one up, and why unless brief says it */
    help: {
      type: String,
      default: ''
    },
    /** the line for the server's cron */
    line: {
      type: String,
      default: ''
    },
    /** how often this server checks, in one line above the folded help; '' shows the help */
    brief: {
      type: String,
      default: ''
    },
    internetOff: {
      type: Boolean,
      default: false
    },
    /** the page's own part of the ids */
    uid: {
      type: String,
      default: 'fwum'
    }
  },
  data() {
    return {
      open: false
    };
  },
  methods: {
    translate: external_CoreHome_["translate"],
    unfold() {
      this.open = true;
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/CronRow.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/CronRow.vue



CronRowvue_type_script_lang_ts.render = CronRowvue_type_template_id_2fc10b9e_render

/* harmony default export */ var CronRow = (CronRowvue_type_script_lang_ts);
// CONCATENATED MODULE: ./node_modules/@vue/cli-plugin-typescript/node_modules/cache-loader/dist/cjs.js??ref--15-0!./node_modules/babel-loader/lib!./node_modules/@vue/cli-plugin-typescript/node_modules/ts-loader??ref--15-2!./node_modules/@vue/cli-service/node_modules/cache-loader/dist/cjs.js??ref--1-0!./node_modules/@vue/cli-service/node_modules/vue-loader-v16/dist??ref--1-1!./plugins/FeinwerkUptimeMonitor/vue/src/AdminPage.vue?vue&type=script&lang=ts
















/* harmony default export */ var AdminPagevue_type_script_lang_ts = (Object(external_commonjs_vue_commonjs2_vue_root_Vue_["defineComponent"])({
  components: {
    ContentBlock: external_CoreHome_["ContentBlock"],
    TargetPanel: TargetPanel,
    AdminStatus: AdminStatus,
    CopyChip: CopyChip,
    CronRow: CronRow,
    LoginHostLine: LoginHostLine,
    LoginHostOutage: LoginHostOutage,
    ProLine: ProLine
  },
  props: {
    config: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      ICONS: {
        ok: 'icon-ok',
        warn: 'icon-warning',
        info: 'icon-info'
      },
      rows: [],
      loading: true,
      failed: false,
      /** the latest load runs for a minute already (ANSWER_LIMIT) */
      slow: false,
      /** the overview came once */
      loaded: false,
      /** how often the overview was asked for: only the latest load may say that it failed */
      loads: 0,
      /** the load the shown overview comes from: an older one never takes its place */
      shown: 0,
      /** the API's message of the failed overview, '' without one */
      failedText: '',
      panelSite: null,
      panelName: '',
      /** the key of an address whose reset question the panel opens at ('' none) */
      panelRemove: '',
      /** the folded websites shown in the table again, and the reason open */
      showFolded: false,
      whyOpen: false,
      /** where Sentinel's alerts go, under its name beside the plugin that checks from outside */
      recipientsOpen: false,
      uid: `fwum-admin-${Math.random().toString(36).slice(2, 8)}`,
      /** the screen's clock: "3 minutes ago" follows it every minute */
      tick: Date.now(),
      timer: 0,
      /** narrower than a phone: stacked rows instead of the table */
      narrow: false,
      resize: null,
      cronRow: CRON_ROW,
      /** the first check that runs by itself: '' none, running, done with its websites */
      firstState: '',
      /** the website (0: Matomo) it checks now; null: none */
      firstNow: null,
      /** more websites wait than it checks */
      firstMore: false,
      firstLimit: FIRST_WEBSITES,
      /** what became of the login host just named, or of the outage it explains */
      note: '',
      /** the website (0: Matomo) with an address just saved that the next check includes */
      savedSite: null,
      /** how many checks after a saved address there were */
      addressChecks: 0,
      /** the same for screen readers alone, where Matomo's row shows it */
      heard: '',
      /** the check asked for at the login host's line runs, how many there were, why one did not */
      checkingHost: false,
      hostChecks: 0,
      hostNote: '',
      /** why that check checked nothing ('': it did), said once the overview of that load came */
      hostTold: null,
      /** the outage counted as reachable here (its idIncident; 0: none) */
      clearedOutage: 0,
      left: false
    };
  },
  computed: {
    /** Problems first: websites with outages, then those that cannot be checked, then the rest. */
    sorted() {
      const rank = row => {
        const {
          outcome
        } = this.status(row);
        if (outcome === 'down' || outcome === 'partial') {
          return 0;
        }
        return ['stale', 'not_checkable', 'off'].includes(outcome) ? 1 : 2;
      };
      // Matomo first (it carries every website), then problems first
      return [...this.rows].sort((a, b) => Number(b.idSite === 0) - Number(a.idSite === 0) || rank(a) - rank(b) || a.idSite - b.idSite);
    },
    /** more websites wait than the first check covers: they follow with the next runs */
    firstRest() {
      return this.firstState !== '' && this.firstMore && this.rows.some(row => row.idSite > 0 && rowNeverChecked(row));
    },
    /** for screen readers: the first check is done, "checked this minute" */
    firstDone() {
      return this.firstState === 'done' ? this.matomoChecked : '';
    },
    matomo() {
      return this.rows.find(row => row.idSite === 0);
    },
    matomoChecked() {
      var _this$matomo;
      return (_this$matomo = this.matomo) !== null && _this$matomo !== void 0 && _this$matomo.lastCheckedAt ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiChecked', this.since(this.matomo.lastCheckedAt)) : '';
    },
    /**
     * The host the interface's check ended on, for the question in Matomo's row: only once the
     * first checks are through, as one run goes at a time (saved in between, the interface would
     * stay unchecked, or the queue would end)
     */
    askedHost() {
      var _this$matomo2;
      return this.firstState !== 'running' && ((_this$matomo2 = this.matomo) === null || _this$matomo2 === void 0 ? void 0 : _this$matomo2.suggestedLoginHost) || '';
    },
    /**
     * The host the settings name by now, while the interface is down only because its last check
     * did not use it yet; the button there checks, so not while a check would send nothing
     */
    pendingHost() {
      var _this$matomo3;
      return this.firstState !== 'running' && !this.config.internetOff && ((_this$matomo3 = this.matomo) === null || _this$matomo3 === void 0 ? void 0 : _this$matomo3.loginHostPending) || '';
    },
    /** the host of the line in Matomo's row (LoginHostLine), else ''; else the one in use */
    loginHost() {
      var _this$matomo4;
      return this.askedHost || this.pendingHost || ((_this$matomo4 = this.matomo) === null || _this$matomo4 === void 0 ? void 0 : _this$matomo4.loginHostInUse) || '';
    },
    /** the outage only the missing login host made, unless it was counted as reachable here */
    loginOutage() {
      var _this$matomo5;
      const outage = ((_this$matomo5 = this.matomo) === null || _this$matomo5 === void 0 ? void 0 : _this$matomo5.loginHostOutage) || null;
      return outage && outage.idIncident !== this.clearedOutage ? outage : null;
    },
    /** websites (never Matomo) this server cannot check: one line below the table */
    foldedRows() {
      return this.sorted.filter(row => row.idSite > 0 && this.status(row).outcome === 'not_checkable');
    },
    /** shown again, the folded rows come last, right above their line */
    visibleRows() {
      const folded = this.foldedRows.map(row => row.idSite);
      const rest = this.sorted.filter(row => !folded.includes(row.idSite));
      return this.showFolded ? [...rest, ...this.foldedRows] : rest;
    },
    /** after a saved address whose check did not come, in the row of its website ... */
    savedLine() {
      return !this.failed && this.visibleRows.some(row => row.idSite === this.savedSite) ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckLater') : '';
    },
    /** ... or above the table while that row does not show (folded away, the list not there) */
    topLine() {
      return this.savedSite !== null && !this.savedLine ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckLater') : '';
    },
    /** a website whose page shows Matomo's own addresses too (they have no page of their own) */
    anySite() {
      const site = this.rows.find(row => row.idSite > 0);
      return site ? site.idSite : 0;
    },
    /** the outside said it cannot check any of the folded websites either */
    foldedEither() {
      return this.outside && this.foldedRows.length > 0 && this.foldedRows.every(row => this.eitherSide(row));
    },
    /**
     * up to three websites by name (the answer without a click), more as a count; "from this
     * server" unless no side can check them; while results from outside come in "from the Matomo
     * server", as the status rows say
     */
    foldedText() {
      const count = this.foldedRows.length;
      const side = this.outside ? 'FromServer' : '';
      const keys = this.foldedEither ? ['UiAdminCannotCheckNamedOne', 'UiAdminCannotCheckNamedMany', 'UiAdminCannotCheckMany'] : ['UiAdminNotCheckableNamedOne', 'UiAdminNotCheckableNamedMany', 'UiAdminNotCheckableMany'].map(key => `${key}${side}`);
      if (count <= 3) {
        const names = listOf(this.foldedRows.map(row => row.name), this.config.language);
        return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${keys[count === 1 ? 0 : 1]}`, names);
      }
      return Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${keys[2]}`, String(count));
    },
    /**
     * how the checks are sent when it is not curl_multi side by side: one after the other through
     * curl_exec, or through PHP's own streams; nothing while Matomo's internet features are off
     * (nothing is sent) or while the php row names missing functions (no way works, or the
     * streams cannot send https): "they work as usual" would not be true there
     */
    transportText() {
      const keys = {
        curl_exec: 'FeinwerkUptimeMonitor_UiAdminTransportCurlExec',
        streams: 'FeinwerkUptimeMonitor_UiAdminTransportStreams'
      };
      const key = keys[this.config.transport || ''];
      return key && !this.config.internetOff && !this.phpDisabled.length ? Object(external_CoreHome_["translate"])(key) : '';
    },
    /** the PHP functions the latest check run did not find (the server's php.ini disables them) */
    phpDisabled() {
      return this.config.disabledPhpFunctions || [];
    },
    /**
     * the fold's "Why?" and "Allow private addresses": not while the line above the table names
     * the reason (PHP functions disabled, Matomo's internet features off)
     */
    foldWhy() {
      return !this.phpDisabled.length && !this.config.internetOff;
    },
    /**
     * the plugin that delivers results from outside now: as the overview says, whose request may
     * have fetched them after the page was made; until it is there, as the page was made
     */
    outsideSource() {
      if (this.matomo) {
        const {
          outsideSource: now
        } = this.matomo;
        return now ? {
          resultsAt: now.resultsAt,
          alerts: now.alerts,
          until: now.pausedUntil || ''
        } : null;
      }
      const source = this.config.external;
      return source && source.active ? {
        resultsAt: source.resultsAt || null,
        alerts: !!source.alerts,
        until: source.pausedUntil || ''
      } : null;
    },
    /**
     * That plugin delivered nothing when the page was made, and the overview, whose request may
     * have changed that, is not there yet: nothing is said about it that may be wrong in a moment
     */
    undecided() {
      return !!this.config.external && !this.outside && !this.matomo && this.loading;
    },
    outsideTone() {
      if (this.undecided) {
        return 'info';
      }
      if (!this.outside || this.nobodyBesideSentinel) {
        return 'warn';
      }
      // this row says it only where no other one names the plugin's alerts
      return this.outsideAlerts && this.pausedUntil && this.config.sentinel !== 'active' ? 'info' : 'ok';
    },
    /** another plugin delivers results checked from outside: the overview combines both sides */
    outside() {
      return this.outsideSource !== null;
    },
    /**
     * one row: checked from outside, when the latest results arrived, and that it sends alerts;
     * while Sentinel sends alerts too, the alert row names both. Its alerts reach nobody: said here
     * where the alert row is Sentinel's
     */
    outsideRowText() {
      var _this$config$external2;
      if (this.undecided) {
        var _this$config$external;
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAnswerGroup', ((_this$config$external = this.config.external) === null || _this$config$external === void 0 ? void 0 : _this$config$external.name) || '', Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoading'));
      }
      if (this.nobodyBesideSentinel) {
        return `${this.outsideText} ${this.nobodyText}`;
      }
      if (!this.outsideAlerts || this.config.sentinel === 'active') {
        return this.outsideText;
      }
      const name = ((_this$config$external2 = this.config.external) === null || _this$config$external2 === void 0 ? void 0 : _this$config$external2.name) || '';
      return `${this.outsideText} ${this.pausedUntil ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutsideAlertsPaused', name, this.pausedUntil) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutsideAlerts', name)}`;
    },
    /** that plugin sends alerts for outages itself */
    outsideAlerts() {
      var _this$outsideSource;
      return !!((_this$outsideSource = this.outsideSource) !== null && _this$outsideSource !== void 0 && _this$outsideSource.alerts);
    },
    /**
     * until when somebody paused that plugin's alerts, in UTC as Matomo's own times here and on
     * that plugin's page, with the date unless it is today; '' without a pause, or once it is over
     */
    pausedUntil() {
      var _this$outsideSource2;
      const until = ((_this$outsideSource2 = this.outsideSource) === null || _this$outsideSource2 === void 0 ? void 0 : _this$outsideSource2.until) || '';
      return Date.parse(until) > this.tick ? `${clockOrDate(until, this.config.language, 'UTC', this.tick)} UTC` : '';
    },
    /**
     * neutral while the outside's alerts are paused, and where Sentinel alone sends some while
     * Matomo's internet features are off: it hears only of outages that the Matomo server finds,
     * and that server sends no checks then
     */
    alertsTone() {
      if (!this.alertsOk) {
        return 'warn';
      }
      return (this.outsideAlerts ? this.pausedUntil : this.config.internetOff) ? 'info' : 'ok';
    },
    /** someone sends alerts: Feinwerk Sentinel, or the plugin that checks from outside */
    alertsOk() {
      return this.config.sentinel === 'active' || this.outsideAlerts;
    },
    /** a system cron runs the checks (IntervalTracker on the server) */
    cronOk() {
      var _this$config$cron;
      return !!((_this$config$cron = this.config.cron) !== null && _this$config$cron !== void 0 && _this$config$cron.active);
    },
    /**
     * without a cron only the checks from the Matomo server are rare: those from outside come every
     * minute, so nothing is said of late alerts while their plugin sends them, or nobody sends any
     * (nor while nobody knows, undecided). Else Sentinel does, which learns of outages from the
     * server's checks
     */
    cronOnlyServer() {
      return this.outsideAlerts || this.undecided || this.outside && this.config.sentinel !== 'active';
    },
    /**
     * how to set up a cron: "from there too" while results from outside come in. How rare the
     * checks are without one, and that alerts come late where somebody sends them, only without a
     * plugin that checks from outside: beside it the line above says that (serverLine)
     */
    cronHelpKey() {
      if (this.outside || this.undecided) {
        return 'FeinwerkUptimeMonitor_UiCronSetUpHelp';
      }
      if (this.config.external) {
        return 'FeinwerkUptimeMonitor_UiCronSetUpHelpAlone';
      }
      return this.config.sentinel === 'active' ? 'FeinwerkUptimeMonitor_UiCronHelp' : 'FeinwerkUptimeMonitor_UiCronHelpNoAlerts';
    },
    /**
     * beside the row of a plugin that checks from outside, and without a cron, the server's row is
     * one line, its help on demand: how rare its checks are, and that alerts are late
     */
    serverLine() {
      if (!this.config.external || this.cronOk) {
        return '';
      }
      const often = Object(external_CoreHome_["translate"])(this.outside || this.undecided ? 'FeinwerkUptimeMonitor_UiCronServerHourly' : 'FeinwerkUptimeMonitor_UiCronServerOnly');
      return this.config.sentinel !== 'active' ? often : `${often} ${Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCronSentinelLate')}`;
    },
    /**
     * The rows of "Checks and alerts" in their order. Where a plugin checks from outside: from
     * there, the alerts, then the Matomo server, whose own checks are the least of the answers;
     * of these every warning comes first. Without such a plugin the server's row leads. That
     * plugin sends alerts itself: the row for the alerts only when Sentinel sends some too, and
     * then it names both, never "No alerts"
     */
    statusRows() {
      const alerts = this.config.sentinel === 'active' || !(this.undecided || this.outsideAlerts) ? ['alerts'] : [];
      if (!this.config.external) {
        return ['cron', ...alerts];
      }
      const tones = {
        outside: this.outsideTone,
        alerts: this.alertsTone,
        cron: this.cronTone
      };
      const rows = ['outside', ...alerts, 'cron'];
      return [...rows.filter(name => tones[name] === 'warn'), ...rows.filter(name => tones[name] !== 'warn')];
    },
    /**
     * Beside the row of a plugin that checks from outside, and while Matomo's internet features are
     * off, the Matomo server's row says only that this server sends no checks: neither how often
     * nor that it alone checks is true then. Neutral while that plugin delivers, as a cron changes
     * nothing: the line above the table says what does
     */
    nothingSent() {
      return !!this.config.internetOff && !!this.config.external;
    },
    /** Matomo's internet features are off and nothing comes from outside either: no side checks */
    nothingChecks() {
      return !!this.config.internetOff && !this.outside && !this.undecided;
    },
    cronProps() {
      const text = this.cronOk ? this.cronText : '';
      return {
        tone: this.cronTone,
        icon: this.ICONS[this.cronTone],
        text: this.nothingSent ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiInternetOff') : text,
        brief: this.serverLine,
        help: Object(external_CoreHome_["translate"])(this.cronHelpKey),
        line: this.config.cronLine || '',
        internetOff: !!this.config.internetOff && !this.nothingSent,
        uid: this.uid
      };
    },
    /** results from outside, but alerts for none or not all of its addresses, and no Sentinel */
    alertsNobody() {
      return this.outside && !this.outsideAlerts && this.config.sentinel !== 'active';
    },
    /**
     * the same while Sentinel sends its own: it hears only of what the Matomo server finds, so of
     * no outage that takes Matomo down as a whole
     */
    nobodyBesideSentinel() {
      return this.outside && !this.outsideAlerts && this.config.sentinel === 'active';
    },
    /** that plugin's alerts reach nobody, and until when they are paused */
    nobodyText() {
      var _this$config$external3;
      const name = ((_this$config$external3 = this.config.external) === null || _this$config$external3 === void 0 ? void 0 : _this$config$external3.name) || '';
      const nobody = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutsideAlertsNobody', name);
      return this.pausedUntil ? `${nobody} ${Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutsideAlertsPaused', name, this.pausedUntil)}` : nobody;
    },
    /**
     * the cron runs, but while Matomo's internet features are off the checks send nothing; a
     * warning once the plugin that checks from outside delivers nothing either
     */
    cronTone() {
      if (this.nothingSent) {
        return this.nothingChecks ? 'warn' : 'info';
      }
      if (!this.cronOk) {
        return this.cronOnlyServer ? 'info' : 'warn';
      }
      return this.config.internetOff ? 'info' : 'ok';
    },
    /** the opt-in's line for [FeinwerkUptimeMonitor] (configLines.ts) */
    internetLine() {
      return INTERNET_LINE;
    },
    /** the line for [General] (never its header: the section holds Matomo's salt) */
    httpsLine() {
      return 'assume_secure_protocol = 1';
    },
    /** UiAdminHttpsTrackerAddress around the field's name (%1$s ... %2$s), linked */
    trackerFacts() {
      const [before, rest = ''] = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAdminHttpsTrackerAddress', '\u0001', '\u0002').split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return {
        before,
        link,
        after
      };
    },
    cronText() {
      var _this$config$cron2;
      const seconds = ((_this$config$cron2 = this.config.cron) === null || _this$config$cron2 === void 0 ? void 0 : _this$config$cron2.intervalSeconds) || 60;
      // under the row of the checks from outside it says whose checks it means
      const key = this.config.external ? 'UiCronServer' : 'UiCronActive';
      return seconds <= 90 ? Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${key}Minute`) : Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_${key}`, duration(seconds, this.config.language));
    },
    /** who receives Sentinel's alerts, about a website and about Matomo, around the link words */
    sentinelFacts() {
      const [before, rest = ''] = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiSentinelFacts', '\u0001', '\u0002').split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      const websites = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiSentinelFactsWebsites');
      return {
        before: `${websites} ${before}`,
        link,
        after
      };
    },
    /** "Why?" of the folded websites: the server's reasons, and the outside's when it cannot too */
    foldedWhy() {
      const help = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAdminNotCheckableHelp');
      return this.foldedEither ? `${help} ${Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableOutsideHelp')}` : help;
    },
    /**
     * checked from outside too, with the time of the latest results (resultsAt, not reachedAt,
     * which a push of settings moves too), or not active, and since when nothing came
     */
    outsideText() {
      if (!this.outsideSource) {
        var _this$config$external4;
        return pausedText((_this$config$external4 = this.config.external) === null || _this$config$external4 === void 0 ? void 0 : _this$config$external4.resultsAt, this.config.language, this.tick);
      }
      const {
        resultsAt
      } = this.outsideSource;
      return resultsAt ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutsideActiveFirst', ago(resultsAt, this.config.language, this.tick)) : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiOutsideActiveFirstNoResults');
    },
    /** installed but deactivated, or not there at all */
    sentinelKey() {
      return this.config.sentinel === 'inactive' ? 'FeinwerkUptimeMonitor_UiSentinelInactive' : 'FeinwerkUptimeMonitor_UiSentinelMissing';
    },
    /** Administration > Plugins, where an old Sentinel gets its update */
    pluginsUrl() {
      return `?${external_CoreHome_["MatomoUrl"].stringify({
        module: 'CorePluginsAdmin',
        action: 'plugins'
      })}`;
    },
    /** Feinwerk Sentinel's store page in the page language (German or English) */
    sentinelUrl() {
      const lang = (this.config.language || '').startsWith('de') ? 'de' : 'en';
      return `https://plugins.feinwerk.io/${lang}/plugins/FeinwerkSentinel?mtm_campaign=plugin-link&mtm_source=FeinwerkUptimeMonitor`;
    },
    /** the certificate column only where some website has one (no column of empty cells) */
    hasCerts() {
      return this.rows.some(r => r.certificateDaysLeft !== null);
    },
    settingsUrl() {
      return `?${external_CoreHome_["MatomoUrl"].stringify({
        module: 'CoreAdminHome',
        action: 'generalSettings'
      })}#/FeinwerkUptimeMonitor`;
    }
  },
  watch: {
    /**
     * a row takes the focus with it, as that of a changed address: where it is folded away as one
     * that cannot be checked, on to the line that names it then; where it only moves, back to the
     * same button. Called before the table changes
     */
    visibleRows() {
      const had = document.activeElement;
      const row = had === null || had === void 0 ? void 0 : had.closest('tr, .fwum-admin__list > li');
      if (!had || !row || !this.$el.contains(row)) {
        return;
      }
      this.$nextTick(() => {
        const goesTo = row.isConnected ? had : this.$refs.folded;
        if (goesTo && document.activeElement === document.body) {
          goesTo.focus();
        }
      });
    },
    /** the same for a row of "Checks and alerts" that moves as it becomes a warning, or none */
    statusRows() {
      const had = document.activeElement;
      if (!had || !this.$el.contains(had.closest('.fwum-checks'))) {
        return;
      }
      this.$nextTick(() => {
        if (had.isConnected && document.activeElement === document.body) {
          had.focus({
            preventScroll: true
          });
        }
      });
    }
  },
  mounted() {
    this.start();
    this.timer = window.setInterval(() => {
      this.tick = Date.now();
    }, 60000);
    if (this.$el instanceof HTMLElement) {
      this.resize = observeNarrow(this.$el, narrow => {
        this.narrow = narrow;
      });
    }
  },
  beforeUnmount() {
    this.left = true;
    window.clearInterval(this.timer);
    if (this.resize) {
      this.resize.disconnect();
    }
  },
  methods: {
    translate: external_CoreHome_["translate"],
    /**
     * the cron hint of Visitors > Uptime leads here: to the row and with the focus on it, once the
     * list above it has loaded (it moves the row several screens down)
     */
    toCronRow() {
      // a list, as the row stands in a loop
      const [row] = this.$refs.cron || [];
      if (row && window.location.hash === CRON_HASH) {
        row.unfold();
        this.$nextTick(() => {
          row.$el.scrollIntoView({
            block: 'center'
          });
          row.$el.focus({
            preventScroll: true
          });
        });
      }
    },
    /**
     * "Use the setting again" under the setting "Tracker address" leads here: the check targets at
     * that address's reset question, as the Matomo row's own button opens them, while it is still
     * set by hand. The hash goes once read, so neither a reload after Cancel or closing nor a
     * bookmark opens the question again (replaceState: no new history entry, no hashchange); it
     * stays when the overview could not be loaded, so a reload still leads there
     */
    toReset() {
      const kind = resetKindOf(window.location.hash);
      if (!kind || this.failed) {
        return;
      }
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
      }
      const row = this.rows.find(r => r.idSite === 0);
      if (row && (row.trackerSetByHand || []).includes(kind)) {
        this.openReset(row, kind);
      }
    },
    /**
     * The first load, and "Try again" after it failed: once the overview is there, what a link to
     * this page asked for (the cron row, a reset question) and the first check of a Matomo that
     * never ran one; not in load(), which also runs after the panel closes and after each check
     */
    start(focus = false) {
      this.load(() => {
        this.toCronRow();
        this.toReset();
        this.firstCheck();
        if (focus) {
          this.focusPencil(0, true);
        }
      });
    },
    /**
     * "Try again" after a load that failed, or while one takes long: that one still counts. The
     * button goes once the overview is there: its focus to Matomo's pencil, the page stays where
     * it was scrolled to meanwhile
     */
    retry() {
      // nothing waits for a request once more that may be lost
      api.askAnew();
      this.start(true);
    },
    /**
     * The first check by itself, once per browser page: Matomo (its run also finds every website's
     * addresses), then the first websites that still wait, one after the other, the overview anew
     * after each. Leaving the page ends it; so does a refusal (another run going, once a minute), a
     * failure or no answer: no more of it then, the page says what it says without it.
     */
    firstCheck() {
      if (!this.loaded || this.failed || this.config.internetOff || !overviewNeverChecked(this.rows) || firstCheckAsked(0)) {
        return Promise.resolve();
      }
      this.firstState = 'running';
      const check = idSite => {
        const row = this.rows.find(r => r.idSite === idSite);
        if (this.left) {
          return Promise.resolve(false);
        }
        if (firstCheckAsked(idSite) || row && idSite > 0 && !rowNeverChecked(row)) {
          // it has results by now: its own admin opened its page meanwhile
          return Promise.resolve(true);
        }
        this.firstNow = idSite;
        return askFirstCheck(idSite).then(ran => !ran || this.left ? false : this.load().then(there => there && !this.left));
      };
      return check(0).then(ran => {
        if (!ran) {
          return false;
        }
        const waiting = this.sorted.filter(row => row.idSite > 0 && rowNeverChecked(row)).map(row => row.idSite);
        this.firstMore = waiting.length > FIRST_WEBSITES;
        return waiting.slice(0, FIRST_WEBSITES).reduce((before, idSite) => before.then(next => next ? check(idSite) : false), Promise.resolve(true));
      }).catch(() => false).then(done => {
        this.firstNow = null;
        this.firstState = done ? 'done' : '';
        // refused or without an answer: what is there by now
        return done || this.left ? undefined : this.load().then(() => undefined);
      });
    },
    /**
     * Loads the overview; resolves with whether it came within a minute. A later one counts as
     * well, whenever it comes; until then the page says that it takes long (slow) and keeps what it
     * shows. then: once it is there, or failed, and drawn.
     */
    load(then = null) {
      this.loads += 1;
      const run = this.loads;
      this.loading = true;
      this.slow = false;
      const data = api.overview().then(rows => {
        if (run < this.shown) {
          // the overview of a newer load is there already
          return true;
        }
        this.shown = run;
        this.rows = rows;
        this.loaded = true;
        this.failed = false;
        this.failedText = '';
        this.slow = false;
        this.loading = false;
        this.tick = Date.now();
        if (this.hostTold && run >= this.hostTold.from) {
          this.showHostChecked(this.hostTold.why);
        }
        if (then) {
          this.$nextTick(then);
        }
        return true;
      }, e => {
        // nothing over the overview of a newer load, or of an older one that came meanwhile
        if (run === this.loads && this.loading) {
          const inPage = this.$el.contains(document.activeElement);
          this.failed = true;
          this.failedText = apiMessage(e);
          this.slow = false;
          this.loading = false;
          if (then) {
            this.$nextTick(then);
          }
          if (inPage) {
            this.$nextTick(this.focusRetry);
          }
        }
        return false;
      });
      return withinLimit(data).catch(() => {
        // not while an older load brought the overview meanwhile
        this.slow = this.loading && run === this.loads;
        return false;
      });
    },
    /** the list has gone with the button that had the focus: on to "Try again" in its place */
    focusRetry() {
      const button = this.$refs.retry;
      if (button && (!document.activeElement || document.activeElement === document.body)) {
        button.focus();
      }
    },
    /** in the row's timezone (Matomo itself: UTC), named; a fixed offset names itself */
    when(iso, timezone) {
      const text = dateTime(iso, this.config.language, timezone || '');
      return zoneOf(timezone || '').name ? withNote(text, timezone) : text;
    },
    since(iso) {
      return ago(iso, this.config.language, this.tick);
    },
    openPanel(row) {
      this.clearNotes();
      this.panelName = row.name;
      this.panelRemove = '';
      this.panelSite = row.idSite;
    },
    /** the button's name with its address's kind: two of them are told apart */
    useAgainLabel(kind) {
      return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiUseSettingAgainFor', Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiKind_${kind}`));
    },
    /** "Use the setting again": the panel at that address's reset question */
    openReset(row, kind) {
      this.panelName = row.name;
      this.panelRemove = kind;
      this.panelSite = row.idSite;
    },
    /**
     * UiAdminSetByHand: the address's kind and the setting's name around it (%2$s ... %3$s),
     * linked to the settings
     */
    byHandFacts(kind) {
      const [before, rest = ''] = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiAdminSetByHand', Object(external_CoreHome_["translate"])(`FeinwerkUptimeMonitor_UiKind_${kind}`), '\u0001', '\u0002').split('\u0001');
      const [link, after = ''] = rest.split('\u0002');
      return {
        before,
        link,
        after
      };
    },
    /**
     * the same rule as the cards of the uptime page (format.ts sidedStatusOf): a one-sided failure
     * names its side (only from the Matomo server: amber); not checkable from either side (the
     * outside says so too): both named, as the page's answer line does
     */
    status(row) {
      if (row.idSite === this.firstNow && rowNeverChecked(row)) {
        // its first check runs now
        return {
          outcome: 'none',
          text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiChecking')
        };
      }
      const state = sidedStatusOf({
        total: row.targets,
        off: row.off,
        up: row.up,
        down: row.down,
        stale: row.stale,
        notCheckable: row.notCheckable
      }, this.outside ? row.downFromServerOnly || 0 : 0, this.outside ? row.downFromOutsideOnly || 0 : 0, this.outside);
      return state.outcome === 'not_checkable' && this.outside && this.eitherSide(row) ? {
        outcome: state.outcome,
        text: Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiNotCheckableEither')
      } : state;
    },
    /** the outside cannot check any of the row's addresses that this server cannot check */
    eitherSide(row) {
      return row.notCheckable > 0 && (row.notCheckableOutside || 0) >= row.notCheckable;
    },
    certText(days) {
      if (days === null) {
        // no https address, or its certificate not read yet
        return '';
      }
      if (days < 0) {
        return Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCertificateExpired');
      }
      return keepUnits(days === 1 ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCertificateDay') : Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCertificateDays', String(days)));
    },
    /** the soonest certificate's level (API certificateLevel) as a class: is-warning ... */
    certClass(row) {
      return row.certificateLevel ? `is-${row.certificateLevel}` : '';
    },
    pageUrl: uptimePageToday,
    /**
     * later: closed while a change was being saved, so the page waits for its answer; the panel may
     * be open again by then
     */
    onPanelClose(outcome, later) {
      const idSite = this.panelSite;
      const reset = this.panelRemove !== '';
      this.panelSite = null;
      this.panelRemove = '';
      if (later) {
        later.then(after => this.afterPanel(idSite, reset, after));
      } else {
        this.afterPanel(idSite, reset, outcome);
      }
    },
    /** a changed or added address is checked at once, as on Visitors > Uptime */
    afterPanel(idSite, reset, [changed, addressChanged]) {
      // opened at a reset question: the overview again in any case (another tab may have
      // reset it)
      if (!changed && !reset) {
        return;
      }
      const check = addressChanged && idSite !== null && !this.config.internetOff ? this.checkAddress(idSite) : Promise.resolve(false);
      // the overview again once the check has run
      this.load().then(() => {
        if (reset && idSite !== null) {
          this.$nextTick(() => this.focusPencil(idSite));
        }
        return check;
      }).then(ran => ran ? this.load() : undefined);
    },
    /**
     * The check after a change of an address; resolves with whether there are new results. Nobody
     * asked for it but the button that saved the address: when it is refused (once a minute,
     * another run going) or its answer does not come, a calm line says when the address is checked
     */
    checkAddress(idSite) {
      this.clearNotes();
      this.addressChecks += 1;
      const run = this.addressChecks;
      const check = api.checkNow(idSite);
      return withinLimit(check).then(({
        locked
      }) => !locked, e => {
        if (e === NO_ANSWER) {
          // a slow one after all: its results count whenever they come
          check.then(({
            locked
          }) => {
            if (!locked) {
              if (run === this.addressChecks) {
                this.savedSite = null;
              }
              this.load();
            }
          }, () => undefined);
        }
        return false;
      }).then(ran => {
        // the sentence of a newer one stays
        if (!ran && run === this.addressChecks) {
          this.savedSite = idSite;
        }
        return ran;
      });
    },
    /** what the last click brought is old with the next one */
    clearNotes() {
      this.note = '';
      this.savedSite = null;
      this.heard = '';
      this.hostNote = '';
      this.hostTold = null;
    },
    /**
     * The login host was saved and the interface checked at once: the overview anew; the question
     * is gone, its focus goes to Matomo's pencil. While another run was going the next one checks
     * it: the line in Matomo's row says so (pendingHost), else a note
     */
    onLoginHostSaved(locked) {
      this.clearNotes();
      this.load().then(() => {
        const saved = locked ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostSaved') : '';
        this.note = this.pendingHost ? '' : saved;
        this.heard = this.pendingHost ? saved : '';
        return this.$nextTick();
      }).then(() => this.focusPencil(0));
    },
    /**
     * "Check now" at the login host the settings name: Matomo's own addresses, then the overview
     * anew, whatever the answer was: another run may have used the host meanwhile. Only while the
     * line is still there does it say why nothing was checked; else its focus goes to the pencil
     */
    checkLoginHost() {
      // aria-disabled keeps the focus on the button
      if (this.checkingHost) {
        return;
      }
      this.clearNotes();
      this.checkingHost = true;
      this.heard = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiChecking');
      this.hostChecks += 1;
      const run = this.hostChecks;
      const check = api.checkNow(0);
      let why = '';
      let lost = false;
      withinLimit(check).then(answer => {
        why = answer.locked ? Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiCheckBusy') : '';
      }, e => {
        why = errorText(e);
        lost = e === NO_ANSWER;
        if (lost) {
          // a slow one after all: its result counts whenever it comes
          check.then(({
            locked
          }) => locked ? undefined : this.lateCheck(run), () => undefined);
        }
      }).then(() => this.loadHostChecked(why, lost)).then(() => {
        this.checkingHost = false;
      });
    },
    /** answered after the screen no longer waited for it: its result, not the reason */
    lateCheck(run) {
      if (run === this.hostChecks) {
        this.hostNote = '';
        this.loadHostChecked('', false);
      } else {
        // a newer one says it itself
        this.load();
      }
    },
    /**
     * The overview after that check, which says what it brought (showHostChecked), whenever it
     * comes. Until then the old one stands there: nothing about its time, only why nothing was
     * checked. Where the answer to the check was lost nobody knows whether it ran, and the line
     * above the websites says that the data are not there yet
     */
    loadHostChecked(why, lost) {
      const loaded = this.load();
      const told = {
        from: this.loads,
        why
      };
      this.hostTold = told;
      return loaded.then(there => {
        var _this$hostTold;
        if (!there && ((_this$hostTold = this.hostTold) === null || _this$hostTold === void 0 ? void 0 : _this$hostTold.from) === told.from) {
          this.hostNote = lost ? '' : why;
          this.heard = '';
        }
      });
    },
    /** why: nothing was checked, as far as the screen knows; '' or without the line: it was */
    showHostChecked(why) {
      this.hostTold = null;
      this.hostNote = this.pendingHost ? why : '';
      this.heard = this.hostNote ? '' : this.matomoChecked;
      this.$nextTick(() => this.focusPencil(0, true));
    },
    /**
     * The answer to that click was lost: Matomo's own status tells whether the host was saved all
     * the same, and whether the next check uses it
     */
    afterLostHost(host) {
      return withinLimit(api.statusQuietly(0)).then(status => {
        if (status.suggestedLoginHost === host) {
          return false;
        }
        this.onLoginHostSaved(!!status.loginHostPending);
        return true;
      }, () => null);
    },
    /**
     * that outage counts as reachable now (Visitors > Uptime shows it); its button is gone. A late
     * answer and the outages asked for meanwhile may both say so, the second one without the line
     */
    onLoginOutageCleared(idIncident) {
      this.clearNotes();
      this.note = Object(external_CoreHome_["translate"])('FeinwerkUptimeMonitor_UiLoginHostOutageCleared');
      this.clearedOutage = idIncident;
      this.$nextTick(() => this.focusPencil(0));
    },
    /** the answer to that click was lost: the outages of the last two days tell */
    afterLostClear(idIncident) {
      return withinLimit(api.recentIncidents(0)).then(outages => {
        const counted = outages.some(i => i.idIncident === idIncident && i.type === 'cleared');
        if (counted) {
          this.onLoginOutageCleared(idIncident);
        }
        return counted;
      }, () => null);
    },
    /**
     * After a reset the line with "Use the setting again" is gone, and the focus with it: it goes
     * to the row's pencil, the one shown in this layout
     */
    focusPencil(idSite, stay = false) {
      const active = document.activeElement;
      if (active && active !== document.body && active.isConnected) {
        return;
      }
      const pencil = Array.from(this.$el.querySelectorAll(`[data-fwum-pencil="${idSite}"]`)).find(button => button.offsetParent !== null);
      if (pencil) {
        pencil.focus({
          preventScroll: stay
        });
      }
    }
  }
}));
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/AdminPage.vue?vue&type=script&lang=ts
 
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/AdminPage.vue



AdminPagevue_type_script_lang_ts.render = AdminPagevue_type_template_id_421146d6_render

/* harmony default export */ var AdminPage = (AdminPagevue_type_script_lang_ts);
// CONCATENATED MODULE: ./plugins/FeinwerkUptimeMonitor/vue/src/index.ts
/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */


// CONCATENATED MODULE: ./node_modules/@vue/cli-service/lib/commands/build/entry-lib-no-default.js




/***/ })

/******/ });
});
//# sourceMappingURL=FeinwerkUptimeMonitor.umd.js.map