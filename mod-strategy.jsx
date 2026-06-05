/* Content Pillars — the strategy layer. Define pillars (groups of niches), set a
   target % mix, and see how your actual output compares. Drives consistency and
   feeds the Topic Radar's gap detection. */
(function () {
  const { useState } = React;
  const Icon = window.Icon;
  const U = window.UI;

  const PILLAR_COLORS = ["#10b981", "#8b5cf6", "#f43f5e", "#0ea5e9", "#f59e0b", "#14b8a6", "#6366f1", "#fb923c"];

  function Pillars() {
    const D = window.DATA, S = window.Shell, Store = window.Store, Eng = window.TopicEngine, Charts = window.Charts;
    const st = window.useStore();
    const [editing, setEditing] = useState(null); // pillar | "new"
    const [confirm, setConfirm] = useState(null);
    const [menuId, setMenuId] = useState(null);

    const mix = Eng.pillarMix(st);
    const total = mix[0] ? mix[0].total : 0;
    const targetSum = mix.reduce((s, m) => s + (m.target || 0), 0);
    const score = Eng.strategyScore(st);
    const assigned = new Set(mix.flatMap((m) => m.niches));
    const unassigned = (window.NICHES || []).filter((n) => !assigned.has(n));
    const scoreColor = score >= 80 ? "var(--accent-strong)" : score >= 55 ? "var(--amber)" : "var(--red)";
    const scoreWord = score >= 80 ? "Well balanced" : score >= 55 ? "Slightly off-target" : "Needs rebalancing";

    const donutData = mix.filter((m) => m.count > 0).map((m) => ({ label: m.name, value: m.count, color: m.color }));

    // ---- header strip: strategy health + mix donut ----
    const Health = React.createElement("div", { className: "card card-pad", style: { display: "flex", gap: 26, alignItems: "center", flexWrap: "wrap" } },
      React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 6, minWidth: 160 } },
        React.createElement("div", { className: "row gap8", style: { color: "var(--text-tertiary)", fontSize: 11.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" } }, React.createElement(Icon, { name: "compass", size: 14 }), "Strategy health"),
        React.createElement("div", { style: { fontSize: 46, fontWeight: 760, letterSpacing: "-0.04em", lineHeight: 1, color: scoreColor } }, score, React.createElement("span", { style: { fontSize: 20, color: "var(--text-faint)", fontWeight: 600 } }, "/100")),
        React.createElement("div", { style: { fontSize: 13, fontWeight: 600, color: scoreColor } }, scoreWord),
        React.createElement("p", { className: "muted", style: { fontSize: 12, margin: "2px 0 0", lineHeight: 1.5, maxWidth: 220 } }, "How closely your actual output matches your target mix across all pillars.")),
      React.createElement("div", { style: { width: 1, alignSelf: "stretch", background: "var(--border-faint)" } }),
      React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap", flex: 1 } },
        total > 0
          ? React.createElement(Charts.Donut, { data: donutData, size: 150, thickness: 22, centerLabel: String(total), centerSub: "pieces" })
          : React.createElement("div", { style: { width: 150, height: 150, borderRadius: 99, border: "2px dashed var(--border-strong)", display: "grid", placeItems: "center", color: "var(--text-faint)", fontSize: 12 } }, "No content yet"),
        React.createElement("div", { className: "col", style: { gap: 8, minWidth: 180, flex: 1 } },
          mix.map((m) => React.createElement("div", { key: m.id, className: "row gap8", style: { fontSize: 12.5 } },
            React.createElement("span", { style: { width: 9, height: 9, borderRadius: 3, background: m.color, flexShrink: 0 } }),
            React.createElement("span", { className: "grow", style: { fontWeight: 550 } }, m.name),
            React.createElement("span", { className: "muted" }, m.actual, "%"),
            React.createElement("span", { style: { width: 52, textAlign: "right", fontWeight: 600, color: m.gap > 4 ? "var(--amber)" : m.gap < -4 ? "var(--text-tertiary)" : "var(--accent-strong)" } }, m.gap > 0 ? `+${m.gap} need` : m.gap < 0 ? `${-m.gap} over` : "on track"))))));

    // ---- pillar card ----
    const PillarCard = (m) => React.createElement("div", { key: m.id, className: "card card-pad", style: { display: "flex", flexDirection: "column", gap: 13, position: "relative", borderTop: `3px solid ${m.color}` } },
      React.createElement("div", { className: "row", style: { justifyContent: "space-between", alignItems: "flex-start" } },
        React.createElement("div", { className: "row gap10" },
          React.createElement("span", { style: { width: 34, height: 34, borderRadius: 10, background: `color-mix(in srgb, ${m.color} 16%, transparent)`, color: m.color, display: "grid", placeItems: "center", flexShrink: 0 } }, React.createElement(Icon, { name: "layers", size: 17 })),
          React.createElement("div", null,
            React.createElement("div", { style: { fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em" } }, m.name),
            React.createElement("div", { className: "muted", style: { fontSize: 11.5 } }, m.count, " piece", m.count !== 1 ? "s" : "", " · ", m.actual, "% of output"))),
        React.createElement("button", { className: "icon-btn", style: { width: 28, height: 28 }, onClick: () => setMenuId(menuId === m.id ? null : m.id) }, React.createElement(Icon, { name: "moreV", size: 16 }))),
      menuId === m.id && React.createElement(U.Menu, { onClose: () => setMenuId(null), anchorStyle: { top: 44, right: 14 }, items: [
        { label: "Edit pillar", icon: "edit", onClick: () => setEditing(m) },
        { divider: true },
        { label: "Delete", icon: "trash", danger: true, onClick: () => setConfirm({ title: "Delete pillar?", message: `"${m.name}" will be removed. Its content stays, but those niches become unassigned.`, onConfirm: () => { Store.deletePillar(m.id); window.toast("Pillar deleted"); } }) },
      ] }),
      m.desc && React.createElement("p", { className: "muted", style: { fontSize: 12.5, lineHeight: 1.5, margin: 0 } }, m.desc),
      React.createElement("div", { className: "row gap6 wrap" }, m.niches.map((n) => React.createElement("span", { key: n, className: "chip", style: { fontSize: 10.5 } }, n))),
      // target vs actual
      React.createElement("div", { style: { marginTop: 2 } },
        React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginBottom: 7, fontSize: 12 } },
          React.createElement("span", { className: "row gap6", style: { fontWeight: 600 } }, "Target ", React.createElement("span", { style: { color: m.color } }, m.target, "%")),
          React.createElement("span", { style: { fontWeight: 600, color: m.gap > 4 ? "var(--amber)" : m.gap < -4 ? "var(--text-tertiary)" : "var(--accent-strong)" } }, m.gap > 4 ? `Under by ${m.gap}%` : m.gap < -4 ? `Over by ${-m.gap}%` : "On target")),
        React.createElement("div", { className: "bar", style: { position: "relative", height: 9 } },
          React.createElement("i", { style: { width: Math.min(100, m.actual) + "%", background: m.color } }),
          React.createElement("span", { style: { position: "absolute", top: -3, bottom: -3, left: `calc(${Math.min(100, m.target)}% - 1px)`, width: 2.5, background: "var(--text)", opacity: 0.5, borderRadius: 2 } }))),
      // live target slider
      React.createElement("div", { style: { marginTop: 2 } },
        React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginBottom: 4 } },
          React.createElement("span", { className: "fld-hint" }, "Adjust target share"),
          React.createElement("span", { style: { fontSize: 11.5, fontWeight: 700, color: m.color } }, m.target, "%")),
        React.createElement("input", { type: "range", min: 0, max: 60, value: m.target, onChange: (e) => Store.updatePillar(m.id, { target: +e.target.value }), style: { width: "100%", accentColor: m.color } })));

    return React.createElement("div", { className: "page" },
      React.createElement("div", { className: "page-head" },
        React.createElement("div", { className: "ph-text" },
          React.createElement("h2", null, "Content Pillars"),
          React.createElement("p", null, "Your content strategy — set a target mix and stay consistent across every pillar.")),
        React.createElement("div", { className: "ph-actions" },
          React.createElement("span", { className: "chip", style: { background: targetSum === 100 ? "var(--accent-soft)" : "color-mix(in srgb, var(--amber) 16%, transparent)", color: targetSum === 100 ? "var(--accent-strong)" : "var(--amber)" } }, React.createElement(Icon, { name: targetSum === 100 ? "check2" : "scale", size: 13 }), "Targets: ", targetSum, "%"),
          React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 15 }), "Add pillar"))),

      React.createElement("div", { style: { marginBottom: 18 } }, Health),

      targetSum !== 100 && React.createElement("div", { className: "card", style: { padding: "11px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10, background: "color-mix(in srgb, var(--amber) 8%, transparent)", borderColor: "color-mix(in srgb, var(--amber) 30%, transparent)" } },
        React.createElement(Icon, { name: "scale", size: 16, style: { color: "var(--amber)", flexShrink: 0 } }),
        React.createElement("span", { style: { fontSize: 12.5, color: "var(--text-secondary)" } }, "Your pillar targets add up to ", React.createElement("b", null, targetSum, "%"), ". Aim for 100% so the mix math stays honest.")),

      unassigned.length > 0 && React.createElement("div", { className: "card", style: { padding: "11px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" } },
        React.createElement(Icon, { name: "folder", size: 16, style: { color: "var(--text-tertiary)", flexShrink: 0 } }),
        React.createElement("span", { style: { fontSize: 12.5, color: "var(--text-secondary)" } }, "Unassigned niches:"),
        React.createElement("div", { className: "row gap6 wrap" }, unassigned.map((n) => React.createElement("span", { key: n, className: "chip", style: { fontSize: 10.5 } }, n)))),

      React.createElement("div", { className: "stagger", style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 14 } }, mix.map(PillarCard)),

      editing && React.createElement(PillarForm, { pillar: editing === "new" ? null : editing, onClose: () => setEditing(null) }),
      confirm && React.createElement(U.Confirm, { ...confirm, onClose: () => setConfirm(null) }),
    );
  }

  function PillarForm({ pillar, onClose }) {
    const Store = window.Store;
    const [f, setF] = useState(pillar || { name: "", color: PILLAR_COLORS[0], target: 15, niches: [], desc: "" });
    const up = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const toggleNiche = (n) => setF((x) => ({ ...x, niches: x.niches.includes(n) ? x.niches.filter((y) => y !== n) : [...x.niches, n] }));
    const save = () => {
      if (!f.name.trim()) { window.toast("Name your pillar", "error"); return; }
      if (pillar) { Store.updatePillar(pillar.id, f); window.toast("Pillar updated"); }
      else { Store.addPillar(f); window.toast("Pillar created"); }
      onClose();
    };
    return React.createElement(U.Modal, { title: pillar ? "Edit pillar" : "New content pillar", subtitle: "Group niches into a strategic bucket with a target share", icon: "layers", width: 540, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: save }, React.createElement(Icon, { name: "check", size: 15 }), pillar ? "Save changes" : "Create pillar")),
    },
      React.createElement(U.Field, { label: "Pillar name" }, React.createElement(U.TextInput, { value: f.name, onChange: (v) => up("name", v), placeholder: "e.g. Deep Dives", autoFocus: true })),
      React.createElement(U.Field, { label: "Colour" },
        React.createElement("div", { className: "row gap8 wrap" },
          PILLAR_COLORS.map((c) => React.createElement("button", { key: c, type: "button", onClick: () => up("color", c),
            style: { width: 30, height: 30, borderRadius: 9, background: c, cursor: "pointer", border: f.color === c ? "2px solid var(--text)" : "2px solid transparent", outline: f.color === c ? "1px solid var(--surface)" : "none", outlineOffset: -3, boxShadow: "0 0 0 .5px rgba(0,0,0,.1)" } })))),
      React.createElement(U.Field, { label: `Target share — ${f.target}%`, hint: "What portion of your output should this pillar be?" },
        React.createElement("input", { type: "range", min: 0, max: 60, value: f.target, onChange: (e) => up("target", +e.target.value), style: { width: "100%", accentColor: f.color } })),
      React.createElement(U.Field, { label: "Niches in this pillar", hint: "Content with these niches counts toward this pillar" },
        React.createElement("div", { className: "row gap8 wrap" },
          (window.NICHES || []).map((n) => { const on = f.niches.includes(n); return React.createElement("button", { key: n, type: "button", onClick: () => toggleNiche(n),
            className: "chip", style: { cursor: "pointer", padding: "5px 11px", border: on ? `1px solid ${f.color}` : "1px solid var(--border)", background: on ? `color-mix(in srgb, ${f.color} 14%, transparent)` : "var(--surface)", color: on ? "var(--text)" : "var(--text-secondary)", fontWeight: on ? 650 : 550 } },
            on && React.createElement(Icon, { name: "check", size: 12 }), n); }))),
      React.createElement(U.Field, { label: "Description", hint: "Why this pillar exists in your strategy" }, React.createElement(U.TextArea, { value: f.desc, onChange: (v) => up("desc", v), placeholder: "e.g. Evergreen teaching that builds authority.", rows: 2 })),
    );
  }

  window.Pillars = Pillars;
})();
