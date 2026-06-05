/* Central Store — single source of truth for all content.
   Live state + localStorage persistence + MySQL API sync.
   window.Store (imperative API) and window.useStore (React hook). */
(function () {
  const LS_KEY = "creatoros_state_v2";
  // Set these in your index.html config block after uploading to Hostinger
  const API_URL = (window.CREATOR_OS_API_URL) || "";
  const API_SECRET = (window.CREATOR_OS_API_SECRET) || "";
  const G = (window.DATA && window.DATA.G) || {};

  const gradKeys = Object.keys(G);
  function randomGradKey() { return gradKeys[Math.floor(Math.random() * gradKeys.length)] || "emerald"; }
  function uid(p) { return p + "_" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }

  // ---------- Seed ----------
  function seed() {
    const D = window.DATA;
    // Content cards (the unified content entity — drives board, calendar, scripts)
    const cards = [
      { id: "c1", title: "WebAssembly is the Future of Plugins", format: "video", stage: "idea", grad: "indigo", pri: "high", niche: "Explainer", due: "Jun 24" },
      { id: "c2", title: "5 VS Code shortcuts that feel illegal", format: "short", stage: "idea", grad: "rose", pri: "high", niche: "Listicle", due: "Jun 20" },
      { id: "c3", title: "Stop Overengineering Your Side Projects", format: "video", stage: "idea", grad: "orange", pri: "med", niche: "Opinion", due: "Jun 26" },
      { id: "c4", title: "git reflog just saved my career", format: "short", stage: "script", grad: "teal", pri: "med", niche: "Story", scriptPct: 60, due: "Jun 16", schedDay: 16, schedTime: "5:00 PM", scriptText: scriptStub("git reflog just saved my career", "short") },
      { id: "c5", title: "SvelteKit vs Next.js in 2026", format: "video", stage: "script", grad: "sky", pri: "high", niche: "Comparison", scriptPct: 35, due: "Jun 18", schedDay: 18, schedTime: "9:00 AM", scriptText: scriptStub("SvelteKit vs Next.js in 2026", "video") },
      { id: "c6", title: "Postgres vs MongoDB — Picking a Database", format: "video", stage: "script", grad: "emerald", pri: "med", niche: "Comparison", scriptPct: 80, due: "Jun 19", scriptText: scriptStub("Postgres vs MongoDB", "video") },
      { id: "c7", title: "The one terminal trick I use daily", format: "short", stage: "ready", grad: "violet", pri: "med", niche: "Tips", due: "Jun 12", schedDay: 27, schedTime: "5:00 PM" },
      { id: "c8", title: "Type this, not that (TypeScript)", format: "short", stage: "ready", grad: "amber", pri: "low", niche: "Tips", due: "Jun 13", schedDay: 13, schedTime: "5:00 PM" },
      { id: "c9", title: "React Server Components, Finally Explained", format: "video", stage: "ready", grad: "violet", pri: "high", niche: "Explainer", due: "Jun 14", schedDay: 14, schedTime: "9:00 AM", scriptText: scriptStub("React Server Components", "video") },
      { id: "c10", title: "The Best Linux Distro for Devs in 2026", format: "video", stage: "scheduled", grad: "orange", pri: "med", niche: "Opinion", schedDay: 5, schedTime: "9:00 AM", due: "Jun 5" },
      { id: "c11", title: "n8n automated my whole workflow", format: "video", stage: "scheduled", grad: "fuchsia", pri: "high", niche: "Tutorial", schedDay: 11, schedTime: "9:00 AM", due: "Jun 11" },
      { id: "c12", title: "3 npm packages I install every time", format: "short", stage: "scheduled", grad: "sky", pri: "med", niche: "Tips", schedDay: 9, schedTime: "5:00 PM", due: "Jun 9" },
      { id: "c13", title: "Monorepos explained in 8 minutes", format: "video", stage: "scheduled", grad: "slate", pri: "med", niche: "Explainer", schedDay: 23, schedTime: "9:00 AM", due: "Jun 23" },
      { id: "c14", title: "Bun is quietly taking over", format: "video", stage: "scheduled", grad: "amber", pri: "med", niche: "News", schedDay: 26, schedTime: "9:00 AM", due: "Jun 26" },
      { id: "c15", title: "Kubernetes Explained for Beginners", format: "video", stage: "posted", grad: "indigo", pri: "med", niche: "Explainer", views: "184K", postedAt: "May 28" },
      { id: "c16", title: "I Tried Every AI Coding Assistant", format: "video", stage: "posted", grad: "emerald", pri: "high", niche: "Review", views: "412K", postedAt: "May 21" },
      { id: "c17", title: "POV: your code review at 2am", format: "short", stage: "posted", grad: "rose", pri: "low", niche: "Story", views: "98K", postedAt: "May 30" },
    ];
    return {
      ideas: D.ideas.map((i) => ({ ...i })),
      inspiration: D.inspiration.map((n) => ({ ...n })),
      cards,
      tasks: D.tasks.map((t) => ({ ...t })),
      activity: D.activity.map((a) => ({ ...a, id: uid("act") })),
      cadence: { ...D.cadence },
      pillars: D.pillars.map((p) => ({ ...p, niches: [...p.niches] })),
      cadenceSlots: D.cadenceSlots.map((s) => ({ ...s })),
      requests: D.requests.map((r) => ({ ...r })),
      dismissedTopics: [],
      profile: {
        name: "Alex Nordin",
        initials: "AN",
        avatarColor: D.channel.avatarColor,
        channelName: D.channel.name,
        handle: D.channel.handle,
        subs: D.channel.subs,
        bio: "Solo tech creator covering AI, dev tools, and building online businesses. I help developers learn AI to build skills and make money.",
        niche: "Tech",
        category: "Science & Technology",
        focusAreas: ["AI tools", "Automation", "No-code/Low-code", "Side hustles", "Online business", "Developer productivity"],
        platforms: ["YouTube", "Twitter/X"],
        language: "English",
        country: "Sweden",
        timezone: "CET (UTC+1)",
        email: "alex@nordiccode.io",
        website: "https://nordiccode.io",
        defaultFormat: "video",
        targetAudience: "Developers & tech-curious entrepreneurs who want to use AI to build products and income streams",
        uploadDays: ["Tuesday", "Thursday", "Saturday"],
        brandColors: ["#10b981", "#059669", "#1a1917"],
      },
    };
  }

  function scriptStub(title, format) {
    if (format === "short") {
      return `# ${title}\n\n## Hook (0:00–0:03)\nYou've been doing this wrong. Here's the 5-second fix.\n\n## Payoff (0:03–0:25)\nShow the trick on screen. One clear takeaway, fast cuts.\n\n## CTA (0:25–0:35)\nFollow for more dev tips like this.`;
    }
    return `# ${title}\n\n## Hook (0:00–0:08)\nOpen with the result, not the setup. Grab attention in the first 8 seconds.\n\n## Intro (0:08–0:40)\nSet up the promise: what the viewer will know by the end.\n\n## Section 1 — The problem (0:40–2:30)\nFrame the pain clearly with a concrete example.\n\n## Section 2 — The solution (2:30–6:00)\nWalk through it step by step. Show, don't tell.\n\n## Recap + CTA (6:00–8:00)\nSummarize the 3 key points and ask for the subscribe.`;
  }

  // ---------- State + persistence ----------
  let state = load();
  const listeners = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.cards) {
          // backfill keys added in later versions so older saves don't crash
          const base = seed();
          ["pillars", "cadenceSlots", "requests", "dismissedTopics", "cadence", "activity", "tasks", "ideas", "inspiration", "profile"].forEach((k) => {
            if (p[k] === undefined) p[k] = base[k];
          });
          return p;
        }
      }
    } catch (e) {}
    return seed();
  }
  function persist() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {}
    scheduleAPISave();
  }
  function emit() { persist(); listeners.forEach((l) => l()); }

  // ---------- API sync ----------
  let _saveTimer = null;
  function scheduleAPISave() {
    if (!API_URL) return;
    clearTimeout(_saveTimer);
    _saveTimer = setTimeout(saveToAPI, 1500);
  }

  async function saveToAPI() {
    if (!API_URL) return;
    try {
      await fetch(API_URL + "?action=save", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-COS-Secret": API_SECRET },
        body: JSON.stringify(state),
      });
    } catch (e) {}
  }

  async function syncFromAPI() {
    if (!API_URL) return;
    try {
      const res = await fetch(API_URL + "?action=load", {
        headers: { "X-COS-Secret": API_SECRET },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.cards) {
        state = data;
        try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {}
        listeners.forEach((l) => l());
      }
    } catch (e) {}
  }

  // Load from API shortly after startup (localStorage already shown instantly)
  setTimeout(syncFromAPI, 300);

  function set(updater) {
    state = typeof updater === "function" ? updater(state) : { ...state, ...updater };
    emit();
  }

  function logActivity(action, target, detail, format) {
    state.activity = [{ id: uid("act"), action, target, detail: detail || "", time: "just now", format: format || "video" }, ...state.activity].slice(0, 30);
  }

  // ---------- Entity actions ----------
  const Store = {
    get: () => state,
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    resetAll: () => { state = seed(); emit(); },
    gradFor: (key) => G[key] || G.emerald || key,
    randomGradKey,

    // Ideas
    addIdea: (data) => {
      const idea = { id: uid("idea"), title: "Untitled idea", format: "video", niche: "Explainer", status: "Spark", score: 70, pri: "med", saves: 0, inspo: "Manual", angle: "", hook: "", ...data };
      set((s) => ({ ...s, ideas: [idea, ...s.ideas] }));
      logActivity("added an idea", idea.title, "to the vault", idea.format); emit();
      return idea;
    },
    updateIdea: (id, patch) => set((s) => ({ ...s, ideas: s.ideas.map((i) => i.id === id ? { ...i, ...patch } : i) })),
    deleteIdea: (id) => set((s) => ({ ...s, ideas: s.ideas.filter((i) => i.id !== id) })),
    // Promote an idea into a content card with a script started
    startScript: (id) => {
      const idea = state.ideas.find((i) => i.id === id);
      if (!idea) return null;
      const card = { id: uid("c"), title: idea.title, format: idea.format, stage: "script", grad: randomGradKey(), pri: idea.pri, niche: idea.niche, scriptPct: 5, due: "Jun 30", scriptText: scriptStub(idea.title, idea.format), hook: idea.hook, angle: idea.angle };
      set((s) => ({ ...s, cards: [card, ...s.cards], ideas: s.ideas.filter((i) => i.id !== id) }));
      logActivity("started a script for", idea.title, "", idea.format); emit();
      return card;
    },

    // Inspiration
    addInspiration: (data) => {
      const note = { id: uid("insp"), type: "Trend", title: "New inspiration", note: "", source: "Manual", grad: randomGradKey(), hot: false, ...data };
      set((s) => ({ ...s, inspiration: [note, ...s.inspiration] }));
      logActivity("saved inspiration", note.title, "", "video"); emit();
      return note;
    },
    updateInspiration: (id, patch) => set((s) => ({ ...s, inspiration: s.inspiration.map((n) => n.id === id ? { ...n, ...patch } : n) })),
    deleteInspiration: (id) => set((s) => ({ ...s, inspiration: s.inspiration.filter((n) => n.id !== id) })),
    inspirationToIdea: (id) => {
      const n = state.inspiration.find((x) => x.id === id);
      if (!n) return null;
      const idea = { id: uid("idea"), title: n.title.replace(/^["“]|["”]$/g, ""), format: "video", niche: n.type === "Hook" ? "Tips" : "Explainer", status: "Spark", score: 75, pri: "med", saves: 0, inspo: n.source, angle: n.note, hook: n.type === "Hook" ? n.title : "" };
      set((s) => ({ ...s, ideas: [idea, ...s.ideas] }));
      logActivity("turned inspiration into an idea", idea.title, "", idea.format); emit();
      return idea;
    },

    // Cards (content / board / scripts / schedule)
    addCard: (data) => {
      const card = { id: uid("c"), title: "New content", format: "video", stage: "idea", grad: randomGradKey(), pri: "med", niche: "Explainer", due: "Jun 30", ...data };
      set((s) => ({ ...s, cards: [card, ...s.cards] }));
      logActivity("added", card.title, "to the board", card.format); emit();
      return card;
    },
    updateCard: (id, patch) => set((s) => ({ ...s, cards: s.cards.map((c) => c.id === id ? { ...c, ...patch } : c) })),
    deleteCard: (id) => set((s) => ({ ...s, cards: s.cards.filter((c) => c.id !== id) })),
    moveCard: (id, stage) => {
      const card = state.cards.find((c) => c.id === id);
      set((s) => ({ ...s, cards: s.cards.map((c) => c.id === id ? { ...c, stage } : c) }));
      if (card && card.stage !== stage) { logActivity("moved", card.title, "to " + stage, card.format); emit(); }
    },
    scheduleCard: (id, schedDay, schedTime, schedMonth, schedYear) => {
      const card = state.cards.find((c) => c.id === id);
      const MNAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const patch = { schedDay, schedTime, stage: "scheduled" };
      if (schedMonth !== undefined) { patch.schedMonth = schedMonth; patch.schedYear = schedYear; }
      set((s) => ({ ...s, cards: s.cards.map((c) => c.id === id ? { ...c, ...patch, stage: c.stage === "posted" ? c.stage : "scheduled" } : c) }));
      const ml = schedMonth !== undefined ? MNAMES[schedMonth] : "Jun";
      if (card) { logActivity("scheduled", card.title, "for " + ml + " " + schedDay, card.format); emit(); }
    },
    unschedule: (id) => set((s) => ({ ...s, cards: s.cards.map((c) => c.id === id ? { ...c, schedDay: null, schedTime: null, stage: c.stage === "scheduled" ? "ready" : c.stage } : c) })),

    // Tasks
    addTask: (data) => set((s) => ({ ...s, tasks: [...s.tasks, { id: uid("t"), title: "New task", done: false, pri: "med", due: "Today", tag: "Idea", format: "video", ...data }] })),
    toggleTask: (id) => set((s) => ({ ...s, tasks: s.tasks.map((t) => t.id === id ? { ...t, done: !t.done } : t) })),
    deleteTask: (id) => set((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) })),

    // ---------- Content Pillars (strategy) ----------
    addPillar: (data) => {
      const pillar = { id: uid("pil"), name: "New Pillar", color: "#10b981", target: 10, niches: [], desc: "", ...data };
      set((s) => ({ ...s, pillars: [...s.pillars, pillar] }));
      logActivity("added a content pillar", pillar.name, "", "video"); emit();
      return pillar;
    },
    updatePillar: (id, patch) => set((s) => ({ ...s, pillars: s.pillars.map((p) => p.id === id ? { ...p, ...patch } : p) })),
    deletePillar: (id) => set((s) => ({ ...s, pillars: s.pillars.filter((p) => p.id !== id) })),
    // which pillar owns a given niche (first match)
    pillarForNiche: (niche) => (state.pillars || []).find((p) => (p.niches || []).includes(niche)) || null,

    // ---------- Cadence slots ----------
    addSlot: (data) => {
      const slot = { id: uid("slot"), day: "Mon", time: "9:00 AM", format: "video", label: "New slot", ...data };
      set((s) => ({ ...s, cadenceSlots: [...s.cadenceSlots, slot] }));
      return slot;
    },
    updateSlot: (id, patch) => set((s) => ({ ...s, cadenceSlots: s.cadenceSlots.map((sl) => sl.id === id ? { ...sl, ...patch } : sl) })),
    deleteSlot: (id) => set((s) => ({ ...s, cadenceSlots: s.cadenceSlots.filter((sl) => sl.id !== id) })),

    // ---------- Profile ----------
    updateProfile: (patch) => {
      set((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
      logActivity("updated", "profile settings", "", "video"); emit();
    },
    addFocusArea: (area) => {
      if (!area.trim()) return;
      set((s) => {
        const fa = s.profile.focusAreas || [];
        if (fa.includes(area.trim())) return s;
        return { ...s, profile: { ...s.profile, focusAreas: [...fa, area.trim()] } };
      });
    },
    removeFocusArea: (area) => set((s) => ({ ...s, profile: { ...s.profile, focusAreas: (s.profile.focusAreas || []).filter((a) => a !== area) } })),
    addPlatform: (p) => {
      if (!p.trim()) return;
      set((s) => {
        const pl = s.profile.platforms || [];
        if (pl.includes(p.trim())) return s;
        return { ...s, profile: { ...s.profile, platforms: [...pl, p.trim()] } };
      });
    },
    removePlatform: (p) => set((s) => ({ ...s, profile: { ...s.profile, platforms: (s.profile.platforms || []).filter((x) => x !== p) } })),
    addBrandColor: (c) => set((s) => ({ ...s, profile: { ...s.profile, brandColors: [...(s.profile.brandColors || []), c] } })),
    removeBrandColor: (c) => set((s) => ({ ...s, profile: { ...s.profile, brandColors: (s.profile.brandColors || []).filter((x) => x !== c) } })),

    // ---------- Topic Radar ----------
    dismissTopic: (key) => set((s) => ({ ...s, dismissedTopics: [...(s.dismissedTopics || []), key] })),
    clearDismissed: () => set((s) => ({ ...s, dismissedTopics: [] })),
    // promote a radar topic straight into the vault as an idea
    topicToIdea: (topic) => {
      const idea = { id: uid("idea"), title: topic.title, format: topic.format, niche: topic.niche, status: "Spark", score: Math.round(topic.score || 75), pri: topic.score >= 85 ? "high" : "med", saves: 0, inspo: topic.reason || "Topic Radar", angle: topic.angle || "", hook: "" };
      set((s) => ({ ...s, ideas: [idea, ...s.ideas], dismissedTopics: [...(s.dismissedTopics || []), topic.key] }));
      logActivity("added an idea", idea.title, "from Topic Radar", idea.format); emit();
      return idea;
    },
  };

  // ---------- React hook ----------
  function useStore(selector) {
    const [, force] = React.useReducer((x) => x + 1, 0);
    React.useEffect(() => Store.subscribe(force), []);
    return selector ? selector(state) : state;
  }

  window.Store = Store;
  window.useStore = useStore;
})();
