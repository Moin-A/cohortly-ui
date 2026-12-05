function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
export function LogoMark({
  height = 32,
  style = {},
  ...rest
}) {
  const width = Math.round(height * 48 / 44);
  return /*#__PURE__*/React.createElement("svg", _extends({
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 48 44",
    width: width,
    height: height,
    role: "img",
    "aria-label": "Cohortly",
    style: {
      display: 'block',
      flex: '0 0 auto',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("circle", {
    cx: "13",
    cy: "14",
    r: "7",
    fill: "#9BD9DE"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "34",
    cy: "11",
    r: "9",
    fill: "#2CB4A4"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "23",
    y: "20",
    width: "24",
    height: "21",
    rx: "11",
    fill: "#8DD9D1"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 21Q34 15 40 22Q34 29 25 21Z",
    fill: "#269F96"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "1",
    y: "22",
    width: "24",
    height: "19",
    rx: "10",
    fill: "#2876B8"
  }));
}
export function Logo({
  variant = 'lockup',
  size = 28,
  tagline = false,
  color,
  style = {},
  base,
  ...rest
}) {
  const ink = color || 'var(--navy)';
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: Math.round(size * 0.4),
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement(LogoMark, {
    height: Math.round(size * 1.15)
  }), variant !== 'mark' && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      lineHeight: 1
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: size,
      fontWeight: 'var(--weight-semibold)',
      letterSpacing: '-0.5px',
      color: ink
    }
  }, "Cohortly"), tagline && /*#__PURE__*/React.createElement("span", {
    style: {
      marginTop: Math.round(size * 0.22),
      fontSize: Math.max(11, Math.round(size * 0.32)),
      fontWeight: 'var(--weight-regular)',
      color: color ? 'inherit' : 'var(--steel)',
      opacity: color ? 0.7 : 1
    }
  }, "learn together, at your pace")));
}
