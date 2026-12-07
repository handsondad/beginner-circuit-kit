/**
 * Replace generic A/B placeholder widgets with topic-specific formula labs.
 * Run: node tools/_fix_widgets.js
 */
const fs = require('fs');
const path = require('path');
const W = path.join(__dirname, '..', 'widgets');

function shell(id, cls, title, badge, accent, body, style, script) {
  return `<!-- 交互组件：${title} -->
<div class="wgt ${cls}" id="${id}">
  <div class="wgt-head"><span>交互实验：${title}</span><span class="wgt-badge">${badge}</span></div>
  <div class="wgt-body">
${body}
  </div>
</div>
<style>
${style}
@media (max-width:620px){ .${cls} .fx-grid{grid-template-columns:1fr !important;} }
</style>
<script>
(function(){
  var root=document.getElementById('${id}');
  if(!root||root.dataset.bound)return; root.dataset.bound='1';
${script}
})();
</script>
`;
}

const baseStyle = (accent, cls) => `
.${cls} .fx-grid{display:grid;grid-template-columns:1fr 1.1fr;gap:16px;align-items:start}
.${cls} label{display:block;font-size:.9em;margin-bottom:8px}
.${cls} input[type=range]{width:100%;margin-top:3px;accent-color:${accent}}
.${cls} b{color:${accent}}
.${cls} .fx-read{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:8px 0}
.${cls} .fx-read div{background:#fafbfc;border:1px solid #e1e7ee;border-radius:8px;padding:.4em .6em;font-size:.82em}
.${cls} .fx-read span{display:block;color:#66748a}
.${cls} .fx-note{font-size:.86em;border-radius:8px;padding:.5em .7em;line-height:1.5;background:#e8f5f2;color:#0f766e;margin:8px 0}
.${cls} .fx-note.warn{background:#fff4e5;color:#b45309}
.${cls} .fx-note.bad{background:#fdecef;color:#be123c}
.${cls} .fx-bar{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px}
.${cls} svg.fx-svg{display:block;background:#fbfdfe;border:1px solid #e1e7ee;border-radius:8px;width:100%}
.${cls} .fx-formula{background:#f1f7f9;border-radius:8px;padding:.45em .65em;font-family:Consolas,monospace;font-size:.9em;text-align:center;margin-bottom:8px}
`;

const widgets = {};

// ——— Phase 1–2 ———
widgets['open-short.html'] = (() => {
  const id='wg-os', cls='wgt-os', accent='#0e7490';
  const body=`    <div class="fx-bar">
      <button type="button" id="os-norm" class="active">正常回路</button>
      <button type="button" id="os-open">断路</button>
      <button type="button" id="os-short">短路</button>
      <button type="button" id="os-reset">重置</button>
    </div>
    <div class="fx-grid">
      <div>
        <label>电源 V = <b id="os-v">5.0</b> V<input type="range" id="os-vin" min="1" max="12" step="0.5" value="5"></label>
        <label>负载 R = <b id="os-r">220</b> Ω<input type="range" id="os-rin" min="10" max="1000" step="10" value="220"></label>
        <label>短路寄生电阻 = <b id="os-rs">0.10</b> Ω<input type="range" id="os-rsin" min="0.05" max="1" step="0.05" value="0.1"></label>
        <div class="fx-read">
          <div><span>回路电流</span><b id="os-i">22.7 mA</b></div>
          <div><span>负载功率</span><b id="os-p">114 mW</b></div>
          <div><span>灯状态</span><b id="os-lamp">亮</b></div>
          <div><span>模式</span><b id="os-mode">正常</b></div>
        </div>
        <div id="os-note" class="fx-note">正常：I=V/R，灯亮。</div>
      </div>
      <div>
        <svg class="fx-svg" viewBox="0 0 320 170" role="img" aria-label="断路短路回路">
          <path d="M30 40h80M200 40h90V130H30V40" fill="none" stroke="#334155" stroke-width="3"/>
          <rect x="110" y="28" width="90" height="24" rx="3" fill="#fff" stroke="#b45309" stroke-width="3"/>
          <text x="155" y="45" text-anchor="middle" fill="#b45309" font-size="12">R</text>
          <circle id="os-bulb" cx="250" cy="130" r="14" fill="#fde68a" stroke="#b45309" stroke-width="3"/>
          <path id="os-gap" d="M70 40" stroke="#be123c" stroke-width="0"/>
          <path id="os-shortline" d="M40 40v90" stroke="#be123c" stroke-width="0"/>
          <text x="30" y="30" fill="#0e7490" font-size="12">+V</text>
          <text x="30" y="155" fill="#64748b" font-size="12">GND</text>
          <text id="os-itag" x="160" y="160" text-anchor="middle" fill="#0284c7" font-size="12">I</text>
        </svg>
      </div>
    </div>
    <p class="wgt-hint">断路：回路断开，电流为 0。短路：电流≈V/寄生电阻，功率暴涨——立刻危险。</p>`;
  const script=`
  var mode='norm';
  var vin=document.getElementById('os-vin'), rin=document.getElementById('os-rin'), rsin=document.getElementById('os-rsin');
  var lv=document.getElementById('os-v'), lr=document.getElementById('os-r'), lrs=document.getElementById('os-rs');
  var li=document.getElementById('os-i'), lp=document.getElementById('os-p'), lamp=document.getElementById('os-lamp');
  var lmode=document.getElementById('os-mode'), note=document.getElementById('os-note'), bulb=document.getElementById('os-bulb');
  var gap=document.getElementById('os-gap'), shortline=document.getElementById('os-shortline'), itag=document.getElementById('os-itag');
  function setMode(m){ mode=m; ['os-norm','os-open','os-short'].forEach(function(id){document.getElementById(id).className=id==='os-'+m||(m==='norm'&&id==='os-norm')?'active':'';}); 
    document.getElementById('os-norm').className=m==='norm'?'active':'';
    document.getElementById('os-open').className=m==='open'?'active':'';
    document.getElementById('os-short').className=m==='short'?'active':'';
    upd(); }
  function upd(){
    var V=+vin.value,R=+rin.value,Rs=+rsin.value;
    if(!isFinite(V))V=0; if(!isFinite(R)||R<=0)R=1; if(!isFinite(Rs)||Rs<=0)Rs=0.05;
    lv.textContent=V.toFixed(1); lr.textContent=String(Math.round(R)); lrs.textContent=Rs.toFixed(2);
    var I=0,P=0;
    gap.setAttribute('stroke-width','0'); shortline.setAttribute('stroke-width','0');
    if(mode==='open'){ I=0; P=0; lamp.textContent='灭'; lmode.textContent='断路';
      gap.setAttribute('d','M60 32l20 16M80 32l-20 16'); gap.setAttribute('stroke-width','3');
      bulb.setAttribute('fill','#e2e8f0'); note.className='fx-note'; note.textContent='断路：回路不通，电流为 0，灯灭。';
    } else if(mode==='short'){ I=V/Rs; P=I*I*Rs;
      lamp.textContent='旁路'; lmode.textContent='短路';
      shortline.setAttribute('stroke-width','4');
      bulb.setAttribute('fill','#e2e8f0'); note.className='fx-note bad';
      note.textContent='短路电流约 '+(I*1000).toFixed(0)+' mA（'+(I).toFixed(1)+' A）！导线与电源会发烫。';
    } else { I=V/R; P=V*I; lamp.textContent=I>0.001?'亮':'灭'; lmode.textContent='正常';
      bulb.setAttribute('fill', I>0.001?'#fde68a':'#e2e8f0');
      note.className='fx-note'; note.textContent='正常：I=V/R='+(I*1000).toFixed(1)+' mA。';
    }
    li.textContent=(I>=1?I.toFixed(2)+' A':(I*1000).toFixed(1)+' mA');
    lp.textContent=P>=1?P.toFixed(2)+' W':(P*1000).toFixed(0)+' mW';
    itag.textContent='I ≈ '+(I>=1?I.toFixed(2)+' A':(I*1000).toFixed(1)+' mA');
  }
  document.getElementById('os-norm').onclick=function(){setMode('norm');};
  document.getElementById('os-open').onclick=function(){setMode('open');};
  document.getElementById('os-short').onclick=function(){setMode('short');};
  document.getElementById('os-reset').onclick=function(){vin.value=5;rin.value=220;rsin.value=0.1;setMode('norm');};
  vin.oninput=rin.oninput=rsin.oninput=upd; upd();`;
  return shell(id,cls,'断路与短路对比','拨模式看灯灭与危险电流',accent,body,baseStyle(accent,cls),script);
})();

widgets['divider-loading.html'] = (() => {
  const id='wg-dl', cls='wgt-dl', accent='#0e7490';
  const body=`    <div class="fx-grid">
      <div>
        <label>电源 V = <b id="dl-v">5.0</b> V<input type="range" id="dl-vin" min="1" max="12" step="0.5" value="5"></label>
        <label>上臂 R1 = <b id="dl-r1">10.0</b> kΩ<input type="range" id="dl-r1in" min="1" max="100" step="1" value="10"></label>
        <label>下臂 R2 = <b id="dl-r2">10.0</b> kΩ<input type="range" id="dl-r2in" min="1" max="100" step="1" value="10"></label>
        <label>负载 RL = <b id="dl-rl">10.0</b> kΩ（∞=断开）<input type="range" id="dl-rlin" min="1" max="200" step="1" value="10"></label>
        <label><input type="checkbox" id="dl-noload"> 断开负载（空载）</label>
        <div class="fx-formula">Vout = V × R2'/(R1+R2')</div>
        <div class="fx-read">
          <div><span>空载 Vout</span><b id="dl-vo0">2.50 V</b></div>
          <div><span>加载 Vout</span><b id="dl-vo">1.67 V</b></div>
          <div><span>跌落</span><b id="dl-drop">0.83 V</b></div>
          <div><span>R2∥RL</span><b id="dl-rp">5.0 kΩ</b></div>
        </div>
        <div id="dl-note" class="fx-note">负载把下臂拉低，分压比被拖垮。</div>
        <button type="button" id="dl-reset">重置</button>
      </div>
      <div>
        <svg class="fx-svg" viewBox="0 0 300 200" role="img">
          <path d="M40 30v140M40 30h80M40 170h80" fill="none" stroke="#334155" stroke-width="3"/>
          <rect x="100" y="50" width="70" height="22" rx="3" fill="#fff" stroke="#b45309" stroke-width="3"/>
          <text x="135" y="66" text-anchor="middle" fill="#b45309" font-size="12">R1</text>
          <rect x="100" y="120" width="70" height="22" rx="3" fill="#fff" stroke="#7c3aed" stroke-width="3"/>
          <text x="135" y="136" text-anchor="middle" fill="#7c3aed" font-size="12">R2</text>
          <path d="M170 61h40V131H170" fill="none" stroke="#334155" stroke-width="3"/>
          <circle cx="170" cy="96" r="4" fill="#0e7490"/>
          <path id="dl-loadpath" d="M210 96h40" stroke="#0284c7" stroke-width="3"/>
          <rect id="dl-loadbox" x="230" y="84" width="50" height="24" rx="3" fill="#fff" stroke="#0284c7" stroke-width="2"/>
          <text x="255" y="100" text-anchor="middle" fill="#0284c7" font-size="11">RL</text>
          <text x="40" y="24" fill="#0e7490" font-size="12">+V</text>
          <text x="48" y="100" fill="#0e7490" font-size="12">Vout</text>
        </svg>
      </div>
    </div>
    <p class="wgt-hint">空载时 10k+10k 得一半电压；并上同等 RL 后下臂等效减半，输出掉到约 1.67 V。第 11 课用跟随器隔离。</p>`;
  const script=`
  var vin=document.getElementById('dl-vin'), r1=document.getElementById('dl-r1in'), r2=document.getElementById('dl-r2in'), rl=document.getElementById('dl-rlin');
  var noload=document.getElementById('dl-noload');
  function upd(){
    var V=+vin.value, R1=+r1.value, R2=+r2.value, RL=+rl.value;
    if(!isFinite(V))V=0; if(R1<=0)R1=1; if(R2<=0)R2=1; if(RL<=0)RL=1;
    document.getElementById('dl-v').textContent=V.toFixed(1);
    document.getElementById('dl-r1').textContent=R1.toFixed(1);
    document.getElementById('dl-r2').textContent=R2.toFixed(1);
    document.getElementById('dl-rl').textContent=RL.toFixed(1);
    var vo0=V*R2/(R1+R2);
    var Rp=noload.checked?R2:(R2*RL)/(R2+RL);
    var vo=V*Rp/(R1+Rp);
    document.getElementById('dl-vo0').textContent=vo0.toFixed(2)+' V';
    document.getElementById('dl-vo').textContent=vo.toFixed(2)+' V';
    document.getElementById('dl-drop').textContent=(vo0-vo).toFixed(2)+' V';
    document.getElementById('dl-rp').textContent=Rp.toFixed(1)+' kΩ';
    var note=document.getElementById('dl-note');
    document.getElementById('dl-loadpath').setAttribute('opacity', noload.checked?0.2:1);
    document.getElementById('dl-loadbox').setAttribute('opacity', noload.checked?0.2:1);
    if(noload.checked){ note.className='fx-note'; note.textContent='空载：Vout=V·R2/(R1+R2)='+vo0.toFixed(2)+' V。'; }
    else if((vo0-vo)/vo0>0.2){ note.className='fx-note warn'; note.textContent='负载效应明显：输出被拖低 '+(vo0-vo).toFixed(2)+' V。'; }
    else { note.className='fx-note'; note.textContent='负载较轻，跌落不大。'; }
  }
  vin.oninput=r1.oninput=r2.oninput=rl.oninput=noload.onchange=upd;
  document.getElementById('dl-reset').onclick=function(){vin.value=5;r1.value=10;r2.value=10;rl.value=10;noload.checked=false;upd();};
  upd();`;
  return shell(id,cls,'分压器负载效应','接上负载，看分压比被拖垮',accent,body,baseStyle(accent,cls),script);
})();

widgets['power-rating.html'] = (() => {
  const id='wg-pr', cls='wgt-pr', accent='#7c3aed';
  const body=`    <div class="fx-grid">
      <div>
        <label>电阻 R = <b id="pr-r">220</b> Ω<input type="range" id="pr-rin" min="10" max="1000" step="10" value="220"></label>
        <label>电流 I = <b id="pr-i">20</b> mA<input type="range" id="pr-iin" min="1" max="100" step="1" value="20"></label>
        <label>额定功率 = <b id="pr-rate">0.25</b> W<input type="range" id="pr-ratein" min="0.125" max="2" step="0.125" value="0.25"></label>
        <div class="fx-formula">P = I² × R</div>
        <div class="fx-read">
          <div><span>实际功率</span><b id="pr-p">88 mW</b></div>
          <div><span>余量</span><b id="pr-m">65%</b></div>
          <div><span>允许最大 I</span><b id="pr-imax">33.7 mA</b></div>
          <div><span>状态</span><b id="pr-st">安全</b></div>
        </div>
        <div id="pr-note" class="fx-note">低于额定，安全。</div>
        <button type="button" id="pr-reset">重置</button>
      </div>
      <div>
        <svg class="fx-svg" viewBox="0 0 300 160" role="img">
          <rect x="40" y="30" width="40" height="100" rx="6" fill="#e2e8f0"/>
          <rect id="pr-fill" x="40" y="100" width="40" height="30" rx="4" fill="#0e7490"/>
          <path d="M100 130H280M100 30V130" stroke="#94a3b8" stroke-width="2"/>
          <path id="pr-line" d="M100 130 L280 40" fill="none" stroke="#7c3aed" stroke-width="3"/>
          <line id="pr-limit" x1="100" y1="70" x2="280" y2="70" stroke="#be123c" stroke-dasharray="5 4" stroke-width="2"/>
          <text x="48" y="24" fill="#64748b" font-size="11">P</text>
          <text x="210" y="24" fill="#be123c" font-size="11">额定线</text>
          <circle id="pr-dot" cx="160" cy="100" r="5" fill="#b45309"/>
        </svg>
      </div>
    </div>
    <p class="wgt-hint">1/4 W=250 mW。P 越过红线就会发烫冒烟——选更大功率电阻或减小电流。</p>`;
  const script=`
  var rin=document.getElementById('pr-rin'), iin=document.getElementById('pr-iin'), ratein=document.getElementById('pr-ratein');
  function upd(){
    var R=+rin.value, ImA=+iin.value, rate=+ratein.value;
    if(!isFinite(R)||R<=0)R=1; if(!isFinite(ImA))ImA=0; if(!isFinite(rate)||rate<=0)rate=0.125;
    var I=ImA/1000, P=I*I*R, imax=Math.sqrt(rate/R)*1000;
    document.getElementById('pr-r').textContent=String(Math.round(R));
    document.getElementById('pr-i').textContent=String(Math.round(ImA));
    document.getElementById('pr-rate').textContent=rate.toFixed(3).replace(/0+$/,'').replace(/\\.$/,'');
    document.getElementById('pr-p').textContent=P>=1?P.toFixed(2)+' W':(P*1000).toFixed(0)+' mW';
    document.getElementById('pr-m').textContent=Math.max(0,(1-P/rate)*100).toFixed(0)+'%';
    document.getElementById('pr-imax').textContent=imax.toFixed(1)+' mA';
    var st=document.getElementById('pr-st'), note=document.getElementById('pr-note');
    var y=130-Math.min(1,P/(rate*1.5))*90;
    var x=100+(ImA/100)*180;
    document.getElementById('pr-dot').setAttribute('cx',String(x));
    document.getElementById('pr-dot').setAttribute('cy',String(y));
    document.getElementById('pr-fill').setAttribute('y',String(130-Math.min(100,P/rate*100)));
    document.getElementById('pr-fill').setAttribute('height',String(Math.min(100,P/rate*100)));
    document.getElementById('pr-limit').setAttribute('y1','70'); document.getElementById('pr-limit').setAttribute('y2','70');
    if(P>rate){st.textContent='超额定'; note.className='fx-note bad'; note.textContent='实际功率超过额定，电阻会发烫甚至冒烟！'; document.getElementById('pr-fill').setAttribute('fill','#be123c');}
    else if(P>rate*0.7){st.textContent='临界'; note.className='fx-note warn'; note.textContent='接近额定，建议加大余量或换更大功率封装。'; document.getElementById('pr-fill').setAttribute('fill','#b45309');}
    else {st.textContent='安全'; note.className='fx-note'; note.textContent='低于额定，工作安全。'; document.getElementById('pr-fill').setAttribute('fill','#0e7490');}
  }
  rin.oninput=iin.oninput=ratein.oninput=upd;
  document.getElementById('pr-reset').onclick=function(){rin.value=220;iin.value=20;ratein.value=0.25;upd();};
  upd();`;
  return shell(id,cls,'电阻功率额定区','拖电流看是否越过额定红线',accent,body,baseStyle(accent,cls),script);
})();

widgets['flyback-clamp.html'] = (() => {
  const id='wg-fc', cls='wgt-fc', accent='#7c3aed';
  const body=`    <div class="fx-bar">
      <button type="button" id="fc-off" class="active">无续流</button>
      <button type="button" id="fc-on">有续流二极管</button>
      <button type="button" id="fc-sw">断开开关</button>
      <button type="button" id="fc-reset">重置</button>
    </div>
    <div class="fx-grid">
      <div>
        <label>电感 L = <b id="fc-l">10</b> mH<input type="range" id="fc-lin" min="1" max="100" step="1" value="10"></label>
        <label>关断前电流 = <b id="fc-i">100</b> mA<input type="range" id="fc-iin" min="10" max="500" step="10" value="100"></label>
        <label>关断时间 Δt = <b id="fc-dt">1.0</b> µs<input type="range" id="fc-dtin" min="0.2" max="10" step="0.2" value="1"></label>
        <div class="fx-formula">V ≈ L · ΔI / Δt</div>
        <div class="fx-read">
          <div><span>感应尖峰</span><b id="fc-vspk">1000 V</b></div>
          <div><span>钳位后</span><b id="fc-vcl">—</b></div>
          <div><span>开关两端</span><b id="fc-vsw">危险</b></div>
          <div><span>状态</span><b id="fc-st">无保护</b></div>
        </div>
        <div id="fc-note" class="fx-note">无续流时感应高压会打坏开关管。</div>
      </div>
      <div>
        <svg class="fx-svg" viewBox="0 0 300 170" role="img">
          <path d="M40 40h80M200 40h60V130H40V40" fill="none" stroke="#334155" stroke-width="3"/>
          <path d="M120 28 q15 12 0 24 q15 12 0 24" fill="none" stroke="#7c3aed" stroke-width="3"/>
          <text x="145" y="55" fill="#7c3aed" font-size="12">L</text>
          <path id="fc-diode" d="M210 40v30l20 15-20 15v30" fill="none" stroke="#0e7490" stroke-width="0"/>
          <path id="fc-spike" d="M40 150 L80 150 L95 40 L120 150 L280 150" fill="none" stroke="#be123c" stroke-width="3"/>
          <text x="40" y="30" fill="#0e7490" font-size="12">+V</text>
          <text id="fc-lbl" x="160" y="165" text-anchor="middle" fill="#be123c" font-size="12">尖峰波形</text>
        </svg>
      </div>
    </div>
    <p class="wgt-hint">继电器/电机线圈断电必须并联续流二极管，否则 V=L·di/dt 可达上千伏。</p>`;
  const script=`
  var clamp=false, fired=false;
  var lin=document.getElementById('fc-lin'), iin=document.getElementById('fc-iin'), dtin=document.getElementById('fc-dtin');
  function upd(){
    var L=+lin.value*1e-3, I=+iin.value/1000, dt=+dtin.value*1e-6;
    if(!isFinite(L)||L<=0)L=1e-3; if(!isFinite(I))I=0; if(!isFinite(dt)||dt<=0)dt=1e-6;
    document.getElementById('fc-l').textContent=String(+lin.value);
    document.getElementById('fc-i').textContent=String(+iin.value);
    document.getElementById('fc-dt').textContent=(+dtin.value).toFixed(1);
    var vspk=L*I/dt;
    document.getElementById('fc-vspk').textContent=vspk>=1000?(vspk/1000).toFixed(2)+' kV':vspk.toFixed(0)+' V';
    var note=document.getElementById('fc-note'), diode=document.getElementById('fc-diode'), spike=document.getElementById('fc-spike');
    if(clamp){
      document.getElementById('fc-vcl').textContent='≈0.7 V';
      document.getElementById('fc-vsw').textContent='安全';
      document.getElementById('fc-st').textContent='已钳位';
      diode.setAttribute('stroke-width','3');
      spike.setAttribute('d','M40 150 L80 150 L95 120 L120 150 L280 150');
      spike.setAttribute('stroke','#0e7490');
      document.getElementById('fc-lbl').textContent='钳位后小波';
      document.getElementById('fc-lbl').setAttribute('fill','#0e7490');
      note.className='fx-note'; note.textContent='续流二极管把电压钳在约一个正向压降，开关管安全。';
    } else {
      document.getElementById('fc-vcl').textContent='无';
      document.getElementById('fc-vsw').textContent=fired?'击穿风险':'待断开';
      document.getElementById('fc-st').textContent='无保护';
      diode.setAttribute('stroke-width','0');
      spike.setAttribute('d','M40 150 L80 150 L95 40 L120 150 L280 150');
      spike.setAttribute('stroke','#be123c');
      document.getElementById('fc-lbl').textContent='尖峰 ≈ '+document.getElementById('fc-vspk').textContent;
      document.getElementById('fc-lbl').setAttribute('fill','#be123c');
      note.className=fired?'fx-note bad':'fx-note warn';
      note.textContent=fired?('估算尖峰 '+document.getElementById('fc-vspk').textContent+'，足以损坏开关！'):'点「断开开关」看尖峰。';
    }
  }
  document.getElementById('fc-off').onclick=function(){clamp=false;document.getElementById('fc-off').className='active';document.getElementById('fc-on').className='';upd();};
  document.getElementById('fc-on').onclick=function(){clamp=true;document.getElementById('fc-on').className='active';document.getElementById('fc-off').className='';upd();};
  document.getElementById('fc-sw').onclick=function(){fired=true;upd();};
  document.getElementById('fc-reset').onclick=function(){lin.value=10;iin.value=100;dtin.value=1;clamp=false;fired=false;document.getElementById('fc-off').className='active';document.getElementById('fc-on').className='';upd();};
  lin.oninput=iin.oninput=dtin.oninput=upd; upd();`;
  return shell(id,cls,'续流有无对比','开关断开：尖峰 vs 二极管钳位',accent,body,baseStyle(accent,cls),script);
})();

widgets['rc-square.html'] = (() => {
  const id='wg-rsq', cls='wgt-rsq', accent='#7c3aed';
  const body=`    <div class="fx-grid">
      <div>
        <label>方波频率 f = <b id="rsq-f">1000</b> Hz<input type="range" id="rsq-fin" min="100" max="10000" step="100" value="1000"></label>
        <label>R = <b id="rsq-r">1.6</b> kΩ<input type="range" id="rsq-rin" min="0.5" max="20" step="0.1" value="1.6"></label>
        <label>C = <b id="rsq-c">100</b> nF<input type="range" id="rsq-cin" min="10" max="1000" step="10" value="100"></label>
        <div class="fx-formula">fc = 1/(2πRC)</div>
        <div class="fx-read">
          <div><span>截止 fc</span><b id="rsq-fc">995 Hz</b></div>
          <div><span>f / fc</span><b id="rsq-ratio">1.00</b></div>
          <div><span>边沿</span><b id="rsq-edge">临界</b></div>
          <div><span>衰减</span><b id="rsq-att">≈ -3 dB</b></div>
        </div>
        <div id="rsq-note" class="fx-note">频率靠近 fc 时边沿变钝。</div>
        <button type="button" id="rsq-reset">重置</button>
      </div>
      <div>
        <svg class="fx-svg" viewBox="0 0 320 170" role="img">
          <path d="M30 20V150M30 85H310" stroke="#94a3b8" stroke-width="2"/>
          <path id="rsq-in" d="" fill="none" stroke="#94a3b8" stroke-width="2"/>
          <path id="rsq-out" d="" fill="none" stroke="#7c3aed" stroke-width="3"/>
          <text x="240" y="30" fill="#94a3b8" font-size="11">输入方波</text>
          <text x="240" y="48" fill="#7c3aed" font-size="11">RC 输出</text>
        </svg>
      </div>
    </div>
    <p class="wgt-hint">低通把方波的高次谐波削掉，边沿变圆。f≫fc 时几乎只剩缓慢起伏。</p>`;
  const script=`
  var fin=document.getElementById('rsq-fin'), rin=document.getElementById('rsq-rin'), cin=document.getElementById('rsq-cin');
  function upd(){
    var f=+fin.value, R=+rin.value*1e3, C=+cin.value*1e-9;
    if(f<=0)f=1; if(R<=0)R=1; if(C<=0)C=1e-9;
    var fc=1/(2*Math.PI*R*C), ratio=f/fc;
    document.getElementById('rsq-f').textContent=String(Math.round(f));
    document.getElementById('rsq-r').textContent=(+rin.value).toFixed(1);
    document.getElementById('rsq-c').textContent=String(+cin.value);
    document.getElementById('rsq-fc').textContent=fc>=1000?(fc/1000).toFixed(2)+' kHz':fc.toFixed(0)+' Hz';
    document.getElementById('rsq-ratio').textContent=ratio.toFixed(2);
    var att=20*Math.log10(1/Math.sqrt(1+ratio*ratio));
    document.getElementById('rsq-att').textContent=att.toFixed(1)+' dB';
    var edge=ratio<0.3?'陡峭':(ratio<3?'变钝':'很圆');
    document.getElementById('rsq-edge').textContent=edge;
    var note=document.getElementById('rsq-note');
    if(ratio>3){note.className='fx-note warn'; note.textContent='远高于 fc：谐波几乎滤光，波形接近三角/正弦残影。';}
    else if(ratio>0.7){note.className='fx-note'; note.textContent='靠近截止：边沿明显变圆，约 '+att.toFixed(0)+' dB。';}
    else {note.className='fx-note'; note.textContent='远低于 fc：方波边沿仍然较陡。';}
    // draw
    var tau=R*C, T=1/f, ptsIn=[], ptsOut=[], v=0;
    for(var i=0;i<=80;i++){
      var t=(i/80)*2*T, x=30+(i/80)*280;
      var sq=((Math.floor(t/T*2)%2===0)?1:-1);
      var yIn=85-sq*40;
      // simple exponential toward target
      var target=sq*40; var a=Math.exp(-(2*T/80)/tau);
      v=v*a+target*(1-a);
      ptsIn.push((i?'L':'M')+x.toFixed(1)+' '+yIn.toFixed(1));
      ptsOut.push((i?'L':'M')+x.toFixed(1)+' '+(85-v).toFixed(1));
    }
    document.getElementById('rsq-in').setAttribute('d',ptsIn.join(' '));
    document.getElementById('rsq-out').setAttribute('d',ptsOut.join(' '));
  }
  fin.oninput=rin.oninput=cin.oninput=upd;
  document.getElementById('rsq-reset').onclick=function(){fin.value=1000;rin.value=1.6;cin.value=100;upd();};
  upd();`;
  return shell(id,cls,'方波经 RC 失真','拖截止频率，看边沿变钝',accent,body,baseStyle(accent,cls),script);
})();

fs.writeFileSync(path.join(W, '_batch1_done.txt'), 'start');
for (const [file, html] of Object.entries(widgets)) {
  fs.writeFileSync(path.join(W, file), html);
  console.log('wrote', file);
}
console.log('batch1', Object.keys(widgets).length);
