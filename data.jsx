/* Seed data — "Nordic Code", a solo tech/educational creator.
   Focused on CONTENT IDEAS + SCRIPTS + SCHEDULING for YouTube videos & Shorts.
   Shared via window.DATA. */
(function () {
  const G = {
    indigo: "linear-gradient(135deg,#6366f1,#8b5cf6)",
    emerald: "linear-gradient(135deg,#10b981,#059669)",
    amber: "linear-gradient(135deg,#f59e0b,#ef7e3b)",
    rose: "linear-gradient(135deg,#f43f5e,#db2777)",
    sky: "linear-gradient(135deg,#0ea5e9,#2563eb)",
    teal: "linear-gradient(135deg,#14b8a6,#0d9488)",
    violet: "linear-gradient(135deg,#8b5cf6,#6d28d9)",
    slate: "linear-gradient(135deg,#475569,#1e293b)",
    orange: "linear-gradient(135deg,#fb923c,#ea580c)",
    fuchsia: "linear-gradient(135deg,#d946ef,#a21caf)",
  };

  // Content lifecycle stages (idea -> posted)
  const stages = [
    { id: "idea", name: "Idea", color: "var(--stage-idea)" },
    { id: "script", name: "Scripting", color: "var(--stage-script)" },
    { id: "ready", name: "Ready", color: "var(--stage-ready)" },
    { id: "scheduled", name: "Scheduled", color: "var(--stage-scheduled)" },
    { id: "posted", name: "Posted", color: "var(--stage-published)" },
  ];

  // Format meta
  const formats = {
    video: { label: "Video", short: "Long", color: "#10b981", icon: "video" },
    short: { label: "Short", short: "Short", color: "#8b5cf6", icon: "zap" },
  };

  // Idea statuses (within the Ideas Vault, before scripting)
  const ideaStatuses = ["Spark", "Developing", "Ready to Script"];
  const statusColor = { "Spark": "var(--stage-idea)", "Developing": "var(--stage-research)", "Ready to Script": "var(--stage-script)" };

  // ---------- Ideas Vault (the heart) ----------
  const ideas = [
    { id: "i1", title: "WebAssembly is the Future of Plugins", format: "video", niche: "Explainer", status: "Developing", score: 92, pri: "high", saves: 34, inspo: "Trending on Hacker News", angle: "Tie to Figma plugin architecture — show a live demo compiling Rust to WASM.", hook: "What if your plugins ran at native speed, in any language?" },
    { id: "i2", title: "5 VS Code shortcuts that feel illegal", format: "short", niche: "Listicle", status: "Ready to Script", score: 88, pri: "high", saves: 51, inspo: "Comment request", angle: "Fast-cut, 1 shortcut every 6 seconds. Pattern interrupt on #3.", hook: "You've been using VS Code wrong this whole time." },
    { id: "i3", title: "Why Everyone is Switching to Bun", format: "video", niche: "News", status: "Spark", score: 79, pri: "med", saves: 22, inspo: "Bun 1.2 release", angle: "Benchmark vs Node + real migration story.", hook: "" },
    { id: "i4", title: "The Hidden Cost of Microservices", format: "video", niche: "Opinion", status: "Spark", score: 71, pri: "med", saves: 18, inspo: "Own experience", angle: "Spicy take — when a monolith is the right call.", hook: "" },
    { id: "i5", title: "SvelteKit vs Next.js in 2026", format: "video", niche: "Comparison", status: "Developing", score: 84, pri: "high", saves: 41, inspo: "Recurring search demand", angle: "Evergreen, drives long watch time. Side-by-side build.", hook: "Two frameworks. One real app. Which ships faster?" },
    { id: "i6", title: "git reflog just saved my career", format: "short", niche: "Story", status: "Ready to Script", score: 80, pri: "med", saves: 29, inspo: "Reddit thread", angle: "Mini-story format, payoff in last 3 seconds.", hook: "I deleted 3 days of work. Then I remembered this command." },
    { id: "i7", title: "Postgres vs MongoDB — Picking a Database", format: "video", niche: "Comparison", status: "Ready to Script", score: 81, pri: "med", saves: 26, inspo: "Audience poll", angle: "Decision framework, not a fight.", hook: "" },
    { id: "i8", title: "Type this, not that (TypeScript)", format: "short", niche: "Tips", status: "Spark", score: 74, pri: "low", saves: 12, inspo: "Own bug", angle: "Before/after code on screen, satisfying reveal.", hook: "Stop writing types like it's 2019." },
    { id: "i9", title: "Stop Overengineering Your Side Projects", format: "video", niche: "Opinion", status: "Developing", score: 86, pri: "high", saves: 38, inspo: "Trending topic", angle: "Relatable rant + a simple checklist.", hook: "Your todo app does not need Kubernetes." },
    { id: "i10", title: "How Git Actually Works Under the Hood", format: "video", niche: "Explainer", status: "Spark", score: 83, pri: "med", saves: 31, inspo: "Evergreen", angle: "Visualize the object graph. Whiteboard-style.", hook: "" },
    { id: "i11", title: "The one terminal trick I use daily", format: "short", niche: "Tips", status: "Ready to Script", score: 77, pri: "med", saves: 19, inspo: "Own workflow", angle: "Single tip, screen-recorded, snappy.", hook: "This saves me an hour every week." },
    { id: "i12", title: "I read the Rust book so you don't have to", format: "video", niche: "Story", status: "Spark", score: 69, pri: "low", saves: 9, inspo: "Personal challenge", angle: "Honest summary + verdict.", hook: "" },
  ];

  // ---------- Content board pieces (lifecycle) ----------
  const cards = [
    { id: "c1", title: "WebAssembly is the Future of Plugins", format: "video", stage: "idea", grad: G.indigo, due: "Jun 24", pri: "high", niche: "Explainer" },
    { id: "c2", title: "5 VS Code shortcuts that feel illegal", format: "short", stage: "idea", grad: G.rose, due: "Jun 20", pri: "high", niche: "Listicle" },
    { id: "c3", title: "Stop Overengineering Your Side Projects", format: "video", stage: "idea", grad: G.orange, due: "Jun 26", pri: "med", niche: "Opinion" },
    { id: "c4", title: "git reflog just saved my career", format: "short", stage: "script", grad: G.teal, due: "Jun 16", pri: "med", niche: "Story", scriptPct: 60 },
    { id: "c5", title: "SvelteKit vs Next.js in 2026", format: "video", stage: "script", grad: G.sky, due: "Jun 18", pri: "high", niche: "Comparison", scriptPct: 35 },
    { id: "c6", title: "Postgres vs MongoDB — Picking a DB", format: "video", stage: "script", grad: G.emerald, due: "Jun 19", pri: "med", niche: "Comparison", scriptPct: 80 },
    { id: "c7", title: "The one terminal trick I use daily", format: "short", stage: "ready", grad: G.violet, due: "Jun 12", pri: "med", niche: "Tips" },
    { id: "c8", title: "Type this, not that (TypeScript)", format: "short", stage: "ready", grad: G.amber, due: "Jun 13", pri: "low", niche: "Tips" },
    { id: "c9", title: "React Server Components, Finally Explained", format: "video", stage: "ready", grad: G.violet, due: "Jun 14", pri: "high", niche: "Explainer" },
    { id: "c10", title: "The Best Linux Distro for Devs in 2026", format: "video", stage: "scheduled", grad: G.orange, due: "Jun 5", pri: "med", niche: "Opinion", publishAt: "Jun 5 · 9:00 AM" },
    { id: "c11", title: "n8n automated my whole workflow", format: "video", stage: "scheduled", grad: G.fuchsia, due: "Jun 11", pri: "high", niche: "Tutorial", publishAt: "Jun 11 · 9:00 AM" },
    { id: "c12", title: "3 npm packages I install every time", format: "short", stage: "scheduled", grad: G.sky, due: "Jun 9", pri: "med", niche: "Tips", publishAt: "Jun 9 · 5:00 PM" },
    { id: "c13", title: "Kubernetes Explained for Beginners", format: "video", stage: "posted", grad: G.indigo, due: "May 28", pri: "med", niche: "Explainer", views: "184K", postedAt: "May 28" },
    { id: "c14", title: "I Tried Every AI Coding Assistant", format: "video", stage: "posted", grad: G.emerald, due: "May 21", pri: "high", niche: "Review", views: "412K", postedAt: "May 21" },
    { id: "c15", title: "POV: your code review at 2am", format: "short", stage: "posted", grad: G.rose, due: "May 30", pri: "low", niche: "Story", views: "98K", postedAt: "May 30" },
  ];

  // ---------- Inspiration / swipe file ----------
  const inspiration = [
    { id: "n1", type: "Trend", title: "Local-first apps are gaining serious traction", note: "3 big channels covered it this week. Search volume +140% MoM. Strong video angle for explainer content.", source: "google trends", grad: "teal", hot: true, tags: ["architecture", "web dev"], platform: "web" },
    { id: "n2", type: "Channel", title: "Fireship — rapid-fire dev explainers", note: "2.1M subs. 100-second format is genius for retention. Study his pacing and visual style.", source: "youtube.com", grad: "amber", hot: true, tags: ["competitor", "format study"], platform: "youtube", channelUrl: "https://youtube.com/@fireship" },
    { id: "n3", type: "Hook", title: "You've been doing X wrong", note: "Pattern-interrupt hook. Converts well on tips Shorts. Reuse for VS Code short.", source: "Swipe file", grad: "rose", tags: ["copywriting", "shorts"], platform: "youtube" },
    { id: "n4", type: "Format", title: "Build-along, one feature per cut", note: "Keeps retention high. Jump-cut between features, no filler. Use for the SvelteKit vs Next build video.", source: "Own analytics", grad: "indigo", tags: ["editing", "retention"], platform: "youtube" },
    { id: "n5", type: "Comment", title: "Can you explain monorepos?", note: "Asked 6 times this month across videos. Clear demand signal — make it.", source: "youtube.com", grad: "sky", hot: true, tags: ["audience request", "dev tools"], platform: "youtube" },
    { id: "n6", type: "Trend", title: "AI code review tools are heating up", note: "Lots of new entrants — CodeRabbit, Ellipsis, Graphite. Comparison or 'I tested all of them' angle.", source: "hacker news", grad: "violet", tags: ["AI", "dev tools"], platform: "web" },
    { id: "n7", type: "Hook", title: "Start with the end result, then rewind", note: "Show the finished thing in first 3 seconds, then 'here's how I built it'. Boosts AVD by 15–20%.", source: "Swipe file", grad: "emerald", tags: ["editing", "retention"], platform: "youtube" },
    { id: "n8", type: "Channel", title: "Theo — opinionated web dev takes", note: "Long-form Postgres deep dive did 600K. Audience clearly wants DB content. Validates our Postgres idea.", source: "youtube.com", grad: "orange", tags: ["competitor", "database"], platform: "youtube", channelUrl: "https://youtube.com/@t3dotgg" },
    { id: "n9", type: "Channel", title: "Lenny Rachitsky — product newsletter turned video", note: "Cross-platform strategy: newsletter → podcast → YouTube. Study his repurposing workflow.", source: "youtube.com", tags: ["strategy", "cross-platform"], platform: "youtube", channelUrl: "https://youtube.com/@LennyRachitsky" },
    { id: "n10", type: "Trend", title: "Cursor IDE going viral on Twitter/X", note: "Every dev influencer is posting about it. Race to make the definitive review before market saturates.", source: "x.com", hot: true, tags: ["AI", "dev tools", "urgent"], platform: "twitter" },
    { id: "n11", type: "Format", title: "Instagram carousels for code tips", note: "10-slide carousel format works great for code tips. Repurpose Short scripts into carousel slides.", source: "instagram.com", tags: ["repurpose", "cross-platform"], platform: "instagram" },
    { id: "n12", type: "Channel", title: "Ali Abdaal — productivity creator blueprint", note: "Study his thumbnail style and title formulas. Clean, minimal, high CTR approach.", source: "youtube.com", tags: ["thumbnails", "titles"], platform: "youtube", channelUrl: "https://youtube.com/@aliabdaal" },
    { id: "n13", type: "Trend", title: "MCP protocol for AI tool integration", note: "Model Context Protocol is the new standard. Early-mover explainer could do well.", source: "hacker news", tags: ["AI", "protocols"], platform: "web" },
    { id: "n14", type: "Hook", title: "I mass-deleted 200 files. Here's why.", note: "Shock + curiosity hook. Works for refactoring stories and project cleanup narratives.", source: "tiktok.com", tags: ["copywriting", "storytelling"], platform: "tiktok" },
  ];

  // ---------- Calendar events (June 2026) ----------
  // status: scheduled | posted | draft ; format: video | short
  const calEvents = [
    { day: 2, title: "POV: code review at 2am", format: "short", status: "posted" },
    { day: 5, title: "Best Linux Distro 2026", format: "video", status: "scheduled" },
    { day: 9, title: "3 npm packages I install", format: "short", status: "scheduled" },
    { day: 11, title: "n8n automated my workflow", format: "video", status: "scheduled" },
    { day: 13, title: "Type this, not that", format: "short", status: "draft" },
    { day: 14, title: "React Server Components", format: "video", status: "draft" },
    { day: 16, title: "git reflog saved me", format: "short", status: "draft" },
    { day: 18, title: "SvelteKit vs Next.js", format: "video", status: "draft" },
    { day: 20, title: "VS Code shortcuts", format: "short", status: "draft" },
    { day: 23, title: "Monorepos explained", format: "video", status: "draft" },
    { day: 26, title: "Bun is taking over", format: "video", status: "draft" },
    { day: 27, title: "One terminal trick", format: "short", status: "draft" },
  ];

  const calLegend = [
    { type: "video", label: "Video", color: "#10b981" },
    { type: "short", label: "Short", color: "#8b5cf6" },
  ];

  // ---------- Tasks (content to-dos) ----------
  const tasks = [
    { id: "t1", title: "Finish script for git reflog Short", done: false, pri: "high", due: "Today", tag: "Script", format: "short" },
    { id: "t2", title: "Schedule Best Linux Distro for Jun 5", done: false, pri: "high", due: "Today", tag: "Schedule", format: "video" },
    { id: "t3", title: "Develop angle for WebAssembly idea", done: false, pri: "med", due: "Tomorrow", tag: "Idea", format: "video" },
    { id: "t4", title: "Batch-write 3 tips Shorts", done: false, pri: "med", due: "Jun 4", tag: "Script", format: "short" },
    { id: "t5", title: "Review SvelteKit vs Next outline", done: true, pri: "low", due: "Jun 2", tag: "Script", format: "video" },
    { id: "t6", title: "Add 5 ideas to the vault", done: false, pri: "low", due: "Jun 5", tag: "Idea", format: "video" },
  ];

  // ---------- Activity (creator's own content actions) ----------
  const activity = [
    { action: "scheduled", target: "Best Linux Distro 2026", detail: "for Jun 5", time: "1h ago", format: "video" },
    { action: "added an idea", target: "WebAssembly plugins", detail: "to the vault", time: "3h ago", format: "video" },
    { action: "finished the script for", target: "git reflog saved me", detail: "", time: "5h ago", format: "short" },
    { action: "saved inspiration", target: "Local-first apps trend", detail: "", time: "Yesterday", format: "video" },
    { action: "posted", target: "POV: code review at 2am", detail: "", time: "2d ago", format: "short" },
  ];

  // ---------- Posting cadence / targets ----------
  const cadence = {
    monthVideos: { posted: 4, target: 6, label: "Videos this month" },
    monthShorts: { posted: 8, target: 12, label: "Shorts this month" },
    streak: 6, // weeks hitting cadence
  };

  // ideas-added-per-week sparkline (last 10 weeks)
  const ideaTrend = [3, 5, 4, 6, 5, 8, 7, 9, 11, 12];
  const postTrend = [2, 3, 2, 4, 3, 4, 3, 5, 4, 5];

  // ---------- Content Pillars (strategy layer over niches) ----------
  // Each pillar groups several niches and carries a target % of output.
  // target values sum to 100.
  const pillars = [
    { id: "deepdives", name: "Deep Dives", color: "#10b981", target: 34, niches: ["Explainer", "Tutorial", "Course"], desc: "Evergreen teaching — your retention & authority engine." },
    { id: "quickwins", name: "Quick Wins", color: "#8b5cf6", target: 28, niches: ["Tips", "Listicle"], desc: "Fast, shareable value. Mostly Shorts." },
    { id: "hottakes", name: "Hot Takes", color: "#f43f5e", target: 16, niches: ["Opinion", "News"], desc: "Opinionated, timely. Drives comments & shares." },
    { id: "showdowns", name: "Showdowns", color: "#0ea5e9", target: 14, niches: ["Comparison", "Review"], desc: "X vs Y & honest reviews. High search demand." },
    { id: "stories", name: "Stories", color: "#f59e0b", target: 8, niches: ["Story"], desc: "Personal & relatable. Builds the parasocial bond." },
  ];

  // ---------- Cadence: recurring weekly publish slots ----------
  // day uses Mon–Sun short labels matching DOW.
  const cadenceSlots = [
    { id: "s1", day: "Tue", time: "9:00 AM", format: "video", label: "Main video" },
    { id: "s2", day: "Thu", time: "5:00 PM", format: "short", label: "Tips Short" },
    { id: "s3", day: "Sat", time: "9:00 AM", format: "short", label: "Weekend Short" },
  ];

  // last 10 weeks: did we hit the planned cadence?
  const weekStreak = [
    { week: "Mar 30", hit: false }, { week: "Apr 6", hit: true }, { week: "Apr 13", hit: true },
    { week: "Apr 20", hit: false }, { week: "Apr 27", hit: true }, { week: "May 4", hit: true },
    { week: "May 11", hit: true }, { week: "May 18", hit: true }, { week: "May 25", hit: true },
    { week: "Jun 1", hit: true },
  ];

  // ---------- Audience requests (mined from comments) ----------
  const requests = [
    { id: "rq1", topic: "Explain monorepos properly", niche: "Explainer", count: 6, format: "video" },
    { id: "rq2", topic: "A real Postgres indexing deep dive", niche: "Tutorial", count: 4, format: "video" },
    { id: "rq3", topic: "Your actual VS Code setup", niche: "Tips", count: 9, format: "short" },
    { id: "rq4", topic: "Rust, but for web devs", niche: "Course", count: 3, format: "video" },
  ];

  // ---------- Topic idea pool (seeds the Topic Radar) ----------
  // Curated, niche-tagged. The engine scores these against pillar gaps, trends, etc.
  const topicPool = [
    { title: "The Mental Model That Made Async Finally Click", format: "video", niche: "Explainer" },
    { title: "5 Git Aliases I Genuinely Can't Live Without", format: "short", niche: "Tips" },
    { title: "Why I Stopped Using ORMs (And What I Use Now)", format: "video", niche: "Opinion" },
    { title: "Deno vs Node vs Bun — 2026 Benchmarks", format: "video", niche: "Comparison" },
    { title: "I Rebuilt My Blog 6 Times. Here's What Stuck.", format: "video", niche: "Story" },
    { title: "TypeScript Generics, Finally Intuitive", format: "video", niche: "Tutorial" },
    { title: "The CSS Feature That Killed My Media Queries", format: "short", niche: "Tips" },
    { title: "Is Tailwind Still Worth It in 2026?", format: "video", niche: "Opinion" },
    { title: "3 Database Mistakes That Cost Me a Weekend", format: "short", niche: "Listicle" },
    { title: "Vite vs Webpack — The Honest Comparison", format: "video", niche: "Comparison" },
    { title: "How HTTPS Actually Works", format: "video", niche: "Explainer" },
    { title: "I Reviewed Your Portfolios (Brutally Honest)", format: "video", niche: "Review" },
    { title: "The Only Regex Tutorial You'll Ever Need", format: "video", niche: "Tutorial" },
    { title: "Stop Memorizing — Understand the Event Loop", format: "video", niche: "Explainer" },
    { title: "5 VS Code Extensions That Replaced My Tools", format: "short", niche: "Listicle" },
    { title: "Rust for JavaScript Developers", format: "video", niche: "Course" },
    { title: "Why Your Docker Builds Are So Slow", format: "video", niche: "Tutorial" },
    { title: "The Hidden Power of CSS :has()", format: "short", niche: "Tips" },
    { title: "Serverless: 1 Year Later — Was It Worth It?", format: "video", niche: "Opinion" },
    { title: "Building a CLI From Scratch in 20 Minutes", format: "video", niche: "Tutorial" },
    { title: "What I Wish I Knew Before Learning React", format: "video", niche: "Story" },
    { title: "Postgres Tips That Feel Like Cheating", format: "short", niche: "Tips" },
    { title: "I Tested 5 AI Code Editors So You Don't Have To", format: "video", niche: "Review" },
    { title: "The 2026 Frontend Build Tool Showdown", format: "video", niche: "Comparison" },
    { title: "Closures, Explained With One Real Bug", format: "short", niche: "Explainer" },
    { title: "My Honest Review of Cursor After 3 Months", format: "video", niche: "Review" },
  ];

  window.DATA = {
    G, stages, formats, ideaStatuses, statusColor, ideas, cards, inspiration,
    calEvents, calLegend, tasks, activity, cadence, ideaTrend, postTrend,
    pillars, cadenceSlots, weekStreak, requests, topicPool,
    channel: { name: "Nordic Code", handle: "@nordiccode", subs: "247K", avatarColor: "#10b981" },
  };
})();
