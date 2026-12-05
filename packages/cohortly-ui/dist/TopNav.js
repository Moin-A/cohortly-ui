function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { Button } from './Button.js';
import { Logo } from './Logo.js';
export function TopNav({
  logoBase = '',
  links = [],
  activeLink,
  onNavigate,
  ctaLabel = 'Get started free',
  onCta,
  secondaryLabel = 'Log in',
  onSecondary,
  sticky = true,
  bordered = false,
  style = {},
  ...rest
}) {
  return /*#__PURE__*/React.createElement("header", _extends({
    style: {
      position: sticky ? 'sticky' : 'static',
      top: 0,
      zIndex: 20,
      background: 'var(--surface-page)',
      borderBottom: bordered ? '1px solid var(--hairline)' : '1px solid transparent',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 'var(--container-max)',
      margin: '0 auto',
      height: 'var(--nav-height)',
      padding: '0 var(--container-gutter)',
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-xxxl)'
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "#",
    onClick: e => {
      e.preventDefault();
      onNavigate && onNavigate(links[0]);
    },
    style: {
      display: 'flex',
      alignItems: 'center',
      textDecoration: 'none',
      flex: '0 0 auto'
    }
  }, /*#__PURE__*/React.createElement(Logo, {
    size: 28,
    base: logoBase
  })), /*#__PURE__*/React.createElement("nav", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 'var(--space-xxxl)',
      flex: 1,
      minWidth: 0
    }
  }, links.map(l => /*#__PURE__*/React.createElement("a", {
    key: l,
    href: "#",
    onClick: e => {
      e.preventDefault();
      onNavigate && onNavigate(l);
    },
    style: {
      fontSize: '15px',
      fontWeight: 'var(--weight-medium)',
      color: 'var(--ink)',
      textDecoration: l === activeLink ? 'underline' : 'none',
      textUnderlineOffset: 4,
      whiteSpace: 'nowrap'
    }
  }, l))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-md)',
      flex: '0 0 auto'
    }
  }, secondaryLabel && /*#__PURE__*/React.createElement("a", {
    href: "#",
    onClick: e => {
      e.preventDefault();
      onSecondary && onSecondary();
    },
    style: {
      fontSize: 'var(--text-body-sm-size)',
      fontWeight: 'var(--weight-medium)',
      color: 'var(--charcoal)',
      textDecoration: 'none'
    }
  }, secondaryLabel), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    onClick: onCta
  }, ctaLabel))));
}
