/* Profile & Channel Settings — full CRUD for creator identity, channel info,
   niche, focus areas, platforms, brand colors, and content preferences.
   Reads and writes to Store.profile with live persistence. */
(function () {
  const { useState, useEffect } = React;
  const Icon = window.Icon;
  const U = window.UI;

  const AVATAR_COLORS = ["#10b981", "#6366f1", "#8b5cf6", "#f43f5e", "#f59e0b", "#0ea5e9", "#14b8a6", "#fb923c", "#ec4899", "#475569"];
  const CATEGORIES = ["Science & Technology", "Education", "Entertainment", "Gaming", "How-to & Style", "News & Politics", "People & Blogs", "Film & Animation", "Music", "Comedy", "Sports", "Travel & Events"];
  const NICHE_OPTIONS = ["Tech", "Business", "Finance", "AI & Machine Learning", "Design", "Marketing", "Lifestyle", "Health & Fitness", "Gaming", "Education", "DIY & Crafts", "Food & Cooking", "Travel"];
  const PLATFORM_OPTIONS = ["YouTube", "Twitter/X", "TikTok", "Instagram", "LinkedIn", "Threads", "Bluesky", "Twitch", "Newsletter", "Blog", "Podcast"];
  const LANG_OPTIONS = ["English", "Spanish", "Portuguese", "French", "German", "Japanese", "Korean", "Hindi", "Arabic", "Chinese", "Swedish", "Dutch", "Italian", "Russian"];
  const TZ_OPTIONS = ["PST (UTC-8)", "MST (UTC-7)", "CST (UTC-6)", "EST (UTC-5)", "GMT (UTC+0)", "CET (UTC+1)", "EET (UTC+2)", "IST (UTC+5:30)", "CST (UTC+8)", "JST (UTC+9)", "AEST (UTC+10)"];

  function Profile() {
    const Store = window.Store;
    const st = window.useStore();
    const p = st.profile || {};
    const [section, setSection] = useState("profile");
    const [newFocus, setNewFocus] = useState("");
    const [newPlatform, setNewPlatform] = useState("");
    const [newColor, setNewColor] = useState("#6366f1");
    const [saved, setSaved] = useState(false);

    const up = (key, val) => {
      Store.updateProfile({ [key]: val });
      flash();
    };
    const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 1600); };

    const initials = (name) => {
      if (!name) return "?";
      const parts = name.trim().split(/\s+/);
      return parts.length >= 2 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : name.slice(0, 2).toUpperCase();
    };

    // Compute stats
    const cards = st.cards || [];
    const totalContent = cards.length;
    const posted = cards.filter((c) => c.stage === "posted").length;
    const totalViews = cards.filter((c) => c.views).reduce((s, c) => {
      const n = parseFloat(c.views); const mult = /m/i.test(c.views) ? 1e6 : /k/i.test(c.views) ? 1e3 : 1;
      return s + n * mult;
    }, 0);
    const fmtViews = totalViews >= 1e6 ? (totalViews / 1e6).toFixed(1) + "M" : totalViews >= 1e3 ? Math.round(totalViews / 1e3) + "K" : totalViews;

    const NAV = [
      { id: "profile", label: "Profile", icon: "users" },
      { id: "channel", label: "Channel", icon: "video" },
      { id: "niche", label: "Niche & Focus", icon: "target" },
      { id: "platforms", label: "Platforms", icon: "globe" },
      { id: "preferences", label: "Preferences", icon: "sliders" },
      { id: "brand", label: "Brand", icon: "palette" },
    ];

    // ---- Section renderers ----
    function ProfileSection() {
      return React.createElement("div", { className: "col", style: { gap: 22 } },
        // Avatar + name header
        React.createElement("div", { className: "card card-pad", style: { display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" } },
          React.createElement("div", { style: { position: "relative" } },
            React.createElement("div", { className: "avatar", style: { width: 72, height: 72, fontSize: 24, background: p.avatarColor || "#10b981" } }, initials(p.name)),
          ),
          React.createElement("div", { className: "grow", style: { minWidth: 200 } },
            React.createElement("div", { style: { fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" } }, p.name || "Your Name"),
            React.createElement("div", { className: "muted", style: { fontSize: 14, marginTop: 2 } }, p.handle || "@handle"),
            React.createElement("div", { className: "row gap8", style: { marginTop: 8 } },
              React.createElement("span", { className: "chip chip-soft" }, React.createElement(Icon, { name: "users", size: 12 }), p.subs || "0", " subscribers"),
              React.createElement("span", { className: "chip" }, React.createElement(Icon, { name: "video", size: 12 }), totalContent, " content pieces"),
              React.createElement("span", { className: "chip" }, React.createElement(Icon, { name: "eye", size: 12 }), fmtViews, " total views"))),
        ),
        // Editable fields
        React.createElement("div", { className: "card card-pad" },
          React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "edit", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Personal Information")),
          React.createElement("div", { className: "col", style: { gap: 16 } },
            React.createElement("div", { className: "row gap16", style: { flexWrap: "wrap" } },
              React.createElement("div", { className: "grow", style: { minWidth: 200 } }, React.createElement(U.Field, { label: "Full name" },
                React.createElement(U.TextInput, { value: p.name || "", onChange: (v) => up("name", v), placeholder: "Your name" }))),
              React.createElement("div", { style: { minWidth: 160 } }, React.createElement(U.Field, { label: "Display initials" },
                React.createElement(U.TextInput, { value: p.initials || initials(p.name), onChange: (v) => up("initials", v), placeholder: "AN" })))),
            React.createElement("div", { className: "row gap16", style: { flexWrap: "wrap" } },
              React.createElement("div", { className: "grow", style: { minWidth: 200 } }, React.createElement(U.Field, { label: "Email" },
                React.createElement(U.TextInput, { value: p.email || "", onChange: (v) => up("email", v), placeholder: "you@example.com" }))),
              React.createElement("div", { className: "grow", style: { minWidth: 200 } }, React.createElement(U.Field, { label: "Website" },
                React.createElement(U.TextInput, { value: p.website || "", onChange: (v) => up("website", v), placeholder: "https://..." })))),
            React.createElement("div", { className: "row gap16", style: { flexWrap: "wrap" } },
              React.createElement("div", { className: "grow", style: { minWidth: 160 } }, React.createElement(U.Field, { label: "Country" },
                React.createElement(U.TextInput, { value: p.country || "", onChange: (v) => up("country", v), placeholder: "e.g. Sweden" }))),
              React.createElement("div", { className: "grow", style: { minWidth: 160 } }, React.createElement(U.Field, { label: "Timezone" },
                React.createElement(U.Select, { value: p.timezone || "CET (UTC+1)", onChange: (v) => up("timezone", v), options: TZ_OPTIONS })))),
            React.createElement(U.Field, { label: "Avatar color" },
              React.createElement("div", { className: "row gap8 wrap" },
                AVATAR_COLORS.map((c) => React.createElement("button", {
                  key: c, onClick: () => up("avatarColor", c),
                  style: { width: 34, height: 34, borderRadius: 10, background: c, cursor: "pointer", border: p.avatarColor === c ? "2.5px solid var(--text)" : "2.5px solid transparent", outline: p.avatarColor === c ? "2px solid var(--surface)" : "none", outlineOffset: -4, boxShadow: "0 0 0 .5px rgba(0,0,0,.12)" },
                })))),
          ),
        ),
      );
    }

    function ChannelSection() {
      return React.createElement("div", { className: "col", style: { gap: 22 } },
        React.createElement("div", { className: "card card-pad" },
          React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "video", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Channel Information")),
          React.createElement("div", { className: "col", style: { gap: 16 } },
            React.createElement("div", { className: "row gap16", style: { flexWrap: "wrap" } },
              React.createElement("div", { className: "grow", style: { minWidth: 220 } }, React.createElement(U.Field, { label: "Channel name" },
                React.createElement(U.TextInput, { value: p.channelName || "", onChange: (v) => up("channelName", v), placeholder: "My Channel" }))),
              React.createElement("div", { style: { minWidth: 180 } }, React.createElement(U.Field, { label: "Handle" },
                React.createElement(U.TextInput, { value: p.handle || "", onChange: (v) => up("handle", v), placeholder: "@yourhandle" })))),
            React.createElement("div", { className: "row gap16", style: { flexWrap: "wrap" } },
              React.createElement("div", { style: { minWidth: 140 } }, React.createElement(U.Field, { label: "Subscribers" },
                React.createElement(U.TextInput, { value: p.subs || "", onChange: (v) => up("subs", v), placeholder: "e.g. 247K" }))),
              React.createElement("div", { className: "grow", style: { minWidth: 180 } }, React.createElement(U.Field, { label: "Category" },
                React.createElement(U.Select, { value: p.category || "Science & Technology", onChange: (v) => up("category", v), options: CATEGORIES })))),
            React.createElement(U.Field, { label: "Channel bio / about" },
              React.createElement(U.TextArea, { value: p.bio || "", onChange: (v) => up("bio", v), placeholder: "Describe your channel and what you create…", rows: 4 })),
          ),
        ),
        // Channel stats summary
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14 } },
          [
            { label: "Subscribers", value: p.subs || "0", icon: "users", color: "var(--accent)" },
            { label: "Videos posted", value: posted, icon: "video", color: "#10b981" },
            { label: "Total views", value: fmtViews, icon: "eye", color: "#0ea5e9" },
            { label: "Ideas in vault", value: (st.ideas || []).length, icon: "bulb", color: "#8b5cf6" },
          ].map((s) => React.createElement("div", { key: s.label, className: "card card-pad", style: { display: "flex", alignItems: "center", gap: 12 } },
            React.createElement("div", { style: { width: 36, height: 36, borderRadius: 10, background: "color-mix(in srgb, " + s.color + " 14%, transparent)", color: s.color, display: "grid", placeItems: "center", flexShrink: 0 } },
              React.createElement(Icon, { name: s.icon, size: 17 })),
            React.createElement("div", null,
              React.createElement("div", { style: { fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 } }, s.value),
              React.createElement("div", { style: { fontSize: 11.5, color: "var(--text-tertiary)", marginTop: 2 } }, s.label))))),
      );
    }

    function NicheSection() {
      return React.createElement("div", { className: "col", style: { gap: 22 } },
        React.createElement("div", { className: "card card-pad" },
          React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "target", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Niche & Category")),
          React.createElement("div", { className: "col", style: { gap: 16 } },
            React.createElement(U.Field, { label: "Primary niche", hint: "The broad category your content falls into" },
              React.createElement("div", { className: "row gap8 wrap" },
                NICHE_OPTIONS.map((n) => React.createElement("button", {
                  key: n, className: "chip", onClick: () => up("niche", n),
                  style: { cursor: "pointer", padding: "6px 14px", fontSize: 13, border: p.niche === n ? "1.5px solid var(--accent)" : "1.5px solid var(--border)", background: p.niche === n ? "var(--accent-soft)" : "var(--surface)", color: p.niche === n ? "var(--accent-strong)" : "var(--text-secondary)", fontWeight: p.niche === n ? 650 : 500 },
                }, n)))),
            React.createElement(U.Field, { label: "YouTube category" },
              React.createElement(U.Select, { value: p.category || "Science & Technology", onChange: (v) => up("category", v), options: CATEGORIES })),
            React.createElement(U.Field, { label: "Target audience", hint: "Who are you creating for?" },
              React.createElement(U.TextArea, { value: p.targetAudience || "", onChange: (v) => up("targetAudience", v), placeholder: "Describe your ideal viewer…", rows: 3 })),
          ),
        ),
        // Focus areas
        React.createElement("div", { className: "card card-pad" },
          React.createElement("div", { className: "card-h" },
            React.createElement(Icon, { name: "layers", size: 17, style: { color: "var(--accent)" } }),
            React.createElement("h3", null, "Focus Areas"),
            React.createElement("span", { className: "sub" }, "Topics you regularly cover")),
          React.createElement("div", { className: "row gap8 wrap", style: { marginBottom: 16 } },
            (p.focusAreas || []).map((area) => React.createElement("span", {
              key: area, className: "chip",
              style: { padding: "7px 12px", fontSize: 13, fontWeight: 550, display: "inline-flex", gap: 8, alignItems: "center", background: "var(--accent-soft)", color: "var(--accent-strong)", border: "1px solid var(--accent-soft)" },
            },
              area,
              React.createElement("button", {
                onClick: () => { Store.removeFocusArea(area); flash(); },
                style: { display: "grid", placeItems: "center", width: 18, height: 18, borderRadius: 99, background: "rgba(0,0,0,0.1)", color: "var(--accent-strong)" },
              }, React.createElement(Icon, { name: "x", size: 12 }))))),
          React.createElement("form", { className: "row gap8", onSubmit: (e) => {
            e.preventDefault();
            if (newFocus.trim()) { Store.addFocusArea(newFocus); setNewFocus(""); flash(); }
          }},
            React.createElement(Icon, { name: "plus", size: 15, style: { color: "var(--text-tertiary)" } }),
            React.createElement("input", { value: newFocus, onChange: (e) => setNewFocus(e.target.value), placeholder: "Add a focus area…", className: "fld-input", style: { flex: 1 } }),
            newFocus.trim() && React.createElement("button", { type: "submit", className: "btn btn-primary btn-sm" }, "Add")),
          // Quick-add suggestions
          React.createElement("div", { className: "row gap6 wrap", style: { marginTop: 12 } },
            React.createElement("span", { className: "muted", style: { fontSize: 11.5 } }, "Suggestions:"),
            ["Web development", "Cloud & DevOps", "Mobile apps", "Data science", "Cybersecurity", "SaaS building", "Freelancing", "Career advice"].filter((s) => !(p.focusAreas || []).includes(s)).slice(0, 5).map((s) => React.createElement("button", {
              key: s, className: "chip", onClick: () => { Store.addFocusArea(s); flash(); },
              style: { cursor: "pointer", fontSize: 11, border: "1px dashed var(--border-strong)", background: "transparent" },
            }, React.createElement(Icon, { name: "plus", size: 11 }), s))),
        ),
      );
    }

    function PlatformsSection() {
      return React.createElement("div", { className: "col", style: { gap: 22 } },
        React.createElement("div", { className: "card card-pad" },
          React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "globe", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Active Platforms")),
          React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 10, marginBottom: 16 } },
            PLATFORM_OPTIONS.map((pl) => {
              const active = (p.platforms || []).includes(pl);
              return React.createElement("button", {
                key: pl, onClick: () => { if (active) Store.removePlatform(pl); else Store.addPlatform(pl); flash(); },
                className: "card", style: { padding: "12px 14px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", borderColor: active ? "var(--accent)" : "var(--border)", background: active ? "var(--accent-soft-2)" : "var(--surface)", transition: "0.15s" },
              },
                React.createElement("div", { style: { width: 28, height: 28, borderRadius: 8, background: active ? "var(--accent-soft)" : "var(--surface-sunken)", color: active ? "var(--accent-strong)" : "var(--text-faint)", display: "grid", placeItems: "center" } },
                  React.createElement(Icon, { name: active ? "check" : "plus", size: 14 })),
                React.createElement("span", { style: { fontSize: 13, fontWeight: active ? 600 : 500, color: active ? "var(--text)" : "var(--text-secondary)" } }, pl));
            })),
          React.createElement("div", { className: "row gap8", style: { paddingTop: 10, borderTop: "1px solid var(--border-faint)" } },
            React.createElement(Icon, { name: "plus", size: 15, style: { color: "var(--text-tertiary)" } }),
            React.createElement("input", { value: newPlatform, onChange: (e) => setNewPlatform(e.target.value), placeholder: "Add a custom platform…", className: "fld-input", style: { flex: 1 },
              onKeyDown: (e) => { if (e.key === "Enter" && newPlatform.trim()) { Store.addPlatform(newPlatform); setNewPlatform(""); flash(); } } }),
            newPlatform.trim() && React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => { Store.addPlatform(newPlatform); setNewPlatform(""); flash(); } }, "Add")),
        ),
      );
    }

    function PreferencesSection() {
      return React.createElement("div", { className: "col", style: { gap: 22 } },
        React.createElement("div", { className: "card card-pad" },
          React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "sliders", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Content Preferences")),
          React.createElement("div", { className: "col", style: { gap: 16 } },
            React.createElement(U.Field, { label: "Default content format", hint: "Pre-selected when creating new content" },
              React.createElement(U.SegInput, { value: p.defaultFormat || "video", onChange: (v) => up("defaultFormat", v), options: [{ value: "video", label: "Video (long-form)" }, { value: "short", label: "Short" }] })),
            React.createElement(U.Field, { label: "Language" },
              React.createElement(U.Select, { value: p.language || "English", onChange: (v) => up("language", v), options: LANG_OPTIONS })),
            React.createElement("div", { className: "row gap16", style: { flexWrap: "wrap" } },
              React.createElement("div", { className: "grow", style: { minWidth: 200 } },
                React.createElement(U.Field, { label: "Preferred upload days", hint: "Select the days you typically publish" },
                  React.createElement("div", { className: "row gap6 wrap" },
                    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => {
                      const on = (p.uploadDays || []).includes(d);
                      return React.createElement("button", { key: d, onClick: () => {
                        const days = p.uploadDays || [];
                        up("uploadDays", on ? days.filter((x) => x !== d) : [...days, d]);
                      }, style: { width: 42, height: 36, borderRadius: 8, fontSize: 12, fontWeight: on ? 650 : 500, border: on ? "1.5px solid var(--accent)" : "1.5px solid var(--border)", background: on ? "var(--accent-soft)" : "var(--surface)", color: on ? "var(--accent-strong)" : "var(--text-secondary)", cursor: "pointer" } }, d.slice(0, 3));
                    })))),
            ),
          ),
        ),
        // Data management
        React.createElement("div", { className: "card card-pad" },
          React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "settings", size: 17, style: { color: "var(--text-tertiary)" } }), React.createElement("h3", null, "Data Management")),
          React.createElement("div", { className: "col", style: { gap: 12 } },
            React.createElement("p", { className: "muted", style: { fontSize: 13, margin: 0, lineHeight: 1.6 } }, "All your data is stored locally in your browser. Resetting will restore all content, ideas, and settings to the default sample data."),
            React.createElement("div", { className: "row gap8" },
              React.createElement("button", { className: "btn btn-ghost", onClick: () => {
                if (confirm("Reset ALL data including your profile? This restores the sample creator.")) { window.Store.resetAll(); window.toast("All data reset to defaults"); }
              } }, React.createElement(Icon, { name: "refresh", size: 15 }), "Reset all data"),
              React.createElement("button", { className: "btn btn-ghost", onClick: () => {
                const data = JSON.stringify(window.Store.get(), null, 2);
                const blob = new Blob([data], { type: "application/json" });
                const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "creatoros-backup.json"; a.click();
                window.toast("Data exported");
              } }, React.createElement(Icon, { name: "download", size: 15 }), "Export data")),
          ),
        ),
      );
    }

    function BrandSection() {
      const colors = p.brandColors || [];
      return React.createElement("div", { className: "col", style: { gap: 22 } },
        React.createElement("div", { className: "card card-pad" },
          React.createElement("div", { className: "card-h" }, React.createElement(Icon, { name: "palette", size: 17, style: { color: "var(--accent)" } }), React.createElement("h3", null, "Brand Colors")),
          React.createElement("div", { className: "row gap10 wrap", style: { marginBottom: 16 } },
            colors.map((c, i) => React.createElement("div", { key: c + i, style: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6 } },
              React.createElement("div", { style: { width: 52, height: 52, borderRadius: 12, background: c, boxShadow: "var(--shadow-sm), inset 0 0 0 1px rgba(0,0,0,0.08)", position: "relative" } },
                React.createElement("button", { onClick: () => { Store.removeBrandColor(c); flash(); },
                  style: { position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: 99, background: "var(--surface)", border: "1px solid var(--border)", display: "grid", placeItems: "center", color: "var(--text-tertiary)", cursor: "pointer", boxShadow: "var(--shadow-xs)" },
                }, React.createElement(Icon, { name: "x", size: 11 }))),
              React.createElement("span", { style: { fontSize: 10.5, fontFamily: "var(--font-mono)", color: "var(--text-tertiary)" } }, c))),
            React.createElement("button", { onClick: () => { Store.addBrandColor(newColor); flash(); },
              style: { width: 52, height: 52, borderRadius: 12, border: "2px dashed var(--border-strong)", display: "grid", placeItems: "center", color: "var(--text-faint)", cursor: "pointer" },
            }, React.createElement(Icon, { name: "plus", size: 18 }))),
          React.createElement("div", { className: "row gap10", style: { paddingTop: 12, borderTop: "1px solid var(--border-faint)" } },
            React.createElement("input", { type: "color", value: newColor, onChange: (e) => setNewColor(e.target.value), style: { width: 40, height: 34, borderRadius: 8, border: "1px solid var(--border)", cursor: "pointer", padding: 2 } }),
            React.createElement("span", { style: { fontSize: 13, fontFamily: "var(--font-mono)", color: "var(--text-secondary)" } }, newColor),
            React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => { Store.addBrandColor(newColor); flash(); } }, "Add color")),
        ),
      );
    }

    const sections = { profile: ProfileSection, channel: ChannelSection, niche: NicheSection, platforms: PlatformsSection, preferences: PreferencesSection, brand: BrandSection };
    const Renderer = sections[section] || ProfileSection;

    return React.createElement("div", { className: "page" },
      React.createElement("div", { className: "page-head" },
        React.createElement("div", { className: "ph-text" },
          React.createElement("h2", null, "Profile & Settings"),
          React.createElement("p", null, "Manage your creator identity, channel, niche, and preferences.")),
        React.createElement("div", { className: "ph-actions" },
          saved && React.createElement("span", { className: "chip chip-soft", style: { animation: "fadeUp 0.2s ease" } }, React.createElement(Icon, { name: "check", size: 13 }), "Saved"),
        )),
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "200px minmax(0,1fr)", gap: 22, alignItems: "start" } },
        // Left nav
        React.createElement("div", { className: "card", style: { overflow: "hidden", position: "sticky", top: 0 } },
          NAV.map((n) => React.createElement("button", {
            key: n.id, onClick: () => setSection(n.id),
            style: { display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", width: "100%", textAlign: "left", fontSize: 13, fontWeight: section === n.id ? 600 : 500, color: section === n.id ? "var(--accent-strong)" : "var(--text-secondary)", background: section === n.id ? "var(--accent-soft-2)" : "transparent", borderLeft: section === n.id ? "2.5px solid var(--accent)" : "2.5px solid transparent", transition: "0.12s" },
            onMouseEnter: (e) => { if (section !== n.id) e.currentTarget.style.background = "var(--surface-hover)"; },
            onMouseLeave: (e) => { if (section !== n.id) e.currentTarget.style.background = "transparent"; },
          },
            React.createElement(Icon, { name: n.icon, size: 16 }), n.label))),
        // Content
        React.createElement("div", { style: { minWidth: 0 } }, React.createElement(Renderer)),
      ),
    );
  }

  window.Profile = Profile;
})();
