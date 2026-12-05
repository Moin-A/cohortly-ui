function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
const DOT_COLORS = ['var(--brand-pink)', 'var(--brand-yellow)', 'var(--brand-green)', 'var(--brand-teal)', 'var(--brand-orange)', 'var(--brand-purple-300)'];
const DOTS = [[6, 18], [14, 72], [22, 34], [9, 88], [30, 8], [38, 94], [52, 4], [64, 90], [72, 14], [80, 78], [44, 24], [58, 68]];
export function HeroBand({
  eyebrow,
  title,
  subtitle,
  actions,
  decoration = true,
  align = 'center',
  tone = 'navy',
  children,
  style = {},
  ...rest
}) {
  const bg = tone === 'navy' ? 'var(--brand-navy)' : tone === 'navyDeep' ? 'var(--brand-navy-deep)' : 'var(--canvas)';
  const dark = tone !== 'light';
  return /*#__PURE__*/React.createElement("section", _extends({
    style: {
      position: 'relative',
      overflow: 'hidden',
      background: bg,
      color: dark ? 'var(--on-dark)' : 'var(--ink)',
      padding: 'var(--space-hero) var(--container-gutter) var(--space-section)',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), decoration && dark && /*#__PURE__*/React.createElement("div", {
    "aria-hidden": "true",
    style: {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none'
    }
  }, DOTS.map(([t, l], i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      position: 'absolute',
      top: `${t}%`,
      left: `${l}%`,
      width: i % 3 === 0 ? 10 : 6,
      height: i % 3 === 0 ? 10 : 6,
      borderRadius: '50%',
      background: DOT_COLORS[i % DOT_COLORS.length],
      opacity: 0.85
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      maxWidth: 'var(--container-max)',
      margin: '0 auto',
      textAlign: align
    }
  }, eyebrow && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-micro-upper-size)',
      letterSpacing: 'var(--text-micro-upper-ls)',
      textTransform: 'uppercase',
      fontWeight: 'var(--weight-semibold)',
      color: dark ? 'var(--on-dark-muted)' : 'var(--steel)',
      marginBottom: 'var(--space-md)'
    }
  }, eyebrow), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontSize: 'clamp(36px, 6vw, var(--text-hero-size))',
      lineHeight: 'var(--text-hero-lh)',
      letterSpacing: 'var(--text-hero-ls)',
      fontWeight: 'var(--weight-semibold)',
      color: 'inherit',
      margin: 0,
      maxWidth: align === 'center' ? 900 : 760,
      marginLeft: align === 'center' ? 'auto' : 0,
      marginRight: align === 'center' ? 'auto' : 0,
      textWrap: 'balance'
    }
  }, title), subtitle && /*#__PURE__*/React.createElement("p", {
    style: {
      marginTop: 'var(--space-lg)',
      fontSize: 'var(--text-subtitle-size)',
      lineHeight: 'var(--text-subtitle-lh)',
      color: dark ? 'var(--on-dark-muted)' : 'var(--slate)',
      maxWidth: 560,
      marginLeft: align === 'center' ? 'auto' : 0,
      marginRight: align === 'center' ? 'auto' : 0
    }
  }, subtitle), actions && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-sm)',
      marginTop: 'var(--space-xxl)',
      justifyContent: align === 'center' ? 'center' : 'flex-start',
      flexWrap: 'wrap'
    }
  }, actions), children && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'var(--space-xxxl)'
    }
  }, children)));
}
