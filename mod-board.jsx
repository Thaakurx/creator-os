/* Content Board — store-backed drag & drop, add / edit / delete content. */
(function () {
  const { useState } = React;
  const Icon = window.Icon;
  const U = window.UI;

  function Board() {
    const D = window.DATA, S = window.Shell, Store = window.Store;
    const cards = window.useStore((s) => s.cards);
    const [dragId, setDragId] = useState(null);
    const [overStage, setOverStage] = useState(null);
    const [fmt, setFmt] = useState("all");
    const [editing, setEditing] = useState(null); // card | "new" | {stage}
    const [confirm, setConfirm] = useState(null);
    const [menuId, setMenuId] = useState(null);
    const [view, setView] = useState(() => localStorage.getItem("cos_board_view") || "board");
    const setBoardView = (v) => { setView(v); localStorage.setItem("cos_board_view", v); };
    window.UI.useNewIntent("card", () => setEditing("new"));

    const visible = (c) => fmt === "all" || c.format === fmt;

    const onDrop = (stageId) => { if (dragId) Store.moveCard(dragId, stageId); setDragId(null); setOverStage(null); };

    const priColor = { high: "var(--red)", med: "var(--amber)", low: "var(--text-faint)" };
    const Card = (c) => {
      const stage = D.stages.find((s) => s.id === c.stage);
      const dragging = dragId === c.id;
      const fmtColor = c.format === "short" ? D.formats.short.color : D.formats.video.color;
      return React.createElement("div", {
        key: c.id, draggable: true,
        onDragStart: () => setDragId(c.id),
        onDragEnd: () => { setDragId(null); setOverStage(null); },
        style: { opacity: dragging ? 0.4 : 1, cursor: "grab", position: "relative", "--fmt": fmtColor },
        className: "bcard",
        onClick: () => setEditing(c),
      },
        // header: format label + menu
        React.createElement("div", { className: "bcard-top" },
          React.createElement("span", { className: "bcard-fmt", style: { color: fmtColor } },
            React.createElement(Icon, { name: c.format === "short" ? "zap" : "video", size: 12, fill: c.format === "short" ? "current" : "none" }),
            c.format === "short" ? "Short" : "Video"),
          React.createElement("button", { className: "icon-btn bcard-menu", style: { width: 24, height: 24 }, onClick: (e) => { e.stopPropagation(); setMenuId(menuId === c.id ? null : c.id); } }, React.createElement(Icon, { name: "moreV", size: 15 }))),
        menuId === c.id && React.createElement(U.Menu, { onClose: () => setMenuId(null), anchorStyle: { top: 32, right: 8 }, items: [
          { label: "Edit", icon: "edit", onClick: () => setEditing(c) },
          { label: "Duplicate", icon: "copy", onClick: () => { Store.addCard({ ...c, id: undefined, title: c.title + " (copy)" }); window.toast("Duplicated"); } },
          { divider: true },
          { label: "Delete", icon: "trash", danger: true, onClick: () => setConfirm({ title: "Delete content?", message: `"${c.title}" will be removed from the board.`, onConfirm: () => { Store.deleteCard(c.id); window.toast("Deleted"); } }) },
        ]}),
        // title
        React.createElement("div", { className: "bcard-title" }, c.title),
        // script progress (only while scripting)
        c.stage === "script" && React.createElement("div", { className: "bcard-prog" },
          React.createElement("div", { className: "bar", style: { height: 4 } }, React.createElement("i", { style: { width: (c.scriptPct || 0) + "%", background: stage.color } })),
          React.createElement("span", null, (c.scriptPct || 0) + "%")),
        // footer: priority + niche + schedule/date
        React.createElement("div", { className: "bcard-foot" },
          React.createElement("span", { className: "bcard-pri", title: c.pri + " priority" },
            React.createElement("span", { className: "pri-dot", style: { background: priColor[c.pri] } }),
            React.createElement("span", { className: "muted" }, c.niche)),
          c.schedDay
            ? React.createElement("span", { className: "bcard-date sched" }, React.createElement(Icon, { name: "calendar", size: 11 }), "Jun " + c.schedDay)
            : c.views
              ? React.createElement("span", { className: "bcard-date" }, React.createElement(Icon, { name: "eye", size: 11 }), c.views)
              : React.createElement("span", { className: "bcard-date" }, React.createElement(Icon, { name: "clock", size: 11 }), c.due || "—")),
      );
    };

    // ---- List view row ----
    const cardMenu = (c) => [
      { label: "Edit", icon: "edit", onClick: () => setEditing(c) },
      { label: "Duplicate", icon: "copy", onClick: () => { Store.addCard({ ...c, id: undefined, title: c.title + " (copy)" }); window.toast("Duplicated"); } },
      { divider: true },
      { label: "Delete", icon: "trash", danger: true, onClick: () => setConfirm({ title: "Delete content?", message: `"${c.title}" will be removed from the board.`, onConfirm: () => { Store.deleteCard(c.id); window.toast("Deleted"); } }) },
    ];
    const Row = (c) => {
      const fmtColor = c.format === "short" ? D.formats.short.color : D.formats.video.color;
      return React.createElement("div", { key: c.id, className: "brow", draggable: true,
        onDragStart: () => setDragId(c.id), onDragEnd: () => { setDragId(null); setOverStage(null); },
        onClick: () => setEditing(c), style: { opacity: dragId === c.id ? 0.4 : 1 } },
        React.createElement("span", { className: "brow-fmt", style: { color: fmtColor }, title: c.format === "short" ? "Short" : "Video" },
          React.createElement(Icon, { name: c.format === "short" ? "zap" : "video", size: 14, fill: c.format === "short" ? "current" : "none" })),
        React.createElement("span", { className: "brow-pri pri-dot", style: { background: priColor[c.pri] }, title: c.pri + " priority" }),
        React.createElement("span", { className: "brow-title" }, c.title),
        React.createElement("span", { className: "chip brow-niche" }, c.niche),
        c.stage === "script" && React.createElement("span", { className: "brow-prog" },
          React.createElement("span", { className: "bar", style: { width: 54, height: 4 } }, React.createElement("i", { style: { width: (c.scriptPct || 0) + "%" } })),
          React.createElement("span", { className: "muted", style: { fontSize: 11 } }, (c.scriptPct || 0) + "%")),
        React.createElement("span", { className: "brow-date" },
          c.schedDay ? React.createElement(React.Fragment, null, React.createElement(Icon, { name: "calendar", size: 12 }), " Jun " + c.schedDay)
            : c.views ? React.createElement(React.Fragment, null, React.createElement(Icon, { name: "eye", size: 12 }), " " + c.views)
            : React.createElement(React.Fragment, null, React.createElement(Icon, { name: "clock", size: 12 }), " " + (c.due || "—"))),
        React.createElement("button", { className: "icon-btn brow-menu", style: { width: 26, height: 26 }, onClick: (e) => { e.stopPropagation(); setMenuId(menuId === c.id ? null : c.id); } }, React.createElement(Icon, { name: "moreV", size: 15 })),
        menuId === c.id && React.createElement(U.Menu, { onClose: () => setMenuId(null), anchorStyle: { top: 34, right: 8 }, items: cardMenu(c) }));
    };

    const viewSeg = React.createElement("div", { className: "seg" },
      [["board", "Board", "kanban"], ["list", "List", "list"]].map(([v, l, ic]) => React.createElement("button", { key: v, className: view === v ? "on" : "", onClick: () => setBoardView(v), title: l + " view" }, React.createElement(Icon, { name: ic, size: 14 }), l)));

    // ---- Kanban body ----
    const kanban = React.createElement("div", { className: "kboard" },
      D.stages.map((st) => {
        const items = cards.filter((c) => c.stage === st.id && visible(c));
        return React.createElement("div", {
          key: st.id, className: `kcol ${overStage === st.id ? "kcol-over" : ""}`,
          onDragOver: (e) => { e.preventDefault(); setOverStage(st.id); },
          onDragLeave: (e) => { if (e.currentTarget === e.target) setOverStage(null); },
          onDrop: () => onDrop(st.id),
        },
          React.createElement("div", { className: "kcol-head" },
            React.createElement("span", { style: { width: 9, height: 9, borderRadius: 99, background: st.color } }),
            React.createElement("span", { style: { fontSize: 12.5, fontWeight: 650 } }, st.name),
            React.createElement("span", { className: "kcol-count" }, items.length),
            React.createElement("button", { className: "icon-btn", style: { width: 24, height: 24, marginLeft: "auto" }, onClick: () => setEditing({ stage: st.id }) }, React.createElement(Icon, { name: "plus", size: 14 }))),
          React.createElement("div", { className: "kcol-body" },
            items.length === 0 ? React.createElement("div", { className: "kcol-empty" }, "Drop here") : items.map((c) => Card(c))));
      }));

    // ---- List body (grouped by stage, draggable rows) ----
    const listView = React.createElement("div", { className: "blist" },
      D.stages.map((st) => {
        const items = cards.filter((c) => c.stage === st.id && visible(c));
        return React.createElement("div", { key: st.id, className: `bgroup ${overStage === st.id ? "bgroup-over" : ""}`,
          onDragOver: (e) => { e.preventDefault(); setOverStage(st.id); },
          onDragLeave: (e) => { if (e.currentTarget === e.target) setOverStage(null); },
          onDrop: () => onDrop(st.id) },
          React.createElement("div", { className: "bgroup-head" },
            React.createElement("span", { style: { width: 9, height: 9, borderRadius: 99, background: st.color } }),
            React.createElement("span", { style: { fontSize: 13, fontWeight: 650 } }, st.name),
            React.createElement("span", { className: "kcol-count" }, items.length),
            React.createElement("button", { className: "btn btn-subtle btn-sm", style: { marginLeft: "auto" }, onClick: () => setEditing({ stage: st.id }) }, React.createElement(Icon, { name: "plus", size: 14 }), "Add")),
          items.length === 0
            ? React.createElement("div", { className: "bgroup-empty" }, "Nothing here — drop or add content")
            : React.createElement("div", { className: "bgroup-rows" }, items.map((c) => Row(c))));
      }));

    return React.createElement("div", { className: "page wide" },
      React.createElement("div", { className: "page-head" },
        React.createElement("div", { className: "ph-text" },
          React.createElement("h2", null, "Content Board"),
          React.createElement("p", null, view === "board" ? "Every video and Short from first spark to posted — drag to move." : "All your content in a clean list — grouped by stage.")),
        React.createElement("div", { className: "ph-actions" },
          viewSeg,
          React.createElement("div", { className: "seg" },
            [["all", "All"], ["video", "Videos"], ["short", "Shorts"]].map(([v, l]) => React.createElement("button", { key: v, className: fmt === v ? "on" : "", onClick: () => setFmt(v) }, l))),
          React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 15 }), "Add content"))),
      view === "board" ? kanban : listView,
      editing && React.createElement(CardForm, { card: (editing !== "new" && editing.id) ? editing : null, presetStage: (editing && editing.stage) || "idea", onClose: () => setEditing(null) }),
      confirm && React.createElement(U.Confirm, { ...confirm, onClose: () => setConfirm(null) }),
    );
  }

  function CardForm({ card, presetStage, onClose }) {
    const D = window.DATA, Store = window.Store;
    const [f, setF] = useState(card || { title: "", format: "video", stage: presetStage || "idea", niche: "Explainer", pri: "med", due: "Jun 30" });
    const up = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = () => {
      if (!f.title.trim()) { window.toast("Add a title", "error"); return; }
      if (card) { Store.updateCard(card.id, f); window.toast("Content updated"); }
      else { Store.addCard(f); window.toast("Content added to board"); }
      onClose();
    };
    return React.createElement(U.Modal, { title: card ? "Edit content" : "Add content", subtitle: "A video or Short on your board", icon: "kanban", width: 500, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: save }, React.createElement(Icon, { name: "check", size: 15 }), card ? "Save changes" : "Add content")),
    },
      React.createElement(U.Field, { label: "Title" }, React.createElement(U.TextInput, { value: f.title, onChange: (v) => up("title", v), placeholder: "Video or Short title…", autoFocus: true })),
      React.createElement("div", { className: "row gap12", style: { alignItems: "flex-end" } },
        React.createElement(U.Field, { label: "Format" }, React.createElement(U.SegInput, { value: f.format, onChange: (v) => up("format", v), options: [{ value: "video", label: "Video" }, { value: "short", label: "Short" }] })),
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Stage" }, React.createElement(U.Select, { value: f.stage, onChange: (v) => up("stage", v), options: D.stages.map((s) => ({ value: s.id, label: s.name })) })))),
      React.createElement("div", { className: "row gap12" },
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Niche" }, React.createElement(U.Select, { value: f.niche, onChange: (v) => up("niche", v), options: window.NICHES }))),
        React.createElement(U.Field, { label: "Priority" }, React.createElement(U.SegInput, { value: f.pri, onChange: (v) => up("pri", v), options: [{ value: "high", label: "High" }, { value: "med", label: "Med" }, { value: "low", label: "Low" }] }))),
      React.createElement(U.Field, { label: "Target date" }, React.createElement(U.TextInput, { value: f.due, onChange: (v) => up("due", v), placeholder: "e.g. Jun 30" })),
    );
  }

  window.Board = Board;
})();
