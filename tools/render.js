// 电路从零到专家 · 静态站点构建器（零外部依赖）
// 用法: node tools/render.js   （或 npm run build）
// 将 lessons/*.md + widgets/*.html + assets/*.svg 编译成 site/*.html，双击即可离线学习。
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LESSONS_DIR = path.join(ROOT, 'lessons');
const OUT_DIR = path.join(ROOT, 'site');
const WIDGETS_DIR = path.join(ROOT, 'widgets');
const ASSETS_DIR = path.join(ROOT, 'assets');
const REFERENCES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'references.json'), 'utf8'));

const STAGES = [
  { id: 1, name: '阶段一 · 建立电路直觉', desc: '电压、电流、回路、欧姆定律与串并联：把「电」变成看得见的水流。', range: [1, 3], color: '#0e7490' },
  { id: 2, name: '阶段二 · 无源元件与交流', desc: '功率、电容、电感、波形与滤波：电路不止有通和断，还有时间与频率。', range: [4, 7], color: '#7c3aed' },
  { id: 3, name: '阶段三 · 半导体与模拟电路', desc: '二极管、三极管、MOSFET、运放与电源：让电路学会「控制」和「放大」。', range: [8, 12], color: '#b45309' },
  { id: 4, name: '阶段四 · 数字与系统', desc: '逻辑门、ADC/PWM、通信总线与传感器：让电路学会思考、说话和感知。', range: [13, 16], color: '#0f766e' },
  { id: 5, name: '阶段五 · 从想法到产品', desc: '原理图、数据手册、PCB、调试与保护：把面包板实验变成可靠工作的产品。', range: [17, 19], color: '#be123c' },
  { id: 6, name: '阶段六 · 进阶全景', desc: '谐振、频谱、时序逻辑、振荡器、差分总线与射频：从「会做」走向「懂原理」的全景入门。', range: [20, 25], color: '#475569' },
  { id: 7, name: '阶段七 · 专家轨', desc: '小信号放大、运放稳定性、Boost、EMC、信号完整性与综合设计：把全景变成可上手的工程深度。', range: [26, 31], color: '#0f172a' },
];

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function tex(src) {
  const map = { times: '×', div: '÷', Omega: 'Ω', approx: '≈', mu: 'µ', pi: 'π', tau: 'τ', beta: 'β', alpha: 'α', gamma: 'γ', cdot: '·', cdots: '⋯', ldots: '…', quad: ' ', qquad: ' ', sqrt: '√', neq: '≠', leq: '≤', geq: '≥' };
  function group(str, start) {
    let depth = 0;
    for (let j = start; j < str.length; j++) {
      if (str[j] === '{') depth++;
      else if (str[j] === '}') {
        depth--;
        if (!depth) return [str.slice(start + 1, j), j + 1];
      }
    }
    return [str.slice(start + 1), str.length];
  }
  let s = String(src), out = '', i = 0;
  while (i < s.length) {
    if (s.startsWith('\\frac', i) && s[i + 5] === '{') {
      const a = group(s, i + 5);
      if (s[a[1]] === '{') {
        const b = group(s, a[1]);
        out += '<span class="frac"><span>' + tex(a[0]) + '</span><span>' + tex(b[0]) + '</span></span>';
        i = b[1];
        continue;
      }
    }
    out += s[i++];
  }
  s = out;
  s = s.replace(/\\text\{([^{}]*)\}/g, '$1');
  s = s.replace(/\\left|\\right/g, '');
  s = s.replace(/([A-Za-zΩ])\_\{([^{}]+)\}/g, '$1<sub>$2</sub>');
  s = s.replace(/([A-Za-zΩ])\^\{([^{}]+)\}/g, '$1<sup>$2</sup>');
  s = s.replace(/([A-Za-zΩ])_([0-9a-zA-Z])/g, '$1<sub>$2</sub>');
  s = s.replace(/([A-Za-zΩ])\^([0-9a-zA-Z])/g, '$1<sup>$2</sup>');
  s = s.replace(/\\([A-Za-z]+)/g, (_, c) => (map[c] !== undefined ? map[c] : c));
  s = s.replace(/\\%/g, '%');
  s = s.replace(/\\[,;! ]/g, ' ');
  return s;
}

function inline(src) {
  const codes = [];
  let s = String(src).replace(/\\\((.+?)\\\)/g, (_, m) => {
    codes.push('<span class="math">' + tex(m) + '</span>');
    return '\u0001' + (codes.length - 1) + '\u0001';
  });
  s = s.replace(/`([^`]+)`/g, (_, c) => {
    codes.push('<code>' + escapeHtml(c) + '</code>');
    return '\u0001' + (codes.length - 1) + '\u0001';
  });
  s = escapeHtml(s);
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => `<img src="${url}" alt="${alt}">`);
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `<a href="${u}">${t}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => codes[Number(i)]);
  return s;
}

function isBlockStart(line) {
  return /^#{1,4}\s/.test(line) || /^>\s?/.test(line) || /^\s*[-*]\s/.test(line) ||
    /^\s*\d+\.\s/.test(line) || /^```/.test(line) || /^(---+|\*\*\*+)\s*$/.test(line.trim()) ||
    /^\{\{widget:/.test(line) || /^\{\{quiz\|/.test(line) || /^\$\$/.test(line);
}

function parseTable(lines, start) {
  const rows = [];
  let i = start;
  while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
    rows.push(lines[i].trim());
    i++;
  }
  const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const head = cells(rows[0]);
  const body = rows.slice(2).map(cells);
  let html = '<table><thead><tr>' + head.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>';
  for (const row of body) {
    html += '<tr>' + head.map((_, j) => `<td>${inline(row[j] || '')}</td>`).join('') + '</tr>';
  }
  return { html: html + '</tbody></table>', next: i };
}

function parseList(lines, start) {
  const items = [];
  let i = start;
  const baseIndent = lines[i].match(/^\s*/)[0].length;
  const ordered = /^\s*\d+\.\s/.test(lines[i]);
  while (i < lines.length) {
    const line = lines[i];
    const indent = line.match(/^\s*/)[0].length;
    const m = line.match(/^\s*(?:(\d+\.)|[-*])\s+(.*)$/);
    if (!m || indent < baseIndent) break;
    if (indent > baseIndent) {
      // 作为上一项的子列表行合并进上一项
      if (items.length) items[items.length - 1].text += '<br>' + inline(line.trim());
      i++;
      continue;
    }
    if (ordered !== /^\d+\./.test(m[1] || '')) break;
    items.push({ text: inline(m[2]), task: /^\[[ xX]\]\s+/.test(m[2]) });
    i++;
  }
  let html = ordered ? '<ol>' : '<ul>';
  for (const it of items) {
    if (it.task) {
      const text = it.text.replace(/^\[[ xX]\]\s*/, '');
      html += `<li class="task-item"><input type="checkbox" class="task-cb"> ${text}</li>`;
    } else {
      html += `<li>${it.text}</li>`;
    }
  }
  return { html: html + (ordered ? '</ol>' : '</ul>'), next: i };
}

function parseQuiz(raw) {
  // {{quiz|题干|选项1|选项2|选项3|正确序号(0起)|解析}}
  const p = raw.replace(/^\{\{quiz\|/, '').replace(/\}\}$/, '').split('|').map((s) => s.trim());
  const [q, a, b, c, ans, exp] = p;
  if (!q || !a || !b) return '';
  const opts = [a, b, c].filter(Boolean);
  const labels = ['A', 'B', 'C'];
  return `<div class="quiz" data-answer="${Number(ans) || 0}">
  <div class="quiz-q"><span class="quiz-tag">想一想</span>${inline(q)}</div>
  <div class="quiz-opts">${opts.map((o, i) => `<button type="button" class="quiz-opt" data-i="${i}"><b>${labels[i]}</b> ${inline(o)}</button>`).join('')}</div>
  <div class="quiz-exp">${inline(exp || '')}</div>
</div>`;
}

function markdown(md) {
  const lines = String(md).split(/\r?\n/);
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      out.push(`<pre${fence[1] ? ` data-lang="${fence[1]}"` : ''}><code>${escapeHtml(buf.join('\n'))}</code></pre>`);
      continue;
    }

    const widget = line.match(/^\{\{widget:([\w-]+)\}\}$/);
    if (widget) {
      const p = path.join(WIDGETS_DIR, widget[1] + '.html');
      out.push(fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : `<div class="widget-missing">组件未找到：${escapeHtml(widget[1])}</div>`);
      i++;
      continue;
    }

    if (line.startsWith('{{quiz|')) { out.push(parseQuiz(line)); i++; continue; }

    const oneLineMath = line.match(/^\$\$(.+)\$\$$/);
    if (oneLineMath) { out.push('<div class="formula">' + tex(oneLineMath[1]) + '</div>'); i++; continue; }
    if (/^\$\$/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^\$\$/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      out.push('<div class="formula">' + tex(buf.join(' ')) + '</div>');
      continue;
    }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) { const n = h[1].length; out.push(`<h${n}>${inline(h[2])}</h${n}>`); i++; continue; }

    if (/^(---+|\*\*\*+)\s*$/.test(line.trim())) { out.push('<hr>'); i++; continue; }

    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1]) && /-/.test(lines[i + 1])) {
      const t = parseTable(lines, i);
      out.push(t.html);
      i = t.next;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, '')); i++; }
      out.push('<blockquote>' + markdown(buf.join('\n')) + '</blockquote>');
      continue;
    }

    if (/^\s*(?:[-*]|\d+\.)\s+/.test(line)) {
      const l = parseList(lines, i);
      out.push(l.html);
      i = l.next;
      continue;
    }

    const para = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i]) && !lines[i].includes('|')) {
      para.push(lines[i]); i++;
    }
    out.push('<p>' + inline(para.join(' ')) + '</p>');
  }
  return out.join('\n');
}

const CSS = `
:root {
  --bg: #f5f7f9; --fg: #1d2733; --muted: #66748a; --accent: #0e7490; --accent-soft: #e3f4f7;
  --copper: #b45309; --copper-soft: #fff4e5; --border: #e1e7ee; --code-bg: #eef2f5;
  --card: #ffffff; --good: #0f766e; --warn: #b45309; --bad: #be123c;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0; background: var(--bg); color: var(--fg);
  font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Segoe UI", sans-serif;
  font-size: 16.5px; line-height: 1.85;
}
.wrap { max-width: 880px; margin: 0 auto; padding: 28px 24px 90px; }
h1 { font-size: 1.95em; line-height: 1.35; margin: .5em 0 .7em; letter-spacing: -.02em; }
h1::after { content: ""; display: block; width: 72px; height: 4px; border-radius: 4px; margin-top: .35em; background: linear-gradient(90deg, var(--accent), var(--copper)); }
h2 { font-size: 1.35em; margin: 2.3em 0 .8em; padding: .38em .8em; background: var(--accent-soft);
     border-left: 5px solid var(--accent); border-radius: 0 8px 8px 0; line-height: 1.5; }
h3 { font-size: 1.13em; margin: 1.9em 0 .5em; color: #21384a; }
h4 { font-size: 1.04em; margin: 1.5em 0 .4em; }
a { color: var(--accent); text-decoration-thickness: 1px; text-underline-offset: 3px; }
blockquote { margin: 1.2em 0; padding: .85em 1.15em; background: #fffaf0; border-left: 4px solid #e0a838;
  border-radius: 0 8px 8px 0; color: #4b4436; }
blockquote p { margin: .3em 0; }
blockquote h3, blockquote h4 { margin-top: .4em; }
code { font-family: "Cascadia Code", Consolas, "Courier New", monospace; font-size: .88em;
  background: var(--code-bg); padding: .12em .4em; border-radius: 5px; color: #0b5566; }
.formula { margin: 1em 0; padding: .65em 1em; background: #fff; border: 1px solid var(--border);
  border-radius: 9px; text-align: center; font-family: "Cambria Math", Georgia, "Times New Roman", serif;
  font-size: 1.14em; line-height: 1.6; color: #16384a; overflow-x: auto; }
.math { font-family: "Cambria Math", Georgia, "Times New Roman", serif; }
.frac { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center;
  line-height: 1.1; margin: 0 .18em; }
.frac span:first-child { border-bottom: 1px solid currentColor; padding: 0 .22em .12em; }
.frac span:last-child { padding: .12em .22em 0; }
sub, sup { font-size: .7em; }
pre { position: relative; background: #1d2733; color: #dbe6ee; padding: 17px 20px; border-radius: 10px;
  overflow-x: auto; line-height: 1.65; font-size: .87em; margin: 1.3em 0; }
pre code { background: none; padding: 0; color: inherit; font-size: 1em; }
pre[data-lang]::before { content: attr(data-lang); position: absolute; top: 5px; right: 12px; font-size: 11px;
  color: #8fa6b8; letter-spacing: .08em; text-transform: uppercase; }
.copy-btn { position: absolute; top: 7px; right: 58px; font-family: inherit; font-size: 12px; padding: 3px 9px;
  border-radius: 6px; border: 1px solid rgba(255,255,255,.2); background: rgba(255,255,255,.07);
  color: #d5dae3; cursor: pointer; opacity: .75; transition: .15s; }
.copy-btn:hover { opacity: 1; background: rgba(255,255,255,.16); color: #fff; }
.copy-btn.copied { background: var(--good); border-color: var(--good); color: #fff; opacity: 1; }
table { border-collapse: collapse; width: 100%; margin: 1.2em 0; font-size: .94em; background: #fff;
  border-radius: 10px; overflow: hidden; box-shadow: 0 1px 3px rgba(20,40,60,.04); }
th, td { border: 1px solid var(--border); padding: .55em .8em; text-align: left; vertical-align: top; }
th { background: var(--accent-soft); color: #164e63; font-weight: 600; }
tr:nth-child(even) td { background: #fafbfc; }
ul, ol { padding-left: 1.5em; margin: .7em 0; }
li { margin: .3em 0; }
li.task-item { list-style: none; margin-left: -1.2em; padding: .3em .6em; border-radius: 7px; transition: background .15s; }
li.task-item:hover { background: #eef4f6; }
li.task-item.done { background: #e8f5f2; color: #35685d; }
li input[type="checkbox"] { margin-right: .55em; transform: scale(1.18); cursor: pointer; accent-color: var(--good); vertical-align: middle; }
.check-progress { display: flex; align-items: center; gap: 12px; padding: .55em .95em; margin: .9em 0 .6em;
  background: #fff; border: 1px solid var(--border); border-radius: 9px; font-size: .88em; color: var(--muted); }
.check-bar-wrap { flex: 1; height: 8px; background: #e9eef2; border-radius: 99px; overflow: hidden; min-width: 60px; }
.check-bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, var(--accent), var(--good)); border-radius: 99px; transition: width .25s ease; }
hr { border: none; border-top: 1px dashed #cfd8e2; margin: 2.5em 0; }
em { color: var(--muted); }
strong { color: #152436; }
img { max-width: 100%; border-radius: 10px; }
figure { margin: 1.6em 0; text-align: center; }
figure img { border: 1px solid var(--border); box-shadow: 0 2px 10px rgba(20,40,60,.05); }
figcaption { font-size: .87em; color: var(--muted); margin-top: .5em; }
.widget-missing { border: 1px dashed var(--bad); padding: 1em; color: var(--bad); border-radius: 8px; }
/* 导航 */
.top-nav { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  padding: .6em .95em; margin-bottom: 1.5em; background: #fff; border: 1px solid var(--border);
  border-radius: 11px; font-size: .88em; box-shadow: 0 1px 5px rgba(20,40,60,.04); }
.top-nav a { text-decoration: none; font-weight: 600; color: var(--accent); }
.top-nav a:hover { text-decoration: underline; }
.top-nav .meta-pill { color: var(--muted); }
.top-nav .quick-jump { display: flex; gap: 8px; align-items: center; }
.top-nav .quick-jump a { padding: .2em .7em; border: 1px solid var(--border); border-radius: 7px;
  background: var(--bg); color: var(--fg); font-weight: 500; }
.top-nav .quick-jump a:hover { border-color: var(--accent); color: var(--accent); text-decoration: none; }
.pager { display: grid; grid-template-columns: 1fr auto 1fr; gap: 12px; align-items: stretch;
  margin-top: 3em; padding-top: 1.6em; border-top: 2px solid var(--border); }
.pager a, .pager .pager-empty { display: flex; flex-direction: column; justify-content: center;
  padding: .85em 1.1em; border-radius: 10px; border: 1px solid var(--border);
  background: #fff; text-decoration: none; color: var(--fg); transition: .15s; }
.pager a:hover { border-color: var(--accent); background: var(--accent-soft); transform: translateY(-2px); }
.pager .pager-empty { background: transparent; border-style: dashed; color: var(--muted); font-size: .88em; align-items: center; }
.pager .dir { font-size: .8em; color: var(--muted); margin-bottom: .2em; }
.pager .ttl { font-weight: 600; color: var(--accent); font-size: .95em; line-height: 1.4; }
.pager .next { text-align: right; }
.pager .home-btn { align-items: center; font-weight: 600; color: var(--accent); font-size: .9em; white-space: nowrap; }
/* 交互组件外壳 */
.wgt { margin: 1.8em 0; border: 1px solid var(--border); border-radius: 13px;
  background: #fff; overflow: hidden; box-shadow: 0 3px 14px rgba(20,40,60,.06); }
.wgt-head { padding: .65em 1em; background: linear-gradient(90deg, var(--accent-soft), #f4fafc);
  border-bottom: 1px solid var(--border); font-size: .92em; font-weight: 600; color: #164e63;
  display: flex; justify-content: space-between; align-items: center; gap: .5em; flex-wrap: wrap; }
.wgt-head .wgt-badge { font-weight: 400; font-size: .82em; color: var(--muted); }
.wgt-body { padding: 1.1em 1.1em .9em; }
.wgt-hint { font-size: .84em; color: var(--muted); margin-top: .8em; line-height: 1.65; }
/* 权威引用 */
.ref-block { margin: 2.2em 0 .4em; padding: 1em 1.15em; background: #f8fafc; border: 1px solid var(--border);
  border-left: 5px solid var(--good); border-radius: 0 10px 10px 0; }
.ref-block h2 { margin: 0 0 .5em; font-size: 1.16em; background: transparent; padding: 0; border: none; color: #164e63; }
.ref-block .ref-intro { font-size: .85em; color: var(--muted); margin: 0 0 .7em; }
.ref-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 9px; }
.ref-card { display: block; background: #fff; border: 1px solid var(--border); border-radius: 9px;
  padding: .65em .8em; text-decoration: none; color: var(--fg); font-size: .84em; line-height: 1.55; transition: .15s; }
.ref-card:hover { border-color: var(--good); background: #f2faf8; transform: translateY(-2px); }
.ref-card b { display: block; color: #0f766e; margin-bottom: .15em; }
.ref-card .ref-org { font-size: .78em; color: var(--muted); letter-spacing: .02em; }
.ref-card .ref-use { color: #52667a; margin-top: .3em; }
.ref-foot { font-size: .8em; color: var(--muted); margin: .8em 0 0; }
.ref-foot a { color: var(--accent); }
.wgt button { font-family: inherit; font-size: .9em; padding: .42em .95em; border-radius: 8px;
  border: 1px solid var(--border); background: #fff; cursor: pointer; transition: .15s; }
.wgt button:hover { border-color: var(--accent); color: var(--accent); }
.wgt button.active { background: var(--accent); border-color: var(--accent); color: #fff; }
/* 随堂测验 */
.quiz { margin: 1.5em 0; border: 1px solid #d8e6be; border-left: 5px solid #65a30d; border-radius: 10px;
  background: #fbfdf7; padding: .9em 1.1em; }
.quiz-q { font-weight: 600; line-height: 1.6; }
.quiz-tag { display: inline-block; font-size: .72em; font-weight: 600; color: #fff; background: #65a30d;
  border-radius: 5px; padding: .05em .5em; margin-right: .6em; vertical-align: .1em; }
.quiz-opts { display: flex; flex-direction: column; gap: 6px; margin: .7em 0; }
.quiz-opt { font-family: inherit; font-size: .93em; text-align: left; padding: .4em .7em; border-radius: 7px;
  border: 1px solid var(--border); background: #fff; cursor: pointer; transition: .15s; }
.quiz-opt:hover { border-color: #65a30d; }
.quiz-opt b { color: #4d7c0f; margin-right: .5em; }
.quiz-opt.right { background: #e9f6e5; border-color: #65a30d; font-weight: 600; }
.quiz-opt.wrong { background: #fdecec; border-color: var(--bad); color: var(--bad); }
.quiz-exp { display: none; font-size: .88em; color: #4b5d3a; border-top: 1px dashed #d8e6be; padding-top: .55em; margin-top: .5em; }
.quiz.answered .quiz-exp { display: block; }
@media (max-width: 640px) {
  .wrap { padding: 18px 15px 64px; }
  body { font-size: 15.5px; }
  .pager { grid-template-columns: 1fr; }
  .pager .next { text-align: left; }
  h1 { font-size: 1.6em; }
}
`;

function buildFaviconIco() {
  const S = 32;
  const rgba = Buffer.alloc(S * S * 4);
  const put = (x, y, c, a = 255) => {
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = (y * S + x) * 4;
    rgba[i] = c[0]; rgba[i + 1] = c[1]; rgba[i + 2] = c[2]; rgba[i + 3] = a;
  };
  const BG = [14, 116, 144], WIRE = [224, 242, 245], PAD = [245, 158, 11];
  const R = 7;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const cx = x < R ? R - 0.5 : x > S - 1 - R ? x - (S - 1 - R) : 0;
    const cy = y < R ? R - 0.5 : y > S - 1 - R ? y - (S - 1 - R) : 0;
    if (!(cx && cy && cx * cx + cy * cy > R * R)) put(x, y, BG);
  }
  for (let x = 5; x <= 26; x++) put(x, 16, WIRE);
  for (let y = 8; y <= 24; y++) put(16, y, WIRE);
  for (let x = 10; x <= 14; x++) for (let y = 10; y <= 13; y++) put(x, y, PAD);
  for (let x = 18; x <= 22; x++) for (let y = 19; y <= 22; y++) put(x, y, PAD);
  const xor = Buffer.alloc(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const src = ((S - 1 - y) * S + x) * 4, dst = (y * S + x) * 4;
    xor[dst] = rgba[src + 2]; xor[dst + 1] = rgba[src + 1];
    xor[dst + 2] = rgba[src]; xor[dst + 3] = rgba[src + 3];
  }
  const mask = Buffer.alloc(((S + 31) >> 5) * 4 * S);
  const info = Buffer.alloc(40);
  info.writeUInt32LE(40, 0); info.writeInt32LE(S, 4); info.writeInt32LE(S * 2, 8);
  info.writeUInt16LE(1, 12); info.writeUInt16LE(32, 14); info.writeUInt32LE(0, 16);
  info.writeUInt32LE(xor.length, 20);
  const dir = Buffer.alloc(22);
  dir.writeUInt16LE(1, 2); dir.writeUInt16LE(1, 4);
  dir[6] = S; dir[7] = S; dir.writeUInt16LE(1, 10); dir.writeUInt16LE(32, 12);
  dir.writeUInt32LE(40 + xor.length + mask.length, 14); dir.writeUInt32LE(22, 18);
  return Buffer.concat([dir, info, xor, mask]);
}

function extractMeta(md, filename) {
  const num = parseInt(filename, 10);
  const key = String(num).padStart(2, '0');
  const titleMatch = md.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : filename.replace(/\.md$/, '');
  const shortTitle = title.replace(/^第\s*\d+\s*课[：:]\s*/, '');
  const metaLine = md.match(/^>\s*\*\*(阶段[^*]+)\*\*\s*｜\s*难度：([^｜\n]+?)(?:\s*｜\s*预计用时：([^\n]+))?$/m);
  const stageText = metaLine ? metaLine[1].trim() : '';
  const stars = metaLine ? (metaLine[2].match(/[★☆]+/) || [metaLine[2].trim()])[0] : '';
  const durationRaw = metaLine && metaLine[3] ? metaLine[3].trim() : '';
  const durationShort = durationRaw.replace(/（.*$/, '').trim();
  const totalChecks = (md.match(/^- \[[ xX]\] /gm) || []).length;
  const hero = (md.match(/!\[[^\]]*\]\((assets\/[^)]+)\)/) || [])[1] || 'assets/cover.svg';
  return { num, key, title, shortTitle, stageText, stars, durationShort, totalChecks, hero };
}

function enhancementScript(lessonKey) {
  return `<script>
(function () {
  var SK = 'circuit_tutorial_progress_v1';
  var LK = ${JSON.stringify(lessonKey)};
  function load() { try { return JSON.parse(localStorage.getItem(SK) || '{}') || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(SK, JSON.stringify(d)); } catch (e) {} }

  document.querySelectorAll('pre').forEach(function (pre) {
    if (pre.closest('.wgt')) return;
    var code = pre.querySelector('code');
    if (!code) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'copy-btn'; btn.textContent = '复制代码';
    btn.addEventListener('click', function () {
      var txt = code.innerText || code.textContent || '';
      function ok() { btn.textContent = '✓ 已复制'; btn.classList.add('copied');
        setTimeout(function () { btn.textContent = '复制代码'; btn.classList.remove('copied'); }, 1500); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
      function fb() { var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed';
        ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); ok(); } catch (e) {} document.body.removeChild(ta); }
    });
    pre.appendChild(btn);
  });

  document.querySelectorAll('.quiz').forEach(function (q) {
    var ans = parseInt(q.getAttribute('data-answer'), 10) || 0;
    q.querySelectorAll('.quiz-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (q.classList.contains('answered')) return;
        q.classList.add('answered');
        q.querySelectorAll('.quiz-opt').forEach(function (x, i) {
          if (i === ans) x.classList.add('right');
          else if (i === parseInt(b.getAttribute('data-i'), 10)) x.classList.add('wrong');
        });
      });
    });
  });

  var boxes = Array.prototype.slice.call(document.querySelectorAll('input.task-cb'));
  if (!boxes.length) return;
  var store = load(), saved = store[LK];
  var firstUl = boxes[0].closest('ul'), bar = null, cnt = null;
  if (firstUl && firstUl.parentNode) {
    var wrap = document.createElement('div');
    wrap.className = 'check-progress';
    wrap.innerHTML = '<span>本课验收进度</span><div class="check-bar-wrap"><div class="check-bar-fill"></div></div><strong></strong>';
    firstUl.parentNode.insertBefore(wrap, firstUl);
    bar = wrap.querySelector('.check-bar-fill'); cnt = wrap.querySelector('strong');
  }
  function refresh() {
    var checked = [];
    boxes.forEach(function (cb, i) {
      var li = cb.closest('li.task-item');
      if (cb.checked) { checked.push(i); if (li) li.classList.add('done'); }
      else if (li) li.classList.remove('done');
    });
    if (bar && cnt) {
      var pct = Math.round(checked.length / boxes.length * 100);
      bar.style.width = pct + '%';
      cnt.textContent = checked.length + ' / ' + boxes.length + (checked.length === boxes.length ? ' · 已通关' : '');
    }
    var cur = load(); cur[LK] = { checked: checked, total: boxes.length }; save(cur);
  }
  var init = Array.isArray(saved) ? saved : (saved && Array.isArray(saved.checked) ? saved.checked : []);
  boxes.forEach(function (cb, i) {
    if (init.indexOf(i) !== -1) cb.checked = true;
    cb.addEventListener('change', refresh);
    var li = cb.closest('li.task-item');
    if (li) li.addEventListener('click', function (e) {
      if (e.target === cb || e.target.tagName === 'A' || e.target.tagName === 'CODE') return;
      cb.checked = !cb.checked; refresh();
    });
  });
  refresh();
})();
</script>`;
}

function citationCards(items) {
  return items.map((r) => `<a class="ref-card" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
  <span class="ref-org">${escapeHtml(r.org)}</span><b>${escapeHtml(r.title)}</b>
  <span class="ref-use">${escapeHtml(r.use)}</span></a>`).join('');
}

function lessonRefs(key) {
  const items = REFERENCES.lessons[key] || [];
  if (!items.length) return '';
  return `<section class="ref-block">
<h2>📚 权威参考</h2>
<p class="ref-intro">以下来源用于核对本课的公式与数值，链接在新标签页打开（需联网）。</p>
<div class="ref-grid">${citationCards(items)}</div>
<p class="ref-foot">完整清单与校验说明见 <a href="references.html">《权威参考与校验说明》</a>。</p>
</section>`;
}

function render() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(WIDGETS_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'favicon.ico'), buildFaviconIco());
  if (fs.existsSync(ASSETS_DIR)) fs.cpSync(ASSETS_DIR, path.join(OUT_DIR, 'assets'), { recursive: true });

  const files = fs.readdirSync(LESSONS_DIR).filter((f) => f.endsWith('.md')).sort();
  const pages = files.map((f) => {
    const md = fs.readFileSync(path.join(LESSONS_DIR, f), 'utf8');
    const outName = f.replace(/\.md$/, '.html');
    return { ...extractMeta(md, f), file: f, outName, md };
  });

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const prev = i > 0 ? pages[i - 1] : null;
    const next = i < pages.length - 1 ? pages[i + 1] : null;
    const topNav = `<nav class="top-nav">
  <span><a href="index.html">← 课程总目录</a> · <a href="references.html">📚 权威参考</a></span>
  <span class="meta-pill">${escapeHtml(p.stageText || '电路从零到专家')} · 第 ${p.num} / ${pages.length} 课</span>
  <span class="quick-jump">${prev ? `<a href="${encodeURI(prev.outName)}">‹ 上一课</a>` : ''}${next ? `<a href="${encodeURI(next.outName)}">下一课 ›</a>` : ''}</span>
</nav>`;
    const pager = `<nav class="pager">
  ${prev ? `<a href="${encodeURI(prev.outName)}"><span class="dir">← 上一课</span><span class="ttl">第 ${prev.num} 课：${escapeHtml(prev.shortTitle)}</span></a>` : '<div class="pager-empty">已经是第一课啦</div>'}
  <a class="home-btn" href="index.html">课程总目录</a>
  ${next ? `<a class="next" href="${encodeURI(next.outName)}"><span class="dir">下一课 →</span><span class="ttl">第 ${next.num} 课：${escapeHtml(next.shortTitle)}</span></a>` : `<div class="pager-empty">🎓 恭喜完成全部 ${pages.length} 课</div>`}
</nav>`;
    const page = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(p.title)} · 电路从零到专家</title>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="alternate icon" href="favicon.ico" sizes="32x32">
<style>${CSS}</style>
</head>
<body><div class="wrap">
${topNav}
${markdown(p.md)}
${lessonRefs(p.key)}
${pager}
</div>${enhancementScript(p.key)}
</body></html>`;
    fs.writeFileSync(path.join(OUT_DIR, p.outName), page, 'utf8');
    console.log('rendered:', p.outName);
  }

  const covered = new Set();
  const stageSections = STAGES.map((s) => {
    const list = pages.filter((p) => p.num >= s.range[0] && p.num <= s.range[1]);
    list.forEach((p) => covered.add(p.num));
    if (!list.length) return '';
    const items = list.map((p) => `
      <a class="lesson-card" href="${encodeURI(p.outName)}" data-lesson-key="${p.key}" data-total-checks="${p.totalChecks}">
        <div class="lc-num">L${p.key}</div>
        <div class="lc-main"><div class="lc-title">${escapeHtml(p.shortTitle)}</div>
        <div class="lc-meta">难度 ${escapeHtml(p.stars)}${p.durationShort ? ' · ' + escapeHtml(p.durationShort) : ''}</div></div>
        <div class="lc-status" id="st-${p.key}">0 / ${p.totalChecks}</div>
      </a>`).join('');
    return `<section class="stage-block" style="--stage:${s.color}">
      <div class="stage-head"><h2>${escapeHtml(s.name)}</h2><p>${escapeHtml(s.desc)}</p></div>
      <div class="lesson-list">${items}</div></section>`;
  }).join('\n');
  const extras = pages.filter((p) => !covered.has(p.num));
  const extraHtml = extras.length ? `<section class="stage-block" style="--stage:#475569">
      <div class="stage-head"><h2>扩展专题</h2><p>主线之外的补充内容。</p></div>
      <div class="lesson-list">${extras.map((p) => `<a class="lesson-card" href="${p.outName}" data-lesson-key="${p.key}" data-total-checks="${p.totalChecks}"><div class="lc-num">L${p.key}</div><div class="lc-main"><div class="lc-title">${escapeHtml(p.shortTitle)}</div></div><div class="lc-status" id="st-${p.key}">0 / ${p.totalChecks}</div></a>`).join('')}</div></section>` : '';
  const totalChecks = pages.reduce((a, p) => a + p.totalChecks, 0);

  const index = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>电路从零到专家 · ${pages.length} 课交互式电路学堂</title>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="alternate icon" href="favicon.ico" sizes="32x32">
<style>${CSS}
.hero { width: 100%; border-radius: 14px; display: block; box-shadow: 0 6px 24px rgba(15,60,80,.14); }
.hero-sub { color: var(--muted); margin: .2em 0 1.6em; font-size: 1em; }
.highlights { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; margin: 1.4em 0; }
.hl-card { background: #fff; border: 1px solid var(--border); border-radius: 11px; padding: .8em 1em; font-size: .88em; line-height: 1.6; }
.hl-card b { display: block; color: var(--accent); font-size: 1.02em; margin-bottom: .2em; }
.overall { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 1em 1.2em; margin: 1.6em 0 2.2em; box-shadow: 0 2px 10px rgba(20,40,60,.04); }
.op-top { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; font-size: .92em; margin-bottom: .6em; }
.op-reset { font-family: inherit; font-size: .8em; color: var(--muted); background: transparent; border: 1px solid var(--border); border-radius: 7px; padding: 3px 9px; cursor: pointer; }
.op-reset:hover { color: var(--bad); border-color: #f1b8c4; }
.stage-block { margin-top: 2.4em; }
.stage-head h2 { border-left-color: var(--stage); background: #fff; color: #1b2b3a; }
.stage-head h2::before { content: ""; display: inline-block; width: 9px; height: 9px; border-radius: 3px; background: var(--stage); margin-right: .45em; vertical-align: .12em; }
.stage-head p { margin: 0 0 .9em .2em; color: var(--muted); font-size: .92em; }
.lesson-list { display: flex; flex-direction: column; gap: 8px; }
.lesson-card { display: flex; align-items: center; gap: 14px; padding: .8em 1.05em; background: #fff;
  border: 1px solid var(--border); border-radius: 10px; text-decoration: none; color: var(--fg); transition: .15s; }
.lesson-card:hover { border-color: var(--stage); background: #fbfdfe; transform: translateX(3px); box-shadow: 0 3px 10px rgba(20,40,60,.06); }
.lc-num { font-family: "Cascadia Code", Consolas, monospace; font-weight: 700; font-size: .95em; color: #fff;
  background: var(--stage); border-radius: 8px; padding: .35em .65em; min-width: 50px; text-align: center; }
.lc-main { flex: 1; min-width: 0; }
.lc-title { font-weight: 600; font-size: 1.02em; line-height: 1.4; }
.lc-meta { font-size: .82em; color: var(--muted); margin-top: .1em; }
.lc-status { font-size: .82em; padding: .25em .7em; border-radius: 99px; white-space: nowrap; background: #f1f4f7; color: var(--muted); font-weight: 500; }
.lc-status.partial { background: #fff3d6; color: #9a6b00; }
.lc-status.done { background: var(--good); color: #fff; }
.footer-note { text-align: center; color: var(--muted); font-size: .88em; margin-top: 3em; }
</style>
</head>
<body><div class="wrap">
<img class="hero" src="assets/cover.svg" alt="电路从零到专家 · 交互式电路学堂">
<h1>电路从零到专家 · 交互式电路学堂</h1>
<p class="hero-sub">${pages.length} 课循序渐进 · ${pages.length} 个可拖可点的交互实验 · 每张图都会动 · 双击本页即可离线学习<br><a href="references.html">📚 权威参考与校验说明：每个公式都追到出处</a></p>
<div class="highlights">
  <div class="hl-card"><b>先动手，再讲道理</b>每课都有能拖滑块、能按开关的实验台；数值由真实公式实时算出，不是截图。</div>
  <div class="hl-card"><b>一张图讲清一个概念</b>手绘 SVG 原理图与波形图，放大不糊；配随堂测验，当场检验理解。</div>
  <div class="hl-card"><b>螺旋式埋伏笔</b>第 2 课的「为什么 LED 要串电阻」，到第 8 课的二极管伏安曲线才彻底破案。</div>
</div>
<div class="overall">
  <div class="op-top"><strong id="op-summary">学习进度：已通关 0 / ${pages.length} 课</strong>
  <button type="button" class="op-reset" id="op-reset">重置进度</button></div>
  <div class="check-bar-wrap"><div class="check-bar-fill" id="op-bar"></div></div>
</div>
${stageSections}
${extraHtml}
<p class="footer-note">从第一根导线，到第一块自己设计的电路板。</p>
</div>
<script>
(function () {
  var SK = 'circuit_tutorial_progress_v1', TOTAL = ${pages.length};
  function load() { try { return JSON.parse(localStorage.getItem(SK) || '{}') || {}; } catch (e) { return {}; } }
  function paint() {
    var s = load(), done = 0, checks = 0;
    document.querySelectorAll('.lesson-card').forEach(function (card) {
      var key = card.getAttribute('data-lesson-key');
      var total = parseInt(card.getAttribute('data-total-checks'), 10) || 0;
      var e = s[key], n = Array.isArray(e) ? e.length : (e && Array.isArray(e.checked) ? e.checked.length : 0);
      if (n > total) n = total;
      checks += n;
      var badge = document.getElementById('st-' + key);
      if (total && n === total) { done++; if (badge) { badge.textContent = '✓ 已通关'; badge.className = 'lc-status done'; } }
      else if (n > 0) { if (badge) { badge.textContent = n + ' / ' + total; badge.className = 'lc-status partial'; } }
      else if (badge) { badge.textContent = '0 / ' + total; badge.className = 'lc-status'; }
    });
    var sum = document.getElementById('op-summary'), bar = document.getElementById('op-bar');
    if (sum) sum.textContent = '学习进度：已通关 ' + done + ' / ' + TOTAL + ' 课（验收项 ' + checks + ' / ${totalChecks}）';
    if (bar) bar.style.width = Math.round(checks / Math.max(${totalChecks}, 1) * 100) + '%';
  }
  var btn = document.getElementById('op-reset');
  if (btn) btn.addEventListener('click', function () {
    if (!confirm('确定清空全部课程的验收打勾记录？')) return;
    try { localStorage.removeItem(SK); } catch (e) {} paint();
  });
  paint(); window.addEventListener('pageshow', paint);
})();
</script>
</body></html>`;
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), index, 'utf8');
  console.log('rendered: index.html');

  const refMd = fs.readFileSync(path.join(ROOT, 'references.md'), 'utf8');
  const refHtml = markdown(refMd).replace('<p>{{resources}}</p>',
    `<h2>全站通用资源</h2><p class="ref-intro">这些资料被多课共同引用，也是本教程的校验基线。</p>
     <div class="ref-grid">${citationCards(REFERENCES.global)}</div>
     <h2>逐课引用索引</h2><p class="ref-intro">每课的页尾都有对应卡片，这里按课号汇总便于查找。</p>
     <div class="ref-grid">${pages.map((p) => `<a class="ref-card" href="${encodeURI(p.outName)}"><span class="ref-org">第 ${p.num} 课</span><b>${escapeHtml(p.shortTitle)}</b><span class="ref-use">${(REFERENCES.lessons[p.key] || []).length} 条来源 →</span></a>`).join('')}</div>`);
  const refPage = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>权威参考与校验说明 · 电路从零到专家</title>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<style>${CSS}</style>
</head>
<body><div class="wrap">
<nav class="top-nav"><span><a href="index.html">← 课程总目录</a></span><span class="meta-pill">校验日期 ${escapeHtml(REFERENCES.verified)}</span></nav>
${refHtml}
</div></body></html>`;
  fs.writeFileSync(path.join(OUT_DIR, 'references.html'), refPage, 'utf8');
  console.log('rendered: references.html');
  console.log(`完成：${pages.length} 课 · ${STAGES.length} 个阶段 · ${fs.readdirSync(WIDGETS_DIR).filter((f) => f.endsWith('.html')).length} 个交互组件`);
}

render();
