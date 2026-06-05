/* Topic Radar — "what should I upload next?"
   Surfaces scored, explained topic suggestions from TopicEngine and lets the
   creator send any pick straight to the vault or start a script in one click. */
(function () {
  const { useState } = React;
  const Icon = window.Icon;

  // ---- small score ring ----
  function ScoreRing({ score, size = 116, stroke = 9 }) {
    const r = (size - stroke) / 2, c = size / 2, circ = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, score)) / 100;
    const col = score >= 85 ? "var(--accent)" : score >= 70 ? "var(--amber)" : "var(--text-tertiary)";
    return React.createElement("div", { style: { position: "relative", width: size, height: size, flexShrink: 0 } },
      React.createElement("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, style: { transform: "rotate(-90deg)" } },
        React.createElement("circle", { cx: c, cy: c, r, fill: "none", stroke: "var(--surface-sunken)", strokeWidth: stroke }),
        React.createElement("circle", { cx: c, cy: c, r, fill: "none", stroke: col, strokeWidth: stroke, strokeLinecap: "round", strokeDasharray: circ, strokeDashoffset: circ * (1 - pct), style: { transition: "stroke-dashoffset .7s cubic-bezier(.16,1,.3,1)" } })),
      React.createElement("div", { style: { position: "absolute", inset: 0, display: "grid", placeItems: "center", flexDirection: "column" } },
        React.createElement("div", { style: { fontSize: size * 0.3, fontWeight: 750, letterSpacing: "-0.03em", lineHeight: 1, color: col } }, score),
        React.createElement("div", { style: { fontSize: 10, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 3 } }, "Score")));
  }

  function SourceBadge({ sug, big }) {
    return React.createElement("span", {
      style: { display: "inline-flex", alignItems: "center", gap: 5, fontSize: big ? 12 : 11, fontWeight: 650, padding: big ? "4px 11px" : "3px 9px", borderRadius: 99, color: sug.sourceColor, background: `color-mix(in srgb, ${sug.sourceColor} 14%, transparent)` },
    }, React.createElement(Icon, { name: sug.sourceIcon, size: big ? 13 : 12 }), sug.sourceLabel);
  }

  // CTA behaviour differs for vault-sourced picks (already captured)
  function useTopicActions() {
    const Store = window.Store;
    const toVault = (sug) => { Store.topicToIdea(sug); window.toast("Added to your Ideas Vault ✨"); };
    const startScript = (sug) => {
      if (sug.fromIdeaId) { Store.startScript(sug.fromIdeaId); }
      else {
        const card = Store.addCard({ title: sug.title, format: sug.format, niche: sug.niche, stage: "script", scriptPct: 5, scriptText: `# ${sug.title}\n\n## Hook\n\n## Intro\n\n## Main\n\n## CTA\n` });
        Store.dismissTopic(sug.key);
      }
      window.toast("Script started — find it in Scripts");
      window.__goto && window.__goto("scripts");
    };
    const dismiss = (sug) => { Store.dismissTopic(sug.key); window.toast("Dismissed — won't show again"); };
    const develop = () => { window.__goto && window.__goto("ideas"); };
    return { toVault, startScript, dismiss, develop };
  }

  function TopicRadar() {
    const D = window.DATA, S = window.Shell, Store = window.Store, Eng = window.TopicEngine;
    const st = window.useStore();
    const A = useTopicActions();
    const [srcFilter, setSrcFilter] = useState("all");
    const [fmt, setFmt] = useState("all");
    const [nudge, setNudge] = useState(0); // bump to re-roll jitter-free (state already drives it)

    const all = Eng.suggest(st);
    const mix = Eng.pillarMix(st);
    const gaps = mix.filter((m) => m.gap > 0).sort((a, b) => b.gap - a.gap);
    const trends = (st.inspiration || []).filter((n) => n.type === "Trend");
    const reqs = (st.requests || []).slice().sort((a, b) => b.count - a.count);

    const filtered = all.filter((s) => (srcFilter === "all" || s.source === srcFilter) && (fmt === "all" || s.format === fmt));
    const hero = filtered[0];
    const rest = filtered.slice(1);

    // source filter chips (only show sources that exist)
    const presentSources = ["all", ...Array.from(new Set(all.map((s) => s.source)))];
    const srcLabel = { all: "All signals", gap: "Pillar gaps", trend: "Trending", request: "Requested", proven: "Proven", vault: "In vault", fresh: "Fresh" };

    const strong = all.filter((s) => s.score >= 80).length;

    // ---------- hero ----------
    const Hero = hero && React.createElement("div", { className: "card", style: { position: "relative", overflow: "hidden", padding: 0, marginBottom: 20 } },
      React.createElement("div", { style: { position: "absolute", inset: 0, background: `linear-gradient(120deg, color-mix(in srgb, ${hero.sourceColor} 12%, transparent), transparent 60%)`, pointerEvents: "none" } }),
      React.createElement("div", { style: { position: "relative", display: "flex", gap: 26, padding: "24px 26px", alignItems: "center", flexWrap: "wrap" } },
        React.createElement("div", { className: "grow", style: { minWidth: 280 } },
          React.createElement("div", { className: "row gap10", style: { marginBottom: 12 } },
            React.createElement("span", { style: { fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--accent-strong)" } }, "★ Top pick this week"),
            React.createElement(SourceBadge, { sug: hero, big: true })),
          React.createElement("h2", { style: { fontSize: 26, fontWeight: 750, letterSpacing: "-0.025em", lineHeight: 1.18, margin: "0 0 10px", maxWidth: 560 } }, hero.title),
          React.createElement("p", { style: { fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55, margin: "0 0 14px", maxWidth: 540 } }, hero.reason),
          React.createElement("div", { className: "row gap8 wrap", style: { marginBottom: 16 } },
            React.createElement(S.FormatBadge, { format: hero.format }),
            React.createElement("span", { className: "chip", style: { color: hero.pillarColor, background: `color-mix(in srgb, ${hero.pillarColor} 13%, transparent)` } }, React.createElement("span", { className: "ico" }), hero.pillarName),
            React.createElement("span", { className: "chip" }, hero.niche)),
          // factor breakdown
          React.createElement("div", { className: "row gap8 wrap", style: { marginBottom: 18 } },
            hero.factors.map((f, i) => React.createElement("span", { key: i, style: { fontSize: 11.5, fontWeight: 600, padding: "3px 9px", borderRadius: 7, background: "var(--surface-sunken)", color: f.pts >= 0 ? "var(--accent-strong)" : "var(--text-tertiary)" } }, (f.pts >= 0 ? "+" : "") + f.pts, " ", f.label))),
          React.createElement("div", { className: "row gap8 wrap" },
            hero.source === "vault"
              ? React.createElement("button", { className: "btn btn-primary", onClick: A.develop }, React.createElement(Icon, { name: "bulb", size: 15 }), "Open in vault")
              : React.createElement("button", { className: "btn btn-primary", onClick: () => A.toVault(hero) }, React.createElement(Icon, { name: "plus", size: 15 }), "Add to vault"),
            React.createElement("button", { className: "btn btn-ghost", onClick: () => A.startScript(hero) }, React.createElement(Icon, { name: "script", size: 15 }), "Start a script"),
            React.createElement("button", { className: "btn btn-subtle", onClick: () => A.dismiss(hero) }, React.createElement(Icon, { name: "x", size: 15 }), "Not for me"))),
        React.createElement(ScoreRing, { score: hero.score, size: 132 })));

    // ---------- suggestion card ----------
    const SugCard = (sug) => React.createElement("div", { key: sug.key, className: "card card-pad", style: { display: "flex", flexDirection: "column", gap: 11, position: "relative", transition: "0.15s" },
      onMouseEnter: (e) => { e.currentTarget.style.borderColor = "var(--border-strong)"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "var(--shadow-md)"; },
      onMouseLeave: (e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "var(--shadow-xs)"; } },
      React.createElement("div", { className: "row", style: { justifyContent: "space-between", alignItems: "flex-start" } },
        React.createElement(SourceBadge, { sug }),
        React.createElement("span", { style: { fontSize: 16, fontWeight: 750, letterSpacing: "-0.02em", color: sug.score >= 85 ? "var(--accent-strong)" : sug.score >= 70 ? "var(--amber)" : "var(--text-tertiary)" } }, sug.score)),
      React.createElement("div", { style: { fontSize: 14.5, fontWeight: 650, lineHeight: 1.32, letterSpacing: "-0.01em" } }, sug.title),
      React.createElement("p", { className: "muted", style: { fontSize: 12.5, lineHeight: 1.5, margin: 0 } }, sug.reason),
      React.createElement("div", { className: "row gap6 wrap", style: { marginTop: 2 } },
        React.createElement(S.FormatBadge, { format: sug.format, size: "sm" }),
        React.createElement("span", { className: "chip", style: { fontSize: 10.5, color: sug.pillarColor, background: `color-mix(in srgb, ${sug.pillarColor} 12%, transparent)` } }, sug.pillarName),
        React.createElement("span", { className: "chip", style: { fontSize: 10.5 } }, sug.niche)),
      React.createElement("div", { className: "row gap8", style: { marginTop: "auto", paddingTop: 11, borderTop: "1px solid var(--border-faint)" } },
        sug.source === "vault"
          ? React.createElement("button", { className: "btn btn-ghost btn-sm grow", style: { justifyContent: "center" }, onClick: A.develop }, React.createElement(Icon, { name: "bulb", size: 14 }), "In vault")
          : React.createElement("button", { className: "btn btn-ghost btn-sm grow", style: { justifyContent: "center" }, onClick: () => A.toVault(sug) }, React.createElement(Icon, { name: "plus", size: 14 }), "Add to vault"),
        React.createElement("button", { className: "icon-btn", style: { width: 30, height: 30, border: "1px solid var(--border)" }, title: "Start a script", onClick: () => A.startScript(sug) }, React.createElement(Icon, { name: "script", size: 15 })),
        React.createElement("button", { className: "icon-btn", style: { width: 30, height: 30, border: "1px solid var(--border)" }, title: "Dismiss", onClick: () => A.dismiss(sug) }, React.createElement(Icon, { name: "x", size: 15 }))));

    // ---------- right rail: what's driving the radar ----------
    const SignalRow = (icon, color, label, value, onClick) => React.createElement("button", { onClick, style: { display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", padding: "8px 9px", borderRadius: 9, transition: "0.12s", border: "1px solid transparent" },
      onMouseEnter: (e) => e.currentTarget.style.background = "var(--surface-hover)", onMouseLeave: (e) => e.currentTarget.style.background = "transparent" },
      React.createElement("span", { style: { width: 28, height: 28, borderRadius: 8, flexShrink: 0, display: "grid", placeItems: "center", background: `color-mix(in srgb, ${color} 14%, transparent)`, color } }, React.createElement(Icon, { name: icon, size: 15 })),
      React.createElement("span", { className: "grow", style: { fontSize: 12.5, fontWeight: 550 } }, label),
      React.createElement("span", { style: { fontSize: 12, fontWeight: 700, color } }, value));

    const Signals = React.createElement("div", { className: "col", style: { gap: 18, position: "sticky", top: 0 } },
      React.createElement("div", { className: "card card-pad" },
        React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "radar", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Driving your radar")),
        React.createElement("div", { className: "col", style: { gap: 2 } },
          SignalRow("scale", "var(--violet)", gaps.length ? `${gaps.length} pillar${gaps.length > 1 ? "s" : ""} under target` : "Mix is balanced", gaps.length ? "Fix" : "✓", () => setSrcFilter("gap")),
          SignalRow("trendUp", "var(--teal)", `${trends.length} trending topic${trends.length !== 1 ? "s" : ""}`, "→", () => setSrcFilter("trend")),
          SignalRow("inbox", "var(--blue)", `${reqs.reduce((s, r) => s + r.count, 0)} audience requests`, "→", () => setSrcFilter("request")),
          SignalRow("rocket", "var(--accent-strong)", "Proven past winners", "→", () => setSrcFilter("proven")))),
      gaps.length > 0 && React.createElement("div", { className: "card card-pad" },
        React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "scale", size: 16, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Under-served pillars")),
        React.createElement("div", { className: "col", style: { gap: 13 } },
          gaps.slice(0, 4).map((m) => React.createElement("div", { key: m.id },
            React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginBottom: 6, fontSize: 12.5 } },
              React.createElement("span", { className: "row gap6", style: { fontWeight: 600 } }, React.createElement("span", { style: { width: 8, height: 8, borderRadius: 99, background: m.color } }), m.name),
              React.createElement("span", { className: "muted" }, `${m.actual}% / ${m.target}%`)),
            React.createElement("div", { className: "bar", style: { position: "relative" } },
              React.createElement("i", { style: { width: m.actual + "%", background: m.color } }),
              React.createElement("span", { style: { position: "absolute", top: -2, bottom: -2, left: `calc(${m.target}% - 1px)`, width: 2, background: "var(--text)", opacity: 0.45, borderRadius: 2 } })))),
          React.createElement("button", { className: "btn btn-subtle btn-sm", style: { justifyContent: "center" }, onClick: () => window.__goto && window.__goto("pillars") }, "Tune your strategy", React.createElement(Icon, { name: "chevRight", size: 14 })))),
      reqs.length > 0 && React.createElement("div", { className: "card card-pad" },
        React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "inbox", size: 16, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Top audience asks")),
        React.createElement("div", { className: "col", style: { gap: 9 } },
          reqs.slice(0, 4).map((r) => React.createElement("div", { key: r.id, className: "row gap8", style: { fontSize: 12.5 } },
            React.createElement("span", { className: "chip chip-soft", style: { fontSize: 10.5, minWidth: 34, justifyContent: "center" } }, r.count, "×"),
            React.createElement("span", { className: "grow", style: { lineHeight: 1.4 } }, r.topic))))));

    return React.createElement("div", { className: "page wide" },
      React.createElement("div", { className: "page-head" },
        React.createElement("div", { className: "ph-text" },
          React.createElement("h2", null, "Topic Radar"),
          React.createElement("p", null, `${all.length} ideas surfaced · ${strong} high-opportunity · ranked for your channel right now`)),
        React.createElement("div", { className: "ph-actions" },
          React.createElement("div", { className: "seg" }, [["all", "All"], ["video", "Videos"], ["short", "Shorts"]].map(([v, l]) => React.createElement("button", { key: v, className: fmt === v ? "on" : "", onClick: () => setFmt(v) }, l))),
          (st.dismissedTopics && st.dismissedTopics.length > 0) && React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => { Store.clearDismissed(); window.toast("Dismissed topics restored"); } }, React.createElement(Icon, { name: "refresh", size: 14 }), "Reset"))),

      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "minmax(0,1fr) 304px", gap: 20, alignItems: "start" } },
        React.createElement("div", null,
          Hero,
          // source filter row
          React.createElement("div", { className: "row gap8 wrap", style: { marginBottom: 16 } },
            presentSources.map((sc) => React.createElement("button", { key: sc, className: "chip", onClick: () => setSrcFilter(sc),
              style: { cursor: "pointer", padding: "5px 12px", fontSize: 12, border: srcFilter === sc ? "1px solid var(--accent)" : "1px solid var(--border)", background: srcFilter === sc ? "var(--accent-soft)" : "var(--surface)", color: srcFilter === sc ? "var(--accent-strong)" : "var(--text-secondary)", fontWeight: srcFilter === sc ? 650 : 550 } }, srcLabel[sc] || sc))),
          rest.length === 0 && !hero
            ? React.createElement("div", { className: "empty" }, React.createElement("div", { className: "empty-ic" }, React.createElement(Icon, { name: "radar", size: 26 })), React.createElement("h3", null, "Radar's all clear"), React.createElement("p", null, "You've actioned every suggestion. Reset to see them again, or adjust your filters."), React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => { Store.clearDismissed(); window.toast("Suggestions restored"); } }, React.createElement(Icon, { name: "refresh", size: 15 }), "Reset radar"))
            : React.createElement("div", { className: "stagger", style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))", gap: 14 } }, rest.map(SugCard))),
        Signals));
  }

  window.TopicRadar = TopicRadar;
})();
