/* Schedule — full month/week/day calendar with working month navigation.
   Click a day to schedule unscheduled content; click an event to edit/unschedule. */
(function () {
  const { useState, useMemo } = React;
  const Icon = window.Icon;
  const U = window.UI;
  const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const TIMES = ["9:00 AM", "12:00 PM", "3:00 PM", "5:00 PM", "7:00 PM"];
  const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  function getDaysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
  function getFirstDayOfWeek(y, m) {
    const d = new Date(y, m, 1).getDay(); // 0=Sun
    return d === 0 ? 6 : d - 1; // convert to Mon=0
  }

  function Calendar() {
    const D = window.DATA, S = window.Shell, Store = window.Store;
    const cards = window.useStore((s) => s.cards);
    const [view, setView] = useState("month");
    const [sel, setSel] = useState(5);
    const [schedFor, setSchedFor] = useState(null);
    const [editCard, setEditCard] = useState(null);

    // Month navigation state
    const [curYear, setCurYear] = useState(2026);
    const [curMonth, setCurMonth] = useState(5); // June = 5 (0-indexed)

    window.UI.useNewIntent("schedule", () => setSchedFor({ day: null }));

    const prevMonth = () => {
      if (curMonth === 0) { setCurMonth(11); setCurYear(curYear - 1); }
      else setCurMonth(curMonth - 1);
    };
    const nextMonth = () => {
      if (curMonth === 11) { setCurMonth(0); setCurYear(curYear + 1); }
      else setCurMonth(curMonth + 1);
    };
    const goToday = () => { setCurYear(2026); setCurMonth(5); };

    const monthLabel = MONTH_NAMES[curMonth] + " " + curYear;
    const daysInMonth = getDaysInMonth(curYear, curMonth);

    const scheduled = cards.filter((c) => c.schedDay && c.schedMonth === curMonth && c.schedYear === curYear);
    // Also show cards scheduled with just schedDay (legacy, assume June 2026)
    const legacyScheduled = cards.filter((c) => c.schedDay && !c.schedMonth && c.schedMonth !== 0 && curMonth === 5 && curYear === 2026);
    const allScheduled = [...scheduled, ...legacyScheduled];

    const evByDay = {};
    allScheduled.forEach((c) => { (evByDay[c.schedDay] = evByDay[c.schedDay] || []).push(c); });
    const colorFor = (c) => c.format === "short" ? D.formats.short.color : D.formats.video.color;
    const unscheduled = cards.filter((c) => !c.schedDay && c.stage !== "posted");
    const totalScheduled = cards.filter((c) => c.schedDay).length;

    // Week view: which week to show
    const [weekStart, setWeekStart] = useState(2);
    const weekDays = useMemo(() => {
      const days = [];
      for (let i = 0; i < 7; i++) {
        const d = weekStart + i;
        if (d >= 1 && d <= daysInMonth) days.push(d);
      }
      return days;
    }, [weekStart, daysInMonth]);

    const isToday = (d) => curMonth === 5 && curYear === 2026 && d === 3;

    const Legend = React.createElement("div", { className: "row gap16 wrap" },
      D.calLegend.map((l) => React.createElement("span", { key: l.type, className: "row gap6", style: { fontSize: 12 } },
        React.createElement("span", { style: { width: 9, height: 9, borderRadius: 3, background: l.color } }), l.label)));

    const Head = React.createElement("div", { className: "page-head" },
      React.createElement("div", { className: "ph-text" },
        React.createElement("h2", null, "Schedule"),
        React.createElement("p", null, `${monthLabel} — ${totalScheduled} scheduled · ${unscheduled.length} ready to slot in`)),
      React.createElement("div", { className: "ph-actions" },
        React.createElement("div", { className: "row gap8" },
          React.createElement("button", { className: "icon-btn", style: { border: "1px solid var(--border)" }, onClick: prevMonth }, React.createElement(Icon, { name: "chevLeft", size: 16 })),
          React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: goToday }, monthLabel),
          React.createElement("button", { className: "icon-btn", style: { border: "1px solid var(--border)" }, onClick: nextMonth }, React.createElement(Icon, { name: "chevRight", size: 16 }))),
        React.createElement("div", { className: "seg" },
          ["month", "week", "day"].map((v) => React.createElement("button", { key: v, className: view === v ? "on" : "", onClick: () => setView(v) }, v[0].toUpperCase() + v.slice(1)))),
        React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setSchedFor({ day: null }) }, React.createElement(Icon, { name: "plus", size: 15 }), "Schedule")),
    );

    const eventChip = (c, big) => React.createElement("div", {
      key: c.id, title: c.title, onClick: (e) => { e.stopPropagation(); setEditCard(c); },
      style: { display: "flex", alignItems: "center", gap: 6, padding: big ? "6px 9px" : "3px 7px", borderRadius: 6, background: "var(--surface-2)", border: "1px solid var(--border-faint)", borderLeft: `3px solid ${colorFor(c)}`, marginBottom: 3, fontSize: big ? 12 : 11, fontWeight: 500, cursor: "pointer", overflow: "hidden", boxShadow: big ? "var(--shadow-xs)" : "none" },
    },
      React.createElement(Icon, { name: c.format === "short" ? "zap" : "video", size: big ? 12 : 10, fill: c.format === "short" ? "current" : "none", style: { color: colorFor(c), flexShrink: 0 } }),
      React.createElement("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, c.title),
      big && c.schedTime && React.createElement("span", { className: "muted", style: { marginLeft: "auto", fontSize: 10.5, flexShrink: 0 } }, c.schedTime));

    // ---- MONTH ----
    function Month() {
      const firstDay = getFirstDayOfWeek(curYear, curMonth);
      const cells = [];
      // Previous month overflow
      const prevDays = getDaysInMonth(curYear, curMonth === 0 ? 11 : curMonth - 1);
      for (let i = 0; i < firstDay; i++) cells.push({ day: prevDays - firstDay + 1 + i, outside: true });
      // Current month
      for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, outside: false });
      // Next month overflow
      while (cells.length % 7 !== 0) cells.push({ day: cells.length - firstDay - daysInMonth + 1, outside: true });

      return React.createElement("div", { className: "card", style: { overflow: "hidden" } },
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", borderBottom: "1px solid var(--border)" } },
          DOW.map((d) => React.createElement("div", { key: d, style: { padding: "11px 12px", fontSize: 11.5, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.03em" } }, d))),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)" } },
          cells.map((cell, i) => {
            const today = isToday(cell.day) && !cell.outside;
            return React.createElement("div", {
              key: i, onClick: () => !cell.outside && setSchedFor({ day: cell.day }),
              className: !cell.outside ? "cal-cell" : "",
              style: { minHeight: 116, borderRight: (i % 7 !== 6) ? "1px solid var(--border-faint)" : "none", borderBottom: "1px solid var(--border-faint)", padding: 7, background: today ? "var(--accent-soft-2)" : "transparent", position: "relative", cursor: cell.outside ? "default" : "pointer", opacity: cell.outside ? 0.35 : 1 },
            },
              React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginBottom: 5 } },
                React.createElement("span", { style: { fontSize: 12, fontWeight: today ? 700 : 500, color: today ? "#fff" : cell.outside ? "var(--text-faint)" : "var(--text-secondary)", width: 22, height: 22, display: "grid", placeItems: "center", borderRadius: 99, background: today ? "var(--accent)" : "transparent" } }, cell.day),
                !cell.outside && React.createElement("span", { className: "cal-add" }, React.createElement(Icon, { name: "plus", size: 13 }))),
              !cell.outside && (evByDay[cell.day] || []).map((c) => eventChip(c, false)));
          }),
        ));
    }

    // ---- WEEK ----
    function Week() {
      const hours = ["9 AM", "12 PM", "3 PM", "5 PM", "7 PM"];
      return React.createElement("div", null,
        React.createElement("div", { className: "row gap8", style: { marginBottom: 12 } },
          React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => setWeekStart(Math.max(1, weekStart - 7)) }, React.createElement(Icon, { name: "chevLeft", size: 14 }), "Prev"),
          React.createElement("span", { style: { fontSize: 13, fontWeight: 600 } }, `${monthLabel} — Week of ${weekStart}`),
          React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => setWeekStart(Math.min(daysInMonth - 6, weekStart + 7)) }, "Next", React.createElement(Icon, { name: "chevRight", size: 14 }))),
        React.createElement("div", { className: "card", style: { overflow: "hidden" } },
          React.createElement("div", { style: { display: "grid", gridTemplateColumns: "64px repeat(" + weekDays.length + ",1fr)", borderBottom: "1px solid var(--border)" } },
            React.createElement("div", null),
            weekDays.map((d, i) => React.createElement("div", { key: d, style: { padding: "10px 8px", textAlign: "center", borderLeft: "1px solid var(--border-faint)", background: isToday(d) ? "var(--accent-soft-2)" : "transparent" } },
              React.createElement("div", { style: { fontSize: 11, color: "var(--text-tertiary)", textTransform: "uppercase" } }, DOW[i % 7]),
              React.createElement("div", { style: { fontSize: 16, fontWeight: 650, color: isToday(d) ? "var(--accent-strong)" : "var(--text)" } }, d)))),
          React.createElement("div", null,
            hours.map((h, hi) => React.createElement("div", { key: h, style: { display: "grid", gridTemplateColumns: "64px repeat(" + weekDays.length + ",1fr)", minHeight: 64, borderBottom: "1px solid var(--border-faint)" } },
              React.createElement("div", { style: { fontSize: 11, color: "var(--text-faint)", padding: "4px 8px", textAlign: "right" } }, h),
              weekDays.map((d) => React.createElement("div", { key: d, onClick: () => setSchedFor({ day: d }), className: "cal-cell", style: { borderLeft: "1px solid var(--border-faint)", padding: 4, cursor: "pointer", minHeight: 56 } },
                hi === 1 && (evByDay[d] || []).map((c) => eventChip(c, true)))))),
          )));
    }

    // ---- DAY ----
    function Day() {
      const dayEvents = evByDay[sel] || [];
      const hours = Array.from({ length: 11 }, (_, i) => i + 8);
      return React.createElement("div", { style: { display: "grid", gridTemplateColumns: "minmax(0,1fr) 300px", gap: 18 } },
        React.createElement("div", { className: "card", style: { overflow: "hidden" } },
          React.createElement("div", { style: { padding: "14px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 } },
            React.createElement("span", { style: { fontSize: 15, fontWeight: 650 } }, `${MONTH_NAMES[curMonth]} ${sel}, ${curYear}`),
            React.createElement("span", { className: "chip chip-soft" }, dayEvents.length + " scheduled"),
            React.createElement("button", { className: "btn btn-ghost btn-sm", style: { marginLeft: "auto" }, onClick: () => setSchedFor({ day: sel }) }, React.createElement(Icon, { name: "plus", size: 14 }), "Add")),
          React.createElement("div", null, hours.map((h) => {
            const evs = dayEvents.filter((c) => { const t = (c.schedTime || "9:00 AM"); const hr = parseInt(t); const pm = /pm/i.test(t) && hr !== 12; return (pm ? hr + 12 : hr) === h; });
            return React.createElement("div", { key: h, onClick: () => setSchedFor({ day: sel }), className: "cal-cell", style: { display: "grid", gridTemplateColumns: "70px 1fr", minHeight: 54, borderBottom: "1px solid var(--border-faint)", cursor: "pointer" } },
              React.createElement("div", { style: { fontSize: 11.5, color: "var(--text-faint)", padding: "8px 12px", textAlign: "right" } }, `${h > 12 ? h - 12 : h} ${h >= 12 ? "PM" : "AM"}`),
              React.createElement("div", { style: { padding: 7, borderLeft: "1px solid var(--border-faint)" } }, evs.map((c) => eventChip(c, true))));
          }))),
        React.createElement("div", { className: "card card-pad", style: { height: "fit-content" } },
          React.createElement("div", { className: "card-h" }, React.createElement("h3", null, "Jump to day")),
          React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6 } },
            Array.from({ length: daysInMonth }, (_, i) => i + 1).filter((d) => evByDay[d] || [1,5,10,15,20,25].includes(d) || d === sel).slice(0, 20).map((d) => React.createElement("button", { key: d, onClick: () => setSel(d),
              style: { aspectRatio: "1", borderRadius: 8, border: sel === d ? "1.5px solid var(--accent)" : "1px solid var(--border)", background: sel === d ? "var(--accent-soft)" : "var(--surface-2)", fontSize: 13, fontWeight: 600, color: sel === d ? "var(--accent-strong)" : "var(--text-secondary)", position: "relative" } },
              d, evByDay[d] && React.createElement("span", { style: { position: "absolute", bottom: 5, left: "50%", transform: "translateX(-50%)", width: 5, height: 5, borderRadius: 99, background: colorFor(evByDay[d][0]) } })))),
          React.createElement("div", { className: "mt20" }, Legend)),
      );
    }

    return React.createElement("div", { className: "page wide" }, Head,
      view !== "day" && React.createElement("div", { className: "row", style: { marginBottom: 14 } }, Legend),
      view === "month" ? Month() : view === "week" ? Week() : Day(),
      schedFor && React.createElement(ScheduleModal, { presetDay: schedFor.day, unscheduled, curMonth, curYear, daysInMonth, onClose: () => setSchedFor(null) }),
      editCard && React.createElement(EditEventModal, { card: editCard, curMonth, curYear, daysInMonth, onClose: () => setEditCard(null) }),
    );
  }

  function ScheduleModal({ presetDay, unscheduled, curMonth, curYear, daysInMonth, onClose }) {
    const Store = window.Store, S = window.Shell;
    const [pick, setPick] = useState(unscheduled[0] ? unscheduled[0].id : "__new");
    const [day, setDay] = useState(presetDay || 5);
    const [time, setTime] = useState("9:00 AM");
    const [newTitle, setNewTitle] = useState("");
    const [newFmt, setNewFmt] = useState("video");
    const confirm = () => {
      if (pick === "__new") {
        if (!newTitle.trim()) { window.toast("Add a title or pick existing content", "error"); return; }
        const card = Store.addCard({ title: newTitle, format: newFmt, stage: "scheduled" });
        Store.scheduleCard(card.id, day, time, curMonth, curYear);
      } else {
        Store.scheduleCard(pick, day, time, curMonth, curYear);
      }
      window.toast(`Scheduled for ${MONTH_NAMES[curMonth]} ${day}`); onClose();
    };
    return React.createElement(U.Modal, { title: "Schedule content", subtitle: "Pick a publish date and time", icon: "calendar", width: 500, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: confirm }, React.createElement(Icon, { name: "rocket", size: 15 }), "Schedule")),
    },
      React.createElement(U.Field, { label: "What to publish" },
        React.createElement(U.Select, { value: pick, onChange: setPick, options: [...unscheduled.map((c) => ({ value: c.id, label: (c.format === "short" ? "▎Short · " : "▎Video · ") + c.title })), { value: "__new", label: "+ Create new content…" }] })),
      pick === "__new" && React.createElement("div", { className: "row gap12", style: { alignItems: "flex-end" } },
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Title" }, React.createElement(U.TextInput, { value: newTitle, onChange: setNewTitle, placeholder: "New content title…", autoFocus: true }))),
        React.createElement(U.Field, { label: "Format" }, React.createElement(U.SegInput, { value: newFmt, onChange: setNewFmt, options: [{ value: "video", label: "Video" }, { value: "short", label: "Short" }] }))),
      React.createElement("div", { className: "row gap12" },
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: `Day (${MONTH_NAMES[curMonth]})` }, React.createElement(U.Select, { value: String(day), onChange: (v) => setDay(+v), options: Array.from({ length: daysInMonth }, (_, i) => ({ value: String(i + 1), label: MONTH_NAMES[curMonth] + " " + (i + 1) })) }))),
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Time" }, React.createElement(U.Select, { value: time, onChange: setTime, options: TIMES })))),
    );
  }

  function EditEventModal({ card, curMonth, curYear, daysInMonth, onClose }) {
    const Store = window.Store;
    const [day, setDay] = useState(card.schedDay);
    const [time, setTime] = useState(card.schedTime || "9:00 AM");
    const save = () => { Store.scheduleCard(card.id, day, time, curMonth, curYear); window.toast("Schedule updated"); onClose(); };
    const remove = () => { Store.unschedule(card.id); window.toast("Removed from schedule"); onClose(); };
    return React.createElement(U.Modal, { title: card.title, subtitle: "Edit this scheduled post", icon: card.format === "short" ? "zap" : "video", width: 460, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: remove }, React.createElement(Icon, { name: "x", size: 15 }), "Unschedule"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: save }, React.createElement(Icon, { name: "check", size: 15 }), "Save")),
    },
      React.createElement("div", { className: "row gap8 wrap", style: { marginBottom: 4 } },
        React.createElement(window.Shell.FormatBadge, { format: card.format }),
        React.createElement("span", { className: "chip" }, card.niche)),
      React.createElement("div", { className: "row gap12" },
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: `Day (${MONTH_NAMES[curMonth]})` }, React.createElement(U.Select, { value: String(day), onChange: (v) => setDay(+v), options: Array.from({ length: daysInMonth }, (_, i) => ({ value: String(i + 1), label: MONTH_NAMES[curMonth] + " " + (i + 1) })) }))),
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Time" }, React.createElement(U.Select, { value: time, onChange: setTime, options: TIMES })))),
    );
  }

  window.Calendar = Calendar;
})();
