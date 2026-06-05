/* Inspiration — professional swipe file with Feed / Channels / Collections tabs.
   Clean, minimal card design with no colorful gradients. Two switchable layouts. */
(function () {
  const { useState, useMemo } = React;
  const Icon = window.Icon;
  const U = window.UI;

  const TYPES = ["Trend", "Channel", "Hook", "Format", "Comment"];
  const TYPE_ICON = { Trend: "trendUp", Channel: "globe", Hook: "fire", Format: "layers", Comment: "inbox", Competitor: "eye" };

  const PLATFORMS = [
    { id: "all", label: "All", icon: "globe" },
    { id: "youtube", label: "YouTube", icon: "video" },
    { id: "twitter", label: "Twitter/X", icon: "send" },
    { id: "instagram", label: "Instagram", icon: "camera" },
    { id: "tiktok", label: "TikTok", icon: "zap" },
    { id: "web", label: "Web", icon: "globe" },
  ];

  function getSourceMeta(source) {
    if (!source) return { icon: "globe", color: "var(--text-tertiary)" };
    const s = source.toLowerCase();
    if (s.includes("youtube")) return { icon: "video", color: "#e44" };
    if (s.includes("twitter") || s.includes("x.com")) return { icon: "send", color: "#1d9bf0" };
    if (s.includes("tiktok")) return { icon: "zap", color: "#333" };
    if (s.includes("instagram")) return { icon: "camera", color: "#c13584" };
    if (s.includes("linkedin")) return { icon: "users", color: "#0a66c2" };
    if (s.includes("reddit")) return { icon: "inbox", color: "#ff4500" };
    if (s.includes("hacker news")) return { icon: "fire", color: "#ff6600" };
    if (s.includes("google") || s.includes("trend")) return { icon: "trendUp", color: "#4285f4" };
    return { icon: "link", color: "var(--text-tertiary)" };
  }

  function extractDomain(url) {
    try { return new URL(url).hostname.replace("www.", ""); } catch (e) { return ""; }
  }

  function timeAgo(i) {
    const labels = ["just now", "2h ago", "5h ago", "yesterday", "2d ago", "3d ago", "this week", "last week", "2 weeks ago"];
    return labels[Math.min(i, labels.length - 1)] || "earlier";
  }

  // ===================== Main =====================
  function Inspiration() {
    const Store = window.Store;
    const items = window.useStore((s) => s.inspiration);
    const [tab, setTab] = useState("feed"); // feed | channels | collections
    const [filter, setFilter] = useState("All");
    const [platformFilter, setPlatformFilter] = useState("all");
    const [editing, setEditing] = useState(null);
    const [confirm, setConfirm] = useState(null);
    const [menuId, setMenuId] = useState(null);
    const [viewMode, setViewMode] = useState("magazine"); // magazine | compact
    const [urlImport, setUrlImport] = useState(false);
    const [sortBy, setSortBy] = useState("newest");
    const [searchQ, setSearchQ] = useState("");
    const [selCollection, setSelCollection] = useState(null);
    window.UI.useNewIntent("insp", () => setEditing("new"));

    const types = ["All", ...TYPES];

    const list = useMemo(() => {
      let filtered = items.filter((n) => filter === "All" || n.type === filter);
      if (platformFilter !== "all") filtered = filtered.filter((n) => (n.platform || "").toLowerCase().includes(platformFilter));
      if (searchQ.trim()) { const q = searchQ.toLowerCase(); filtered = filtered.filter((n) => n.title.toLowerCase().includes(q) || (n.note || "").toLowerCase().includes(q) || (n.tags || []).some((t) => t.toLowerCase().includes(q))); }
      if (sortBy === "hot") filtered = [...filtered].sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0));
      if (sortBy === "type") filtered = [...filtered].sort((a, b) => a.type.localeCompare(b.type));
      return filtered;
    }, [items, filter, platformFilter, sortBy, searchQ]);

    const channels = useMemo(() => items.filter((n) => n.type === "Channel"), [items]);
    const toIdea = (n) => { Store.inspirationToIdea(n.id); window.toast("Added to your Ideas Vault"); };

    // Collections (stored as tags)
    const allTags = useMemo(() => {
      const tagSet = new Set();
      items.forEach((n) => (n.tags || []).forEach((t) => tagSet.add(t)));
      return [...tagSet].sort();
    }, [items]);

    const collectionItems = selCollection ? items.filter((n) => (n.tags || []).includes(selCollection)) : [];

    return React.createElement("div", { className: "page" },
      // Header
      React.createElement("div", { className: "page-head" },
        React.createElement("div", { className: "ph-text" },
          React.createElement("h2", null, "Inspiration"),
          React.createElement("p", null, items.length + " items saved · " + items.filter((n) => n.hot).length + " hot · " + channels.length + " channels tracked")),
        React.createElement("div", { className: "ph-actions" },
          React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => setUrlImport(true) }, React.createElement(Icon, { name: "link", size: 15 }), "Import URL"),
          React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 15 }), "Add"))),

      // Tabs
      React.createElement("div", { style: { display: "flex", gap: 0, borderBottom: "1px solid var(--border)", marginBottom: 20 } },
        [["feed", "Feed", "sparkle"], ["channels", "Channels", "video"], ["collections", "Collections", "folder"]].map(([id, label, icon]) =>
          React.createElement("button", { key: id, onClick: () => setTab(id),
            style: { display: "flex", alignItems: "center", gap: 7, padding: "11px 18px", fontSize: 13.5, fontWeight: tab === id ? 650 : 500, color: tab === id ? "var(--accent-strong)" : "var(--text-tertiary)", borderBottom: tab === id ? "2px solid var(--accent)" : "2px solid transparent", marginBottom: -1, transition: "0.15s" },
          }, React.createElement(Icon, { name: icon, size: 15 }), label,
            id === "feed" && React.createElement("span", { style: { fontSize: 11, fontWeight: 600, background: "var(--surface-sunken)", padding: "1px 7px", borderRadius: 99, marginLeft: 2 } }, items.length),
            id === "channels" && React.createElement("span", { style: { fontSize: 11, fontWeight: 600, background: "var(--surface-sunken)", padding: "1px 7px", borderRadius: 99, marginLeft: 2 } }, channels.length)))),

      // Tab content
      tab === "feed" && FeedTab({ list, items, filter, setFilter, types, platformFilter, setPlatformFilter, viewMode, setViewMode, sortBy, setSortBy, searchQ, setSearchQ, menuId, setMenuId, setEditing, toIdea, setConfirm, Store }),
      tab === "channels" && ChannelsTab({ channels, items, setEditing, toIdea, setConfirm, Store, menuId, setMenuId }),
      tab === "collections" && CollectionsTab({ allTags, items, selCollection, setSelCollection, collectionItems, setEditing, toIdea, setConfirm, Store, menuId, setMenuId }),

      editing && React.createElement(InspForm, { item: editing === "new" ? null : editing, onClose: () => setEditing(null) }),
      urlImport && React.createElement(UrlImportModal, { onClose: () => setUrlImport(false) }),
      confirm && React.createElement(U.Confirm, { ...confirm, onClose: () => setConfirm(null) }),
    );
  }

  // ===================== Feed Tab =====================
  function FeedTab({ list, items, filter, setFilter, types, platformFilter, setPlatformFilter, viewMode, setViewMode, sortBy, setSortBy, searchQ, setSearchQ, menuId, setMenuId, setEditing, toIdea, setConfirm, Store }) {
    return React.createElement(React.Fragment, null,
      // Toolbar
      React.createElement("div", { className: "row", style: { marginBottom: 16, gap: 10, flexWrap: "wrap" } },
        // Search
        React.createElement("div", { className: "row gap8", style: { padding: "7px 12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 9, minWidth: 180, maxWidth: 260, flex: 1 } },
          React.createElement(Icon, { name: "search2", size: 15, style: { color: "var(--text-tertiary)" } }),
          React.createElement("input", { value: searchQ, onChange: (e) => setSearchQ(e.target.value), placeholder: "Search inspiration…", style: { border: "none", background: "none", outline: "none", fontSize: 13, width: "100%", color: "var(--text)" } })),
        // Type filter
        React.createElement("div", { className: "seg" }, types.map((t) => React.createElement("button", { key: t, className: filter === t ? "on" : "", onClick: () => setFilter(t) }, t))),
        React.createElement("div", { style: { marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" } },
          React.createElement(U.Select, { value: sortBy, onChange: setSortBy, options: [
            { value: "newest", label: "Newest" }, { value: "hot", label: "Hot first" }, { value: "type", label: "By type" }] }),
          React.createElement("div", { className: "seg" },
            React.createElement("button", { className: viewMode === "magazine" ? "on" : "", onClick: () => setViewMode("magazine"), title: "Magazine" }, React.createElement(Icon, { name: "grid", size: 15 })),
            React.createElement("button", { className: viewMode === "compact" ? "on" : "", onClick: () => setViewMode("compact"), title: "Compact" }, React.createElement(Icon, { name: "list", size: 15 }))))),

      // Platform filter row
      React.createElement("div", { className: "row gap6", style: { marginBottom: 18 } },
        PLATFORMS.map((pl) => React.createElement("button", { key: pl.id, onClick: () => setPlatformFilter(pl.id),
          style: { display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: platformFilter === pl.id ? 600 : 500, border: platformFilter === pl.id ? "1px solid var(--border-strong)" : "1px solid transparent", background: platformFilter === pl.id ? "var(--surface)" : "transparent", color: platformFilter === pl.id ? "var(--text)" : "var(--text-tertiary)", boxShadow: platformFilter === pl.id ? "var(--shadow-xs)" : "none", cursor: "pointer", transition: "0.12s" },
        }, React.createElement(Icon, { name: pl.icon, size: 13 }), pl.label))),

      // Content
      list.length === 0
        ? React.createElement("div", { className: "empty" },
            React.createElement("div", { className: "empty-ic" }, React.createElement(Icon, { name: "sparkle", size: 26 })),
            React.createElement("h3", null, "No inspiration matches"),
            React.createElement("p", null, "Try adjusting your filters, or save something new."),
            React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 15 }), "Add inspiration"))
        : viewMode === "magazine"
          ? MagazineView({ list, menuId, setMenuId, setEditing, toIdea, setConfirm, Store })
          : CompactView({ list, menuId, setMenuId, setEditing, toIdea, setConfirm, Store }),
    );
  }

  // ===================== Magazine View (Design A) =====================
  function MagazineView({ list, menuId, setMenuId, setEditing, toIdea, setConfirm, Store }) {
    return React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 12 } },
      list.map((n, i) => {
        const typeIcon = TYPE_ICON[n.type] || "sparkle";
        const srcMeta = getSourceMeta(n.source);
        return React.createElement("div", { key: n.id, className: "card",
          style: { overflow: "hidden", display: "flex", flexDirection: "column", position: "relative", transition: "0.15s box-shadow, 0.15s border-color" },
          onMouseEnter: (e) => { e.currentTarget.style.borderColor = "var(--border-strong)"; e.currentTarget.style.boxShadow = "var(--shadow-md)"; },
          onMouseLeave: (e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "var(--shadow-xs)"; } },
          // Content
          React.createElement("div", { style: { padding: "16px 18px 14px", flex: 1, display: "flex", flexDirection: "column", gap: 10 } },
            // Top: type + source + hot + menu
            React.createElement("div", { className: "row", style: { justifyContent: "space-between" } },
              React.createElement("div", { className: "row gap8" },
                React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.04em" } },
                  React.createElement(Icon, { name: typeIcon, size: 12 }), n.type),
                n.hot && React.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: 3, fontSize: 10.5, fontWeight: 650, color: "var(--red)", background: "color-mix(in srgb, var(--red) 10%, transparent)", padding: "2px 7px", borderRadius: 99 } },
                  React.createElement(Icon, { name: "fire", size: 10 }), "Hot")),
              React.createElement("button", { className: "icon-btn", style: { width: 26, height: 26 },
                onClick: (e) => { e.stopPropagation(); setMenuId(menuId === n.id ? null : n.id); } },
                React.createElement(Icon, { name: "moreV", size: 15 }))),
            menuId === n.id && React.createElement(U.Menu, { onClose: () => setMenuId(null), anchorStyle: { top: 38, right: 14 }, items: menuItems(n, setEditing, toIdea, setConfirm, Store) }),
            // Title
            React.createElement("div", { style: { fontSize: 15, fontWeight: 650, lineHeight: 1.35, letterSpacing: "-0.01em", color: "var(--text)" } }, n.title),
            // Note
            n.note && React.createElement("p", { style: { fontSize: 13, lineHeight: 1.55, margin: 0, color: "var(--text-secondary)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" } }, n.note),
            // Tags
            (n.tags && n.tags.length > 0) && React.createElement("div", { className: "row gap6 wrap" },
              n.tags.map((t) => React.createElement("span", { key: t, style: { fontSize: 11, fontWeight: 550, padding: "2px 8px", borderRadius: 5, background: "var(--surface-sunken)", color: "var(--text-tertiary)" } }, t))),
            // URL
            n.url && React.createElement("a", { href: n.url, target: "_blank", rel: "noopener", style: { fontSize: 12, color: "var(--accent-strong)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 5 } }, React.createElement(Icon, { name: "link", size: 12 }), extractDomain(n.url)),
            // Footer
            React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginTop: "auto", paddingTop: 12, borderTop: "1px solid var(--border-faint)" } },
              React.createElement("div", { className: "row gap8" },
                React.createElement("span", { className: "row gap5", style: { fontSize: 11.5, color: "var(--text-tertiary)" } },
                  React.createElement(Icon, { name: srcMeta.icon, size: 12, style: { color: srcMeta.color } }), n.source),
                React.createElement("span", { style: { fontSize: 11, color: "var(--text-faint)" } }, "·"),
                React.createElement("span", { style: { fontSize: 11, color: "var(--text-faint)" } }, timeAgo(i))),
              React.createElement("button", { className: "btn btn-subtle btn-sm", style: { padding: "3px 8px", fontSize: 11.5 }, onClick: () => toIdea(n) },
                React.createElement(Icon, { name: "bulb", size: 12 }), "To idea"))),
        );
      }));
  }

  // ===================== Compact View (Design B) =====================
  function CompactView({ list, menuId, setMenuId, setEditing, toIdea, setConfirm, Store }) {
    return React.createElement("div", { className: "card", style: { overflow: "hidden" } },
      // Header row
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 90px 110px 70px 90px", gap: 12, padding: "10px 18px", borderBottom: "1px solid var(--border)", alignItems: "center" } },
        React.createElement("span", { style: { fontSize: 11, fontWeight: 600, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.04em" } }, "Title"),
        React.createElement("span", { style: { fontSize: 11, fontWeight: 600, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.04em" } }, "Type"),
        React.createElement("span", { style: { fontSize: 11, fontWeight: 600, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.04em" } }, "Source"),
        React.createElement("span", { style: { fontSize: 11, fontWeight: 600, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.04em" } }, "Status"),
        React.createElement("span", { style: { fontSize: 11, fontWeight: 600, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.04em", textAlign: "right" } }, "Actions")),
      // Rows
      list.map((n, i) => {
        const typeIcon = TYPE_ICON[n.type] || "sparkle";
        const srcMeta = getSourceMeta(n.source);
        return React.createElement("div", { key: n.id,
          style: { display: "grid", gridTemplateColumns: "1fr 90px 110px 70px 90px", gap: 12, padding: "12px 18px", borderBottom: "1px solid var(--border-faint)", alignItems: "center", cursor: "pointer", transition: "0.1s" },
          onMouseEnter: (e) => e.currentTarget.style.background = "var(--surface-hover)",
          onMouseLeave: (e) => e.currentTarget.style.background = "transparent",
          onClick: () => setEditing(n) },
          // Title + note
          React.createElement("div", { style: { minWidth: 0 } },
            React.createElement("div", { className: "row gap8" },
              React.createElement("div", { style: { fontSize: 13.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", letterSpacing: "-0.005em" } }, n.title),
              (n.tags && n.tags.length > 0) && React.createElement("span", { style: { fontSize: 10, fontWeight: 550, padding: "1px 6px", borderRadius: 4, background: "var(--surface-sunken)", color: "var(--text-faint)", flexShrink: 0 } }, n.tags[0])),
            n.note && React.createElement("div", { style: { fontSize: 12, color: "var(--text-tertiary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 } }, n.note)),
          // Type
          React.createElement("span", { className: "row gap5", style: { fontSize: 12, fontWeight: 550, color: "var(--text-secondary)" } },
            React.createElement(Icon, { name: typeIcon, size: 12 }), n.type),
          // Source
          React.createElement("span", { className: "row gap5", style: { fontSize: 12, color: "var(--text-tertiary)" } },
            React.createElement(Icon, { name: srcMeta.icon, size: 12, style: { color: srcMeta.color } }),
            React.createElement("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, n.source)),
          // Hot
          n.hot ? React.createElement("span", { className: "row gap4", style: { fontSize: 11, fontWeight: 600, color: "var(--red)" } }, React.createElement(Icon, { name: "fire", size: 12 }), "Hot")
            : React.createElement("span", { style: { fontSize: 11, color: "var(--text-faint)" } }, "—"),
          // Actions
          React.createElement("div", { className: "row gap4", style: { justifyContent: "flex-end" }, onClick: (e) => e.stopPropagation() },
            React.createElement("button", { className: "icon-btn", style: { width: 26, height: 26 }, onClick: () => toIdea(n), title: "To idea" }, React.createElement(Icon, { name: "bulb", size: 13 })),
            n.url && React.createElement("a", { href: n.url, target: "_blank", rel: "noopener", className: "icon-btn", style: { width: 26, height: 26, display: "grid", placeItems: "center" }, title: "Open" }, React.createElement(Icon, { name: "link", size: 13 })),
            React.createElement("button", { className: "icon-btn", style: { width: 26, height: 26 }, onClick: () => setConfirm({ title: "Delete?", message: "Remove \"" + n.title + "\"?", onConfirm: () => { Store.deleteInspiration(n.id); window.toast("Deleted"); } }), title: "Delete" }, React.createElement(Icon, { name: "trash", size: 13 }))),
        );
      }));
  }

  // ===================== Channels Tab =====================
  function ChannelsTab({ channels, items, setEditing, toIdea, setConfirm, Store, menuId, setMenuId }) {
    return React.createElement(React.Fragment, null,
      React.createElement("div", { className: "row", style: { justifyContent: "space-between", marginBottom: 16 } },
        React.createElement("p", { className: "muted", style: { fontSize: 13, margin: 0 } }, "Creators and channels you're watching for inspiration."),
        React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 14 }), "Add channel")),
      channels.length === 0
        ? React.createElement("div", { className: "empty" },
            React.createElement("div", { className: "empty-ic" }, React.createElement(Icon, { name: "video", size: 26 })),
            React.createElement("h3", null, "No channels tracked yet"),
            React.createElement("p", null, "Add YouTube channels, Instagram creators, or TikTok accounts you want to study."),
            React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setEditing("new") }, React.createElement(Icon, { name: "plus", size: 15 }), "Add channel"))
        : React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))", gap: 12 } },
          channels.map((ch) => {
            const srcMeta = getSourceMeta(ch.source);
            const initial = (ch.title || "?")[0].toUpperCase();
            return React.createElement("div", { key: ch.id, className: "card",
              style: { padding: "18px 20px", display: "flex", gap: 14, alignItems: "flex-start", transition: "0.15s" },
              onMouseEnter: (e) => { e.currentTarget.style.borderColor = "var(--border-strong)"; },
              onMouseLeave: (e) => { e.currentTarget.style.borderColor = "var(--border)"; } },
              // Avatar
              React.createElement("div", { style: { width: 44, height: 44, borderRadius: 12, background: "var(--surface-sunken)", display: "grid", placeItems: "center", fontSize: 18, fontWeight: 700, color: "var(--text-tertiary)", flexShrink: 0 } }, initial),
              // Info
              React.createElement("div", { className: "grow", style: { minWidth: 0 } },
                React.createElement("div", { style: { fontSize: 14.5, fontWeight: 650, letterSpacing: "-0.01em", marginBottom: 3 } }, ch.title),
                React.createElement("div", { className: "row gap6", style: { marginBottom: 6 } },
                  React.createElement("span", { className: "row gap4", style: { fontSize: 12, color: "var(--text-tertiary)" } },
                    React.createElement(Icon, { name: srcMeta.icon, size: 12, style: { color: srcMeta.color } }), ch.source)),
                ch.note && React.createElement("p", { style: { fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5, margin: "0 0 8px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" } }, ch.note),
                (ch.tags && ch.tags.length > 0) && React.createElement("div", { className: "row gap4 wrap" },
                  ch.tags.map((t) => React.createElement("span", { key: t, style: { fontSize: 10.5, fontWeight: 550, padding: "2px 7px", borderRadius: 4, background: "var(--surface-sunken)", color: "var(--text-tertiary)" } }, t))),
                React.createElement("div", { className: "row gap6", style: { marginTop: 10 } },
                  ch.channelUrl && React.createElement("a", { href: ch.channelUrl, target: "_blank", rel: "noopener", className: "btn btn-subtle btn-sm", style: { fontSize: 11.5 } }, React.createElement(Icon, { name: "link", size: 12 }), "Visit"),
                  React.createElement("button", { className: "btn btn-subtle btn-sm", style: { fontSize: 11.5 }, onClick: () => toIdea(ch) }, React.createElement(Icon, { name: "bulb", size: 12 }), "To idea"),
                  React.createElement("button", { className: "btn btn-subtle btn-sm", style: { fontSize: 11.5 }, onClick: () => setEditing(ch) }, React.createElement(Icon, { name: "edit", size: 12 })))),
            );
          })),
    );
  }

  // ===================== Collections Tab =====================
  function CollectionsTab({ allTags, items, selCollection, setSelCollection, collectionItems, setEditing, toIdea, setConfirm, Store, menuId, setMenuId }) {
    const tagCounts = {};
    items.forEach((n) => (n.tags || []).forEach((t) => { tagCounts[t] = (tagCounts[t] || 0) + 1; }));

    if (selCollection) {
      return React.createElement(React.Fragment, null,
        React.createElement("div", { className: "row gap10", style: { marginBottom: 16 } },
          React.createElement("button", { className: "btn btn-subtle btn-sm", onClick: () => setSelCollection(null) }, React.createElement(Icon, { name: "chevLeft", size: 14 }), "All collections"),
          React.createElement("h3", { style: { fontSize: 15, fontWeight: 650, margin: 0 } }, selCollection),
          React.createElement("span", { className: "chip" }, collectionItems.length, " items")),
        collectionItems.length === 0
          ? React.createElement("p", { className: "muted" }, "No items tagged \"" + selCollection + "\".")
          : React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 12 } },
              collectionItems.map((n) => {
                const typeIcon = TYPE_ICON[n.type] || "sparkle";
                const srcMeta = getSourceMeta(n.source);
                return React.createElement("div", { key: n.id, className: "card", style: { padding: "14px 16px", display: "flex", flexDirection: "column", gap: 8 } },
                  React.createElement("div", { className: "row", style: { justifyContent: "space-between" } },
                    React.createElement("span", { className: "row gap5", style: { fontSize: 11, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.04em" } },
                      React.createElement(Icon, { name: typeIcon, size: 12 }), n.type),
                    n.hot && React.createElement("span", { style: { fontSize: 10.5, fontWeight: 650, color: "var(--red)" } }, React.createElement(Icon, { name: "fire", size: 11 }))),
                  React.createElement("div", { style: { fontSize: 14, fontWeight: 650, lineHeight: 1.35 } }, n.title),
                  n.note && React.createElement("p", { style: { fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5, margin: 0 } }, n.note),
                  React.createElement("div", { className: "row", style: { justifyContent: "space-between", paddingTop: 8, borderTop: "1px solid var(--border-faint)" } },
                    React.createElement("span", { className: "row gap5", style: { fontSize: 11.5, color: "var(--text-tertiary)" } }, React.createElement(Icon, { name: srcMeta.icon, size: 12, style: { color: srcMeta.color } }), n.source),
                    React.createElement("div", { className: "row gap6" },
                      React.createElement("button", { className: "btn btn-subtle btn-sm", style: { padding: "2px 6px" }, onClick: () => toIdea(n) }, React.createElement(Icon, { name: "bulb", size: 12 })),
                      React.createElement("button", { className: "btn btn-subtle btn-sm", style: { padding: "2px 6px" }, onClick: () => setEditing(n) }, React.createElement(Icon, { name: "edit", size: 12 })))));
              })));
    }

    return React.createElement(React.Fragment, null,
      React.createElement("p", { className: "muted", style: { fontSize: 13, margin: "0 0 16px" } }, "Organize your inspiration by tags. Click a collection to browse."),
      allTags.length === 0
        ? React.createElement("div", { className: "empty" },
            React.createElement("div", { className: "empty-ic" }, React.createElement(Icon, { name: "folder", size: 26 })),
            React.createElement("h3", null, "No collections yet"),
            React.createElement("p", null, "Add tags to your inspiration items to create automatic collections."))
        : React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 } },
          allTags.map((tag) => React.createElement("button", { key: tag, className: "card",
            onClick: () => setSelCollection(tag),
            style: { padding: "18px 20px", textAlign: "left", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", transition: "0.15s" },
            onMouseEnter: (e) => { e.currentTarget.style.borderColor = "var(--border-strong)"; e.currentTarget.style.transform = "translateY(-1px)"; },
            onMouseLeave: (e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "none"; } },
            React.createElement("div", { style: { width: 38, height: 38, borderRadius: 10, background: "var(--surface-sunken)", display: "grid", placeItems: "center", color: "var(--text-secondary)", flexShrink: 0 } },
              React.createElement(Icon, { name: "folder", size: 17 })),
            React.createElement("div", null,
              React.createElement("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" } }, tag),
              React.createElement("div", { style: { fontSize: 12, color: "var(--text-tertiary)", marginTop: 1 } }, tagCounts[tag] || 0, " items"))))),
    );
  }

  // ===================== Shared helpers =====================
  function menuItems(n, setEditing, toIdea, setConfirm, Store) {
    return [
      { label: "Turn into idea", icon: "bulb", onClick: () => toIdea(n) },
      { label: "Edit", icon: "edit", onClick: () => setEditing(n) },
      { label: n.hot ? "Unmark hot" : "Mark hot", icon: "fire", onClick: () => Store.updateInspiration(n.id, { hot: !n.hot }) },
      n.url && { label: "Open link", icon: "link", onClick: () => window.open(n.url, "_blank") },
      { divider: true },
      { label: "Delete", icon: "trash", danger: true, onClick: () => setConfirm({ title: "Delete?", message: "Remove \"" + n.title + "\"?", onConfirm: () => { Store.deleteInspiration(n.id); window.toast("Deleted"); } }) },
    ].filter(Boolean);
  }

  // ===================== URL Import Modal =====================
  function UrlImportModal({ onClose }) {
    const Store = window.Store;
    const [url, setUrl] = useState("");
    const [title, setTitle] = useState("");
    const [note, setNote] = useState("");
    const [type, setType] = useState("Channel");
    const [tags, setTags] = useState("");

    const handleUrlChange = (v) => {
      setUrl(v);
      const domain = extractDomain(v);
      if (domain && !title) {
        if (domain.includes("youtube")) setType("Channel");
        else if (domain.includes("tiktok") || domain.includes("instagram")) setType("Channel");
        else if (domain.includes("reddit") || domain.includes("news")) setType("Trend");
        else setType("Trend");
      }
    };

    const save = () => {
      if (!url.trim() && !title.trim()) { window.toast("Add a URL or title", "error"); return; }
      const domain = extractDomain(url);
      const platform = domain.includes("youtube") ? "youtube" : domain.includes("twitter") || domain.includes("x.com") ? "twitter" : domain.includes("instagram") ? "instagram" : domain.includes("tiktok") ? "tiktok" : "web";
      Store.addInspiration({
        type, title: title || domain || url, note, tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        source: domain || "Link", url, hot: false, platform,
        channelUrl: type === "Channel" ? url : undefined,
      });
      window.toast("Saved from link");
      onClose();
    };

    return React.createElement(U.Modal, { title: "Import from URL", subtitle: "Save a link from any platform", icon: "link", width: 520, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: save }, React.createElement(Icon, { name: "check", size: 15 }), "Save")),
    },
      React.createElement(U.Field, { label: "URL" },
        React.createElement(U.TextInput, { value: url, onChange: handleUrlChange, placeholder: "https://youtube.com/@channel, instagram.com/p/...", autoFocus: true })),
      React.createElement(U.Field, { label: "Title" },
        React.createElement(U.TextInput, { value: title, onChange: setTitle, placeholder: "What caught your eye?" })),
      React.createElement(U.Field, { label: "Type" },
        React.createElement(U.ChipPicker, { value: type, onChange: setType, options: TYPES })),
      React.createElement(U.Field, { label: "Tags", hint: "Comma-separated for collections" },
        React.createElement(U.TextInput, { value: tags, onChange: setTags, placeholder: "e.g. competitor, AI, format study" })),
      React.createElement(U.Field, { label: "Notes" },
        React.createElement(U.TextArea, { value: note, onChange: setNote, placeholder: "Why is this worth saving?", rows: 2 })),
      // Quick platforms
      React.createElement("div", { className: "row gap6 wrap", style: { paddingTop: 4 } },
        ["YouTube", "Twitter/X", "Instagram", "TikTok", "Reddit", "LinkedIn"].map((p) => {
          const sm = getSourceMeta(p.toLowerCase());
          return React.createElement("button", { key: p, className: "chip", style: { cursor: "pointer", fontSize: 12 },
            onClick: () => { const urls = { YouTube: "https://youtube.com/", "Twitter/X": "https://x.com/", Instagram: "https://instagram.com/", TikTok: "https://tiktok.com/@", Reddit: "https://reddit.com/r/", LinkedIn: "https://linkedin.com/in/" }; if (!url) setUrl(urls[p]); } },
            React.createElement(Icon, { name: sm.icon, size: 12, style: { color: sm.color } }), p);
        })),
    );
  }

  // ===================== Add/Edit Form =====================
  function InspForm({ item, onClose }) {
    const Store = window.Store;
    const [f, setF] = useState(item || { type: "Trend", title: "", note: "", source: "", hot: false, url: "", tags: [], platform: "", channelUrl: "" });
    const [tagInput, setTagInput] = useState((item && item.tags || []).join(", "));
    const up = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const save = () => {
      if (!f.title.trim()) { window.toast("Add a title", "error"); return; }
      const data = { ...f, tags: tagInput.split(",").map((t) => t.trim()).filter(Boolean) };
      if (item && item.id) { Store.updateInspiration(item.id, data); window.toast("Updated"); }
      else { Store.addInspiration(data); window.toast("Saved to inspiration"); }
      onClose();
    };
    return React.createElement(U.Modal, { title: item && item.id ? "Edit" : "Add inspiration", subtitle: "Save something to mine for ideas later", icon: "sparkle", width: 540, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: save }, React.createElement(Icon, { name: "check", size: 15 }), item && item.id ? "Save" : "Add")),
    },
      React.createElement(U.Field, { label: "Type" }, React.createElement(U.ChipPicker, { value: f.type, onChange: (v) => up("type", v), options: TYPES })),
      React.createElement(U.Field, { label: "Title" }, React.createElement(U.TextInput, { value: f.title, onChange: (v) => up("title", v), placeholder: "What caught your eye?", autoFocus: true })),
      React.createElement("div", { className: "row gap12", style: { flexWrap: "wrap" } },
        React.createElement("div", { className: "grow", style: { minWidth: 200 } }, React.createElement(U.Field, { label: "Link" }, React.createElement(U.TextInput, { value: f.url || "", onChange: (v) => up("url", v), placeholder: "https://..." }))),
        React.createElement("div", { className: "grow", style: { minWidth: 160 } }, React.createElement(U.Field, { label: "Source" }, React.createElement(U.TextInput, { value: f.source, onChange: (v) => up("source", v), placeholder: "youtube.com, Trends…" })))),
      f.type === "Channel" && React.createElement(U.Field, { label: "Channel URL" }, React.createElement(U.TextInput, { value: f.channelUrl || "", onChange: (v) => up("channelUrl", v), placeholder: "https://youtube.com/@channel" })),
      React.createElement(U.Field, { label: "Tags", hint: "Comma-separated — creates collections automatically" }, React.createElement(U.TextInput, { value: tagInput, onChange: setTagInput, placeholder: "e.g. competitor, AI, format study" })),
      React.createElement(U.Field, { label: "Notes" }, React.createElement(U.TextArea, { value: f.note, onChange: (v) => up("note", v), placeholder: "Why it matters / how you'd reuse it", rows: 3 })),
      React.createElement("div", { className: "row gap12", style: { alignItems: "center" } },
        React.createElement(U.Field, { label: "Platform" }, React.createElement(U.Select, { value: f.platform || "", onChange: (v) => up("platform", v), options: [{ value: "", label: "Auto-detect" }, { value: "youtube", label: "YouTube" }, { value: "twitter", label: "Twitter/X" }, { value: "instagram", label: "Instagram" }, { value: "tiktok", label: "TikTok" }, { value: "web", label: "Web" }] })),
        React.createElement("button", { type: "button", className: "btn btn-ghost", style: { marginTop: 20, color: f.hot ? "var(--red)" : "var(--text-secondary)", borderColor: f.hot ? "var(--red)" : "var(--border)" }, onClick: () => up("hot", !f.hot) },
          React.createElement(Icon, { name: "fire", size: 15, fill: f.hot ? "current" : "none" }), f.hot ? "Hot" : "Mark hot")),
    );
  }

  window.Inspiration = Inspiration;
})();
