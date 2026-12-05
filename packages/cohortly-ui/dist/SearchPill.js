function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { Icon } from './Icon.js';
export function SearchPill({
  placeholder = 'Search',
  value,
  onChange,
  shortcut,
  style = {},
  ...rest
}) {
  const [focused, setFocused] = React.useState(false);
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-xs)',
      height: 'var(--control-height)',
      padding: 'var(--space-sm) var(--space-md)',
      background: 'var(--surface)',
      border: `${focused ? 2 : 1}px solid ${focused ? 'var(--primary)' : 'var(--hairline)'}`,
      borderRadius: 'var(--radius-md)',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement(Icon, {
    name: "search",
    size: 16,
    color: "var(--steel)"
  }), /*#__PURE__*/React.createElement("input", {
    value: value,
    onChange: onChange,
    placeholder: placeholder,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    style: {
      flex: 1,
      minWidth: 0,
      border: 0,
      background: 'transparent',
      outline: 'none',
      fontFamily: 'inherit',
      fontSize: 'var(--text-body-size)',
      color: 'var(--ink)'
    }
  }), shortcut && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-micro-size)',
      color: 'var(--steel)',
      border: '1px solid var(--hairline-strong)',
      borderRadius: 'var(--radius-xs)',
      padding: '1px 5px'
    }
  }, shortcut));
}
