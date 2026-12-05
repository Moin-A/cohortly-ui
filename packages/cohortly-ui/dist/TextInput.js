function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
export function TextInput({
  label,
  hint,
  error,
  disabled = false,
  type = 'text',
  value,
  onChange,
  placeholder,
  style = {},
  ...rest
}) {
  const [focused, setFocused] = React.useState(false);
  const borderColor = error ? 'var(--semantic-error)' : focused ? 'var(--primary)' : 'var(--hairline-strong)';
  return /*#__PURE__*/React.createElement("label", {
    style: {
      display: 'block',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, label && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      fontSize: 'var(--text-body-sm-size)',
      fontWeight: 'var(--weight-medium)',
      lineHeight: 'var(--text-body-sm-lh)',
      color: 'var(--charcoal)',
      marginBottom: 'var(--space-xs)'
    }
  }, label), /*#__PURE__*/React.createElement("input", _extends({
    type: type,
    value: value,
    onChange: onChange,
    placeholder: placeholder,
    disabled: disabled,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    style: {
      width: '100%',
      height: 'var(--control-height)',
      padding: 'var(--space-sm) var(--space-md)',
      fontFamily: 'inherit',
      fontSize: 'var(--text-body-size)',
      lineHeight: 'var(--text-body-lh)',
      color: disabled ? 'var(--muted)' : 'var(--ink)',
      background: disabled ? 'var(--surface)' : 'var(--canvas)',
      border: `${focused || error ? 2 : 1}px solid ${borderColor}`,
      borderRadius: 'var(--radius-input)',
      outline: 'none',
      boxSizing: 'border-box'
    }
  }, rest)), (error || hint) && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'block',
      marginTop: 'var(--space-xxs)',
      fontSize: 'var(--text-caption-size)',
      lineHeight: 'var(--text-caption-lh)',
      color: error ? 'var(--semantic-error)' : 'var(--steel)'
    }
  }, error || hint));
}
