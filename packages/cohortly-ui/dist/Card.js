function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
const tints = {
  none: 'var(--canvas)',
  teal: 'var(--card-tint-teal)',
  peach: 'var(--card-tint-peach)',
  rose: 'var(--card-tint-rose)',
  mint: 'var(--card-tint-mint)',
  lavender: 'var(--card-tint-lavender)',
  sky: 'var(--card-tint-sky)',
  yellow: 'var(--card-tint-yellow)',
  yellowBold: 'var(--card-tint-yellow-bold)',
  cream: 'var(--card-tint-cream)',
  gray: 'var(--card-tint-gray)'
};
const pads = {
  base: 'var(--space-xl)',
  feature: 'var(--space-xxl)',
  template: 'var(--space-lg)'
};
export function Card({
  variant = 'base',
  tint = 'none',
  elevation = 0,
  eyebrow,
  title,
  body,
  footer,
  children,
  style = {},
  ...rest
}) {
  const tinted = tint !== 'none';
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      background: tints[tint] || tints.none,
      color: tinted ? 'var(--charcoal)' : 'var(--ink)',
      border: tinted ? 'none' : '1px solid var(--hairline)',
      borderRadius: 'var(--radius-card)',
      padding: pads[variant] || pads.base,
      boxShadow: elevation === 0 ? 'none' : `var(--elevation-${elevation})`,
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), eyebrow && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-micro-upper-size)',
      fontWeight: 'var(--weight-semibold)',
      letterSpacing: 'var(--text-micro-upper-ls)',
      textTransform: 'uppercase',
      color: 'var(--steel)',
      marginBottom: 'var(--space-sm)'
    }
  }, eyebrow), title && /*#__PURE__*/React.createElement("h3", {
    style: {
      fontSize: 'var(--text-h4-size)',
      lineHeight: 'var(--text-h4-lh)',
      fontWeight: 'var(--weight-semibold)',
      color: 'inherit',
      margin: 0
    }
  }, title), body && /*#__PURE__*/React.createElement("p", {
    style: {
      marginTop: 'var(--space-sm)',
      fontSize: 'var(--text-body-size)',
      lineHeight: 'var(--text-body-lh)',
      color: tinted ? 'var(--charcoal)' : 'var(--slate)'
    }
  }, body), children, footer && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'var(--space-lg)'
    }
  }, footer));
}
