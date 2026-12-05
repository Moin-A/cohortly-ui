function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
export function PillTabs({
  tabs = [],
  value,
  defaultValue,
  onChange,
  style = {},
  ...rest
}) {
  const [internal, setInternal] = React.useState(defaultValue ?? tabs[0]);
  const active = value ?? internal;
  const select = t => {
    setInternal(t);
    onChange && onChange(t);
  };
  return /*#__PURE__*/React.createElement("div", _extends({
    role: "tablist",
    style: {
      display: 'flex',
      gap: 'var(--space-xs)',
      flexWrap: 'wrap',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), tabs.map(t => {
    const on = t === active;
    return /*#__PURE__*/React.createElement("button", {
      key: t,
      role: "tab",
      "aria-selected": on,
      onClick: () => select(t),
      style: {
        padding: 'var(--space-xs) var(--space-md)',
        minHeight: 32,
        borderRadius: 'var(--radius-full)',
        border: `1px solid ${on ? 'var(--ink-deep)' : 'var(--hairline)'}`,
        background: on ? 'var(--ink-deep)' : 'transparent',
        color: on ? 'var(--on-dark)' : 'var(--steel)',
        fontFamily: 'inherit',
        fontSize: 'var(--text-body-sm-size)',
        fontWeight: 'var(--weight-medium)',
        lineHeight: 'var(--text-body-sm-lh)',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
        transition: 'background-color var(--motion-fast) var(--motion-ease), color var(--motion-fast) var(--motion-ease)'
      }
    }, t);
  }));
}
