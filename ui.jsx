/* UI kit — Modal, Toast, Confirm, and form field primitives.
   window.UI = { Modal, Confirm, Field, TextInput, TextArea, Select, SegInput, ChipPicker, ... }
   window.toast(msg, type) — global toast. <ToastHost/> mounted once in App. */
(function () {
  const { useState, useEffect, useRef } = React;
  const Icon = window.Icon;

  // ---------- Toast ----------
  let pushToast = null;
  function ToastHost() {
    const [items, setItems] = useState([]);
    useEffect(() => {
      pushToast = (msg, type = "success") => {
        const id = Math.random().toString(36).slice(2);
        setItems((x) => [...x, { id, msg, type }]);
        setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 2800);
      };
      return () => { pushToast = null; };
    }, []);
    return React.createElement("div", { className: "toast-host" },
      items.map((t) => React.createElement("div", { key: t.id, className: `toast toast-${t.type}` },
        React.createElement(Icon, { name: t.type === "error" ? "x" : t.type === "info" ? "bell" : "checkCircle", size: 16 }),
        React.createElement("span", null, t.msg))));
  }
  window.toast = (msg, type) => { if (pushToast) pushToast(msg, type); };

  // ---------- Modal ----------
  function Modal({ title, subtitle, onClose, children, footer, width = 480, icon }) {
    useEffect(() => {
      const onKey = (e) => { if (e.key === "Escape") onClose(); };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, []);
    return React.createElement("div", { className: "modal-scrim", onClick: onClose },
      React.createElement("div", { className: "modal", style: { width }, onClick: (e) => e.stopPropagation() },
        React.createElement("div", { className: "modal-head" },
          icon && React.createElement("div", { className: "modal-ic" }, React.createElement(Icon, { name: icon, size: 18 })),
          React.createElement("div", { className: "grow" },
            React.createElement("h3", null, title),
            subtitle && React.createElement("p", null, subtitle)),
          React.createElement("button", { className: "icon-btn", onClick: onClose }, React.createElement(Icon, { name: "x", size: 18 }))),
        React.createElement("div", { className: "modal-body" }, children),
        footer && React.createElement("div", { className: "modal-foot" }, footer)),
    );
  }

  // ---------- Confirm dialog ----------
  function Confirm({ title, message, confirmLabel = "Delete", danger = true, onConfirm, onClose }) {
    return React.createElement(Modal, { title, width: 400, onClose, icon: danger ? "trash" : "help",
      footer: React.createElement("div", { className: "row gap8", style: { justifyContent: "flex-end", width: "100%" } },
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: `btn ${danger ? "btn-danger" : "btn-primary"}`, onClick: () => { onConfirm(); onClose(); } }, confirmLabel)),
    }, React.createElement("p", { style: { fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 } }, message));
  }

  // ---------- Form fields ----------
  function Field({ label, children, hint }) {
    return React.createElement("div", { className: "fld" },
      label && React.createElement("label", { className: "fld-label" }, label),
      children,
      hint && React.createElement("div", { className: "fld-hint" }, hint));
  }
  function TextInput({ value, onChange, placeholder, autoFocus }) {
    return React.createElement("input", { className: "fld-input", value: value || "", placeholder, autoFocus, onChange: (e) => onChange(e.target.value) });
  }
  function TextArea({ value, onChange, placeholder, rows = 3 }) {
    return React.createElement("textarea", { className: "fld-input", style: { minHeight: rows * 22, resize: "vertical", lineHeight: 1.5 }, value: value || "", placeholder, onChange: (e) => onChange(e.target.value) });
  }
  function Select({ value, onChange, options }) {
    return React.createElement("div", { className: "fld-select-wrap" },
      React.createElement("select", { className: "fld-input fld-select", value, onChange: (e) => onChange(e.target.value) },
        options.map((o) => { const v = o.value !== undefined ? o.value : o; const l = o.label !== undefined ? o.label : o; return React.createElement("option", { key: v, value: v }, l); })),
      React.createElement(Icon, { name: "chevDown", size: 15, className: "fld-select-chev" }));
  }
  function SegInput({ value, onChange, options }) {
    return React.createElement("div", { className: "seg", style: { width: "fit-content" } },
      options.map((o) => { const v = o.value !== undefined ? o.value : o; const l = o.label !== undefined ? o.label : o; return React.createElement("button", { key: v, type: "button", className: value === v ? "on" : "", onClick: () => onChange(v) }, l); }));
  }
  // chip multi/single picker
  function ChipPicker({ value, onChange, options }) {
    return React.createElement("div", { className: "row wrap gap8" },
      options.map((o) => { const v = o.value !== undefined ? o.value : o; const l = o.label !== undefined ? o.label : o;
        const on = value === v;
        return React.createElement("button", { key: v, type: "button", onClick: () => onChange(v),
          className: "chip", style: { cursor: "pointer", border: on ? "1px solid var(--accent)" : "1px solid var(--border)", background: on ? "var(--accent-soft)" : "var(--surface)", color: on ? "var(--accent-strong)" : "var(--text-secondary)", fontWeight: on ? 650 : 550, padding: "5px 11px" } }, l); }));
  }
  // dropdown menu (for ··· actions)
  function Menu({ items, onClose, anchorStyle }) {
    const ref = useRef(null);
    useEffect(() => {
      const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
      setTimeout(() => document.addEventListener("mousedown", onDoc), 0);
      return () => document.removeEventListener("mousedown", onDoc);
    }, []);
    return React.createElement("div", { ref, className: "menu", style: anchorStyle },
      items.map((it, i) => it.divider
        ? React.createElement("div", { key: i, className: "menu-div" })
        : React.createElement("button", { key: i, className: `menu-item ${it.danger ? "danger" : ""}`, onClick: () => { it.onClick(); onClose(); } },
            it.icon && React.createElement(Icon, { name: it.icon, size: 15 }), it.label)));
  }

  window.UI = { ToastHost, Modal, Confirm, Field, TextInput, TextArea, Select, SegInput, ChipPicker, Menu, useNewIntent };

  // Listen for global "create new" intents fired by the topbar New menu
  function useNewIntent(type, cb) {
    React.useEffect(() => {
      const h = (e) => { if (e.detail === type) cb(); };
      window.addEventListener("cos-new", h);
      return () => window.removeEventListener("cos-new", h);
    }, []);
  }
})();
