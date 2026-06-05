/* Dashboard — content-management focus: ideas, scripts, scheduling, cadence.
   layout: "default" | "focus" | "compact" */
(function () {
  const { useState } = React;
  const Icon = window.Icon;

  function Dashboard({ layout = "default", onNav }) {
    const D = window.DATA, Charts = window.Charts, S = window.Shell, Store = window.Store, Eng = window.TopicEngine;
    const st = window.useStore();
    const tasks = st.tasks, cards = st.cards, ideas = st.ideas, activity = st.activity;
    const [newTask, setNewTask] = useState("");
    const toggleTask = (id) => Store.toggleTask(id);

    const byStage = (s) => cards.filter((c) => c.stage === s).length;
    const ideasCount = ideas.length;

    const profile = st.profile || {};
    const firstName = (profile.name || "Alex").split(/\s+/)[0];

    const Greeting = React.createElement("div", { className: "page-head" },
      React.createElement("div", { className: "ph-text" },
        React.createElement("h2", null, "Good morning, ", firstName, " 👋"),
        React.createElement("p", null, `${byStage("scheduled")} pieces scheduled · ${tasks.filter(t=>!t.done).length} content tasks today`)),
      React.createElement("div", { className: "ph-actions" },
        React.createElement("div", { className: "seg" },
          ["default", "focus", "compact"].map((l) => React.createElement("button", { key: l, className: layout === l ? "on" : "", onClick: () => window.__setDashLayout && window.__setDashLayout(l) }, l[0].toUpperCase() + l.slice(1)))),
        React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => onNav("ideas") }, React.createElement(Icon, { name: "plus", size: 15 }), "Capture idea")),
    );

    const kpis = [
      { label: "Ideas in vault", value: ideasCount, icon: "bulb", delta: "+5 this week", spark: D.ideaTrend, sparkColor: "var(--stage-idea)" },
      { label: "In scripting", value: byStage("script"), icon: "script", delta: "3 due soon", deltaDir: "up", spark: [1,2,2,3,2,3,4,3,3,3], sparkColor: "var(--stage-script)" },
      { label: "Scheduled", value: byStage("scheduled"), icon: "calendar", delta: "Next: Jun 5", spark: D.postTrend, sparkColor: "var(--stage-scheduled)" },
      { label: "Posted (June)", value: byStage("posted"), icon: "rocket", delta: "On pace", spark: D.postTrend, sparkColor: "var(--accent)" },
    ];

    // Posting cadence card
    const CadenceCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" },
        React.createElement(Icon, { name: "target", size: 17, style: { color: "var(--accent)" } }),
        React.createElement("h3", null, "Posting Cadence"),
        React.createElement("span", { className: "spacer" }),
        React.createElement("span", { className: "chip chip-soft" }, React.createElement(Icon, { name: "fire", size: 12 }), `${D.cadence.streak}-week streak`)),
      React.createElement("div", { className: "col", style: { gap: 18 } },
        [{ posted: cards.filter(c=>c.stage==="posted"&&c.format==="video").length, target: D.cadence.monthVideos.target, label: "Videos this month" }, { posted: cards.filter(c=>c.stage==="posted"&&c.format==="short").length, target: D.cadence.monthShorts.target, label: "Shorts this month" }].map((g, i) => {
          const pct = Math.min(100, Math.round((g.posted / g.target) * 100));
          const color = i === 0 ? D.formats.video.color : D.formats.short.color;
          return React.createElement("div", { key: i },
            React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginBottom: 7 } },
              React.createElement("span", { className: "row gap8", style: { fontSize: 13, fontWeight: 500 } }, React.createElement(Icon, { name: i === 0 ? "video" : "zap", size: 14, style: { color }, fill: i === 1 ? "current" : "none" }), g.label),
              React.createElement("span", { style: { fontSize: 12.5, fontWeight: 600 } }, `${g.posted} / ${g.target}`)),
            React.createElement("div", { className: "bar" }, React.createElement("i", { style: { width: pct + "%", background: color } })));
        })),
    );

    const TasksCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" },
        React.createElement(Icon, { name: "checkCircle", size: 17, style: { color: "var(--accent)" } }),
        React.createElement("h3", null, "Content To-Dos"),
        React.createElement("span", { className: "spacer" }),
        React.createElement("span", { className: "chip" }, `${tasks.filter(t => !t.done).length} open`)),
      React.createElement("div", { className: "col", style: { gap: 2 } },
        tasks.map((t) => React.createElement("div", { key: t.id, className: "task-row",
          style: { display: "flex", alignItems: "center", gap: 11, padding: "9px 8px", borderRadius: 8, opacity: t.done ? 0.5 : 1, transition: "0.15s" } },
          React.createElement("button", { onClick: () => toggleTask(t.id), style: { width: 18, height: 18, borderRadius: 6, border: t.done ? "none" : "1.8px solid var(--border-strong)", background: t.done ? "var(--accent)" : "transparent", display: "grid", placeItems: "center", flexShrink: 0, color: "#fff" } }, t.done && React.createElement(Icon, { name: "check", size: 12, stroke: 3 })),
          React.createElement("span", { className: "grow", style: { fontSize: 13.5, textDecoration: t.done ? "line-through" : "none" } }, t.title),
          React.createElement(S.FormatBadge, { format: t.format, size: "sm" }),
          React.createElement("span", { className: "chip", style: { fontSize: 11 } }, t.tag),
          React.createElement("span", { className: "muted", style: { fontSize: 12, minWidth: 48, textAlign: "right" } }, t.due),
          React.createElement("button", { className: "icon-btn task-del", style: { width: 24, height: 24 }, onClick: () => { Store.deleteTask(t.id); window.toast("Task removed"); } }, React.createElement(Icon, { name: "trash", size: 14 })))),
        React.createElement("form", { className: "row gap8", style: { marginTop: 8, paddingTop: 10, borderTop: "1px solid var(--border-faint)" }, onSubmit: (e) => { e.preventDefault(); if (newTask.trim()) { Store.addTask({ title: newTask, tag: "Idea" }); setNewTask(""); window.toast("Task added"); } } },
          React.createElement(Icon, { name: "plus", size: 15, style: { color: "var(--text-tertiary)" } }),
          React.createElement("input", { value: newTask, onChange: (e) => setNewTask(e.target.value), placeholder: "Add a content task…", style: { flex: 1, border: "none", background: "none", outline: "none", fontSize: 13, color: "var(--text)" } }),
          newTask.trim() && React.createElement("button", { type: "submit", className: "btn btn-primary btn-sm" }, "Add"))),
    );

    const ActivityCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "zap", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Recent Activity")),
      React.createElement("div", { className: "col", style: { gap: 14 } },
        activity.map((a, i) => React.createElement("div", { key: i, style: { display: "flex", gap: 11, alignItems: "flex-start" } },
          React.createElement("div", { style: { width: 28, height: 28, borderRadius: 8, background: "var(--accent-soft)", color: "var(--accent-strong)", display: "grid", placeItems: "center", flexShrink: 0 } }, React.createElement(Icon, { name: a.format === "short" ? "zap" : "video", size: 14, fill: a.format === "short" ? "current" : "none" })),
          React.createElement("div", { className: "grow", style: { fontSize: 13, lineHeight: 1.5 } },
            React.createElement("span", { style: { fontWeight: 600 } }, "You"), ` ${a.action} `,
            React.createElement("span", { style: { fontWeight: 600, color: "var(--accent-strong)" } }, a.target),
            a.detail ? ` ${a.detail}` : "",
            React.createElement("div", { className: "muted", style: { fontSize: 11.5, marginTop: 1 } }, a.time)))),
    ));

    // Upcoming uploads
    const upcoming = cards.filter((c) => ["scheduled", "ready"].includes(c.stage)).slice(0, 5);
    const UpcomingCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" },
        React.createElement(Icon, { name: "rocket", size: 17, style: { color: "var(--accent)" } }),
        React.createElement("h3", null, "Upcoming Uploads"),
        React.createElement("span", { className: "spacer" }),
        React.createElement("button", { className: "btn btn-subtle btn-sm", onClick: () => onNav("calendar") }, "Schedule", React.createElement(Icon, { name: "chevRight", size: 14 }))),
      React.createElement("div", { className: "col", style: { gap: 12 } },
        upcoming.map((c) => {
          const st = D.stages.find((s) => s.id === c.stage);
          return React.createElement("div", { key: c.id, style: { display: "flex", gap: 12, alignItems: "center" } },
            React.createElement("div", { style: { width: c.format === "short" ? 44 : 76, flexShrink: 0 } }, React.createElement(S.Thumb, { grad: c.grad, glyph: null, aspect: c.format === "short" ? "9/12" : "16/9" })),
            React.createElement("div", { className: "grow", style: { minWidth: 0 } },
              React.createElement("div", { className: "row gap8", style: { marginBottom: 3 } }, React.createElement(S.FormatBadge, { format: c.format, size: "sm" })),
              React.createElement("div", { style: { fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, c.title),
              React.createElement("div", { className: "row gap8", style: { marginTop: 4 } },
                c.publishAt
                  ? React.createElement("span", { className: "chip chip-soft", style: { fontSize: 10.5 } }, React.createElement(Icon, { name: "rocket", size: 11 }), c.publishAt)
                  : React.createElement("span", { className: "chip", style: { fontSize: 10.5 } }, React.createElement("span", { className: "ico", style: { color: st.color } }), st.name, " · ready"))));
        })),
    );

    // Ideas spotlight (top scored not yet scripted)
    const topIdeas = [...ideas].sort((a, b) => b.score - a.score).slice(0, 4);
    const IdeasCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" },
        React.createElement(Icon, { name: "bulb", size: 17, style: { color: "var(--accent)" } }),
        React.createElement("h3", null, "Top Ideas to Develop"),
        React.createElement("span", { className: "spacer" }),
        React.createElement("button", { className: "btn btn-subtle btn-sm", onClick: () => onNav("ideas") }, "Vault", React.createElement(Icon, { name: "chevRight", size: 14 }))),
      React.createElement("div", { className: "col", style: { gap: 10 } },
        topIdeas.map((idea) => React.createElement("button", { key: idea.id, onClick: () => onNav("ideas"), style: { display: "flex", gap: 11, alignItems: "center", padding: "9px 10px", borderRadius: 9, textAlign: "left", width: "100%", border: "1px solid var(--border-faint)", transition: "0.14s" },
          onMouseEnter: (e) => e.currentTarget.style.background = "var(--surface-hover)", onMouseLeave: (e) => e.currentTarget.style.background = "transparent" },
          React.createElement("div", { style: { width: 34, height: 34, borderRadius: 9, background: idea.score >= 85 ? "var(--accent-soft)" : "var(--surface-sunken)", color: idea.score >= 85 ? "var(--accent-strong)" : "var(--text-secondary)", display: "grid", placeItems: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 } }, idea.score),
          React.createElement("div", { className: "grow", style: { minWidth: 0 } },
            React.createElement("div", { style: { fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, idea.title),
            React.createElement("div", { className: "row gap6", style: { marginTop: 3 } }, React.createElement(S.FormatBadge, { format: idea.format, size: "sm" }), React.createElement("span", { className: "chip", style: { fontSize: 10 } }, idea.status))),
          React.createElement(Icon, { name: "chevRight", size: 15, style: { color: "var(--text-faint)" } })))),
    );

    const CalCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" },
        React.createElement(Icon, { name: "calendar", size: 17, style: { color: "var(--accent)" } }),
        React.createElement("h3", null, "This Month"),
        React.createElement("span", { className: "sub" }, "June 2026"),
        React.createElement("span", { className: "spacer" }),
        React.createElement("button", { className: "btn btn-subtle btn-sm", onClick: () => onNav("calendar") }, "Open")),
      React.createElement(MiniCalendar, { onNav }),
    );

    // ===== layouts =====
    // Topic Radar spotlight — the channel's #1 "what to upload next" pick
    const sugs = Eng.suggest(st);
    const pick = sugs[0];
    const RadarCard = pick && React.createElement("div", { className: "card card-pad", style: { position: "relative", overflow: "hidden" } },
      React.createElement("div", { style: { position: "absolute", inset: 0, background: `linear-gradient(120deg, color-mix(in srgb, ${pick.sourceColor} 11%, transparent), transparent 65%)`, pointerEvents: "none" } }),
      React.createElement("div", { style: { position: "relative" } },
        React.createElement("div", { className: "card-h" },
          React.createElement(Icon, { name: "radar", size: 17, style: { color: "var(--accent)" } }),
          React.createElement("h3", null, "Upload Next"),
          React.createElement("span", { className: "sub" }, "Topic Radar"),
          React.createElement("span", { className: "spacer" }),
          React.createElement("button", { className: "btn btn-subtle btn-sm", onClick: () => onNav("radar") }, "Open radar", React.createElement(Icon, { name: "chevRight", size: 14 }))),
        React.createElement("div", { className: "row gap10", style: { alignItems: "flex-start" } },
          React.createElement("div", { style: { width: 46, height: 46, borderRadius: 12, flexShrink: 0, display: "grid", placeItems: "center", fontSize: 17, fontWeight: 750, letterSpacing: "-0.02em", background: pick.score >= 85 ? "var(--accent-soft)" : "var(--surface-sunken)", color: pick.score >= 85 ? "var(--accent-strong)" : "var(--text-secondary)" } }, pick.score),
          React.createElement("div", { className: "grow", style: { minWidth: 0 } },
            React.createElement("div", { className: "row gap8", style: { marginBottom: 5 } },
              React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 650, padding: "2px 8px", borderRadius: 99, color: pick.sourceColor, background: `color-mix(in srgb, ${pick.sourceColor} 14%, transparent)` } }, React.createElement(Icon, { name: pick.sourceIcon, size: 11 }), pick.sourceLabel),
              React.createElement(S.FormatBadge, { format: pick.format, size: "sm" })),
            React.createElement("div", { style: { fontSize: 14.5, fontWeight: 650, lineHeight: 1.3, letterSpacing: "-0.01em", marginBottom: 4 } }, pick.title),
            React.createElement("p", { className: "muted", style: { fontSize: 12, lineHeight: 1.5, margin: 0 } }, pick.reason))),
        React.createElement("div", { className: "row gap8", style: { marginTop: 14 } },
          pick.source === "vault"
            ? React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => onNav("ideas") }, React.createElement(Icon, { name: "bulb", size: 14 }), "Open in vault")
            : React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => { Store.topicToIdea(pick); window.toast("Added to your Ideas Vault ✨"); } }, React.createElement(Icon, { name: "plus", size: 14 }), "Add to vault"),
          React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => onNav("radar") }, "See ", sugs.length - 1, " more"))));

    // Content Mix — pillar balance at a glance
    const mix = Eng.pillarMix(st);
    const stratScore = Eng.strategyScore(st);
    const MixCard = React.createElement("div", { className: "card card-pad" },
      React.createElement("div", { className: "card-h" },
        React.createElement(Icon, { name: "scale", size: 17, style: { color: "var(--accent)" } }),
        React.createElement("h3", null, "Content Mix"),
        React.createElement("span", { className: "spacer" }),
        React.createElement("span", { className: "chip", style: { color: stratScore >= 80 ? "var(--accent-strong)" : "var(--amber)", background: stratScore >= 80 ? "var(--accent-soft)" : "color-mix(in srgb, var(--amber) 15%, transparent)" } }, stratScore, " / 100"),
        React.createElement("button", { className: "btn btn-subtle btn-sm", onClick: () => onNav("pillars") }, "Tune", React.createElement(Icon, { name: "chevRight", size: 14 }))),
      React.createElement("div", { className: "col", style: { gap: 11 } },
        mix.map((m) => React.createElement("div", { key: m.id },
          React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginBottom: 5, fontSize: 12.5 } },
            React.createElement("span", { className: "row gap6", style: { fontWeight: 550 } }, React.createElement("span", { style: { width: 8, height: 8, borderRadius: 99, background: m.color } }), m.name),
            React.createElement("span", { className: "muted", style: { fontSize: 11.5 } }, m.actual, "% ", React.createElement("span", { style: { color: "var(--text-faint)" } }, "/ ", m.target, "%"))),
          React.createElement("div", { className: "bar", style: { position: "relative", height: 7 } },
            React.createElement("i", { style: { width: Math.min(100, m.actual) + "%", background: m.color } }),
            React.createElement("span", { style: { position: "absolute", top: -2, bottom: -2, left: `calc(${Math.min(100, m.target)}% - 1px)`, width: 2, background: "var(--text)", opacity: 0.4, borderRadius: 2 } })))))); 

    const kpiRow = React.createElement("div", { className: "kpi-grid stagger", style: { marginBottom: 18 } }, kpis.map((k, i) => React.createElement("div", { key: i, style: { animationDelay: i * 50 + "ms" } }, React.createElement(S.Stat, k))));

    if (layout === "compact") {
      return React.createElement("div", { className: "page" }, Greeting, kpiRow,
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 } }, RadarCard, IdeasCard, UpcomingCard, MixCard, TasksCard, CadenceCard, ActivityCard, CalCard));
    }
    if (layout === "focus") {
      return React.createElement("div", { className: "page" }, Greeting,
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(280px,1fr)", gap: 18, alignItems: "start" } },
          React.createElement("div", { className: "col", style: { gap: 18 } }, kpiRow, RadarCard, IdeasCard, UpcomingCard),
          React.createElement("div", { className: "col", style: { gap: 18 } }, MixCard, CadenceCard, TasksCard, ActivityCard)));
    }
    return React.createElement("div", { className: "page" }, Greeting, kpiRow,
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "minmax(0,1.7fr) minmax(300px,1fr)", gap: 18, alignItems: "start" } },
        React.createElement("div", { className: "col", style: { gap: 18 } }, RadarCard, IdeasCard, TasksCard, CalCard),
        React.createElement("div", { className: "col", style: { gap: 18 } }, UpcomingCard, MixCard, CadenceCard, ActivityCard)));
  }

  function MiniCalendar({ onNav }) {
    const D = window.DATA;
    const daysInMonth = 30, firstDay = 1;
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    const evByDay = {};
    D.calEvents.forEach((e) => { (evByDay[e.day] = evByDay[e.day] || []).push(e); });
    const colorFor = (e) => e.format === "short" ? D.formats.short.color : D.formats.video.color;
    return React.createElement("div", null,
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, marginBottom: 6 } },
        ["M", "T", "W", "T", "F", "S", "S"].map((d, i) => React.createElement("div", { key: i, style: { textAlign: "center", fontSize: 10.5, fontWeight: 600, color: "var(--text-faint)" } }, d))),
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4 } },
        cells.map((d, i) => React.createElement("button", { key: i, onClick: () => d && onNav("calendar"),
          style: { aspectRatio: "1", borderRadius: 8, border: d === 3 ? "1.5px solid var(--accent)" : "1px solid transparent", background: d ? "var(--surface-2)" : "transparent", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", padding: 4, position: "relative", cursor: d ? "pointer" : "default" } },
          d && React.createElement("span", { style: { fontSize: 11, fontWeight: d === 3 ? 700 : 500, color: d === 3 ? "var(--accent-strong)" : "var(--text-secondary)" } }, d),
          d && evByDay[d] && React.createElement("div", { style: { display: "flex", gap: 2, marginTop: "auto", flexWrap: "wrap", justifyContent: "center" } },
            evByDay[d].slice(0, 3).map((e, j) => React.createElement("span", { key: j, style: { width: 5, height: 5, borderRadius: 99, background: colorFor(e) } })))))),
    );
  }

  window.Dashboard = Dashboard;
})();
