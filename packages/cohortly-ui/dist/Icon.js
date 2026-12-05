function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { icons } from 'lucide-react';
function toPascal(name) {
  return String(name).split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1)).join('');
}
export function Icon({
  name = 'check',
  size = 20,
  color = 'currentColor',
  strokeWidth = 2,
  style = {},
  ...rest
}) {
  const Glyph = icons[toPascal(name)];
  if (!Glyph) {
    if (typeof console !== 'undefined') console.warn('[cohortly-ui] Unknown Lucide icon: ' + name);
    return /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        display: 'inline-block',
        width: size,
        height: size,
        flex: '0 0 auto',
        ...style
      }
    });
  }
  return /*#__PURE__*/React.createElement(Glyph, _extends({
    "aria-label": name,
    role: "img",
    size: size,
    color: color,
    strokeWidth: strokeWidth,
    style: {
      display: 'block',
      flex: '0 0 auto',
      ...style
    }
  }, rest));
}
