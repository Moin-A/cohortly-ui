function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
export function StatRow({
  title,
  stats = [],
  style = {},
  ...rest
}) {
  return /*#__PURE__*/React.createElement("section", _extends({
    style: {
      background: 'var(--surface)',
      borderRadius: 'var(--radius-card)',
      padding: 'var(--space-section-sm)',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), title && /*#__PURE__*/React.createElement("h2", {
    style: {
      fontSize: 'var(--text-h2-size)',
      lineHeight: 'var(--text-h2-lh)',
      letterSpacing: 'var(--text-h2-ls)',
      fontWeight: 'var(--weight-semibold)',
      margin: 0,
      marginBottom: 'var(--space-xxl)'
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: `repeat(${Math.max(stats.length, 1)}, minmax(0,1fr))`,
      gap: 'var(--space-xxl)'
    }
  }, stats.map(s => /*#__PURE__*/React.createElement("div", {
    key: s.label
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-display-size)',
      lineHeight: 1,
      letterSpacing: 'var(--text-display-ls)',
      fontWeight: 'var(--weight-semibold)',
      color: s.color || 'var(--ink)'
    }
  }, s.value), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'var(--space-sm)',
      fontSize: 'var(--text-body-sm-size)',
      lineHeight: 'var(--text-body-sm-lh)',
      color: 'var(--slate)'
    }
  }, s.label), typeof s.bar === 'number' && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'var(--space-md)',
      height: 6,
      borderRadius: 'var(--radius-full)',
      background: 'var(--hairline)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: `${Math.min(Math.max(s.bar, 0), 100)}%`,
      height: '100%',
      borderRadius: 'var(--radius-full)',
      background: s.color || 'var(--primary)'
    }
  }))))));
}
