function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
export function MockupFrame({
  label,
  chrome = true,
  elevation = 3,
  children,
  style = {},
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      background: 'var(--canvas)',
      border: '1px solid var(--hairline)',
      borderRadius: 'var(--radius-card)',
      boxShadow: `var(--elevation-${elevation})`,
      overflow: 'hidden',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), chrome && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-xs)',
      padding: '10px var(--space-md)',
      borderBottom: '1px solid var(--hairline-soft)',
      background: 'var(--surface-soft)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: 'var(--hairline-strong)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: 'var(--hairline-strong)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 10,
      height: 10,
      borderRadius: '50%',
      background: 'var(--hairline-strong)'
    }
  }), label && /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'var(--space-xs)',
      fontSize: 'var(--text-micro-size)',
      color: 'var(--steel)'
    }
  }, label)), children);
}
