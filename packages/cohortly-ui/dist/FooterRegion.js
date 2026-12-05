function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { Logo } from './Logo.js';
export function FooterRegion({
  logoBase = '',
  columns = [],
  legal,
  style = {},
  ...rest
}) {
  return /*#__PURE__*/React.createElement("footer", _extends({
    style: {
      background: 'var(--canvas)',
      borderTop: '1px solid var(--hairline)',
      color: 'var(--charcoal)',
      padding: 'var(--space-section) var(--space-xxl)',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-body-sm-size)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 'var(--container-max)',
      margin: '0 auto',
      display: 'grid',
      gridTemplateColumns: `180px repeat(${Math.max(columns.length, 1)}, minmax(0,1fr))`,
      gap: 'var(--space-xxl)'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Logo, {
    size: 20,
    base: logoBase
  })), columns.map(c => /*#__PURE__*/React.createElement("div", {
    key: c.title
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-caption-size)',
      fontWeight: 'var(--weight-semibold)',
      color: 'var(--ink)',
      marginBottom: 'var(--space-sm)'
    }
  }, c.title), /*#__PURE__*/React.createElement("ul", {
    style: {
      listStyle: 'none',
      margin: 0,
      padding: 0
    }
  }, (c.links || []).map(l => /*#__PURE__*/React.createElement("li", {
    key: l,
    style: {
      padding: 'var(--space-xxs) 0'
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "#",
    style: {
      color: 'var(--steel)',
      textDecoration: 'none',
      fontSize: 'var(--text-body-sm-size)'
    }
  }, l))))))), legal && /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 'var(--container-max)',
      margin: 'var(--space-xxl) auto 0',
      paddingTop: 'var(--space-lg)',
      borderTop: '1px solid var(--hairline-soft)',
      color: 'var(--steel)',
      fontSize: 'var(--text-caption-size)'
    }
  }, legal));
}
