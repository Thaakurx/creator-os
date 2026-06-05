/* Creator OS — main app shell. Routing, theme, tweaks. */
(function () {
  const { useState, useEffect } = React;
  const Icon = window.Icon;

  // Accent presets (value, strong, soft alpha base rgb)
  const ACCENTS = {
    emerald: { c: "#10b981", s: "#059669", rgb: "16,185,129" },
    indigo: { c: "#6366f1", s: "#4f46e5", rgb: "99,102,241" },
    violet: { c: "#8b5cf6", s: "#7c3aed", rgb: "139,92,246" },
    rose: { c: "#f43f5e", s: "#e11d48", rgb: "244,63,94" },
    amber: { c: "#f59e0b", s: "#d97706", rgb: "245,158,11" },
    sky: { c: "#0ea5e9", s: "#0284c7", rgb: "14,165,233" },
  };
  const FONTS = {
    system: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    grotesk: '"Space Grotesk", "SF Pro Text", system-ui, sans-serif',
    serif: '"Newsreader", "Iowan Old Style", Georgia, serif',
    mono: '"Roboto Mono", "SF Mono", ui-monospace, monospace',
  };

  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "theme": "light",
    "accent": "emerald",
    "font": "system",
    "radius": 12,
    "sidebarStyle": "card",
    "dashLayout": "default",
    "cardStyle": "rich",
    "chartStyle": "area",
    "density": "cozy"
  }/*EDITMODE-END*/;

  function App() {
    const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);
    const [active, setActive] = useState("dashboard");
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    // expose setters used inside module segmented controls
    window.__setDashLayout = (v) => setTweak("dashLayout", v);
    window.__setCardStyle = (v) => setTweak("cardStyle", v);
    window.__setChartStyle = (v) => setTweak("chartStyle", v);

    // Apply theme + tokens to :root
    useEffect(() => {
      const root = document.documentElement;
      root.setAttribute("data-theme", t.theme);
      const a = ACCENTS[t.accent] || ACCENTS.emerald;
      root.style.setProperty("--accent", a.c);
      root.style.setProperty("--accent-strong", a.s);
      root.style.setProperty("--accent-rgb", a.rgb);
      root.style.setProperty("--accent-soft", `rgba(${a.rgb}, ${t.theme === "dark" ? 0.16 : 0.12})`);
      root.style.setProperty("--accent-soft-2", `rgba(${a.rgb}, ${t.theme === "dark" ? 0.08 : 0.06})`);
      root.style.setProperty("--stage-published", a.c);
      root.style.setProperty("--font", FONTS[t.font] || FONTS.system);
      root.style.setProperty("--radius", t.radius + "px");
      root.style.setProperty("--radius-sm", Math.max(4, t.radius - 4) + "px");
      root.style.setProperty("--radius-lg", (t.radius + 6) + "px");
    }, [t.theme, t.accent, t.font, t.radius]);

    // Dashboard greeting reads profile name
    const profile = window.useStore((s) => s.profile) || {};
    const userName = (profile.name || "Alex").split(/\s+/)[0];

    const nav = (id) => { setActive(id); setMobileOpen(false); document.querySelector(".content")?.scrollTo(0, 0); };
    window.__goto = nav;
    window.__openNew = (type) => setTimeout(() => window.dispatchEvent(new CustomEvent("cos-new", { detail: type })), 180);
    const toggleTheme = () => setTweak("theme", t.theme === "dark" ? "light" : "dark");
    const [quickNew, setQuickNew] = useState(false);

    // global keyboard: ⌘K search
    useEffect(() => {
      const onKey = (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setActive("search"); }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, []);

    const quickActions = [
      { label: "Find a topic", icon: "radar", hint: "See what to upload next", go: () => nav("radar") },
      { label: "New idea", icon: "bulb", hint: "Capture a video or Short idea", go: () => { nav("ideas"); window.__openNew && window.__openNew("idea"); } },
      { label: "New script", icon: "script", hint: "Start writing", go: () => { nav("scripts"); window.__openNew && window.__openNew("script"); } },
      { label: "Add content to board", icon: "kanban", hint: "Track a new piece", go: () => { nav("board"); window.__openNew && window.__openNew("card"); } },
      { label: "Schedule a post", icon: "calendar", hint: "Pick a publish slot", go: () => { nav("calendar"); window.__openNew && window.__openNew("schedule"); } },
      { label: "Save inspiration", icon: "sparkle", hint: "Add to swipe file", go: () => { nav("inspiration"); window.__openNew && window.__openNew("insp"); } },
    ];

    const renderModule = () => {
      switch (active) {
        case "dashboard": return React.createElement(window.Dashboard, { layout: t.dashLayout, onNav: nav });
        case "calendar": return React.createElement(window.Calendar);
        case "cadence": return React.createElement(window.Cadence);
        case "board": return React.createElement(window.Board, { cardStyle: t.cardStyle });
        case "radar": return React.createElement(window.TopicRadar);
        case "pillars": return React.createElement(window.Pillars);
        case "ideas": return React.createElement(window.Ideas);
        case "inspiration": return React.createElement(window.Inspiration);
        case "scripts": return React.createElement(window.Scripts);
        case "ai": return React.createElement(window.AIAssistant);
        case "profile": return React.createElement(window.Profile);
        case "search": return React.createElement(SearchView, { onNav: nav });
        default: return React.createElement(window.Dashboard, { layout: t.dashLayout, onNav: nav });
      }
    };

    return React.createElement("div", { className: `app ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}` },
      React.createElement(window.Shell.Sidebar, { active, onNav: nav, collapsed, onToggle: () => setCollapsed((c) => !c), style: t.sidebarStyle }),
      React.createElement("div", { className: "main" },
        React.createElement(window.Shell.Topbar, { moduleId: active, theme: t.theme, onTheme: toggleTheme, onMenu: () => setMobileOpen(true), onAI: () => nav("ai"), onNew: () => setQuickNew((v) => !v) }),
        quickNew && React.createElement(window.UI.Menu, { onClose: () => setQuickNew(false), anchorStyle: { top: "calc(var(--topbar-h) - 4px)", right: 22, width: 250 },
          items: quickActions.map((a) => ({ label: a.label, icon: a.icon, onClick: a.go })) }),
        React.createElement("div", { className: "content" }, renderModule()),
      ),
      React.createElement("div", { className: "scrim", onClick: () => setMobileOpen(false) }),
      React.createElement(window.UI.ToastHost, null),
      React.createElement(TweaksUI, { t, setTweak }),
    );
  }

  // ---------- Search / command palette ----------
  function SearchView({ onNav }) {
    const st = window.useStore();
    const [q, setQ] = useState("");
    const modules = window.Shell.NAV.flatMap((g) => g.items.map((it) => ({ ...it, section: g.section, kind: "module" })));
    const ql = q.toLowerCase().trim();

    const modMatches = modules.filter((m) => !ql || m.label.toLowerCase().includes(ql));
    const ideaMatches = ql ? st.ideas.filter((i) => i.title.toLowerCase().includes(ql)).slice(0, 5) : [];
    const cardMatches = ql ? st.cards.filter((c) => c.title.toLowerCase().includes(ql)).slice(0, 5) : [];

    const row = (icon, label, sub, onClick, key) => React.createElement("button", { key, onClick, className: "row gap12", style: { width: "100%", textAlign: "left", padding: "12px 16px", borderTop: "1px solid var(--border-faint)" }, onMouseEnter: (e) => e.currentTarget.style.background = "var(--surface-hover)", onMouseLeave: (e) => e.currentTarget.style.background = "transparent" },
      React.createElement("div", { style: { width: 32, height: 32, borderRadius: 8, background: "var(--accent-soft)", color: "var(--accent-strong)", display: "grid", placeItems: "center", flexShrink: 0 } }, React.createElement(Icon, { name: icon, size: 16 })),
      React.createElement("div", { className: "grow", style: { minWidth: 0 } }, React.createElement("div", { style: { fontSize: 13.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } }, label), React.createElement("div", { className: "muted", style: { fontSize: 12 } }, sub)),
      React.createElement(Icon, { name: "arrowRight", size: 15, style: { color: "var(--text-faint)" } }));

    return React.createElement("div", { className: "page", style: { maxWidth: 720 } },
      React.createElement("div", { className: "row gap10", style: { padding: "12px 16px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, marginBottom: 18, boxShadow: "var(--shadow-sm)" } },
        React.createElement(Icon, { name: "search2", size: 18, style: { color: "var(--text-tertiary)" } }),
        React.createElement("input", { autoFocus: true, value: q, onChange: (e) => setQ(e.target.value), placeholder: "Search modules, ideas, content…", style: { border: "none", background: "none", outline: "none", fontSize: 15, width: "100%", color: "var(--text)" } }),
        React.createElement("kbd", { style: { fontSize: 11, background: "var(--surface-sunken)", padding: "2px 6px", borderRadius: 5, color: "var(--text-tertiary)" } }, "ESC")),
      React.createElement("div", { className: "card", style: { overflow: "hidden" } },
        React.createElement("div", { style: { padding: "10px 16px", fontSize: 11, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.03em" } }, "Go to"),
        modMatches.map((m) => row(m.icon, m.label, m.section, () => onNav(m.id), "m" + m.id)),
        ideaMatches.length > 0 && React.createElement("div", { style: { padding: "10px 16px", fontSize: 11, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.03em", borderTop: "1px solid var(--border)" } }, "Ideas"),
        ideaMatches.map((i) => row("bulb", i.title, i.status + " · " + i.niche, () => onNav("ideas"), "i" + i.id)),
        cardMatches.length > 0 && React.createElement("div", { style: { padding: "10px 16px", fontSize: 11, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.03em", borderTop: "1px solid var(--border)" } }, "Content"),
        cardMatches.map((c) => row(c.format === "short" ? "zap" : "video", c.title, c.stage, () => onNav("board"), "c" + c.id)),
      ),
    );
  }

  // ---------- Tweaks panel UI ----------
  function TweaksUI({ t, setTweak }) {
    const { TweaksPanel, TweakSection, TweakRadio, TweakColor, TweakSlider, TweakSelect } = window;
    return React.createElement(TweaksPanel, { title: "Tweaks" },
      React.createElement(TweakSection, { label: "Appearance" }),
      React.createElement(TweakRadio, { label: "Theme", value: t.theme, options: ["light", "dark"], onChange: (v) => setTweak("theme", v) }),
      React.createElement("div", { className: "twk-row" },
        React.createElement("div", { className: "twk-lbl" }, React.createElement("span", null, "Accent")),
        React.createElement(AccentRow, { value: t.accent, onChange: (v) => setTweak("accent", v) })),
      React.createElement(TweakSelect, { label: "Font", value: t.font, options: [
        { value: "system", label: "System (SF-like)" }, { value: "grotesk", label: "Space Grotesk" }, { value: "serif", label: "Newsreader" }, { value: "mono", label: "Roboto Mono" } ], onChange: (v) => setTweak("font", v) }),
      React.createElement(TweakSlider, { label: "Corner radius", value: t.radius, min: 4, max: 20, step: 1, unit: "px", onChange: (v) => setTweak("radius", v) }),

      React.createElement(TweakSection, { label: "Navigation" }),
      React.createElement(TweakRadio, { label: "Sidebar", value: t.sidebarStyle, options: [
        { value: "card", label: "Card" }, { value: "rail", label: "Rail" }, { value: "minimal", label: "Flat" } ], onChange: (v) => setTweak("sidebarStyle", v) }),

      React.createElement(TweakSection, { label: "Layout variants" }),
      React.createElement(TweakRadio, { label: "Dashboard", value: t.dashLayout, options: [
        { value: "default", label: "Split" }, { value: "focus", label: "Focus" }, { value: "compact", label: "Grid" } ], onChange: (v) => setTweak("dashLayout", v) }),

      React.createElement(TweakSection, { label: "Data" }),
      React.createElement("button", { className: "btn btn-ghost", style: { width: "100%", justifyContent: "center" }, onClick: () => { if (confirm("Reset all content back to the sample data? This clears your changes.")) { window.Store.resetAll(); window.toast("Sample data restored"); } } },
        React.createElement(window.Icon, { name: "refresh", size: 15 }), "Reset to sample data"),
    );
  }

  // Custom accent color row using emerald-style hue swatches
  function AccentRow({ value, onChange }) {
    const order = ["emerald", "indigo", "violet", "rose", "amber", "sky"];
    const hex = { emerald: "#10b981", indigo: "#6366f1", violet: "#8b5cf6", rose: "#f43f5e", amber: "#f59e0b", sky: "#0ea5e9" };
    return React.createElement("div", { style: { display: "flex", gap: 6, marginTop: -4 } },
      order.map((k) => React.createElement("button", {
        key: k, onClick: () => onChange(k), title: k,
        style: { flex: 1, height: 26, borderRadius: 7, background: hex[k], cursor: "pointer", border: value === k ? "2px solid var(--text)" : "2px solid transparent", boxShadow: "0 0 0 .5px rgba(0,0,0,.12)", outline: value === k ? "1px solid #fff" : "none", outlineOffset: -3 },
      })));
  }

  ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));
})();
