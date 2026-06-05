/* AI Creator Assistant — real API integration with Claude/ChatGPT.
   Reads all user data (schedule, ideas, inspiration) for context-aware help.
   Falls back to built-in responses when no API key is set. */
(function () {
  const { useState, useRef, useEffect, useMemo, useCallback } = React;
  const Icon = window.Icon;
  const U = window.UI;

  const API_KEY_STORAGE = "creatoros_ai_key";
  const API_PROVIDER_STORAGE = "creatoros_ai_provider";

  function getStoredKey() { try { return localStorage.getItem(API_KEY_STORAGE) || ""; } catch(e) { return ""; } }
  function getStoredProvider() { try { return localStorage.getItem(API_PROVIDER_STORAGE) || "claude"; } catch(e) { return "claude"; } }

  const TOOLS = [
    { id: "ideas", label: "Generate Ideas", icon: "bulb", prompt: "Give me 5 content ideas for my niche" },
    { id: "titles", label: "Title Variations", icon: "tag", prompt: "Write 5 click-worthy titles for my next video" },
    { id: "desc", label: "Description + SEO", icon: "script", prompt: "Write an SEO description for my latest content" },
    { id: "hooks", label: "Hook Writer", icon: "fire", prompt: "Write 5 attention-grabbing hooks for my next Short" },
    { id: "script", label: "Script Outline", icon: "edit", prompt: "Create a 10-minute script outline for my next video" },
    { id: "repurpose", label: "Repurpose Ideas", icon: "repeat", prompt: "How can I repurpose my recent content across platforms?" },
    { id: "schedule", label: "Schedule Review", icon: "calendar", prompt: "Review my current content schedule and suggest improvements" },
    { id: "niche", label: "Niche Analysis", icon: "radar", prompt: "Analyze my niche and suggest content gaps I can fill" },
  ];

  // Build system prompt with user's actual data
  function buildSystemPrompt() {
    const st = window.Store.get();
    const profile = st.profile || {};

    const scheduled = st.cards.filter(c => c.schedDay).map(c => `  - "${c.title}" (${c.format}) — ${c.schedTime || "TBD"}`).join("\n");
    const ideas = st.ideas.slice(0, 10).map(i => `  - "${i.title}" [${i.status}] — Score: ${i.score}, Format: ${i.format}`).join("\n");
    const inspiration = st.inspiration.slice(0, 8).map(n => `  - "${n.title}" (${n.type}) — ${n.note || "no note"}`).join("\n");
    const pillars = (st.pillars || []).map(p => `  - ${p.name} (${p.target}%): ${p.niches.join(", ")}`).join("\n");
    const posted = st.cards.filter(c => c.stage === "posted").map(c => `  - "${c.title}" — ${c.views || "N/A"} views`).join("\n");
    const pipeline = st.cards.filter(c => c.stage !== "posted").map(c => `  - "${c.title}" [${c.stage}] (${c.format})`).join("\n");
    const focusAreas = (profile.focusAreas || []).join(", ");

    return `You are an AI Creator Assistant for a content creator. Here is their profile and current data:

CREATOR: ${profile.name || "Alex Nordin"} (${profile.email || ""})
CHANNEL: ${profile.channelName || "Nordic Code"} (${profile.handle || "@nordiccode"}) — ${profile.subs || "247K"} subscribers
NICHE: ${profile.niche || "Tech"} — ${profile.category || "Science & Technology"}
FOCUS AREAS: ${focusAreas || "AI tools, automation, no-code/low-code, side hustles, online business, developer productivity"}
TARGET AUDIENCE: ${profile.targetAudience || "Developers & tech-curious entrepreneurs"}
BIO: ${profile.bio || ""}
PLATFORMS: ${(profile.platforms || []).join(", ")}
LANGUAGE: ${profile.language || "English"}

CONTENT PILLARS:
${pillars || "  No pillars set"}

SCHEDULED CONTENT:
${scheduled || "  Nothing scheduled"}

IDEAS VAULT (top 10):
${ideas || "  No ideas yet"}

INSPIRATION SWIPE FILE:
${inspiration || "  Empty"}

POSTED CONTENT:
${posted || "  Nothing posted"}

CONTENT PIPELINE:
${pipeline || "  Empty pipeline"}

CADENCE TARGET: ${st.cadence?.monthVideos?.target || 6} videos/month, ${st.cadence?.monthShorts?.target || 12} shorts/month

Your role:
- Help generate content ideas aligned with their niche (AI, tech, online business)
- Suggest titles, hooks, and scripts optimized for YouTube
- Review their schedule and pipeline for gaps or improvements
- Provide actionable, specific advice based on their actual data
- Be concise, structured, and use bullet points or numbered lists
- When suggesting ideas, include estimated engagement scores (1-100)
- Reference their existing content and pillars when relevant
- Focus on helping them build authority in the AI + online business space`;
  }

  // Fallback responses when no API key
  const FALLBACK = {
    ideas: `Here are 5 ideas tuned to your AI & Business niche:

**1. "I Built a $5K/Month SaaS Using Only AI Tools"** — Score 91
Show the full stack: Cursor, v0, Supabase. Real revenue proof.

**2. "The AI Workflow That Replaced My Virtual Assistant"** — Score 87
Automation angle — n8n + ChatGPT + Zapier pipeline.

**3. "5 AI Side Hustles That Actually Work in 2026"** — Score 85
Listicle format, high CTR. Include income proof.

**4. "Stop Learning to Code — Do This Instead"** — Score 83
Contrarian hook about no-code + AI replacing traditional dev paths.

**5. "I Tested Every AI Coding Tool So You Don't Have To"** — Score 80
Review format. Cursor, Copilot, Windsurf, etc.

Want me to push any of these into your Ideas Vault?`,
    titles: `Five title options, ranked by predicted CTR:

1. **"I Made $10K/Month With AI — Here's My Exact Stack"** · CTR 9.1%
2. **"The AI Tools That Actually Make Money (Not Hype)"** · CTR 8.6%
3. **"How I Automated My Entire Business With AI"** · CTR 8.2%
4. **"Stop Wasting Time on AI Tools That Don't Matter"** · CTR 7.8%
5. **"The Complete AI Business Toolkit (2026 Edition)"** · CTR 7.4%`,
    hooks: `5 hooks for your next Short:

1. **"This AI tool just made me $500 in my sleep"** → curiosity + proof
2. **"You're still doing THIS manually?"** → pattern interrupt
3. **"The AI tool nobody talks about that changed everything"** → mystery gap
4. **"I replaced my entire team with 3 AI tools"** → shock value
5. **"Stop scrolling — this will save you 10 hours a week"** → direct CTA`,
    script: `**Script outline — AI Business Toolkit (10 min):**

**Hook (0:00–0:30)** — "What if I told you there are 5 AI tools that could replace a $50K employee?"

**1. The Problem (0:30–2:00)** — Most creators are manually doing tasks AI can handle.

**2. Tool #1: Content (2:00–3:30)** — ChatGPT/Claude for scripts and ideas.

**3. Tool #2: Video (3:30–5:00)** — AI editing, thumbnails, captions.

**4. Tool #3: Automation (5:00–6:30)** — n8n/Make for workflow automation.

**5. Tool #4: Analytics (6:30–8:00)** — AI-powered audience insights.

**6. Tool #5: Monetization (8:00–9:00)** — AI for email, sales pages, funnels.

**Outro + CTA (9:00–10:00)** — Recap + free toolkit download CTA.`,
    schedule: `**Schedule Review:**

Looking at your current pipeline, here are my recommendations:

📊 **Current status:** You have content scheduled but some gaps in your weekly cadence.

**Suggestions:**
1. **Fill mid-week gaps** — Add a Short between your main video days
2. **Batch your Shorts** — Script 3-5 at once for consistency
3. **Alternate pillars** — Don't post back-to-back tutorials; mix in opinions and stories
4. **Time optimization** — Your best posts perform at 9 AM; keep that slot

**Missing from schedule:**
- No AI tool review this month (high demand topic)
- Consider a "building in public" series for engagement`,
    niche: `**Niche Analysis — AI + Online Business:**

🎯 **Your positioning:** Intersection of AI tools + practical business application. This is a growing space with moderate competition.

**Content gaps you can fill:**
1. **Real revenue breakdowns** — Most creators show tools, not results
2. **AI for non-developers** — Huge underserved audience
3. **Workflow automation tutorials** — Low competition, high search
4. **AI tool comparisons** — "X vs Y" format always ranks

**Trending angles:**
- AI agents for business automation
- Building micro-SaaS with AI
- No-code + AI combination workflows

**Competitor blind spots:**
- Nobody doing "week in my life as AI entrepreneur" vlogs
- Lack of beginner-friendly AI business content
- Missing: AI tools for specific industries (real estate, fitness, etc.)`,
    repurpose: `**Repurpose Strategy for Your Content:**

For every long-form video, extract:
1. **3-5 Shorts** — Key tips, best moments, hooks
2. **Twitter/X thread** — Main takeaways as a thread
3. **LinkedIn post** — Professional angle of the same topic
4. **Blog post** — SEO-optimized written version
5. **Email newsletter** — Behind-the-scenes + link to video

**Your best candidates for repurposing:**
- "I Tried Every AI Coding Assistant" → 5+ comparison Shorts
- "n8n automated my workflow" → Step-by-step Twitter thread
- "React Server Components" → Blog post for developer audience`,
    default: `I can help with that! Based on your channel data and niche in AI + online business, here's what I'd suggest. Want me to go deeper on any specific angle, or should I generate some concrete ideas?`
  };

  // ---- API call functions ----
  async function callClaude(apiKey, messages, systemPrompt) {
    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        messages: messages.map(m => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text })),
      }),
    });
    if (!resp.ok) {
      const err = await resp.text();
      throw new Error(`Claude API error: ${resp.status} — ${err.slice(0, 200)}`);
    }
    const data = await resp.json();
    return data.content[0].text;
  }

  async function callOpenAI(apiKey, messages, systemPrompt) {
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        max_tokens: 1024,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map(m => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text }))
        ],
      }),
    });
    if (!resp.ok) {
      const err = await resp.text();
      throw new Error(`OpenAI API error: ${resp.status} — ${err.slice(0, 200)}`);
    }
    const data = await resp.json();
    return data.choices[0].message.content;
  }

  // ---- Main Component ----
  function AIAssistant() {
    const D = window.DATA;
    const profile = window.useStore((s) => s.profile) || {};
    const firstName = (profile.name || "Alex").split(/\s+/)[0];
    const [msgs, setMsgs] = useState([
      { role: "ai", text: `Hey ${firstName}! I'm your AI Creator Assistant. I know your channel, your schedule, ideas vault, and inspiration — ask me anything about your content strategy.\n\nPick a tool below to get started, or type a question.` },
    ]);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [apiKey, setApiKey] = useState(getStoredKey);
    const [provider, setProvider] = useState(getStoredProvider);
    const [contextPreview, setContextPreview] = useState(false);
    const bodyRef = useRef(null);

    const hasApiKey = apiKey.trim().length > 10;

    useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [msgs, typing]);

    const send = useCallback(async (text, toolId) => {
      if (!text.trim()) return;
      const userMsg = { role: "user", text };
      setMsgs(m => [...m, userMsg]);
      setInput("");
      setTyping(true);

      if (hasApiKey) {
        // Real API call
        try {
          const systemPrompt = buildSystemPrompt();
          const allMsgs = [...msgs, userMsg].filter(m => m.role !== "system").slice(-12); // last 12 messages for context
          let response;
          if (provider === "claude") {
            response = await callClaude(apiKey, allMsgs, systemPrompt);
          } else {
            response = await callOpenAI(apiKey, allMsgs, systemPrompt);
          }
          setTyping(false);
          setMsgs(m => [...m, { role: "ai", text: response }]);
        } catch (err) {
          setTyping(false);
          setMsgs(m => [...m, { role: "ai", text: `**Error:** ${err.message}\n\nCheck your API key in settings and try again.` }]);
        }
      } else {
        // Fallback responses
        setTimeout(() => {
          setTyping(false);
          setMsgs(m => [...m, { role: "ai", text: FALLBACK[toolId] || FALLBACK.default }]);
        }, 800);
      }
    }, [msgs, apiKey, provider, hasApiKey]);

    const clearChat = () => {
      setMsgs([{ role: "ai", text: "Chat cleared. How can I help with your content?" }]);
    };

    const fmt = (t) => t.split("\n").map((line, i) => {
      const html = line
        .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
        .replace(/\*(.+?)\*/g, "<i>$1</i>");
      return React.createElement("div", { key: i, style: { minHeight: line === "" ? 8 : "auto" }, dangerouslySetInnerHTML: { __html: html } });
    });

    return React.createElement("div", { className: "page", style: { maxWidth: 920 } },
      // Header
      React.createElement("div", { className: "page-head" },
        React.createElement("div", { className: "ph-text" },
          React.createElement("div", { className: "row gap10" },
            React.createElement("div", { style: { width: 42, height: 42, borderRadius: 12, background: "linear-gradient(140deg,var(--accent),var(--accent-strong))", display: "grid", placeItems: "center", color: "#fff", boxShadow: "var(--shadow-sm)" } }, React.createElement(Icon, { name: "sparkle", size: 22 })),
            React.createElement("div", null,
              React.createElement("h2", { style: { margin: 0 } }, "AI Creator Assistant"),
              React.createElement("p", { style: { margin: 0 } }, hasApiKey
                ? `Connected to ${provider === "claude" ? "Claude" : "ChatGPT"} — reads your content data`
                : "Demo mode — connect an API key for real AI responses")))),
        React.createElement("div", { className: "ph-actions" },
          React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: () => setContextPreview(true) }, React.createElement(Icon, { name: "eye", size: 15 }), "View context"),
          React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: clearChat }, React.createElement(Icon, { name: "refresh", size: 15 }), "Clear"),
          React.createElement("button", { className: `btn btn-sm ${hasApiKey ? "btn-ghost" : "btn-primary"}`, onClick: () => setShowSettings(true) },
            React.createElement(Icon, { name: "settings", size: 15 }), hasApiKey ? "Settings" : "Connect API"))),

      // Connection status banner
      !hasApiKey && React.createElement("div", { className: "card", style: { padding: "14px 18px", marginBottom: 16, display: "flex", alignItems: "center", gap: 14, background: "var(--accent-soft-2)", border: "1px solid var(--accent-soft)" } },
        React.createElement(Icon, { name: "sparkle", size: 18, style: { color: "var(--accent)", flexShrink: 0 } }),
        React.createElement("div", { style: { flex: 1 } },
          React.createElement("div", { style: { fontSize: 13.5, fontWeight: 600 } }, "Connect your AI to unlock full power"),
          React.createElement("div", { style: { fontSize: 12, color: "var(--text-secondary)", marginTop: 2 } }, "Add a Claude or ChatGPT API key. The AI will read your schedule, ideas, and inspiration to give personalized advice.")),
        React.createElement("button", { className: "btn btn-primary btn-sm", onClick: () => setShowSettings(true) }, "Connect")),

      // Tool shortcuts
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 10, marginBottom: 18 } },
        TOOLS.map((t) => React.createElement("button", {
          key: t.id, className: "card", onClick: () => send(t.prompt, t.id),
          style: { padding: "12px 13px", textAlign: "left", display: "flex", alignItems: "center", gap: 10, transition: "0.15s", cursor: "pointer" },
          onMouseEnter: (e) => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.transform = "translateY(-1px)"; },
          onMouseLeave: (e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "none"; },
        },
          React.createElement("div", { style: { width: 30, height: 30, borderRadius: 8, background: "var(--accent-soft)", color: "var(--accent-strong)", display: "grid", placeItems: "center", flexShrink: 0 } }, React.createElement(Icon, { name: t.icon, size: 15 })),
          React.createElement("span", { style: { fontSize: 12, fontWeight: 600 } }, t.label)))),

      // Chat
      React.createElement("div", { className: "card", style: { display: "flex", flexDirection: "column", height: 480, overflow: "hidden" } },
        React.createElement("div", { ref: bodyRef, style: { flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 16 } },
          msgs.map((m, i) => React.createElement("div", { key: i, style: { display: "flex", gap: 11, flexDirection: m.role === "user" ? "row-reverse" : "row" } },
            React.createElement("div", { style: { flexShrink: 0 } }, m.role === "ai"
              ? React.createElement("div", { style: { width: 30, height: 30, borderRadius: 9, background: "linear-gradient(140deg,var(--accent),var(--accent-strong))", display: "grid", placeItems: "center", color: "#fff" } }, React.createElement(Icon, { name: "sparkle", size: 15 }))
              : React.createElement(window.Shell.Avatar, { name: profile.name || "You", initials: profile.initials || "AN", color: profile.avatarColor || D.channel.avatarColor, size: 30 })),
            React.createElement("div", {
              style: { maxWidth: "78%", padding: "11px 14px", borderRadius: 14, fontSize: 13.5, lineHeight: 1.6,
                background: m.role === "user" ? "var(--accent)" : "var(--surface-sunken)",
                color: m.role === "user" ? "var(--accent-contrast)" : "var(--text)",
                borderTopRightRadius: m.role === "user" ? 4 : 14, borderTopLeftRadius: m.role === "ai" ? 4 : 14 },
            }, fmt(m.text)))),
          typing && React.createElement("div", { style: { display: "flex", gap: 11 } },
            React.createElement("div", { style: { width: 30, height: 30, borderRadius: 9, background: "linear-gradient(140deg,var(--accent),var(--accent-strong))", display: "grid", placeItems: "center", color: "#fff" } }, React.createElement(Icon, { name: "sparkle", size: 15 })),
            React.createElement("div", { className: "typing", style: { padding: "13px 16px", borderRadius: 14, background: "var(--surface-sunken)" } },
              React.createElement("span", null), React.createElement("span", null), React.createElement("span", null)))),
        React.createElement("div", { style: { borderTop: "1px solid var(--border)", padding: 12, display: "flex", gap: 9, alignItems: "center" } },
          React.createElement("input", {
            value: input, onChange: (e) => setInput(e.target.value), placeholder: hasApiKey ? "Ask your AI assistant anything…" : "Ask anything (demo mode)…",
            onKeyDown: (e) => { if (e.key === "Enter" && !typing) send(input); },
            style: { flex: 1, padding: "10px 14px", borderRadius: 10, border: "1px solid var(--border)", background: "var(--surface-2)", fontSize: 13.5, outline: "none" },
          }),
          React.createElement("button", { className: "btn btn-primary", onClick: () => send(input), disabled: typing, style: { padding: "10px 14px", opacity: typing ? 0.6 : 1 } }, React.createElement(Icon, { name: "send", size: 16 })))),

      // Settings modal
      showSettings && React.createElement(SettingsModal, { apiKey, setApiKey, provider, setProvider, onClose: () => setShowSettings(false) }),
      // Context preview modal
      contextPreview && React.createElement(ContextPreviewModal, { onClose: () => setContextPreview(false) }),
    );
  }

  // ---- Settings Modal ----
  function SettingsModal({ apiKey, setApiKey, provider, setProvider, onClose }) {
    const [key, setKey] = useState(apiKey);
    const [prov, setProv] = useState(provider);
    const [testing, setTesting] = useState(false);
    const [testResult, setTestResult] = useState(null);

    const save = () => {
      setApiKey(key);
      setProvider(prov);
      try {
        localStorage.setItem(API_KEY_STORAGE, key);
        localStorage.setItem(API_PROVIDER_STORAGE, prov);
      } catch(e) {}
      window.toast(key ? "API key saved" : "API key cleared");
      onClose();
    };

    const testKey = async () => {
      setTesting(true);
      setTestResult(null);
      try {
        if (prov === "claude") {
          await callClaude(key, [{ role: "user", text: "Say 'Connected!' in one word." }], "Respond in one word only.");
        } else {
          await callOpenAI(key, [{ role: "user", text: "Say 'Connected!' in one word." }], "Respond in one word only.");
        }
        setTestResult({ ok: true, msg: "Connected successfully!" });
      } catch (err) {
        setTestResult({ ok: false, msg: err.message });
      }
      setTesting(false);
    };

    return React.createElement(U.Modal, { title: "AI Settings", subtitle: "Connect Claude or ChatGPT for real AI responses", icon: "settings", width: 520, onClose,
      footer: React.createElement(React.Fragment, null,
        React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Cancel"),
        React.createElement("button", { className: "btn btn-primary grow", style: { justifyContent: "center" }, onClick: save }, React.createElement(Icon, { name: "check", size: 15 }), "Save")),
    },
      React.createElement(U.Field, { label: "AI Provider" },
        React.createElement("div", { className: "seg", style: { width: "100%" } },
          React.createElement("button", { className: prov === "claude" ? "on" : "", onClick: () => setProv("claude"), style: { flex: 1, justifyContent: "center" } }, "Claude (Anthropic)"),
          React.createElement("button", { className: prov === "openai" ? "on" : "", onClick: () => setProv("openai"), style: { flex: 1, justifyContent: "center" } }, "ChatGPT (OpenAI)"))),
      React.createElement(U.Field, { label: "API Key", hint: prov === "claude" ? "Get your key from console.anthropic.com" : "Get your key from platform.openai.com" },
        React.createElement("input", {
          className: "fld-input", type: "password", value: key,
          onChange: (e) => { setKey(e.target.value); setTestResult(null); },
          placeholder: prov === "claude" ? "sk-ant-api03-..." : "sk-proj-...",
        })),
      React.createElement("div", { className: "row gap8" },
        React.createElement("button", { className: "btn btn-ghost btn-sm", onClick: testKey, disabled: testing || !key.trim() },
          React.createElement(Icon, { name: testing ? "refresh" : "zap", size: 14 }), testing ? "Testing…" : "Test connection"),
        key && React.createElement("button", { className: "btn btn-subtle btn-sm", onClick: () => { setKey(""); setTestResult(null); } },
          React.createElement(Icon, { name: "x", size: 14 }), "Clear key")),
      testResult && React.createElement("div", { style: { padding: "10px 14px", borderRadius: 8, background: testResult.ok ? "color-mix(in srgb, #10b981 12%, transparent)" : "color-mix(in srgb, #f43f5e 12%, transparent)", color: testResult.ok ? "#059669" : "#e11d48", fontSize: 13, fontWeight: 550, display: "flex", alignItems: "center", gap: 8 } },
        React.createElement(Icon, { name: testResult.ok ? "checkCircle" : "x", size: 16 }), testResult.msg),
      // Info card
      React.createElement("div", { style: { padding: "14px 16px", borderRadius: 10, background: "var(--surface-sunken)", fontSize: 12.5, lineHeight: 1.6, color: "var(--text-secondary)" } },
        React.createElement("div", { style: { fontWeight: 650, marginBottom: 6, color: "var(--text)" } }, "What the AI can access:"),
        React.createElement("div", null, "• Your content schedule and pipeline"),
        React.createElement("div", null, "• Ideas vault with scores and status"),
        React.createElement("div", null, "• Inspiration swipe file"),
        React.createElement("div", null, "• Content pillars and cadence targets"),
        React.createElement("div", null, "• Posted content performance data"),
        React.createElement("div", { style: { marginTop: 8, fontStyle: "italic", color: "var(--text-tertiary)" } }, "Your API key is stored locally and never sent to our servers.")),
    );
  }

  // ---- Context Preview Modal ----
  function ContextPreviewModal({ onClose }) {
    const context = buildSystemPrompt();
    return React.createElement(U.Modal, { title: "AI Context", subtitle: "This is what the AI knows about your content", icon: "eye", width: 620, onClose,
      footer: React.createElement("button", { className: "btn btn-ghost", onClick: onClose }, "Close"),
    },
      React.createElement("pre", { style: { whiteSpace: "pre-wrap", wordWrap: "break-word", fontSize: 12, lineHeight: 1.6, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", background: "var(--surface-sunken)", padding: 16, borderRadius: 10, maxHeight: 400, overflowY: "auto", margin: 0 } }, context));
  }

  window.AIAssistant = AIAssistant;
})();
