/* "Create" modules: Ideas Vault + Scripts — fully functional CRUD via Store. */
(function () {
  const { useState } = React;
  const Icon = window.Icon;
  const U = window.UI;

  const NICHES = ["Explainer", "Tutorial", "Listicle", "Comparison", "Opinion", "News", "Story", "Tips", "Review", "Course"];

  // ===================== Ideas Vault =====================
  function Ideas() {
    const D = window.DATA, S = window.Shell, Store = window.Store;
    const ideas = window.useStore((s) => s.ideas);
    const [status, setStatus] = useState("All");
    const [fmt, setFmt] = useState("all");
    const [q, setQ] = useState("");
    const [sort, setSort] = useState("score");
    const [sel, setSel] = useState(null);
    const [editing, setEditing] = useState(null); // idea object or "new"
    const [confirm, setConfirm] = useState(null);
    window.UI.useNewIntent("idea", () => setEditing("new"));

    const statuses = ["All", ...D.ideaStatuses];
    let list = ideas.filter((i) =>
      (status === "All" || i.status === status) &&
      (fmt === "all" || i.format === fmt) &&
      i.title.toLowerCase().includes(q.toLowerCase()));
    list = [...list].sort((a, b) => sort === "score" ? b.score - a.score : b.saves - a.saves);
    const counts = { video: ideas.filter((i) => i.format === "video").length, short: ideas.filter((i) => i.format === "short").length };

    const doDelete = (idea) => setConfirm({ title: "Delete idea?", message: `"${idea.title}" will be permanently removed from your vault.`, onConfirm: () => { Store.deleteIdea(idea.id); setSel(null); window.toast("Idea deleted"); } });
    const doStartScript = (idea) => { Store.startScript(idea.id); setSel(null); window.toast("Script started — find it in Scripts"); };

    const card = (idea, i) => React.createElement("div", {
      key: idea.id, className: "card card-pad", onClick: () => setSel(idea),
      style: { animationDelay: Math.min(i, 10) * 35 + "ms", display: "flex", flexDirection: "column", gap: 11, cursor: "pointer", transition: "0.15s" },
      onMouseEnter: (e) => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.transform = "translateY(-1px)"; },
      onMouseLeave: (e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "none"; },
    },
      React.createElement("div", { className: "row", style: { justifyContent: "space-between" } },
        React.createElement(S.FormatBadge, { format: idea.format }),
        React.createElement("span", { className: "chip", style: { color: D.statusColor[idea.status], fontSize: 11 } }, React.createElement("span", { className: "ico" }), idea.status)),
      React.createElement("div", { style: { fontSize: 15, fontWeight: 650, lineHeight: 1.3, letterSpacing: "-0.01em" } }, idea.title),
      idea.hook && React.createElement("div", { style: { fontSize: 12.5, fontStyle: "italic", color: "var(--text-secondary)", borderLeft: "2px solid var(--accent)", paddingLeft: 9, lineHeight: 1.45 } }, "\u201C", idea.hook, "\u201D"),
      idea.angle && React.createElement("p", { className: "muted", style: { fontSize: 12.5, margin: 0, lineHeight: 1.5 } }, idea.angle),
      React.createElement("div", { className: "row", style: { gap: 8, marginTop: "auto", paddingTop: 10, borderTop: "1px solid var(--border-faint)", justifyContent: "space-between" } },
        React.createElement("span", { className: "chip", style: { fontSize: 11 } }, idea.niche),
        React.createElement("div", { className: "row gap12" },
          React.createElement("span", { className: "row gap6", title: "Idea score", style: { fontSize: 12.5, fontWeight: 600, color: idea.score >= 85 ? "var(--accent-strong)" : "var(--text-secondary)" } }, React.createElement(Icon, { name: "gauge", size: 14 }), idea.score),
          React.createElement("span", { className: "row gap6", title: "Saves", style: { fontSize: 12.5, color: "var(--text-tertiary)" } }, React.createElement(Icon, { name: "pin", size: 13 }), idea.saves))),
    );

    return React.createElement("div", { className: "page" },
      React.createElement("div", { className: "page-head" },
        React.createElement("div", { className: "ph-text" },
          React.createElement("h2", null, "Ideas Vault"),
          React.createElement("p", null, `${ideas.length} ideas · ${counts.video} videos · ${counts.short} shorts`)),
        React.createElement("div", { className: "ph-actions" },
          React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => { Store.addIdea(aiIdea()); window.toast("AI added a fresh idea ✨"); } }, React.createElement(Icon, { name: "brain", size: 15, style: { color: "var(--accent)" } }), "AI Brainstorm"),
          React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 15 }), "New idea"))),

      React.createElement("div", { className: "card", style: { padding: "15px 20px", marginBottom: 18, display: "flex", alignItems: "center", gap: 14, background: "linear-gradient(120deg, var(--accent-soft-2), transparent)", borderColor: "var(--accent-soft)" } },
        React.createElement("div", { style: { width: 40, height: 40, borderRadius: 11, background: "linear-gradient(140deg,var(--accent),var(--accent-strong))", display: "grid", placeItems: "center", color: "#fff", flexShrink: 0 } }, React.createElement(Icon, { name: "brain", size: 20 })),
        React.createElement("div", { className: "grow" },
          React.createElement("div", { style: { fontSize: 13.5, fontWeight: 650 } }, "AI Idea Assistant"),
          React.createElement("div", { className: "muted", style: { fontSize: 12.5 } }, "Stuck? I can suggest ideas based on what's trending in your niche.")),
        React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => { Store.addIdea(aiIdea()); window.toast("AI added a fresh idea ✨"); } }, "Generate idea")),

      React.createElement("div", { className: "row", style: { gap: 10, marginBottom: 16, flexWrap: "wrap" } },
        React.createElement("div", { className: "row gap8", style: { padding: "7px 12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 9, flex: 1, minWidth: 180, maxWidth: 300 } },
          React.createElement(Icon, { name: "search2", size: 15, style: { color: "var(--text-tertiary)" } }),
          React.createElement("input", { value: q, onChange: (e) => setQ(e.target.value), placeholder: "Search ideas…", style: { border: "none", background: "none", outline: "none", fontSize: 13, width: "100%", color: "var(--text)" } })),
        React.createElement("div", { className: "seg" }, [["all", "All"], ["video", "Videos"], ["short", "Shorts"]].map(([v, l]) => React.createElement("button", { key: v, className: fmt === v ? "on" : "", onClick: () => setFmt(v) }, l))),
        React.createElement("div", { className: "seg" }, statuses.map((s) => React.createElement("button", { key: s, className: status === s ? "on" : "", onClick: () => setStatus(s) }, s))),
        React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => setSort(sort === "score" ? "saves" : "score") }, React.createElement(Icon, { name: "sliders", size: 14 }), sort === "score" ? "Score" : "Saves")),

      list.length === 0
        ? React.createElement("div", { className: "empty" }, React.createElement("div", { className: "empty-ic" }, React.createElement(Icon, { name: "bulb", size: 26 })), React.createElement("h3", null, "No ideas here yet"), React.createElement("p", null, "Capture your first idea, or let the AI assistant suggest one."), React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 15 }), "New idea"))
        : React.createElement("div", { className: "stagger", style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", gap: 14 } }, list.map(card)),

      sel && React.createElement(IdeaDrawer, { idea: ideas.find((i) => i.id === sel.id) || sel, onClose: () => setSel(null), onEdit: () => setEditing(sel), onDelete: () => doDelete(sel), onStart: () => doStartScript(sel), onStatus: (st) => Store.updateIdea(sel.id, { status: st }) }),
      editing && React.createElement(IdeaForm, { idea: editing === "new" ? null : editing, onClose: () => setEditing(null) }),
      confirm && React.createElement(U.Confirm, { ...confirm, onClose: () => setConfirm(null) }),
    );
  }

  function aiIdea() {
    const pool = [
      { title: "The npm package that replaced 200 lines of my code", format: "short", niche: "Tips", hook: "I deleted 200 lines with one install.", angle: "Quick before/after reveal." },
      { title: "Why your tests are slow (and how to fix them)", format: "video", niche: "Tutorial", hook: "", angle: "Profile a real suite, cut runtime in half." },
      { title: "I ranked every JS runtime in 2026", format: "video", niche: "Comparison", hook: "Node, Deno, Bun — only one wins.", angle: "Benchmarks + DX verdict." },
      { title: "Stop writing comments. Do this instead.", format: "short", niche: "Opinion", hook: "Your comments are lying to you.", angle: "Self-documenting code patterns." },
    ];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { ...pick, status: "Spark", score: 70 + Math.floor(Math.random() * 20), pri: "med", saves: 0, inspo: "AI Assistant" };
  }

  // ---- Idea detail drawer (view + actions + quick status) ----
  function IdeaDrawer({ idea, onClose, onEdit, onDelete, onStart, onStatus }) {
    const D = window.DATA, S = window.Shell;
    return React.createElement("div", { className: "drawer-scrim", onClick: onClose },
      React.createElement("div", { className: "drawer", onClick: (e) => e.stopPropagation() },
        React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginBottom: 18 } },
          React.createElement(S.FormatBadge, { format: idea.format }),
          React.createElement("div", { className: "row gap6" },
            React.createElement("button", { className: "icon-btn", onClick: onEdit, title: "Edit" }, React.createElement(Icon, { name: "edit", size: 17 })),
            React.createElement("button", { className: "icon-btn", onClick: onDelete, title: "Delete" }, React.createElement(Icon, { name: "trash", size: 17 })),
            React.createElement("button", { className: "icon-btn", onClick: onClose }, React.createElement(Icon, { name: "x", size: 18 })))),
        React.createElement("h2", { style: { fontSize: 21, fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 14px", lineHeight: 1.25 } }, idea.title),
        React.createElement(DField, { label: "Status", icon: "circle" },
          React.createElement(U.SegInput, { value: idea.status, onChange: onStatus, options: D.ideaStatuses })),
        React.createElement("div", { className: "row gap8 wrap", style: { marginBottom: 18 } },
          React.createElement("span", { className: "chip" }, idea.niche),
          React.createElement(S.Pri, { level: idea.pri }),
          React.createElement("span", { className: "chip" }, React.createElement(Icon, { name: "gauge", size: 12 }), "Score ", idea.score),
          React.createElement("span", { className: "chip" }, React.createElement(Icon, { name: "pin", size: 12 }), idea.saves, " saves")),
        idea.hook && React.createElement(DField, { label: "Hook", icon: "fire" }, React.createElement("div", { style: { fontSize: 15, fontWeight: 600, fontStyle: "italic", lineHeight: 1.4 } }, "\u201C", idea.hook, "\u201D")),
        idea.angle && React.createElement(DField, { label: "Angle", icon: "target" }, React.createElement("p", { style: { fontSize: 13.5, lineHeight: 1.6, margin: 0, color: "var(--text-secondary)" } }, idea.angle)),
        React.createElement(DField, { label: "Inspiration", icon: "sparkle" }, React.createElement("span", { className: "chip chip-soft" }, idea.inspo || "—")),
        React.createElement(DField, { label: "Idea score", icon: "gauge" },
          React.createElement("div", { className: "row gap10" },
            React.createElement("div", { className: "bar", style: { flex: 1, height: 8 } }, React.createElement("i", { style: { width: idea.score + "%", background: idea.score >= 85 ? "var(--accent)" : "var(--amber)" } })),
            React.createElement("span", { style: { fontWeight: 700, fontSize: 15 } }, idea.score))),
        React.createElement("div", { className: "row gap8", style: { marginTop: 24 } },
          React.createElement("button", { className: "btn btn-primary", style: { flex: 1, justifyContent: "center" }, onClick: onStart }, React.createElement(Icon, { name: "script", size: 15 }), "Start script"),
          React.createElement("button", { className: "btn btn-ghost", onClick: onEdit }, React.createElement(Icon, { name: "edit", size: 15 }), "Edit"))),
    );
  }
  function DField({ label, icon, children }) {
    return React.createElement("div", { style: { marginBottom: 18 } },
      React.createElement("div", { className: "row gap8", style: { fontSize: 11.5, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 8 } },
        React.createElement(Icon, { name: icon, size: 13 }), label),
      children);
  }

  // ---- Idea create/edit form ----
  function IdeaForm({ idea, onClose }) {
    const D = window.DATA, Store = window.Store;
    const [f, setF] = useState(idea || { title: "", format: "video", niche: "Explainer", status: "Spark", pri: "med", score: 75, hook: "", angle: "", inspo: "Manual" });
    const up = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = () => {
      if (!f.title.trim()) { window.toast("Give your idea a title", "error"); return; }
      if (idea) { Store.updateIdea(idea.id, f); window.toast("Idea updated"); }
      else { Store.addIdea(f); window.toast("Idea added to vault"); }
      onClose();
    };
    return React.createElement(U.Modal, { title: idea ? "Edit idea" : "New idea", subtitle: idea ? "Update the details below" : "Capture a video or Short idea", icon: "bulb", width: 520, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: save }, React.createElement(Icon, { name: "check", size: 15 }), idea ? "Save changes" : "Add idea")),
    },
      React.createElement(U.Field, { label: "Title" }, React.createElement(U.TextInput, { value: f.title, onChange: (v) => up("title", v), placeholder: "e.g. Why everyone is switching to Bun", autoFocus: true })),
      React.createElement("div", { className: "row gap12", style: { alignItems: "flex-end" } },
        React.createElement(U.Field, { label: "Format" }, React.createElement(U.SegInput, { value: f.format, onChange: (v) => up("format", v), options: [{ value: "video", label: "Video" }, { value: "short", label: "Short" }] })),
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Status" }, React.createElement(U.Select, { value: f.status, onChange: (v) => up("status", v), options: D.ideaStatuses })))),
      React.createElement("div", { className: "row gap12" },
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Niche" }, React.createElement(U.Select, { value: f.niche, onChange: (v) => up("niche", v), options: NICHES }))),
        React.createElement(U.Field, { label: "Priority" }, React.createElement(U.SegInput, { value: f.pri, onChange: (v) => up("pri", v), options: [{ value: "high", label: "High" }, { value: "med", label: "Med" }, { value: "low", label: "Low" }] }))),
      React.createElement(U.Field, { label: `Idea score — ${f.score}`, hint: "How promising is this? 0–100" },
        React.createElement("input", { type: "range", min: 0, max: 100, value: f.score, onChange: (e) => up("score", +e.target.value), style: { width: "100%", accentColor: "var(--accent)" } })),
      React.createElement(U.Field, { label: "Hook", hint: "The first line that grabs attention" }, React.createElement(U.TextArea, { value: f.hook, onChange: (v) => up("hook", v), placeholder: "You've been doing X wrong this whole time…", rows: 2 })),
      React.createElement(U.Field, { label: "Angle / notes" }, React.createElement(U.TextArea, { value: f.angle, onChange: (v) => up("angle", v), placeholder: "What makes this video worth making?", rows: 3 })),
      React.createElement(U.Field, { label: "Inspiration source" }, React.createElement(U.TextInput, { value: f.inspo, onChange: (v) => up("inspo", v), placeholder: "e.g. Comment request, Hacker News…" })),
    );
  }

  // ===================== Scripts =====================
  function Scripts() {
    const D = window.DATA, S = window.Shell, Store = window.Store;
    const cards = window.useStore((s) => s.cards);
    const scripts = cards.filter((c) => ["script", "ready", "scheduled"].includes(c.stage));
    const [selId, setSelId] = useState(null);
    const [confirm, setConfirm] = useState(null);
    const [newOpen, setNewOpen] = useState(false);
    const sel = scripts.find((c) => c.id === selId) || scripts[0];
    window.UI.useNewIntent("script", () => setNewOpen(true));

    if (!sel) {
      return React.createElement("div", { className: "page" },
        React.createElement(ScriptsHeader, { onNew: () => setNewOpen(true) }),
        React.createElement("div", { className: "empty" }, React.createElement("div", { className: "empty-ic" }, React.createElement(Icon, { name: "script", size: 26 })), React.createElement("h3", null, "No scripts yet"), React.createElement("p", null, "Start a script from an idea, or create a blank one here."), React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setNewOpen(true) }, React.createElement(Icon, { name: "plus", size: 15 }), "New script")),
        newOpen && React.createElement(NewScriptForm, { onClose: () => setNewOpen(false), onCreated: (id) => setSelId(id) }));
    }

    const isShort = sel.format === "short";
    const words = (sel.scriptText || "").trim().split(/\s+/).filter(Boolean).length;
    const readMin = isShort ? Math.max(15, Math.round(words / 2.6)) + "s" : Math.max(1, Math.round(words / 150)) + " min";

    return React.createElement("div", { className: "page wide" },
      ScriptsHeader({ onNew: () => setNewOpen(true), sel, onMarkReady: () => { Store.updateCard(sel.id, { stage: "ready", scriptPct: 100 }); window.toast("Marked ready to record"); }, onDelete: () => setConfirm({ title: "Delete script?", message: `"${sel.title}" and its script will be removed.`, onConfirm: () => { Store.deleteCard(sel.id); setSelId(null); window.toast("Script deleted"); } }) }),
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "230px minmax(0,1fr) 280px", gap: 18, alignItems: "start" } },
        // list
        React.createElement("div", { className: "card", style: { overflow: "hidden" } },
          React.createElement("div", { style: { padding: "10px 14px", borderBottom: "1px solid var(--border)", fontSize: 11.5, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.03em", display: "flex", justifyContent: "space-between", alignItems: "center" } }, `Scripts (${scripts.length})`,
            React.createElement("button", { className: "icon-btn", style: { width: 24, height: 24 }, onClick: () => setNewOpen(true) }, React.createElement(Icon, { name: "plus", size: 15 }))),
          scripts.map((sc, i) => React.createElement("button", { key: sc.id, onClick: () => setSelId(sc.id), style: { display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-start", padding: "11px 14px", width: "100%", textAlign: "left", borderBottom: i < scripts.length - 1 ? "1px solid var(--border-faint)" : "none", background: sel.id === sc.id ? "var(--surface-hover)" : "transparent", borderLeft: sel.id === sc.id ? "2px solid var(--accent)" : "2px solid transparent" } },
            React.createElement(S.FormatBadge, { format: sc.format, size: "sm" }),
            React.createElement("span", { style: { fontSize: 12.5, fontWeight: 600, lineHeight: 1.35 } }, sc.title),
            React.createElement("span", { className: "chip", style: { fontSize: 10.5 } }, React.createElement("span", { className: "ico", style: { color: D.stages.find((s) => s.id === sc.stage).color } }), D.stages.find((s) => s.id === sc.stage).name))),
        ),
        // editor
        React.createElement("div", { className: "card", style: { overflow: "hidden" } },
          React.createElement("div", { style: { display: "flex", gap: 6, padding: "10px 14px", borderBottom: "1px solid var(--border)", alignItems: "center", flexWrap: "wrap" } },
            React.createElement(S.FormatBadge, { format: sel.format, size: "sm" }),
            React.createElement("span", { style: { fontSize: 13, fontWeight: 650, marginLeft: 4 } }, sel.title),
            React.createElement("span", { className: "spacer grow" }),
            React.createElement("span", { className: "chip" }, `${words} words`),
            React.createElement("span", { className: "chip" }, React.createElement(Icon, { name: "clock", size: 12 }), readMin)),
          React.createElement("textarea", { value: sel.scriptText || "", onChange: (e) => Store.updateCard(sel.id, { scriptText: e.target.value }), placeholder: "Start writing your script…", style: { width: "100%", minHeight: 440, border: "none", outline: "none", padding: "20px 24px", fontSize: 14.5, lineHeight: 1.7, resize: "vertical", background: "transparent", fontFamily: "var(--font)", color: "var(--text)" } })),
        // right rail
        React.createElement("div", { className: "col", style: { gap: 18 } },
          React.createElement("div", { className: "card card-pad", style: { background: "linear-gradient(150deg,var(--accent-soft-2),transparent)", borderColor: "var(--accent-soft)" } },
            React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "sparkle", size: 16, style: { color: "var(--accent)" } }), React.createElement("h3", null, "AI Script Helper")),
            React.createElement("div", { className: "col gap8" }, [
              ["Punch up the hook", () => Store.updateCard(sel.id, { scriptText: aiHook(sel.format) + "\n\n" + (sel.scriptText || "") })],
              ["Add a CTA", () => Store.updateCard(sel.id, { scriptText: (sel.scriptText || "") + "\n\n## CTA\nIf this helped, subscribe — I post every week." })],
              ["Generate a title", () => window.toast("Suggested: \"" + sel.title + " (2026 Guide)\"", "info")],
            ].map(([a, fn]) => React.createElement("button", { key: a, className: "btn btn-ghost btn-sm", style: { justifyContent: "flex-start", width: "100%" }, onClick: () => { fn(); window.toast("AI updated your script ✨"); } }, React.createElement(Icon, { name: "zap", size: 14, style: { color: "var(--accent)" } }), a)))),
          React.createElement("div", { className: "card card-pad" },
            React.createElement("div", { className: "card-h" }, React.createElement("h3", null, "Status")),
            React.createElement(U.SegInput, { value: sel.stage === "script" ? "script" : "ready", onChange: (v) => Store.updateCard(sel.id, { stage: v, scriptPct: v === "ready" ? 100 : (sel.scriptPct || 50) }), options: [{ value: "script", label: "Drafting" }, { value: "ready", label: "Ready" }] }),
            React.createElement("div", { className: "mt16" },
              React.createElement("button", { className: "btn btn-ghost btn-sm", style: { width: "100%", justifyContent: "center" }, onClick: () => { window.location.hash = ""; document.querySelector(".content").scrollTo(0,0); window.__goto && window.__goto("calendar"); } }, React.createElement(Icon, { name: "calendar", size: 14 }), "Schedule this")))),
      ),
      newOpen && React.createElement(NewScriptForm, { onClose: () => setNewOpen(false), onCreated: (id) => setSelId(id) }),
      confirm && React.createElement(U.Confirm, { ...confirm, onClose: () => setConfirm(null) }),
    );
  }

  function ScriptsHeader({ onNew, sel, onMarkReady, onDelete }) {
    return React.createElement("div", { className: "page-head" },
      React.createElement("div", { className: "ph-text" }, React.createElement("h2", null, "Scripts"), React.createElement("p", null, "Write, refine and approve scripts for every video and Short.")),
      React.createElement("div", { className: "ph-actions" },
        sel && React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: onDelete }, React.createElement(Icon, { name: "trash", size: 15 }), "Delete"),
        sel && React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: onMarkReady }, React.createElement(Icon, { name: "check", size: 15 }), "Mark ready"),
        React.createElement("button", { className: "btn btn-primary btn-sm", onClick: onNew }, React.createElement(Icon, { name: "plus", size: 15 }), "New script")));
  }
  function aiHook(format) {
    const hooks = format === "short"
      ? ["## Hook (0:00–0:03)\nStop scrolling — this 5-second trick will save you hours."]
      : ["## Hook (0:00–0:08)\nWhat I'm about to show you took me years to learn. You'll get it in 8 minutes."];
    return hooks[0];
  }
  function NewScriptForm({ onClose, onCreated }) {
    const Store = window.Store;
    const [f, setF] = useState({ title: "", format: "video", niche: "Explainer" });
    const up = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = () => {
      if (!f.title.trim()) { window.toast("Give the script a title", "error"); return; }
      const card = Store.addCard({ ...f, stage: "script", scriptPct: 5, scriptText: `# ${f.title}\n\n## Hook\n\n## Intro\n\n## Main\n\n## CTA\n` });
      window.toast("Script created"); onClose(); onCreated && onCreated(card.id);
    };
    return React.createElement(U.Modal, { title: "New script", subtitle: "Start a blank script", icon: "script", width: 480, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: save }, React.createElement(Icon, { name: "check", size: 15 }), "Create script")),
    },
      React.createElement(U.Field, { label: "Title" }, React.createElement(U.TextInput, { value: f.title, onChange: (v) => up("title", v), placeholder: "Working title…", autoFocus: true })),
      React.createElement("div", { className: "row gap12" },
        React.createElement(U.Field, { label: "Format" }, React.createElement(U.SegInput, { value: f.format, onChange: (v) => up("format", v), options: [{ value: "video", label: "Video" }, { value: "short", label: "Short" }] })),
        React.createElement("div", { className: "grow" }, React.createElement(U.Field, { label: "Niche" }, React.createElement(U.Select, { value: f.niche, onChange: (v) => up("niche", v), options: NICHES })))),
    );
  }

  window.Ideas = Ideas; window.Scripts = Scripts;
  window.NICHES = NICHES;
})();
