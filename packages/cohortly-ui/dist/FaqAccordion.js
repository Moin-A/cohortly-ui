function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
import React from 'react';
import { Icon } from './Icon.js';
export function FaqAccordion({
  items = [],
  defaultOpen = -1,
  style = {},
  ...rest
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, rest), items.map((it, i) => {
    const on = i === open;
    return /*#__PURE__*/React.createElement("div", {
      key: it.q,
      style: {
        background: 'var(--canvas)',
        borderBottom: '1px solid var(--hairline)'
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => setOpen(on ? -1 : i),
      "aria-expanded": on,
      style: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 'var(--space-md)',
        padding: 'var(--space-xl)',
        background: 'transparent',
        border: 0,
        cursor: 'pointer',
        textAlign: 'left',
        fontFamily: 'inherit',
        fontSize: 'var(--text-h5-size)',
        fontWeight: 'var(--weight-semibold)',
        lineHeight: 'var(--text-h5-lh)',
        color: 'var(--ink)'
      }
    }, it.q, /*#__PURE__*/React.createElement(Icon, {
      name: on ? 'minus' : 'plus',
      size: 20,
      color: "var(--steel)"
    })), on && /*#__PURE__*/React.createElement("div", {
      style: {
        padding: '0 var(--space-xl) var(--space-xl)',
        fontSize: 'var(--text-body-size)',
        lineHeight: 'var(--text-body-lh)',
        color: 'var(--slate)',
        maxWidth: 720
      }
    }, it.a));
  }));
}
