function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { Icon } from './Icon.js';
import { Badge } from './Badge.js';
import { Button } from './Button.js';
export function PricingCard({
  name,
  price,
  period = '/ seat / month',
  description,
  features = [],
  ctaLabel = 'Get started',
  ctaVariant,
  featured = false,
  badgeLabel = 'Most popular',
  onCta,
  style = {},
  ...rest
}) {
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: 'flex',
      flexDirection: 'column',
      background: featured ? 'var(--surface)' : 'var(--canvas)',
      border: featured ? '2px solid var(--primary)' : '1px solid var(--hairline)',
      borderRadius: 'var(--radius-card)',
      padding: 'var(--space-xxl)',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-xs)',
      minHeight: 26
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-h5-size)',
      fontWeight: 'var(--weight-semibold)',
      color: 'var(--ink)'
    }
  }, name), featured && /*#__PURE__*/React.createElement(Badge, {
    tone: "teal"
  }, badgeLabel)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 6,
      marginTop: 'var(--space-md)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-h2-size)',
      lineHeight: 1,
      letterSpacing: 'var(--text-h2-ls)',
      fontWeight: 'var(--weight-semibold)',
      color: 'var(--ink)'
    }
  }, price), period && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-body-sm-size)',
      color: 'var(--steel)'
    }
  }, period)), description && /*#__PURE__*/React.createElement("p", {
    style: {
      marginTop: 'var(--space-sm)',
      fontSize: 'var(--text-body-sm-size)',
      lineHeight: 'var(--text-body-sm-lh)',
      color: 'var(--slate)'
    }
  }, description), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'var(--space-xl)'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: ctaVariant || (featured ? 'primary' : 'secondary'),
    onClick: onCta,
    style: {
      width: '100%'
    }
  }, ctaLabel)), features.length > 0 && /*#__PURE__*/React.createElement("ul", {
    style: {
      listStyle: 'none',
      margin: 'var(--space-xl) 0 0',
      padding: 0,
      display: 'grid',
      gap: 'var(--space-sm)'
    }
  }, features.map(t => /*#__PURE__*/React.createElement("li", {
    key: t,
    style: {
      display: 'flex',
      gap: 'var(--space-xs)',
      fontSize: 'var(--text-body-sm-size)',
      lineHeight: 'var(--text-body-sm-lh)',
      color: 'var(--charcoal)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 16,
    color: "var(--semantic-success)",
    style: {
      marginTop: 3
    }
  }), /*#__PURE__*/React.createElement("span", null, t)))));
}
