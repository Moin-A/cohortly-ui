function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
const tones = {
  teal: {
    background: 'var(--teal)',
    color: 'var(--ink)'
  },
  pink: {
    background: 'var(--brand-pink)',
    color: 'var(--ink)'
  },
  orange: {
    background: 'var(--brand-orange)',
    color: 'var(--on-dark)'
  },
  green: {
    background: 'var(--brand-green)',
    color: 'var(--on-dark)'
  },
  navy: {
    background: 'var(--brand-navy)',
    color: 'var(--on-dark)'
  }
};
export function Badge({
  tone = 'teal',
  children,
  style = {},
  ...rest
}) {
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      whiteSpace: 'nowrap',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-caption-size)',
      fontWeight: 'var(--weight-semibold)',
      lineHeight: 'var(--text-caption-lh)',
      borderRadius: 'var(--radius-full)',
      padding: '4px 10px',
      ...(tones[tone] || tones.teal),
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", null, children));
}
