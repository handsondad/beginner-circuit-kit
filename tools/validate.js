// 全量校验：课程 / 页面 / 组件 / 插画 / 链接 / 脚本语法
// 用法: node tools/validate.js （或 npm run validate）
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const LESSONS_DIR = path.join(ROOT, 'lessons');
const WIDGETS_DIR = path.join(ROOT, 'widgets');
const ASSETS_DIR = path.join(ROOT, 'assets');
const SITE_DIR = path.join(ROOT, 'site');

let errors = 0, warnings = 0;
const fail = (m) => { console.error('❌ [ERROR]', m); errors++; };
const warn = (m) => { console.warn('⚠️  [WARN]', m); warnings++; };

if (!fs.existsSync(SITE_DIR)) { fail('site/ 不存在，请先执行 node tools/render.js'); process.exit(1); }

const lessonFiles = fs.readdirSync(LESSONS_DIR).filter((f) => f.endsWith('.md')).sort();
const siteHtmlFiles = fs.readdirSync(SITE_DIR).filter((f) => f.endsWith('.html')).sort();
const widgetFiles = fs.readdirSync(WIDGETS_DIR).filter((f) => f.endsWith('.html')).sort();
const widgetNames = new Set(widgetFiles.map((f) => f.replace(/\.html$/, '')));

if (!lessonFiles.length) fail('lessons/ 下没有课程文件');
for (const lf of lessonFiles) {
  const out = lf.replace(/\.md$/, '.html');
  if (!siteHtmlFiles.includes(out)) fail(`lessons/${lf} 未生成 site/${out}`);
  const md = fs.readFileSync(path.join(LESSONS_DIR, lf), 'utf8');
  if (!/^#\s+第\s*\d+\s*课[：:]/m.test(md)) warn(`lessons/${lf}: 一级标题建议用「# 第 N 课：...」`);
  if (!/^>\s*\*\*阶段[^*]+\*\*\s*｜\s*难度：/m.test(md)) warn(`lessons/${lf}: 缺少阶段／难度元信息行`);
  if (!/^- \[[ xX]\]\s+/m.test(md)) fail(`lessons/${lf}: 缺少验收 Checklist 条目`);
  const widgetRefs = [...md.matchAll(/\{\{widget:[\w-]+\}\}/g)];
  if (widgetRefs.length < 2) fail(`lessons/${lf}: 厚课需 ≥2 个交互组件，实为 ${widgetRefs.length}`);
  const imgRefs = [...md.matchAll(/!\[[^\]]*\]\(assets\/[^)]+\)/g)];
  if (imgRefs.length < 2) fail(`lessons/${lf}: 厚课需 ≥2 张 SVG（头图+中插），实为 ${imgRefs.length}`);
  const quizRefs = [...md.matchAll(/\{\{quiz\|/g)];
  if (quizRefs.length < 2) fail(`lessons/${lf}: 厚课需 ≥2 道随堂测验，实为 ${quizRefs.length}`);
  if (!/##\s*课后挑战/.test(md)) fail(`lessons/${lf}: 缺少「## 课后挑战」小节`);
  if (/\{\s*\/\*[^*]*原样放这里/.test(md)) fail(`lessons/${lf}: 存在未补全的占位代码`);
  const refs = [...md.matchAll(/\{\{widget:([\w-]+)\}\}/g)].map((m) => m[1]);
  for (const r of refs) if (!widgetNames.has(r)) fail(`lessons/${lf}: 引用了不存在的组件 ${r}`);
  const imgs = [...md.matchAll(/!\[[^\]]*\]\((assets\/[^)]+)\)/g)].map((m) => m[1]);
  for (const im of imgs) if (!fs.existsSync(path.join(ROOT, im))) fail(`lessons/${lf}: 插画不存在 ${im}`);
  const quizzes = [...md.matchAll(/^\{\{quiz\|(.+)\}\}$/gm)];
  for (const q of quizzes) {
    const parts = q[1].split('|').map((s) => s.trim());
    if (parts.length !== 6) fail(`lessons/${lf}: quiz 字段数应为 6（题干|选项A|选项B|选项C|答案序号|解析），实为 ${parts.length}`);
    else if (!/^[012]$/.test(parts[4])) fail(`lessons/${lf}: quiz 答案序号须为 0/1/2`);
  }
}

if (!siteHtmlFiles.includes('index.html')) fail('缺少 site/index.html');
if (!siteHtmlFiles.includes('references.html')) fail('缺少 site/references.html（权威参考页）');
const REFS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'references.json'), 'utf8'));
const indexHtml = fs.existsSync(path.join(SITE_DIR, 'index.html')) ? fs.readFileSync(path.join(SITE_DIR, 'index.html'), 'utf8') : '';
for (const lf of lessonFiles) {
  const out = lf.replace(/\.md$/, '.html');
  if (!indexHtml.includes(encodeURI(out)) && !indexHtml.includes(out)) fail(`site/index.html 未收录课程链接 ${out}`);
  const key = path.basename(lf, '.md').slice(0, 2);
  if (!(REFS.lessons[key] || []).length) fail(`data/references.json 缺少第 ${key} 课的引用`);
  const page = fs.readFileSync(path.join(SITE_DIR, out), 'utf8');
  if (!page.includes('class="ref-block"')) fail(`site/${out}: 缺少页尾权威参考区块`);
}
for (const [key, list] of Object.entries(REFS.lessons)) {
  for (const r of list) if (!r.title || !r.url || !r.use) fail(`data/references.json: 第 ${key} 课有引用缺少 title/url/use`);
}
if (!indexHtml.includes('references.html')) fail('site/index.html 未链接权威参考页');

for (const hf of siteHtmlFiles) {
  const html = fs.readFileSync(path.join(SITE_DIR, hf), 'utf8');
  if (html.includes('<div class="widget-missing">')) fail(`site/${hf}: 存在缺失组件标记`);
  if (/\{\{widget:/.test(html)) fail(`site/${hf}: 未替换的 {{widget:...}}`);
  if (/\{\{quiz\|/.test(html)) fail(`site/${hf}: 未替换的 {{quiz|...}}`);
  if (!['index.html', 'references.html'].includes(hf) && !html.includes('class="task-cb"')) fail(`site/${hf}: 缺少可交互验收复选框`);
  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let m, n = 0;
  while ((m = scriptRe.exec(html)) !== null) {
    n++;
    try { new vm.Script(m[1], { filename: `site/${hf}#script${n}` }); }
    catch (e) { fail(`site/${hf}#script${n} JS 语法错误: ${e.message}`); }
  }
  const linkRe = /\b(?:href|src)="([^"#?]+)"/gi;
  while ((m = linkRe.exec(html)) !== null) {
    const raw = m[1];
    if (/^(?:https?:|mailto:|javascript:|data:)/i.test(raw) || raw.startsWith('/')) continue;
    if (!fs.existsSync(path.join(SITE_DIR, decodeURI(raw)))) fail(`site/${hf}: 本地资源不存在 "${raw}"`);
  }
  const stripped = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<pre[\s\S]*?<\/pre>/gi, '').replace(/<code[\s\S]*?<\/code>/gi, 'CODE');
  for (const [label, re] of [['未渲染粗体 **', /\*\*/], ['未渲染反引号 `', /`/], ['未渲染链接 []()', /\[[^\]]+\]\([^)]+\)/]]) {
    if (re.test(stripped)) {
      const sample = stripped.split('\n').find((l) => re.test(l)) || '';
      fail(`site/${hf}: ${label} 残留 -> ${sample.trim().slice(0, 90)}`);
    }
  }
}

for (const wf of widgetFiles) {
  const whtml = fs.readFileSync(path.join(WIDGETS_DIR, wf), 'utf8');
  if (!/dataset\.bound/.test(whtml)) warn(`widgets/${wf}: 建议添加 dataset.bound 幂等绑定保护`);
  const ids = new Set();
  let m;
  const idRe = /\bid="([^"]+)"/g;
  while ((m = idRe.exec(whtml)) !== null) ids.add(m[1]);
  const getRe = /getElementById\(\s*['"]([^'"]+)['"]\s*\)/g;
  while ((m = getRe.exec(whtml)) !== null) {
    if (!ids.has(m[1])) fail(`widgets/${wf}: getElementById('${m[1]}') 找不到对应 id`);
  }
  if (!/^<div class="wgt/.test(whtml.replace(/^<!--[\s\S]*?-->\s*/, '').trim())) warn(`widgets/${wf}: 建议以 <div class="wgt ..."> 开头`);
}

for (const dir of [ASSETS_DIR, path.join(SITE_DIR, 'assets')]) {
  if (!fs.existsSync(dir)) continue;
  for (const sf of fs.readdirSync(dir).filter((f) => f.endsWith('.svg')).sort()) {
    const svg = fs.readFileSync(path.join(dir, sf), 'utf8').trim();
    if (!svg.startsWith('<svg') && !svg.startsWith('<?xml')) fail(`${dir}/${sf}: 未以 <svg 开头`);
    if (!svg.endsWith('</svg>')) fail(`${dir}/${sf}: 未以 </svg> 结尾`);
    const clean = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/<\?[\s\S]*?\?>/g, '');
    const tagRe = /<\/?([a-zA-Z][\w:-]*)[^>]*?(\/?)>/g;
    const stack = [];
    let tm;
    while ((tm = tagRe.exec(clean)) !== null) {
      const name = tm[1], selfClose = tm[2] === '/';
      if (tm[0].startsWith('</')) {
        const top = stack.pop();
        if (top !== name) { fail(`${dir}/${sf}: 标签不匹配 </${name}>，期望 </${top}>`); break; }
      } else if (!selfClose) stack.push(name);
    }
    if (stack.length) fail(`${dir}/${sf}: 未闭合标签 ${stack.join(', ')}`);
  }
}

if (errors === 0) {
  console.log(`✅ 校验通过：${lessonFiles.length} 课 · ${siteHtmlFiles.length} 页面 · ${widgetFiles.length} 组件 · 0 错误${warnings ? `（${warnings} 条提示）` : ''}`);
} else {
  console.error(`\n❌ 校验失败：${errors} 个错误${warnings ? `、${warnings} 条提示` : ''}`);
  process.exit(1);
}
