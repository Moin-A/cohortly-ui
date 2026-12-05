function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
export function TestimonialCard({
  quote,
  name,
  role,
  company,
  logoText,
  tint = 'none',
  style = {},
  ...rest
}) {
  const tints = {
    none: 'var(--canvas)',
    cream: 'var(--card-tint-cream)',
    sky: 'var(--card-tint-sky)',
    gray: 'var(--card-tint-gray)'
  };
  const tinted = tint !== 'none';
  return /*#__PURE__*/React.createElement("figure", _extends({
    style: {
      margin: 0,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 'var(--space-xl)',
      background: tints[tint],
      border: tinted ? 'none' : '1px solid var(--hairline)',
      borderRadius: 'var(--radius-card)',
      padding: 'var(--space-xxl)',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), logoText && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-body-size)',
      fontWeight: 'var(--weight-semibold)',
      color: 'var(--steel)'
    }
  }, logoText), /*#__PURE__*/React.createElement("blockquote", {
    style: {
      margin: 0,
      fontSize: 'var(--text-h4-size)',
      lineHeight: 'var(--text-h4-lh)',
      fontWeight: 'var(--weight-semibold)',
      color: 'var(--ink)',
      textWrap: 'pretty'
    }
  }, quote), /*#__PURE__*/React.createElement("figcaption", {
    style: {
      fontSize: 'var(--text-body-sm-size)',
      lineHeight: 'var(--text-body-sm-lh)',
      color: 'var(--slate)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 'var(--weight-medium)',
      color: 'var(--charcoal)'
    }
  }, name), /*#__PURE__*/React.createElement("div", null, [role, company].filter(Boolean).join(', '))));
}
