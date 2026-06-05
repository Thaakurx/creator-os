/* Cadence Planner — recurring weekly publish slots, streak tracking and monthly
   target pacing. Keeps the creator posting on a consistent rhythm. */
(function () {
  const { useState } = React;
  const Icon = window.Icon;
  const U = window.UI;
  const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const TIMES = ["7:00 AM", "9:00 AM", "12:00 PM", "3:00 PM", "5:00 PM", "7:00 PM", "9:00 PM"];

  function Cadence() {
    const D = window.DATA, S = window.Shell, Store = window.Store;
    const st = window.useStore();
    const slots = st.cadenceSlots || [];
    const [editing, setEditing] = useState(null); // slot | {day} | "new"
    const [confirm, setConfirm] = useState(null);

    const perWeek = slots.length;
    const vidWeek = slots.filter((s) => s.format === "video").length;
    const shoWeek = slots.filter((s) => s.format === "short").length;
    const perMonth = Math.round(perWeek * 4.3);

    // streak from week history
    const weeks = D.weekStreak || [];
    let streak = 0; for (let i = weeks.length - 1; i >= 0; i--) { if (weeks[i].hit) streak++; else break; }

    const fmtColor = (f) => f === "short" ? D.formats.short.color : D.formats.video.color;

    // ---- summary cards ----
    const RhythmCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "repeat", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Your weekly rhythm")),
      React.createElement("div", { className: "row", style: { gap: 26, flexWrap: "wrap" } },
        [["Posts / week", perWeek, "calendar"], ["Videos / week", vidWeek, "video"], ["Shorts / week", shoWeek, "zap"], ["~ Per month", perMonth, "rocket"]].map(([l, v, ic], i) =>
          React.createElement("div", { key: i, style: { display: "flex", flexDirection: "column", gap: 3 } },
            React.createElement("div", { className: "row gap6", style: { color: "var(--text-tertiary)", fontSize: 11.5, fontWeight: 600 } }, React.createElement(Icon, { name: ic, size: 13 }), l),
            React.createElement("div", { style: { fontSize: 30, fontWeight: 740, letterSpacing: "-0.03em", lineHeight: 1 } }, v)))));

    const StreakCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" },
        React.createElement(Icon, { name: "fire", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Consistency streak"),
        React.createElement("span", { className: "spacer" }),
        React.createElement("span", { className: "chip chip-soft" }, React.createElement(Icon, { name: "fire", size: 12 }), `${streak} weeks`)),
      React.createElement("div", { className: "row gap6", style: { alignItems: "flex-end", marginBottom: 10 } },
        weeks.map((w, i) => React.createElement("div", { key: i, title: w.week + (w.hit ? " · hit" : " · missed"), style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 } },
          React.createElement("div", { style: { width: "100%", maxWidth: 26, height: w.hit ? 40 : 16, borderRadius: 6, background: w.hit ? "var(--accent)" : "var(--surface-sunken)", border: w.hit ? "none" : "1px solid var(--border)", transition: "0.3s" } }),
          React.createElement("span", { style: { fontSize: 9, color: "var(--text-faint)", whiteSpace: "nowrap" } }, w.week.split(" ")[1])))),
      React.createElement("p", { className: "muted", style: { fontSize: 12, margin: 0, lineHeight: 1.5 } }, streak >= 4 ? `You're on a roll — ${streak} weeks hitting your cadence. Protect the streak.` : "Hit your planned slots this week to start a streak."));

    // ---- weekly plan grid ----
    const WeekGrid = React.createElement("div", { className: "card", style: { overflow: "hidden" } },
      React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10, padding: "13px 18px", borderBottom: "1px solid var(--border)" } },
        React.createElement(Icon, { name: "calendar", size: 16, style: { color: "var(--accent)" } }),
        React.createElement("h3", { style: { fontSize: 14, fontWeight: 600, margin: 0 } }, "Recurring publish slots"),
        React.createElement("span", { className: "muted", style: { fontSize: 12 } }, "Your repeating weekly schedule"),
        React.createElement("button", { className: "btn btn-subtle btn-sm", style: { marginLeft: "auto" }, onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 14 }), "Add slot")),
      React.createElement("div", { style: { overflowX: "auto" } },
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,minmax(118px,1fr))", minWidth: 760 } },
          DOW.map((day, di) => {
            const daySlots = slots.filter((s) => s.day === day).sort((a, b) => TIMES.indexOf(a.time) - TIMES.indexOf(b.time));
            const weekend = di >= 5;
            return React.createElement("div", { key: day, style: { borderRight: di < 6 ? "1px solid var(--border-faint)" : "none", display: "flex", flexDirection: "column" } },
              React.createElement("div", { style: { padding: "10px 12px 8px", textAlign: "center", fontSize: 11.5, fontWeight: 650, color: weekend ? "var(--text-tertiary)" : "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.03em", borderBottom: "1px solid var(--border-faint)", background: weekend ? "var(--surface-2)" : "transparent" } }, day),
              React.createElement("div", { className: "col", style: { gap: 7, padding: 9, minHeight: 132, flex: 1 } },
                daySlots.map((s) => React.createElement("div", { key: s.id, onClick: () => setEditing(s),
                  style: { borderRadius: 9, border: "1px solid var(--border)", borderLeft: `3px solid ${fmtColor(s.format)}`, background: "var(--surface-2)", padding: "8px 10px", cursor: "pointer", transition: "0.13s", position: "relative" },
                  onMouseEnter: (e) => { e.currentTarget.style.background = "var(--surface-hover)"; e.currentTarget.style.borderColor = "var(--border-strong)"; },
                  onMouseLeave: (e) => { e.currentTarget.style.background = "var(--surface-2)"; e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.querySelector(".slot-x").style.opacity = 0; } },
                  React.createElement("div", { className: "row gap6", style: { marginBottom: 4 } },
                    React.createElement(Icon, { name: s.format === "short" ? "zap" : "video", size: 12, fill: s.format === "short" ? "current" : "none", style: { color: fmtColor(s.format) } }),
                    React.createElement("span", { style: { fontSize: 10.5, fontWeight: 700, color: fmtColor(s.format), textTransform: "uppercase", letterSpacing: "0.02em" } }, s.format === "short" ? "Short" : "Video")),
                  React.createElement("div", { style: { fontSize: 12, fontWeight: 600, lineHeight: 1.3, marginBottom: 3 } }, s.label),
                  React.createElement("div", { className: "muted", style: { fontSize: 11 } }, s.time),
                  React.createElement("button", { className: "slot-x", style: { position: "absolute", top: 5, right: 5, width: 20, height: 20, borderRadius: 6, display: "grid", placeItems: "center", color: "var(--text-tertiary)", opacity: 0, transition: "0.12s", background: "var(--surface)" }, onMouseEnter: (e) => e.currentTarget.style.opacity = 1,
                    onClick: (e) => { e.stopPropagation(); setConfirm({ title: "Remove slot?", message: `The ${s.day} ${s.time} ${s.label} slot will be removed from your cadence.`, confirmLabel: "Remove", onConfirm: () => { Store.deleteSlot(s.id); window.toast("Slot removed"); } }); } },
                    React.createElement(Icon, { name: "x", size: 13 })))),
                React.createElement("button", { onClick: () => setEditing({ day }), className: "cad-add", style: { borderRadius: 8, border: "1.5px dashed var(--border-strong)", padding: "7px", color: "var(--text-faint)", fontSize: 11.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, transition: "0.13s" },
                  onMouseEnter: (e) => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent-strong)"; },
                  onMouseLeave: (e) => { e.currentTarget.style.borderColor = "var(--border-strong)"; e.currentTarget.style.color = "var(--text-faint)"; } },
                  React.createElement(Icon, { name: "plus", size: 13 }))));
          }))));

    // ---- monthly pacing ----
    const cards = st.cards || [];
    const pacing = [
      { label: "Videos", icon: "video", color: D.formats.video.color, posted: cards.filter((c) => c.stage === "posted" && c.format === "video").length, target: Math.max(D.cadence.monthVideos.target, vidWeek * 4) },
      { label: "Shorts", icon: "zap", color: D.formats.short.color, posted: cards.filter((c) => c.stage === "posted" && c.format === "short").length, target: Math.max(D.cadence.monthShorts.target, shoWeek * 4) },
    ];
    const PacingCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "target", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "This month's pace"), React.createElement("span", { className: "sub" }, "vs your cadence")),
      React.createElement("div", { className: "col", style: { gap: 16 } },
        pacing.map((g, i) => { const pct = g.target ? Math.min(100, Math.round((g.posted / g.target) * 100)) : 0;
          return React.createElement("div", { key: i },
            React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginBottom: 7 } },
              React.createElement("span", { className: "row gap8", style: { fontSize: 13, fontWeight: 550 } }, React.createElement(Icon, { name: g.icon, size: 14, fill: g.icon === "zap" ? "current" : "none", style: { color: g.color } }), g.label),
              React.createElement("span", { style: { fontSize: 12.5, fontWeight: 600 } }, g.posted, " / ", g.target, " posted")),
            React.createElement("div", { className: "bar" }, React.createElement("i", { style: { width: pct + "%", background: g.color } }))); })));

    return React.createElement("div", { className: "page wide" },
      React.createElement("div", { className: "page-head" },
        React.createElement("div", { className: "ph-text" },
          React.createElement("h2", null, "Cadence Planner"),
          React.createElement("p", null, `${perWeek} posts a week · roughly ${perMonth} a month · ${streak}-week streak`)),
        React.createElement("div", { className: "ph-actions" },
          React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => window.__goto && window.__goto("calendar") }, React.createElement(Icon, { name: "calendar", size: 15 }), "Open schedule"),
          React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 15 }), "Add slot"))),

      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 16, marginBottom: 16 } }, RhythmCard, StreakCard),
      React.createElement("div", { style: { marginBottom: 16 } }, WeekGrid),
      React.createElement("div", { style: { maxWidth: 560 } }, PacingCard),

      editing && React.createElement(SlotForm, { slot: (editing !== "new" && editing.id) ? editing : null, presetDay: (editing && editing.day) || "Mon", onClose: () => setEditing(null) }),
      confirm && React.createElement(U.Confirm, { ...confirm, onClose: () => setConfirm(null) }),
    );
  }

  function SlotForm({ slot, presetDay, onClose }) {
    const Store = window.Store;
    const [f, setF] = useState(slot || { day: presetDay || "Mon", time: "9:00 AM", format: "video", label: "" });
    const up = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = () => {
      const data = { ...f, label: f.label.trim() || (f.format === "short" ? "Short" : "Video") };
      if (slot) { Store.updateSlot(slot.id, data); window.toast("Slot updated"); }
      else { Store.addSlot(data); window.toast("Slot added to your cadence"); }
      onClose();
    };
    return React.createElement(U.Modal, { title: slot ? "Edit slot" : "New publish slot", subtitle: "A recurring weekly time you commit to posting", icon: "repeat", width: 480, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: save }, React.createElement(Icon, { name: "check", size: 15 }), slot ? "Save slot" : "Add slot")),
    },
      React.createElement(U.Field, { label: "Format" }, React.createElement(U.SegInput, { value: f.format, onChange: (v) => up("format", v), options: [{ value: "video", label: "Video" }, { value: "short", label: "Short" }] })),
      React.createElement("div", { className: "row gap12" },
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Day" }, React.createElement(U.Select, { value: f.day, onChange: (v) => up("day", v), options: DOW }))),
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Time" }, React.createElement(U.Select, { value: f.time, onChange: (v) => up("time", v), options: TIMES })))),
      React.createElement(U.Field, { label: "Label", hint: "What kind of content goes in this slot" }, React.createElement(U.TextInput, { value: f.label, onChange: (v) => up("label", v), placeholder: "e.g. Main video, Tips Short", autoFocus: true })),
    );
  }

  window.Cadence = Cadence;
})();
