function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
const tones = {
  teal: {
    background: 'var(--card-tint-teal)',
    color: 'var(--teal-deep)'
  },
  blue: {
    background: 'var(--card-tint-sky)',
    color: 'var(--link-blue-pressed)'
  },
  purple: {
    background: 'var(--card-tint-lavender)',
    color: 'var(--brand-purple-800)'
  },
  orange: {
    background: 'var(--card-tint-peach)',
    color: 'var(--brand-orange-deep)'
  },
  green: {
    background: 'var(--card-tint-mint)',
    color: 'var(--brand-green)'
  },
  gray: {
    background: 'var(--card-tint-gray)',
    color: 'var(--slate)'
  }
};
export function Tag({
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
      borderRadius: 'var(--radius-sm)',
      padding: '2px 8px',
      ...(tones[tone] || tones.teal),
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", null, children));
}
