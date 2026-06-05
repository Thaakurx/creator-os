/* Shell — sidebar nav, topbar, and small shared UI primitives.
   Exposes window.Shell = { Sidebar, Topbar, Thumb, Avatar, Pri, Stat, NAV } */
(function () {
  const { useState } = React;
  const Icon = window.Icon;

  const NAV = [
    { section: "Plan", items: [
      { id: "dashboard", label: "Dashboard", icon: "dashboard" },
      { id: "calendar", label: "Schedule", icon: "calendar" },
      { id: "cadence", label: "Cadence", icon: "repeat" },
      { id: "board", label: "Content Board", icon: "kanban", badge: "15" },
    ]},
    { section: "Strategy", items: [
      { id: "radar", label: "Topic Radar", icon: "radar" },
      { id: "pillars", label: "Content Pillars", icon: "layers" },
    ]},
    { section: "Create", items: [
      { id: "ideas", label: "Ideas Vault", icon: "bulb", badge: "12" },
      { id: "inspiration", label: "Inspiration", icon: "sparkle" },
      { id: "scripts", label: "Scripts", icon: "script" },
      { id: "ai", label: "AI Assistant", icon: "brain" },
    ]},
    { section: "Account", items: [
      { id: "profile", label: "Settings", icon: "settings" },
    ]},
  ];

  const MODULE_META = {};
  NAV.forEach((g) => g.items.forEach((it) => { MODULE_META[it.id] = { label: it.label, icon: it.icon, section: g.section }; }));

  function Avatar({ name, initials, color, size = 28 }) {
    return React.createElement("div", { className: "avatar", style: { width: size, height: size, background: color, fontSize: size * 0.4 }, title: name }, initials);
  }

  function Thumb({ grad, dur, glyph = "play", aspect = "16/9", radius, children }) {
    return React.createElement("div", { className: "thumb", style: { background: grad, aspectRatio: aspect, borderRadius: radius } },
      glyph && React.createElement("span", { className: "glyph", style: { opacity: 0.9 } }, React.createElement(Icon, { name: glyph, size: 20, fill: glyph === "play" ? "current" : "none" })),
      dur && React.createElement("span", { className: "dur" }, dur),
      children,
    );
  }

  function Pri({ level }) {
    const map = { high: ["pri-high", "High"], med: ["pri-med", "Med"], low: ["pri-low", "Low"] };
    const [cls, lbl] = map[level] || map.low;
    return React.createElement("span", { className: `badge-pri ${cls}` }, lbl);
  }

  // Format badge — Video (long-form) vs Short
  function FormatBadge({ format, size = "md" }) {
    const D = window.DATA;
    const f = D.formats[format] || D.formats.video;
    const sm = size === "sm";
    return React.createElement("span", {
      className: "fmt-badge",
      style: { color: f.color, background: `color-mix(in srgb, ${f.color} 14%, transparent)`, fontSize: sm ? 10.5 : 11.5, padding: sm ? "2px 7px" : "3px 9px" },
    },
      React.createElement(Icon, { name: f.icon, size: sm ? 11 : 12, fill: format === "short" ? "current" : "none" }),
      f.label);
  }

  // ---------- Sidebar ----------
  function Sidebar({ active, onNav, collapsed, onToggle, style }) {
    const D = window.DATA;
    const profile = window.useStore((s) => s.profile) || {};
    const channelName = profile.channelName || D.channel.name;
    const userName = profile.name || "Alex Nordin";
    const userHandle = profile.handle || D.channel.handle;
    const userInitials = profile.initials || userName.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2);
    const avatarColor = profile.avatarColor || D.channel.avatarColor;
    return React.createElement("aside", { className: `sidebar style-${style}` },
      React.createElement("div", { className: "sb-head" },
        React.createElement("div", { className: "sb-logo" }, React.createElement(Icon, { name: "play", size: 16, fill: "current" })),
        React.createElement("div", { className: "sb-brand" },
          React.createElement("b", null, "Creator OS"),
          React.createElement("span", null, channelName),
        ),
        React.createElement("button", { className: "icon-btn hide-mobile", style: { marginLeft: "auto", width: 28, height: 28 }, onClick: onToggle, title: "Collapse" },
          React.createElement(Icon, { name: collapsed ? "chevRight" : "chevLeft", size: 16 })),
      ),
      React.createElement("div", { className: "sb-search", onClick: () => onNav("search") },
        React.createElement(Icon, { name: "search2", size: 15 }),
        React.createElement("span", { className: "grow" }, "Search…"),
        React.createElement("kbd", null, "⌘K"),
      ),
      React.createElement("nav", { className: "sb-nav" },
        NAV.map((g) => React.createElement("div", { key: g.section },
          React.createElement("div", { className: "sb-section-label" }, g.section),
          g.items.map((it) => React.createElement("button", {
            key: it.id, className: `nav-item ${active === it.id ? "active" : ""}`,
            onClick: () => onNav(it.id), title: it.label,
          },
            React.createElement(Icon, { name: it.icon, size: 17 }),
            React.createElement("span", { className: "grow", style: { textAlign: "left" } }, it.label),
            it.badge && React.createElement("span", { className: "nav-badge" }, it.badge),
          )),
        )),
      ),
      React.createElement("div", { className: "sb-foot" },
        React.createElement("div", { className: "sb-upgrade" },
          React.createElement("b", null, "Creator Pro"),
          React.createElement("p", null, "Unlimited ideas, AI scripts & smart scheduling."),
          React.createElement("button", { className: "btn btn-primary btn-sm", style: { width: "100%", justifyContent: "center" } }, "Upgrade plan"),
        ),
        React.createElement("div", { className: "sb-user", onClick: () => onNav("profile"), title: "Open profile settings" },
          React.createElement(Avatar, { name: userName, initials: userInitials, color: avatarColor, size: 30 }),
          React.createElement("div", { className: "sb-user-meta grow" },
            React.createElement("b", null, userName),
            React.createElement("span", null, userHandle),
          ),
          React.createElement(Icon, { name: "settings", size: 15, className: "sb-user-meta" }),
        ),
      ),
    );
  }

  // ---------- Topbar ----------
  function Topbar({ moduleId, theme, onTheme, onMenu, onAI, onNew, right }) {
    const meta = MODULE_META[moduleId] || { label: "Search", section: "" };
    return React.createElement("header", { className: "topbar" },
      React.createElement("button", { className: "icon-btn menu-btn", onClick: onMenu }, React.createElement(Icon, { name: "menu", size: 19 })),
      React.createElement("div", { className: "tb-title" },
        React.createElement("span", { className: "crumb" }, meta.section || "Workspace"),
        React.createElement("h1", null, meta.label),
      ),
      React.createElement("div", { className: "tb-spacer" }),
      React.createElement("div", { className: "tb-actions" },
        React.createElement("button", { className: "btn btn-ghost btn-sm hide-mobile", onClick: onAI },
          React.createElement(Icon, { name: "sparkle", size: 15, style: { color: "var(--accent)" } }), "Ask AI"),
        React.createElement("button", { className: "icon-btn", onClick: onTheme, title: "Toggle theme" },
          React.createElement(Icon, { name: theme === "dark" ? "sun" : "moon", size: 18 })),
        React.createElement("button", { className: "icon-btn", title: "Notifications" },
          React.createElement(Icon, { name: "bell", size: 18 }), React.createElement("span", { className: "dot" })),
        React.createElement("button", { className: "btn btn-primary btn-sm", onClick: onNew },
          React.createElement(Icon, { name: "plus", size: 15 }), React.createElement("span", { className: "hide-mobile" }, "New")),
      ),
    );
  }

  function Stat({ label, value, icon, delta, deltaDir = "up", spark, sparkColor }) {
    const Charts = window.Charts;
    return React.createElement("div", { className: "kpi" },
      React.createElement("div", { className: "kpi-top" },
        React.createElement("div", { className: "kpi-ic" }, React.createElement(Icon, { name: icon, size: 17 })),
        React.createElement("span", { className: "kpi-label" }, label),
      ),
      React.createElement("div", { className: "kpi-val" }, value),
      delta && React.createElement("div", { className: `kpi-delta ${deltaDir === "up" ? "delta-up" : "delta-down"}` },
        React.createElement(Icon, { name: deltaDir === "up" ? "arrowUp" : "arrowDown", size: 13 }), delta),
      spark && React.createElement("div", { className: "kpi-spark" }, React.createElement(Charts.Spark, { data: spark, color: sparkColor || "var(--accent)", w: 110, h: 40 })),
    );
  }

  window.Shell = { Sidebar, Topbar, Thumb, Avatar, Pri, FormatBadge, Stat, NAV, MODULE_META };
})();
