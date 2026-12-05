function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { Icon } from './Icon.js';
function Cell({
  v
}) {
  if (v === true) return /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 16,
    color: "var(--ink)"
  });
  if (v === false || v == null || v === '') return /*#__PURE__*/React.createElement(Icon, {
    name: "minus",
    size: 16,
    color: "var(--muted)"
  });
  return /*#__PURE__*/React.createElement("span", null, v);
}
export function ComparisonTable({
  columns = [],
  groups = [],
  featuredColumn,
  style = {},
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      background: 'var(--canvas)',
      border: '1px solid var(--hairline)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-body-sm-size)',
      color: 'var(--ink)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("table", {
    style: {
      width: '100%',
      borderCollapse: 'collapse'
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      textAlign: 'left',
      padding: 'var(--space-md) var(--space-lg)',
      fontSize: 'var(--text-caption-size)',
      fontWeight: 'var(--weight-semibold)',
      color: 'var(--steel)',
      borderBottom: '1px solid var(--hairline)'
    }
  }), columns.map(c => /*#__PURE__*/React.createElement("th", {
    key: c,
    style: {
      textAlign: 'left',
      padding: 'var(--space-md) var(--space-lg)',
      fontSize: 'var(--text-body-sm-size)',
      fontWeight: 'var(--weight-semibold)',
      color: c === featuredColumn ? 'var(--primary)' : 'var(--ink)',
      borderBottom: '1px solid var(--hairline)',
      whiteSpace: 'nowrap'
    }
  }, c)))), /*#__PURE__*/React.createElement("tbody", null, groups.map(g => /*#__PURE__*/React.createElement(React.Fragment, {
    key: g.title
  }, g.title && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: columns.length + 1,
    style: {
      padding: 'var(--space-md) var(--space-lg)',
      background: 'var(--surface)',
      fontSize: 'var(--text-micro-upper-size)',
      letterSpacing: 'var(--text-micro-upper-ls)',
      textTransform: 'uppercase',
      fontWeight: 'var(--weight-semibold)',
      color: 'var(--steel)'
    }
  }, g.title)), (g.rows || []).map(r => /*#__PURE__*/React.createElement("tr", {
    key: r.label
  }, /*#__PURE__*/React.createElement("td", {
    style: {
      padding: 'var(--space-md) var(--space-lg)',
      borderBottom: '1px solid var(--hairline-soft)',
      color: 'var(--charcoal)'
    }
  }, r.label), r.values.map((v, i) => /*#__PURE__*/React.createElement("td", {
    key: i,
    style: {
      padding: 'var(--space-md) var(--space-lg)',
      borderBottom: '1px solid var(--hairline-soft)',
      color: 'var(--charcoal)'
    }
  }, /*#__PURE__*/React.createElement(Cell, {
    v: v
  }))))))))));
}
