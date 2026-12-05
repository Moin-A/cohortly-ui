function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
export function CtaBanner({
  title,
  body,
  actions,
  align = 'center',
  tint = 'surface',
  style = {},
  ...rest
}) {
  const bg = {
    surface: 'var(--surface)',
    navy: 'var(--brand-navy)',
    yellowBold: 'var(--card-tint-yellow-bold)'
  }[tint];
  const dark = tint === 'navy';
  return /*#__PURE__*/React.createElement("section", _extends({
    style: {
      background: bg,
      color: dark ? 'var(--on-dark)' : 'var(--ink)',
      borderRadius: 'var(--radius-card)',
      padding: 'var(--space-section)',
      textAlign: align,
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontSize: 'var(--text-h1-size)',
      lineHeight: 'var(--text-h1-lh)',
      letterSpacing: 'var(--text-h1-ls)',
      fontWeight: 'var(--weight-semibold)',
      color: 'inherit',
      margin: 0,
      textWrap: 'balance'
    }
  }, title), body && /*#__PURE__*/React.createElement("p", {
    style: {
      marginTop: 'var(--space-md)',
      fontSize: 'var(--text-subtitle-size)',
      lineHeight: 'var(--text-subtitle-lh)',
      color: dark ? 'var(--on-dark-muted)' : 'var(--slate)',
      maxWidth: 560,
      marginLeft: align === 'center' ? 'auto' : 0,
      marginRight: align === 'center' ? 'auto' : 0
    }
  }, body), actions && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-sm)',
      marginTop: 'var(--space-xl)',
      justifyContent: align === 'center' ? 'center' : 'flex-start',
      flexWrap: 'wrap'
    }
  }, actions));
}
