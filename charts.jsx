/* Charts — hand-built SVG charts with hover tooltips. Shared via window.Charts.
   All responsive via viewBox; tooltips use a shared fixed-position element. */
(function () {
  const { useState, useRef, useMemo } = React;

  // Shared tooltip helper
  function useTip() {
    const [tip, setTip] = useState(null);
    const show = (e, html) => {
      setTip({ x: e.clientX, y: e.clientY, html });
    };
    const hide = () => setTip(null);
    const node = tip
      ? React.createElement("div", {
          className: "chart-tip",
          style: { left: tip.x, top: tip.y, opacity: 1 },
          dangerouslySetInnerHTML: { __html: tip.html },
        })
      : null;
    return { show, hide, node };
  }

  function smoothPath(pts) {
    if (pts.length < 2) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }

  // ---------- Area / line chart ----------
  function AreaChart({ data, labels, color = "var(--accent)", height = 220, fmt = (v) => v, suffix = "", yLabel }) {
    const { show, hide, node } = useTip();
    const [hover, setHover] = useState(null);
    const W = 760, H = height, padL = 8, padR = 8, padT = 16, padB = 28;
    const max = Math.max(...data) * 1.12, min = Math.min(...data) * 0.6;
    const innerW = W - padL - padR, innerH = H - padT - padB;
    const pts = data.map((v, i) => ({
      x: padL + (i / (data.length - 1)) * innerW,
      y: padT + innerH - ((v - min) / (max - min)) * innerH,
      v, label: labels[i],
    }));
    const line = smoothPath(pts);
    const area = `${line} L ${pts[pts.length - 1].x} ${padT + innerH} L ${pts[0].x} ${padT + innerH} Z`;
    const gid = "ag" + Math.round(max * 1000) % 9999;
    const grid = [0, 0.25, 0.5, 0.75, 1].map((t) => padT + t * innerH);

    return React.createElement("div", { style: { position: "relative", width: "100%" } },
      React.createElement("svg", {
        viewBox: `0 0 ${W} ${H}`, width: "100%", style: { display: "block", overflow: "visible" },
        onMouseLeave: () => { hide(); setHover(null); },
        onMouseMove: (e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const rx = ((e.clientX - rect.left) / rect.width) * W;
          let idx = Math.round(((rx - padL) / innerW) * (data.length - 1));
          idx = Math.max(0, Math.min(data.length - 1, idx));
          setHover(idx);
          show(e, `<b>${fmt(data[idx])}${suffix}</b><br/>${labels[idx]}`);
        },
      },
        React.createElement("defs", null,
          React.createElement("linearGradient", { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 },
            React.createElement("stop", { offset: "0%", stopColor: color, stopOpacity: 0.26 }),
            React.createElement("stop", { offset: "100%", stopColor: color, stopOpacity: 0 }),
          )
        ),
        grid.map((y, i) => React.createElement("line", { key: i, x1: padL, x2: W - padR, y1: y, y2: y, stroke: "var(--border-faint)", strokeWidth: 1 })),
        React.createElement("path", { d: area, fill: `url(#${gid})` }),
        React.createElement("path", { d: line, fill: "none", stroke: color, strokeWidth: 2.5, strokeLinecap: "round" }),
        hover != null && React.createElement("line", { x1: pts[hover].x, x2: pts[hover].x, y1: padT, y2: padT + innerH, stroke: color, strokeWidth: 1, strokeDasharray: "3 3", opacity: 0.5 }),
        hover != null && React.createElement("circle", { cx: pts[hover].x, cy: pts[hover].y, r: 5, fill: "var(--surface)", stroke: color, strokeWidth: 2.5 }),
        labels.map((l, i) => (i % 2 === 0 || i === labels.length - 1) && React.createElement("text", {
          key: i, x: pts[i].x, y: H - 8, fontSize: 11, fill: "var(--text-faint)", textAnchor: i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle",
        }, l)),
      ),
      node
    );
  }

  // ---------- Multi-line compare ----------
  function MultiLine({ series, labels, height = 240 }) {
    const { show, hide, node } = useTip();
    const [hover, setHover] = useState(null);
    const W = 760, H = height, padL = 8, padR = 8, padT = 16, padB = 28;
    const all = series.flatMap((s) => s.data);
    const max = Math.max(...all) * 1.12, min = 0;
    const innerW = W - padL - padR, innerH = H - padT - padB;
    const toPts = (data) => data.map((v, i) => ({ x: padL + (i / (data.length - 1)) * innerW, y: padT + innerH - ((v - min) / (max - min)) * innerH, v }));
    const grid = [0, 0.33, 0.66, 1].map((t) => padT + t * innerH);
    const n = series[0].data.length;
    return React.createElement("div", { style: { position: "relative", width: "100%" } },
      React.createElement("svg", {
        viewBox: `0 0 ${W} ${H}`, width: "100%", style: { display: "block", overflow: "visible" },
        onMouseLeave: () => { hide(); setHover(null); },
        onMouseMove: (e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const rx = ((e.clientX - rect.left) / rect.width) * W;
          let idx = Math.max(0, Math.min(n - 1, Math.round(((rx - padL) / innerW) * (n - 1))));
          setHover(idx);
          show(e, `<b>${labels[idx]}</b><br/>` + series.map((s) => `<span style="color:${s.color}">●</span> ${s.name}: <b>${s.fmt ? s.fmt(s.data[idx]) : s.data[idx]}</b>`).join("<br/>"));
        },
      },
        grid.map((y, i) => React.createElement("line", { key: i, x1: padL, x2: W - padR, y1: y, y2: y, stroke: "var(--border-faint)", strokeWidth: 1 })),
        series.map((s, si) => React.createElement("path", { key: si, d: smoothPath(toPts(s.data)), fill: "none", stroke: s.color, strokeWidth: 2.5, strokeLinecap: "round" })),
        hover != null && React.createElement("line", { x1: toPts(series[0].data)[hover].x, x2: toPts(series[0].data)[hover].x, y1: padT, y2: padT + innerH, stroke: "var(--text-faint)", strokeWidth: 1, strokeDasharray: "3 3" }),
        hover != null && series.map((s, si) => { const p = toPts(s.data)[hover]; return React.createElement("circle", { key: si, cx: p.x, cy: p.y, r: 4.5, fill: "var(--surface)", stroke: s.color, strokeWidth: 2.5 }); }),
        labels.map((l, i) => (i % 2 === 0 || i === labels.length - 1) && React.createElement("text", { key: i, x: toPts(series[0].data)[i].x, y: H - 8, fontSize: 11, fill: "var(--text-faint)", textAnchor: i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle" }, l)),
      ),
      node
    );
  }

  // ---------- Bar chart ----------
  function BarChart({ data, labels, color = "var(--accent)", height = 220, fmt = (v) => v, suffix = "" }) {
    const { show, hide, node } = useTip();
    const [hover, setHover] = useState(null);
    const W = 760, H = height, padL = 8, padR = 8, padT = 16, padB = 28;
    const max = Math.max(...data) * 1.14;
    const innerW = W - padL - padR, innerH = H - padT - padB;
    const bw = (innerW / data.length) * 0.56;
    const gap = (innerW / data.length);
    const grid = [0, 0.25, 0.5, 0.75, 1].map((t) => padT + t * innerH);
    return React.createElement("div", { style: { position: "relative", width: "100%" } },
      React.createElement("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: { display: "block", overflow: "visible" }, onMouseLeave: () => { hide(); setHover(null); } },
        grid.map((y, i) => React.createElement("line", { key: i, x1: padL, x2: W - padR, y1: y, y2: y, stroke: "var(--border-faint)", strokeWidth: 1 })),
        data.map((v, i) => {
          const h = ((v) / max) * innerH;
          const x = padL + gap * i + (gap - bw) / 2;
          const y = padT + innerH - h;
          return React.createElement("g", {
            key: i,
            onMouseEnter: (e) => { setHover(i); show(e, `<b>${fmt(v)}${suffix}</b><br/>${labels[i]}`); },
            onMouseMove: (e) => show(e, `<b>${fmt(v)}${suffix}</b><br/>${labels[i]}`),
            style: { cursor: "pointer" },
          },
            React.createElement("rect", { x, y, width: bw, height: h, rx: 5, fill: color, opacity: hover === i ? 1 : 0.82, style: { transition: "opacity .12s" } }),
            React.createElement("text", { x: x + bw / 2, y: H - 8, fontSize: 11, fill: "var(--text-faint)", textAnchor: "middle" }, labels[i]),
          );
        }),
      ),
      node
    );
  }

  // ---------- Donut ----------
  function Donut({ data, size = 180, thickness = 26, centerLabel, centerSub }) {
    const { show, hide, node } = useTip();
    const [hover, setHover] = useState(null);
    const total = data.reduce((s, d) => s + d.value, 0);
    const r = (size - thickness) / 2;
    const cx = size / 2, cy = size / 2;
    let acc = 0;
    const segs = data.map((d) => {
      const frac = d.value / total;
      const start = acc * 2 * Math.PI - Math.PI / 2;
      acc += frac;
      const end = acc * 2 * Math.PI - Math.PI / 2;
      const large = frac > 0.5 ? 1 : 0;
      const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
      const x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
      return { ...d, path: `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`, frac };
    });
    return React.createElement("div", { style: { position: "relative", display: "inline-block" } },
      React.createElement("svg", { width: size, height: size, viewBox: `0 0 ${size} ${size}`, onMouseLeave: () => { hide(); setHover(null); } },
        React.createElement("circle", { cx, cy, r, fill: "none", stroke: "var(--surface-sunken)", strokeWidth: thickness }),
        segs.map((s, i) => React.createElement("path", {
          key: i, d: s.path, fill: "none", stroke: s.color, strokeWidth: hover === i ? thickness + 4 : thickness,
          strokeLinecap: "butt", style: { transition: "stroke-width .12s", cursor: "pointer" },
          onMouseEnter: (e) => { setHover(i); show(e, `<b>${s.label}</b><br/>${s.value}%`); },
          onMouseMove: (e) => show(e, `<b>${s.label}</b><br/>${s.value}%`),
        })),
        centerLabel && React.createElement("text", { x: cx, y: cy - 2, fontSize: 26, fontWeight: 700, fill: "var(--text)", textAnchor: "middle", style: { letterSpacing: "-0.03em" } }, centerLabel),
        centerSub && React.createElement("text", { x: cx, y: cy + 16, fontSize: 11, fill: "var(--text-tertiary)", textAnchor: "middle" }, centerSub),
      ),
      node
    );
  }

  // ---------- Sparkline (no axis) ----------
  function Spark({ data, color = "var(--accent)", w = 96, h = 32, fill = true }) {
    const max = Math.max(...data), min = Math.min(...data);
    const pts = data.map((v, i) => ({ x: (i / (data.length - 1)) * w, y: h - ((v - min) / (max - min || 1)) * (h - 4) - 2 }));
    const line = smoothPath(pts);
    const area = `${line} L ${w} ${h} L 0 ${h} Z`;
    const gid = "sp" + Math.round(Math.random() * 99999);
    return React.createElement("svg", { width: w, height: h, viewBox: `0 0 ${w} ${h}`, style: { display: "block", overflow: "visible" } },
      fill && React.createElement("defs", null,
        React.createElement("linearGradient", { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 },
          React.createElement("stop", { offset: "0%", stopColor: color, stopOpacity: 0.22 }),
          React.createElement("stop", { offset: "100%", stopColor: color, stopOpacity: 0 }))),
      fill && React.createElement("path", { d: area, fill: `url(#${gid})` }),
      React.createElement("path", { d: line, fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" }),
    );
  }

  // ---------- Horizontal retention bars ----------
  function RetentionBar({ value, color = "var(--accent)" }) {
    return React.createElement("div", { style: { width: 80, height: 6, borderRadius: 99, background: "var(--surface-sunken)", overflow: "hidden" } },
      React.createElement("div", { style: { width: `${value}%`, height: "100%", background: color, borderRadius: 99 } }));
  }

  window.Charts = { AreaChart, MultiLine, BarChart, Donut, Spark, RetentionBar };
})();
