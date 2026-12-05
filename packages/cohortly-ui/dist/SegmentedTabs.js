function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
export function SegmentedTabs({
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
      gap: 'var(--space-lg)',
      borderBottom: '1px solid var(--hairline)',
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
        padding: 'var(--space-sm) var(--space-md)',
        background: 'transparent',
        border: 0,
        borderBottom: `2px solid ${on ? 'var(--ink)' : 'transparent'}`,
        marginBottom: -1,
        color: on ? 'var(--ink)' : 'var(--steel)',
        fontFamily: 'inherit',
        fontSize: 'var(--text-body-sm-size)',
        fontWeight: 'var(--weight-medium)',
        lineHeight: 'var(--text-body-sm-lh)',
        whiteSpace: 'nowrap',
        cursor: 'pointer'
      }
    }, t);
  }));
}
