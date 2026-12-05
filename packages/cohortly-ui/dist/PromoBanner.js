function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { Icon } from './Icon.js';
export function PromoBanner({
  children,
  linkLabel,
  href = '#',
  onDismiss,
  style = {},
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--space-xs)',
      background: 'var(--surface)',
      color: 'var(--ink)',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-body-sm-size)',
      fontWeight: 'var(--weight-medium)',
      lineHeight: 'var(--text-body-sm-lh)',
      padding: 'var(--space-sm) var(--space-md)',
      position: 'relative',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", null, children), linkLabel && /*#__PURE__*/React.createElement("a", {
    href: href,
    style: {
      color: 'var(--link-blue)',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4
    }
  }, linkLabel, /*#__PURE__*/React.createElement(Icon, {
    name: "arrow-right",
    size: 14
  })), onDismiss && /*#__PURE__*/React.createElement("button", {
    onClick: onDismiss,
    "aria-label": "Dismiss",
    style: {
      position: 'absolute',
      right: 'var(--space-md)',
      background: 'none',
      border: 0,
      cursor: 'pointer',
      color: 'var(--steel)',
      display: 'flex'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 16
  })));
}
