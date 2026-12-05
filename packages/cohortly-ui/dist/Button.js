function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { Icon } from './Icon.js';
const base = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 'var(--space-xs)',
  fontFamily: 'var(--font-sans)',
  fontSize: 'var(--text-button-size)',
  fontWeight: 'var(--weight-medium)',
  lineHeight: 'var(--text-button-lh)',
  border: '1px solid transparent',
  borderRadius: 'var(--radius-button)',
  padding: '12px 26px',
  cursor: 'pointer',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  transition: 'background-color var(--motion-fast) var(--motion-ease), border-color var(--motion-fast) var(--motion-ease), color var(--motion-fast) var(--motion-ease)'
};
const variants = {
  primary: {
    background: 'var(--action-primary-bg)',
    color: 'var(--action-primary-fg)'
  },
  dark: {
    background: 'var(--ink-deep)',
    color: 'var(--on-dark)'
  },
  secondary: {
    background: 'transparent',
    color: 'var(--ink)',
    borderColor: 'var(--hairline-strong)'
  },
  onDark: {
    background: 'var(--on-dark)',
    color: 'var(--ink)'
  },
  secondaryOnDark: {
    background: 'transparent',
    color: 'var(--on-dark)',
    borderColor: 'var(--on-dark-muted)'
  },
  ghost: {
    background: 'transparent',
    color: 'var(--ink)',
    borderRadius: 'var(--radius-sm)',
    padding: '8px 12px'
  },
  link: {
    background: 'transparent',
    color: 'var(--link-blue)',
    padding: 0,
    fontSize: 'var(--text-body-sm-size)',
    lineHeight: 'var(--text-body-sm-lh)'
  }
};
const pressedBg = {
  primary: 'var(--primary-pressed)',
  dark: 'var(--brand-navy-mid)',
  secondary: 'var(--surface)',
  onDark: 'var(--surface)',
  secondaryOnDark: 'rgba(255,255,255,0.08)',
  ghost: 'var(--surface)',
  link: 'transparent'
};
export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  icon,
  iconPosition = 'left',
  href,
  children,
  style = {},
  ...rest
}) {
  const [pressed, setPressed] = React.useState(false);
  const [hover, setHover] = React.useState(false);
  const v = variants[variant] || variants.primary;
  const sizeStyle = size === 'lg' ? {
    padding: variant === 'ghost' ? '12px 18px' : '16px 30px',
    fontSize: '18px',
    borderRadius: variant === 'ghost' ? 'var(--radius-md)' : 'var(--radius-button-lg)'
  } : size === 'sm' ? {
    padding: variant === 'ghost' ? '6px 10px' : '8px 14px',
    fontSize: 'var(--text-caption-size)',
    borderRadius: variant === 'ghost' ? 'var(--radius-sm)' : '10px'
  } : {};
  const resolved = {
    ...base,
    ...v,
    ...(variant === 'link' ? {} : sizeStyle),
    ...(disabled ? {
      background: 'var(--action-disabled-bg)',
      color: 'var(--action-disabled-fg)',
      borderColor: 'transparent',
      cursor: 'not-allowed'
    } : pressed ? {
      background: pressedBg[variant]
    } : hover && variant === 'link' ? {
      textDecoration: 'underline'
    } : hover ? {
      background: pressedBg[variant],
      opacity: variant === 'primary' || variant === 'dark' ? 1 : undefined
    } : {}),
    ...style
  };
  const Tag = href && !disabled ? 'a' : 'button';
  const glyph = icon ? /*#__PURE__*/React.createElement(Icon, {
    name: icon,
    size: size === 'sm' ? 14 : 16
  }) : null;
  return /*#__PURE__*/React.createElement(Tag, _extends({
    href: href,
    disabled: Tag === 'button' ? disabled : undefined,
    style: resolved,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setPressed(false);
    },
    onMouseDown: () => setPressed(true),
    onMouseUp: () => setPressed(false)
  }, rest), iconPosition === 'left' && glyph, children, iconPosition === 'right' && glyph);
}
