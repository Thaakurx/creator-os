/* Topic Engine — the brain behind Topic Radar.
   Scores candidate topics against the creator's REAL state: content-pillar gaps,
   trending inspiration, audience requests, proven past performance, and the vault.
   Pure functions, deterministic (seeded by title) so scores are stable per render.
   Exposes window.TopicEngine = { suggest, pillarMix, strategyScore }. */
(function () {
  // deterministic 0..1 from a string (FNV-ish) — keeps scores stable across renders
  function seedRand(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 1000) / 1000;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const strip = (t) => (t || "").replace(/^["“'']+|["”'']+$/g, "").trim();
  const viewsNum = (v) => { if (!v) return 0; const n = parseFloat(v); return /m/i.test(v) ? n * 1e6 : /k/i.test(v) ? n * 1e3 : n; };

  // ----- Actual content mix by pillar (from cards) -----
  function pillarMix(state) {
    const pillars = state.pillars || [];
    const cards = state.cards || [];
    const nicheToPillar = {};
    pillars.forEach((p) => (p.niches || []).forEach((n) => { nicheToPillar[n] = p.id; }));
    const counts = {}; pillars.forEach((p) => { counts[p.id] = 0; });
    let total = 0;
    cards.forEach((c) => { const pid = nicheToPillar[c.niche]; if (pid != null) { counts[pid]++; total++; } });
    return pillars.map((p) => {
      const count = counts[p.id] || 0;
      const actual = total ? Math.round((count / total) * 100) : 0;
      return { ...p, count, actual, gap: p.target - actual, total };
    });
  }

  // ----- A single 0–100 "strategy health" score (balance of the mix) -----
  function strategyScore(state) {
    const mix = pillarMix(state);
    if (!mix.length) return 0;
    const sumAbs = mix.reduce((s, m) => s + Math.abs(m.gap), 0);
    return clamp(Math.round(100 - sumAbs * 0.8), 12, 100);
  }

  // ----- Source presentation meta -----
  const SOURCE_META = {
    gap: { label: "Pillar gap", icon: "scale" },
    trend: { label: "Trending", icon: "trendUp", color: "var(--teal)" },
    request: { label: "Requested", icon: "inbox", color: "var(--blue)" },
    proven: { label: "Proven winner", icon: "rocket", color: "var(--accent-strong)" },
    vault: { label: "In your vault", icon: "bulb", color: "var(--stage-idea)" },
    fresh: { label: "Fresh angle", icon: "sparkle", color: "var(--text-tertiary)" },
  };

  // ----- Main: generate scored, explained suggestions -----
  function suggest(state) {
    const D = window.DATA;
    const mix = pillarMix(state);
    const mixById = {}; mix.forEach((m) => { mixById[m.id] = m; });
    const nicheToPillar = {};
    (state.pillars || []).forEach((p) => (p.niches || []).forEach((n) => { nicheToPillar[n] = p; }));
    const dismissed = new Set(state.dismissedTopics || []);
    const taken = new Set([
      ...(state.ideas || []).map((i) => i.title.toLowerCase()),
      ...(state.cards || []).map((c) => c.title.toLowerCase()),
    ]);

    // overall format balance (are we under on Shorts vs Videos?)
    const cards = state.cards || [];
    const vid = cards.filter((c) => c.format === "video").length;
    const sho = cards.filter((c) => c.format === "short").length;
    const shortShare = (vid + sho) ? sho / (vid + sho) : 0.5;

    const out = [];
    const add = (cand) => {
      const key = "tp_" + cand.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48);
      if (dismissed.has(key) || dismissed.has(cand.title)) return;
      if (cand.source !== "vault" && taken.has(cand.title.toLowerCase())) return;
      // ---- scoring ----
      const factors = [];
      let score = 52;
      const pillar = nicheToPillar[cand.niche] || null;
      const m = pillar ? mixById[pillar.id] : null;
      if (m) {
        if (m.gap > 2) { const pts = clamp(Math.round(m.gap * 0.95), 0, 28); score += pts; factors.push({ label: `Fills the ${pillar.name} gap`, pts: +pts }); }
        else if (m.gap < -4) { const pts = clamp(Math.round(m.gap * 0.4), -10, 0); score += pts; factors.push({ label: `${pillar.name} is over target`, pts }); }
      }
      const srcBonus = { trend: 12, request: 13, proven: 16, vault: 0, fresh: 4, gap: 6 }[cand.source] || 0;
      if (srcBonus) { score += srcBonus; factors.push({ label: SOURCE_META[cand.source].label + " signal", pts: +srcBonus }); }
      if (cand.source === "vault" && cand.ideaScore) { const pts = clamp(Math.round((cand.ideaScore - 60) / 2.2), 0, 20); score += pts; factors.push({ label: "Strong vault score", pts: +pts }); }
      if (cand.source === "proven" && cand.views) { const pts = clamp(Math.round(viewsNum(cand.views) / 40000), 0, 12); score += pts; factors.push({ label: "Topic already over-performed", pts: +pts }); }
      // format steering — reward the under-served format
      if (cand.format === "short" && shortShare < 0.5) { score += 4; factors.push({ label: "You're light on Shorts", pts: +4 }); }
      if (cand.format === "video" && shortShare > 0.62) { score += 4; factors.push({ label: "You're light on long-form", pts: +4 }); }
      // stable jitter so two similar candidates don't tie
      score += Math.round(seedRand(cand.title) * 7) - 2;
      score = clamp(Math.round(score), 41, 98);

      const meta = SOURCE_META[cand.source];
      out.push({
        key, title: cand.title, format: cand.format, niche: cand.niche,
        pillarId: pillar ? pillar.id : null, pillarName: pillar ? pillar.name : "Unassigned",
        pillarColor: pillar ? pillar.color : "var(--text-faint)",
        source: cand.source, score, reason: cand.reason, factors,
        sourceLabel: meta.label, sourceIcon: meta.icon,
        sourceColor: cand.source === "gap" && pillar ? pillar.color : meta.color,
        fromIdeaId: cand.fromIdeaId || null, angle: cand.angle || "",
      });
    };

    // 1) Curated pool — gap-fillers + fresh angles
    (D.topicPool || []).forEach((t) => {
      const pillar = nicheToPillar[t.niche];
      const m = pillar ? mixById[pillar.id] : null;
      const isGap = m && m.gap > 3;
      add({
        ...t,
        source: isGap ? "gap" : "fresh",
        reason: isGap
          ? `${pillar.name} is ${m.gap}% under target — you're at ${m.actual}% vs a ${pillar.target}% goal.`
          : `Keeps your ${t.niche} mix fresh without over-indexing.`,
      });
    });

    // 2) Trending — from hot/Trend inspiration
    (state.inspiration || []).filter((n) => n.type === "Trend").forEach((n) => {
      let base = strip(n.title).replace(/\s+(is|are|just|now|finally|keep|keeps|getting|got)\b.*$/i, "").trim();
      if (base.length < 4) base = strip(n.title);
      add({
        title: `${base}, Explained`, format: "video", niche: "Explainer", source: "trend",
        reason: `Trending now · ${n.source}${n.hot ? " · marked hot" : ""}.`, angle: n.note,
      });
    });

    // 3) Audience requests
    (state.requests || []).forEach((r) => {
      let title = r.topic.replace(/^explain\s+(.*?)\s*(properly|clearly)?$/i, (m, p1) => p1.charAt(0).toUpperCase() + p1.slice(1) + ", Properly Explained");
      add({
        title, format: r.format, niche: r.niche, source: "request",
        reason: `Asked ${r.count}× by your audience in comments.`,
      });
    });

    // 4) Proven winners — follow-ups to top posted videos
    (cards.filter((c) => c.stage === "posted" && c.views).sort((a, b) => viewsNum(b.views) - viewsNum(a.views)).slice(0, 2)).forEach((c) => {
      add({
        title: `${strip(c.title)} — One Year Later`, format: c.format, niche: c.niche, source: "proven",
        views: c.views, reason: `Your "${strip(c.title)}" hit ${c.views}. Ride that momentum with a follow-up.`,
      });
    });

    // 5) In-vault — high-scoring captured ideas worth developing now
    (state.ideas || []).slice().sort((a, b) => b.score - a.score).slice(0, 4).forEach((i) => {
      add({
        title: i.title, format: i.format, niche: i.niche, source: "vault",
        ideaScore: i.score, fromIdeaId: i.id, angle: i.angle,
        reason: `Already in your vault scoring ${i.score} — it's ready to develop.`,
      });
    });

    return out.sort((a, b) => b.score - a.score);
  }

  window.TopicEngine = { suggest, pillarMix, strategyScore, SOURCE_META };
})();
