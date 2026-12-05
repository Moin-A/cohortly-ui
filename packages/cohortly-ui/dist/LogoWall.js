function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
export function LogoWall({
  caption,
  names = [],
  columns,
  style = {},
  ...rest
}) {
  return /*#__PURE__*/React.createElement("section", _extends({
    style: {
      fontFamily: 'var(--font-sans)',
      textAlign: 'center',
      ...style
    }
  }, rest), caption && /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-body-sm-size)',
      fontWeight: 'var(--weight-medium)',
      color: 'var(--steel)',
      marginBottom: 'var(--space-xl)'
    }
  }, caption), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: `repeat(${columns || Math.min(names.length, 6)}, minmax(0,1fr))`,
      alignItems: 'center',
      gap: 'var(--space-md)'
    }
  }, names.map(n => /*#__PURE__*/React.createElement("div", {
    key: n,
    style: {
      padding: 'var(--space-lg)',
      color: 'var(--steel)',
      fontSize: 'var(--text-body-size)',
      fontWeight: 'var(--weight-medium)'
    }
  }, n))));
}
