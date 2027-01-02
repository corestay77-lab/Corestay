// Aplikasi F&B & Kitchen (satu file HTML). Data hotel disisipkan server pada /*__CS__*/.
export const FNB_HTML = String.raw`<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b1740"><title>F&amp;B &amp; Kitchen · CoreStay</title>
<style>
:root{--ink:#14233a;--mut:#4f5b70;--bg:#eff4f7;--card:#fff;--line:#e3e8ee;--pri:#1f6f7e;--pri2:#2f7c86;--bad:#c0392b;--ok:#127a5c;--warn:#c77c0a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 "Plus Jakarta Sans",Inter,system-ui,sans-serif;padding-bottom:110px}
button,input,select,textarea{font:inherit;color:inherit}button{cursor:pointer}
.hd{background:radial-gradient(rgba(255,255,255,.14) 2px,transparent 2px) 0 0/26px 26px,linear-gradient(135deg,#15294a,#22546e 55%,#2f7c86);color:#fff;padding:calc(16px + env(safe-area-inset-top)) 16px 14px;border-radius:0 0 24px 24px}
.hd-in{max-width:1200px;margin:auto;display:flex;align-items:center;gap:12px}.hd h1{margin:0;font-size:19px;line-height:1.25}.hd small{color:#dce8ee;font-size:12px;display:block}.hd .sp{flex:1;min-width:0}
.hsel{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:10px;padding:6px 8px;max-width:150px}.hsel option{color:#000}
.tabs{max-width:1200px;margin:12px auto 0;padding:0 16px;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}.tabs button{flex:none;border:0;background:#fff;border-radius:99px;padding:9px 15px;font-size:13px;font-weight:600;color:var(--mut);box-shadow:0 2px 8px rgba(20,35,58,.06)}.tabs button.on{background:var(--pri);color:#fff}
main{max-width:1200px;margin:14px auto;padding:0 16px}
.grid{display:grid;gap:12px;grid-template-columns:repeat(2,1fr)}@media(min-width:800px){.grid{grid-template-columns:repeat(3,1fr)}.two{grid-template-columns:1fr 1fr!important}}
.kpi{background:var(--card);border-radius:18px;padding:14px;box-shadow:0 6px 16px rgba(20,35,58,.07)}.kpi small{color:var(--mut);font-size:12px;display:block}.kpi b{font-size:20px;display:block;margin-top:2px}.kpi.bad b{color:var(--bad)}.kpi.ok b{color:var(--ok)}.kpi.warn b{color:var(--warn)}
.card{background:var(--card);border-radius:20px;padding:16px;box-shadow:0 6px 16px rgba(20,35,58,.07);margin-top:12px}.card h3{margin:0 0 10px;font-size:15px}
.row{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line)}.row:first-of-type{border-top:0}.row>.g{flex:1;min-width:0}.row b{display:block;font-size:14px}.row small{display:block;color:var(--mut);font-size:12px}.cl{cursor:pointer}
.chip{display:inline-block;border-radius:99px;padding:3px 10px;font-size:11px;font-weight:700;background:#e6ebf2;color:var(--mut)}.chip.ok{background:#dcf3e9;color:var(--ok)}.chip.bad{background:#fbe3e0;color:var(--bad)}.chip.warn{background:#fdf0d6;color:var(--warn)}.chip.pri{background:#d9ecef;color:var(--pri)}
.btn{border:0;border-radius:12px;padding:10px 14px;font-weight:700;font-size:13px;background:var(--pri);color:#fff}.btn.sec{background:#fff;color:var(--pri);border:1px solid var(--pri)}.btn.bad{background:#fff;color:var(--bad);border:1px solid var(--bad)}.btn.sm{padding:6px 10px;font-size:12px;border-radius:9px}
.bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}.bar select,.bar input{border:1px solid var(--line);border-radius:12px;padding:9px 12px;background:#fff;min-width:0}
.tw{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:13px}th{text-align:left;color:var(--mut);font-weight:600;font-size:12px;padding:8px;border-bottom:1px solid var(--line);white-space:nowrap}td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:middle}td.n,th.n{text-align:right;white-space:nowrap}
.empty{text-align:center;color:var(--mut);padding:26px 12px}.empty b{display:block;color:var(--ink);font-size:16px;margin-bottom:6px}
.bars>div{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:12px}.bars i{display:block;height:10px;border-radius:6px;background:linear-gradient(90deg,var(--pri),var(--pri2));min-width:3px}.bars span{width:96px;flex:none;color:var(--mut)}
.dh{margin:14px 0 4px;font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.04em;font-weight:700;display:flex;justify-content:space-between}
#modal{position:fixed;inset:0;z-index:100;display:none;background:rgba(10,20,40,.5);align-items:flex-end;justify-content:center}#modal.on{display:flex}
.sheet{background:#fff;width:100%;max-width:680px;max-height:92vh;overflow:auto;border-radius:24px 24px 0 0;padding:18px 18px calc(22px + env(safe-area-inset-bottom))}@media(min-width:700px){#modal{align-items:center}.sheet{border-radius:24px}}
.sheet h2{margin:0 0 12px;font-size:18px}.f{display:block;margin:10px 0;font-size:12px;color:var(--mut);font-weight:600}.f input,.f select{display:block;width:100%;margin-top:4px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff;color:var(--ink);font-weight:400;font-size:15px}
.ln{display:grid;grid-template-columns:1fr 84px 28px;gap:6px;margin:6px 0;align-items:center}.ln select,.ln input{border:1px solid var(--line);border-radius:10px;padding:9px;min-width:0;width:100%}.ln button{border:0;background:none;color:var(--bad);font-size:18px}
.acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.acts .btn{flex:1;min-width:110px}
.calc{background:#eef6f7;border-radius:12px;padding:10px 12px;font-size:13px;margin-top:10px}
#toast{position:fixed;left:50%;bottom:104px;transform:translateX(-50%);background:#14233a;color:#fff;border-radius:99px;padding:10px 16px;font-size:13px;z-index:120;display:none;max-width:90vw;text-align:center}
.ban{background:#fdf0d6;color:#7a4b00;padding:10px 16px;text-align:center;font-size:13px}
</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&display=swap"><style>
/* ===== Tema CoreStay: selaras dengan Operasional dan HRIS (sidebar navy, aksen emas, hero gradasi) ===== */
:root{--ink:#0f1f45;--mut:#6a7a9e;--bg:#f3f6fc;--card:#fff;--line:#e1e9f8;--pri:#1d5bff;--pri2:#0b3fcf;--gold:#d9b45a;--gold2:#e8c06e;--teal:#13b8aa;--ok:#0f9b6c;--bad:#e0344f;--warn:#d98a0b;--blue:#1d5bff;--sh:0 1px 2px rgba(15,31,69,.05),0 12px 30px -16px rgba(15,31,69,.25);--sf:"Playfair Display",Georgia,"Times New Roman",serif}
body{font:14px/1.5 Inter,"Segoe UI",system-ui,-apple-system,sans-serif;background:radial-gradient(1200px 500px at 70% -10%,#dfe9ff 0,transparent 60%),var(--bg);color:var(--ink);padding-bottom:0}
.ap{display:grid;grid-template-columns:248px minmax(0,1fr);min-height:100vh}
.sd{background:linear-gradient(180deg,#030a22 0%,#07184a 55%,#0a2a7a 100%);color:#fff;padding:20px 14px;position:sticky;top:0;height:100vh;display:flex;flex-direction:column;gap:14px;overflow:hidden;border-right:1px solid rgba(217,180,90,.28)}
.sd .bk{color:#9fb4dc;font-size:12px;text-decoration:none;padding:0 8px}.sd .bk:hover{color:#fff}
.sd .lg{width:150px;max-width:78%;margin:0 auto;display:block;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}
.sd .an{text-align:center;font:700 10.5px Inter,system-ui,sans-serif;letter-spacing:.22em;color:var(--gold2);text-transform:uppercase;margin-top:-6px}
.sd nav{display:grid;gap:4px;margin-top:4px;overflow-y:auto;scrollbar-width:thin}
.sd nav a{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;color:#c7d6f2;font-size:13px;font-weight:500;text-decoration:none;border-left:3px solid transparent;transition:.15s;cursor:pointer}
.sd nav a:hover{background:rgba(255,255,255,.07);color:#fff}
.sd nav a.on{background:linear-gradient(90deg,rgba(232,192,110,.24),rgba(232,192,110,.03));color:#fff;font-weight:700;border-left-color:var(--gold2)}
.sd nav em{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.08);color:var(--gold2);font-style:normal;flex:none}
.sd nav .nb,.mnv .nb{margin-left:auto;background:#ff3b5c;color:#fff;border-radius:10px;padding:0 7px;font-size:10px;font-weight:700;line-height:17px}
.sd .sf{margin-top:auto;font-size:11px;color:#9fb4dc;border-top:1px solid rgba(255,255,255,.1);padding-top:12px;line-height:1.5}.sd .sf b{display:block;color:#fff;font-size:12px}
.mn{min-width:0}.mnv{display:none}
.tb{display:flex;align-items:center;gap:12px;padding:20px 24px 8px;max-width:1280px;margin:0 auto}
.tb h1{font:700 26px var(--sf);margin:0;letter-spacing:-.3px;line-height:1.2}.tb .eb{font:700 10.5px Inter,system-ui,sans-serif;letter-spacing:.2em;color:var(--mut);text-transform:uppercase}
.tb .tr{margin-left:auto;display:flex;gap:10px;align-items:center}
.chp{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--line);border-radius:13px;padding:7px 12px;box-shadow:var(--sh);font-size:12px;color:var(--mut)}.chp .dot{width:8px;height:8px;border-radius:50%;background:var(--teal)}
.av{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#3b9bff,#1d4fe0);color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px;border:2px solid #fff;box-shadow:var(--sh)}
.hsel{background:#fff;color:var(--ink);border:1px solid var(--line);border-radius:13px;padding:8px 10px;max-width:170px;box-shadow:var(--sh)}.hsel option{color:#000}
main{max-width:1280px;margin:0 auto;padding:8px 24px 120px}
.hero{position:relative;overflow:hidden;background:linear-gradient(110deg,#030a22 0%,#0a2a7a 48%,#1d5bff 100%);color:#fff;border-radius:22px;padding:26px 30px;display:flex;gap:18px;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;border:1px solid rgba(217,180,90,.5);box-shadow:0 20px 40px -24px rgba(3,10,34,.9);margin-bottom:14px}
.hero::before{content:"";position:absolute;right:-60px;top:-90px;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(232,192,110,.38),transparent 65%)}
.hero::after{content:"";position:absolute;left:34%;bottom:-130px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(19,184,170,.28),transparent 65%)}
.hero>*{position:relative;z-index:1}.hero .eb{font:700 10.5px Inter,system-ui,sans-serif;letter-spacing:.2em;color:var(--gold2)}
.hero h2{font:700 30px var(--sf);margin:4px 0 2px;color:#fff;line-height:1.2}.hero p{margin:0;color:#c7d3ea}
.hero .fcs{display:flex;gap:10px;flex-wrap:wrap}.hero .fc{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);border-radius:14px;padding:10px 14px;font-size:12px;color:#dbe6ff;min-width:118px;backdrop-filter:blur(4px)}.hero .fc i{display:block;font:700 22px var(--sf);font-style:normal;color:#fff;line-height:1.2}
.kpi{position:relative;border:1px solid var(--line);border-radius:16px;padding:14px 14px 14px 18px;box-shadow:var(--sh);overflow:hidden}.kpi::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--gold)}
.kpi:nth-child(4n+2)::before{background:var(--teal)}.kpi:nth-child(4n+3)::before{background:var(--blue)}.kpi:nth-child(4n+4)::before{background:#7b3fe4}
.kpi small{font:600 10.5px Inter,system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--mut)}.kpi b{font:700 22px var(--sf);margin-top:4px}
.card{border:1px solid var(--line);border-radius:18px;box-shadow:var(--sh)}.card h3{font:700 16px var(--sf)}
.row{border-top:1px solid #edf1f9}.cl:hover{background:#f6f9ff}
.btn{background:linear-gradient(135deg,#c8973a,#e8c06e);color:#1b1405;border-radius:11px;box-shadow:0 8px 16px -10px rgba(200,151,58,.95);font-weight:700}.btn:hover{filter:brightness(1.05)}
.btn.sec{background:#fff;color:var(--ink);border:1px solid var(--line);box-shadow:none}.btn.bad{background:#fff;color:var(--bad);border:1px solid #f1b6c0;box-shadow:none}
.chip.pri{background:#e1ebff;color:var(--blue)}.chip.ok{background:#d9f5ea;color:var(--ok)}.chip.bad{background:#fde1e6;color:var(--bad)}.chip.warn{background:#fdf0d1;color:#9a6300}.chip.blue{background:#e1ebff;color:var(--blue)}
th{text-transform:uppercase;letter-spacing:.05em;font-size:10.5px;color:var(--mut)}table tr:hover td{background:#fafcff}
.bars i{background:linear-gradient(90deg,#1d5bff,#13b8aa)}
.bar select,.bar input{border-color:var(--line);border-radius:12px}
.sheet{border-radius:22px 22px 0 0;box-shadow:0 -20px 50px -20px rgba(3,10,34,.5)}.sheet h2{font:700 20px var(--sf)}
.f input,.f select,.f textarea{border-color:var(--line);border-radius:12px}.calc{background:#eef3ff;border:1px solid #dbe6ff}
.empty b{font-family:var(--sf)}.ban{background:#fff7e2;border:1px solid #f2dca0;color:#7a4b00}
.rm.oc{background:#e6efff}.tape th.t{background:#e8efff;color:var(--blue)}.c.ih{background:#0a2a7a}.c.bk{background:#1d5bff}
@media (max-width:900px){.ap{display:block}.sd{display:none}
.mnv{display:flex;gap:6px;overflow-x:auto;align-items:center;padding:10px 12px;background:linear-gradient(180deg,#030a22,#07184a);position:sticky;top:0;z-index:20;scrollbar-width:none;border-bottom:1px solid rgba(217,180,90,.3)}
.mnv img{width:30px;height:30px;flex:none}.mnv a{display:flex;align-items:center;gap:7px;white-space:nowrap;padding:8px 12px;border-radius:10px;color:#c7d6f2;font-size:12.5px;text-decoration:none;flex:none}
.mnv a svg{opacity:.85}.mnv a.on{background:linear-gradient(90deg,#c8973a,#e8c06e);color:#1b1405;font-weight:700}.mnv a.on svg{opacity:1}
.tb{padding:14px 14px 4px}.tb h1{font-size:22px}.tb .chp span:not(.dot){display:none}.tb .chp #sv{display:inline}main{padding:8px 14px 120px}.hero{padding:20px;border-radius:18px}.hero h2{font-size:24px}.hero .fc{min-width:96px}}
</style></head><body>
<div id="app"></div><div id="modal"></div><div id="toast"></div>
<script>/*__CS__*/</script>
<script>
(function(){
var CS=window.__CS||{},H=CS.hotel||{},ME=CS.me||{},GM=!!ME.gm,V=CS.version||0,LINK=CS.link||{on:false,items:[]};
var OUTLETS=['Restoran','Room Service','Bar','Banquet'],REASONS=['Basi','Rusak','Sisa produksi','Kesalahan produksi','Lainnya'];
var INH=CS.inh||[],GATED=!!CS.gated;
var S=CS.state||null;if(!S||!Array.isArray(S.menus))S={v:1,set:{fcTarget:32},outlets:OUTLETS,menus:[],sales:[],waste:[],events:[],seq:{m:0,s:0,e:0,w:0}};
S.set=S.set||{};if(!S.set.fcTarget)S.set.fcTarget=32;
function clone(o){return JSON.parse(JSON.stringify(o))}function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
var BASE=clone(S),IT={};function setItems(l){IT={};(l||[]).forEach(function(i){IT[i.pid]=i})}setItems(LINK.items);
var U={tab:'sum',outlet:''},RPF=new Intl.NumberFormat('id-ID'),MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],DAY=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
function $(s){return document.querySelector(s)}
function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pc(n){return RPF.format(Math.round((n||0)*10)/10)}function rp(n){return 'Rp '+RPF.format(Math.round(n||0))}function nm(n){return RPF.format(Math.round((n||0)*1000)/1000)}
function today(){return new Date(Date.now()+7*36e5).toISOString().slice(0,10)}
function fd(d){var p=String(d||'').split('-');return p.length<3?'-':DAY[new Date(d+'T12:00:00Z').getUTCDay()]+', '+(+p[2])+' '+MON[p[1]-1]+' '+p[0]}
function uid(){return Math.random().toString(36).slice(2,9)}
function find(a,id){for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null}
function toast(t){var e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast._t);toast._t=setTimeout(function(){e.style.display='none'},3200)}
/* ---------- biaya & hitungan ---------- */
function cost(m){var c=+m.extra||0;(m.ing||[]).forEach(function(i){var it=IT[i.pid];c+=(+i.qty||0)*(it?it.cost:0)});return c}
function fcp(m){return m.price>0?cost(m)/m.price*100:0}
function fcCls(p){var t=+S.set.fcTarget||32;return p<=t?'ok':p<=t+5?'warn':'bad'}
function lineRev(ls){var t=0;ls.forEach(function(l){var m=find(S.menus,l.menu);if(m)t+=l.qty*m.price});return t}
function evRev(e){return (+e.pax||0)*(+e.pricePax||0)}
function evCost(e){var t=0;(e.lines||[]).forEach(function(l){var m=find(S.menus,l.menu);if(m)t+=(+e.pax||0)*(+l.qty||1)*cost(m)});return t}
function stats(mk){var rev=0,cst=0,rt=0,per={},qty={},waste=0,t=today();
S.sales.forEach(function(s){if(String(s.date).slice(0,7)!==mk)return;s.lines.forEach(function(l){var m=find(S.menus,l.menu);if(!m)return;var r=l.qty*m.price;rev+=r;cst+=l.qty*cost(m);per[s.outlet]=(per[s.outlet]||0)+r;qty[m.id]=(qty[m.id]||0)+l.qty;if(s.date===t)rt+=r})});
S.events.forEach(function(e){if(e.status!=='Selesai'||String(e.date).slice(0,7)!==mk)return;var r=evRev(e);rev+=r;cst+=evCost(e);per.Banquet=(per.Banquet||0)+r;if(e.date===t)rt+=r});
S.waste.forEach(function(w){if(String(w.date).slice(0,7)===mk){var it=IT[w.pid];waste+=(+w.qty||0)*(it?it.cost:0)}});
return {rev:rev,cost:cst,fc:rev>0?cst/rev*100:null,rt:rt,per:per,qty:qty,waste:waste}}
/* ---------- simpan & antrean stok ---------- */
var _t=0,_busy=false,_dirty=false,_stop=false,QK='fnbq_'+H.id,Q=[];try{Q=JSON.parse(localStorage.getItem(QK)||'[]')}catch(e){Q=[]}
function pq(){try{localStorage.setItem(QK,JSON.stringify(Q))}catch(e){}}
function setSave(t){var e=$('#sv');if(e)e.textContent=t}
function save(){_dirty=true;setSave('Menyimpan...');clearTimeout(_t);_t=setTimeout(flush,600)}
function merge(b,m,t){var o=clone(t);['menus','sales','waste','events'].forEach(function(k){var bm={},tm={};(b[k]||[]).forEach(function(x){bm[x.id]=x});(o[k]=o[k]||[]).forEach(function(x){tm[x.id]=x});
(m[k]||[]).forEach(function(x){if(!tm[x.id]){if(!bm[x.id])o[k].push(clone(x));return}if(!bm[x.id]||!same(x,bm[x.id]))o[k][o[k].indexOf(tm[x.id])]=clone(x)});
(b[k]||[]).forEach(function(x){if(!find(m[k]||[],x.id))o[k]=o[k].filter(function(y){return y.id!==x.id})})});
o.set=m.set;o.seq={m:Math.max(m.seq.m||0,o.seq.m||0),s:Math.max(m.seq.s||0,o.seq.s||0),e:Math.max(m.seq.e||0,o.seq.e||0),w:Math.max(m.seq.w||0,o.seq.w||0)};return o}
function resync(){return fetch('/api/fnb/state?hotel='+encodeURIComponent(H.id),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){if(!j||!j.data)throw 0;S=merge(BASE,S,j.data);V=j.version;BASE=clone(j.data);render();toast('Data digabung dengan perubahan pengguna lain');return true}).catch(function(){return false})}
function flush(){if(_stop)return;if(_busy){_t=setTimeout(flush,400);return}_busy=true;_dirty=false;var body=JSON.stringify({hotel:H.id,version:V,data:S});
fetch('/api/fnb/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:body}).then(function(r){return r.json().then(function(j){return {s:r.status,j:j}})}).then(function(x){_busy=false;
if(x.s===200){V=x.j.version;try{BASE=JSON.parse(body).data}catch(e){}setSave('Tersimpan');if(x.j.finNote&&!flush._n){flush._n=1;toast(x.j.finNote)}if(_dirty)save()}
else if(x.s===409){resync().then(function(ok){if(ok)save();else{_stop=true;var b=$('#ban');b.style.display='block';b.textContent='Data diubah pengguna lain. Muat ulang halaman.';setSave('Konflik')}})}
else setSave('Gagal: '+((x.j&&x.j.error)||x.s))}).catch(function(){_busy=false;setSave('Gagal menyimpan, mencoba lagi...');setTimeout(save,3000)})}
/* pemakaian bahan -> stok gudang (Purchasing). Id kejadian unik: aman dikirim ulang. */
function useStock(ref,uidp,lines,type){if(!LINK.on)return;var agg={};lines.forEach(function(l){(l.ing||[]).forEach(function(i){agg[i.pid]=(agg[i.pid]||0)+(+i.qty||0)*l.n})});
Object.keys(agg).forEach(function(pid){var q=Math.round(agg[pid]*10000)/10000;if(q>0)Q.push({id:'f'+uidp+'-'+type+pid.slice(-8),k:'mv',pid:pid,type:type,q:q,ref:ref,dept:'F&B',soft:true})});pq();flushQ()}
var _fq=0;
function flushQ(){if(!LINK.on||_fq||!Q.length)return;_fq=1;var evs=Q.slice(0,25);
fetch('/api/purchasing/consume',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({hotel:H.id,events:evs,for:'fnb'})}).then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j}})}).then(function(x){_fq=0;
if(x.ok){var ids={};(x.j.done||[]).forEach(function(i){ids[i]=1});Q=Q.filter(function(e){return !ids[e.id]});pq();if(x.j.items){setItems(x.j.items);quiet()}if(Q.length)setTimeout(flushQ,300)}else setTimeout(flushQ,10000)}).catch(function(){_fq=0;setTimeout(flushQ,10000)})}
function quiet(){if(!$('#modal').classList.contains('on')&&!(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)))render()}
function refresh(){if(!LINK.on)return;fetch('/api/purchasing/stock?for=fnb&hotel='+encodeURIComponent(H.id),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.items&&!same(j.items,Object.keys(IT).map(function(k){return IT[k]}))){setItems(j.items);quiet()}}).catch(function(){})}
if(LINK.on){setInterval(refresh,45000);document.addEventListener('visibilitychange',function(){if(!document.hidden)refresh()});setTimeout(flushQ,800)}
/* ---------- tampilan ---------- */
var TABS=[['sum','Ringkasan'],['jual','Penjualan'],['menu','Menu & Resep'],['bahan','Bahan'],['acara','Banquet'],['waste','Waste']];
var TI={sum:'grid',jual:'receipt',menu:'book',bahan:'box',acara:'users',waste:'trash',fo:'grid'};if(CS.canFo)TABS.unshift(['fo','Front Office']);
function goApp(u){if(_dirty){flush();setTimeout(function(){if(!_dirty)location.href=u;else toast('Data belum tersimpan, coba lagi')},1200)}else location.href=u}

var ICO={grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',cal:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',bed:'<path d="M3 18V7M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="1.5"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',book:'<path d="M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h12"/>',box:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><path d="M16 5a3 3 0 0 1 0 6M19 14c2 .7 3 2.5 3 6"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',clip:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',swap:'<path d="M7 7h13l-3-3M17 17H4l3 3"/>',truck:'<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'};
function ico(n,s){return '<svg width="'+(s||18)+'" height="'+(s||18)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[n]+'</svg>'}
function greet(){var h=new Date(Date.now()+7*36e5).getUTCHours();return h<11?'pagi':h<15?'siang':h<18?'sore':'malam'}
function dateLong(){return new Date(Date.now()+7*36e5).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}
function heroH(eb,chips){var n=(ME.u||'').split(/[.\s]/)[0];n=n?n.charAt(0).toUpperCase()+n.slice(1):'';return '<div class="hero"><div><div class="eb">'+eb+' · '+esc((H.name||'').toUpperCase())+'</div><h2>Selamat '+greet()+(n?', '+esc(n):'')+'</h2><p>'+dateLong()+'</p></div><div class="fcs">'+chips.map(function(c){return '<span class="fc"><i>'+c[0]+'</i>'+c[1]+'</span>'}).join('')+'</div></div>'}
function shell(app,base,body,badges){badges=badges||{};var hs=CS.hotels||[],hsel='';if(hs.length>1)hsel='<select class="hsel" onchange="location.href=\''+base+'?h=\'+this.value">'+hs.map(function(h){return '<option value="'+esc(h.id)+'"'+(h.id===H.id?' selected':'')+'>'+esc(h.name)+'</option>'}).join('')+'</select>';
var cur='',items='',strip='<img src="/logo-icon.png" alt="CoreStay">';TABS.forEach(function(t){var on=U.tab===t[0];if(on)cur=t[1];var nb=badges[t[0]]?'<span class="nb">'+badges[t[0]]+'</span>':'';items+='<a class="'+(on?'on':'')+'" onclick="A.tab(\''+t[0]+'\')"><em>'+ico(TI[t[0]],17)+'</em>'+t[1]+nb+'</a>';strip+='<a class="'+(on?'on':'')+'" onclick="A.tab(\''+t[0]+'\')">'+ico(TI[t[0]],15)+t[1]+nb+'</a>'});
return '<div id="ban" class="ban" style="display:none"></div><div class="ap"><aside class="sd"><a class="bk" href="/">‹ Beranda CoreStay</a><img class="lg" src="/logo.png" alt="CoreStay Advisory"><div class="an">'+app+'</div><nav aria-label="Menu '+esc(app)+'">'+items+'</nav><div class="sf"><b>'+esc(H.name||'')+'</b>'+esc(app)+'<br><a href="/layanan" style="color:#9fb4dc">Semua layanan</a></div></aside><div class="mn"><div class="mnv">'+strip+'</div><header class="tb"><div><div class="eb">'+esc(app)+'</div><h1>'+esc(cur)+'</h1></div><div class="tr">'+hsel+'<span class="chp"><i class="dot"></i><span id="sv">Tersimpan</span></span><span class="av" title="'+esc(ME.u||'')+'">'+esc((ME.u||'?').charAt(0).toUpperCase())+'</span></div></header><main>'+body+'</main></div></div>'}
function heroBlock(){if(!S.menus.length)return '';var mk=today().slice(0,7),st=stats(mk),tg=+S.set.fcTarget||32,over=S.menus.filter(function(m){return fcp(m)>tg}).length;return heroH('RINGKASAN F&B',[[rp(st.rt),'penjualan hari ini'],[st.fc==null?'-':pc(st.fc)+'%','food cost bulan ini'],[over,'menu di atas target']])}
function render(){var body=(!LINK.on?'<div class="ban" style="border-radius:14px;margin-bottom:10px">Modul Purchasing belum aktif: bahan baku dan pemotongan stok otomatis belum tersedia. Harga pokok memakai isian "Bahan lain".</div>':'')+({sum:vSum,jual:vJual,menu:vMenu,bahan:vBahan,acara:vAcara,waste:vWaste}[U.tab])();$('#app').innerHTML=shell('F&B & Kitchen','/fnb',body)}
function kpi(l,v,c){return '<div class="kpi '+(c||'')+'"><small>'+l+'</small><b>'+v+'</b></div>'}
function empty(t,s,b){return '<div class="empty"><b>'+t+'</b>'+s+(b?'<div style="margin-top:12px">'+b+'</div>':'')+'</div>'}
function vSum(){return heroBlock()+vSum0()}
function vSum0(){if(!S.menus.length)return '<div class="card">'+empty('Selamat datang di F&amp;B &amp; Kitchen','Buat menu beserta resepnya agar harga pokok dan food cost dihitung otomatis. Atau isi data contoh untuk melihat cara kerjanya.','<button class="btn" onclick="A.seed()">Isi data contoh</button> <button class="btn sec" onclick="A.menuForm()">+ Menu</button>')+'</div>';
var mk=today().slice(0,7),st=stats(mk),tg=+S.set.fcTarget||32,low=Object.keys(IT).map(function(k){return IT[k]}).filter(function(i){return i.min>0&&i.stock<=i.min}),over=S.menus.filter(function(m){return fcp(m)>tg});
var h=(GATED?'<div class="ban" style="border-radius:14px;margin-bottom:10px">Pendapatan F&amp;B menyatu dengan pendapatan hotel: masuk Finance saat Front Office menutup hari (night audit). Hari yang sudah lewat otomatis dibukukan.</div>':'')+'<div class="grid">'+kpi('Penjualan hari ini',rp(st.rt))+kpi('Penjualan bulan ini',rp(st.rev))+kpi('Food cost bulan ini',st.fc==null?'-':pc(st.fc)+'%',st.fc==null?'':fcCls(st.fc))+kpi('Waste bulan ini',rp(st.waste),st.waste?'warn':'ok')+kpi('Menu di atas target FC '+tg+'%',over.length,over.length?'bad':'ok')+kpi('Bahan di bawah minimum',low.length,low.length?'bad':'ok')+'</div>';
h+='<div class="acts" style="margin-bottom:0"><button class="btn" onclick="A.saleForm()">+ Catat penjualan</button><button class="btn sec" onclick="A.wasteForm()">+ Catat waste</button><button class="btn sec" onclick="A.eventForm()">+ Acara banquet</button></div>';
h+='<div class="grid two" style="grid-template-columns:1fr"><div class="card"><h3>Penjualan per outlet (bulan ini)</h3><div class="bars">';var ks=Object.keys(st.per).sort(function(a,b){return st.per[b]-st.per[a]}),mx=ks.length?st.per[ks[0]]:1;
if(!ks.length)h+='<div class="empty">Belum ada penjualan bulan ini.</div>';ks.forEach(function(k){h+='<div><span>'+esc(k)+'</span><i style="width:'+Math.max(3,Math.round(st.per[k]/mx*50))+'%"></i><b>'+rp(st.per[k])+'</b></div>'});h+='</div></div>';
h+='<div class="card"><h3>Menu engineering (bulan ini)</h3>'+vEng(st)+'</div>';
h+='<div class="card"><h3>Perlu perhatian</h3>';if(!over.length&&!low.length)h+='<div class="empty">Semua menu sesuai target dan stok bahan aman.</div>';
over.slice(0,5).forEach(function(m){h+='<div class="row cl" onclick="A.menuForm(\''+m.id+'\')"><div class="g"><b>'+esc(m.name)+'</b><small>HPP '+rp(cost(m))+' dari harga '+rp(m.price)+'</small></div><span class="chip '+fcCls(fcp(m))+'">FC '+pc(fcp(m))+'%</span></div>'});
low.slice(0,5).forEach(function(i){h+='<div class="row"><div class="g"><b>'+esc(i.n)+'</b><small>Stok '+nm(i.stock)+' / min '+nm(i.min)+' '+esc(i.u)+' · buat permintaan di Purchasing</small></div><span class="chip bad">Rendah</span></div>'});h+='</div>';
var up=S.events.filter(function(e){return e.status==='Rencana'}).sort(function(a,b){return a.date<b.date?-1:1}).slice(0,4);
h+='<div class="card"><h3>Acara banquet mendatang</h3>';if(!up.length)h+='<div class="empty">Tidak ada acara terjadwal.</div>';up.forEach(function(e){h+='<div class="row cl" onclick="A.eventView(\''+e.id+'\')"><div class="g"><b>'+esc(e.name)+'</b><small>'+fd(e.date)+' · '+e.pax+' orang · '+rp(evRev(e))+'</small></div><span class="chip pri">Rencana</span></div>'});h+='</div></div>';return h}
function vEng(st){var ms=S.menus.filter(function(m){return st.qty[m.id]>0});if(ms.length<3)return '<div class="empty">Butuh penjualan beberapa menu untuk analisis.</div>';
var tq=0,tcm=0;ms.forEach(function(m){tq+=st.qty[m.id];tcm+=(m.price-cost(m))*st.qty[m.id]});var pop=0.7*tq/ms.length,acm=tcm/tq,L={Bintang:['ok','Pertahankan dan promosikan'],'Kuda beban':['warn','Populer, naikkan harga atau turunkan HPP'],'Teka-teki':['pri','Margin bagus, tingkatkan penjualan'],Evaluasi:['bad','Pertimbangkan diganti']},h='<div class="tw"><table><tr><th>Menu</th><th class="n">Terjual</th><th class="n">Margin/porsi</th><th>Kelas</th></tr>';
ms.sort(function(a,b){return st.qty[b.id]-st.qty[a.id]}).slice(0,8).forEach(function(m){var cm=m.price-cost(m),p=st.qty[m.id]>=pop,k=p&&cm>=acm?'Bintang':p?'Kuda beban':cm>=acm?'Teka-teki':'Evaluasi';h+='<tr><td>'+esc(m.name)+'</td><td class="n">'+st.qty[m.id]+'</td><td class="n">'+rp(cm)+'</td><td><span class="chip '+L[k][0]+'" title="'+L[k][1]+'">'+k+'</span></td></tr>'});return h+'</table></div>'}
function vJual(){var h='<div class="bar"><select onchange="A.outlet(this.value)"><option value="">Semua outlet</option>'+OUTLETS.map(function(o){return '<option'+(U.outlet===o?' selected':'')+'>'+o+'</option>'}).join('')+'</select><span style="flex:1"></span><button class="btn" onclick="A.saleForm()">+ Catat penjualan</button></div>';
var ls=S.sales.filter(function(s){return !U.outlet||s.outlet===U.outlet}).slice().sort(function(a,b){return a.date===b.date?(a.id<b.id?1:-1):a.date<b.date?1:-1}).slice(0,90);if(!ls.length)return h+'<div class="card">'+empty('Belum ada penjualan','Catat penjualan harian per outlet. Stok bahan berkurang dan pendapatan masuk ke Finance otomatis.')+'</div>';
var cur='',tot={};ls.forEach(function(s){tot[s.date]=(tot[s.date]||0)+lineRev(s.lines)});h+='<div class="card">';
ls.forEach(function(s){if(s.date!==cur){cur=s.date;h+='<div class="dh"><span>'+fd(s.date)+'</span><span>'+rp(tot[s.date])+'</span></div>'}
h+='<div class="row cl" onclick="A.saleView(\''+s.id+'\')"><div class="g"><b>'+esc(s.outlet)+'</b><small>'+s.lines.length+' menu · '+s.lines.reduce(function(a,l){return a+l.qty},0)+' porsi</small></div><b style="font-size:13px">'+rp(lineRev(s.lines))+'</b></div>'});return h+'</div>'}
function vMenu(){var h='<div class="bar"><select onchange="A.outlet(this.value)"><option value="">Semua outlet</option>'+OUTLETS.map(function(o){return '<option'+(U.outlet===o?' selected':'')+'>'+o+'</option>'}).join('')+'</select><span style="flex:1"></span><button class="btn" onclick="A.menuForm()">+ Menu</button></div>';
var ls=S.menus.filter(function(m){return !U.outlet||m.outlet===U.outlet});if(!ls.length)return h+'<div class="card">'+empty('Belum ada menu','Buat menu dan resepnya. Harga pokok dihitung dari harga bahan di gudang.')+'</div>';
h+='<div class="card tw"><table><tr><th>Menu</th><th>Outlet</th><th class="n">Harga</th><th class="n">HPP</th><th class="n">Food cost</th><th class="n">Margin</th></tr>';
ls.forEach(function(m){var p=fcp(m);h+='<tr class="cl" onclick="A.menuForm(\''+m.id+'\')"><td><b>'+esc(m.name)+'</b></td><td>'+esc(m.outlet)+'</td><td class="n">'+rp(m.price)+'</td><td class="n">'+rp(cost(m))+'</td><td class="n"><span class="chip '+fcCls(p)+'">'+pc(p)+'%</span></td><td class="n">'+rp(m.price-cost(m))+'</td></tr>'});return h+'</table></div>'}
function vBahan(){var ls=Object.keys(IT).map(function(k){return IT[k]});if(!ls.length)return '<div class="card">'+empty('Belum ada bahan baku','Bahan baku berasal dari barang kategori Bahan Makanan dan Minuman di Purchasing.','<a class="btn" href="/purchasing" style="text-decoration:none;display:inline-block">Buka Purchasing</a>')+'</div>';
var used={};S.menus.forEach(function(m){(m.ing||[]).forEach(function(i){used[i.pid]=(used[i.pid]||0)+1})});
var h='<div class="card"><small style="color:var(--mut)">Stok dan harga dikelola di Purchasing. Penjualan, waste, dan acara memotong stok di sini otomatis.</small></div><div class="card tw"><table><tr><th>Bahan</th><th class="n">Stok</th><th class="n">Min</th><th class="n">Harga rata-rata</th><th class="n">Dipakai di</th></tr>';
ls.forEach(function(i){var lw=i.min>0&&i.stock<=i.min;h+='<tr><td><b>'+esc(i.n)+'</b></td><td class="n">'+(lw?'<span class="chip bad">'+nm(i.stock)+'</span>':nm(i.stock))+' '+esc(i.u)+'</td><td class="n">'+nm(i.min)+'</td><td class="n">'+rp(i.cost)+'</td><td class="n">'+(used[i.pid]||0)+' menu</td></tr>'});return h+'</table></div>'}
function vAcara(){var h='<div class="bar"><span style="flex:1"></span><button class="btn" onclick="A.eventForm()">+ Acara banquet</button></div>';var ls=S.events.slice().sort(function(a,b){return a.date<b.date?1:-1});if(!ls.length)return h+'<div class="card">'+empty('Belum ada acara','Catat acara rapat, seminar, atau pesta. Saat acara selesai, stok bahan dipotong dan pendapatan masuk Finance otomatis.')+'</div>';
h+='<div class="card">';ls.forEach(function(e){var c={Rencana:'pri',Selesai:'ok',Batal:'bad'}[e.status]||'';h+='<div class="row cl" onclick="A.eventView(\''+e.id+'\')"><div class="g"><b>'+esc(e.name)+'</b><small>'+fd(e.date)+' · '+e.pax+' orang · '+rp(evRev(e))+'</small></div><span class="chip '+c+'">'+e.status+'</span></div>'});return h+'</div>'}
function vWaste(){var h='<div class="bar"><span style="flex:1"></span><button class="btn" onclick="A.wasteForm()">+ Catat waste</button></div>';var ls=S.waste.slice().sort(function(a,b){return a.date<b.date?1:-1}).slice(0,100);if(!ls.length)return h+'<div class="card">'+empty('Belum ada waste','Catat bahan yang basi, rusak, atau terbuang agar kerugiannya terlihat.')+'</div>';
h+='<div class="card">';ls.forEach(function(w){var it=IT[w.pid];h+='<div class="row"><div class="g"><b>'+esc(it?it.n:'Bahan')+' · '+nm(w.qty)+' '+esc(it?it.u:'')+'</b><small>'+fd(w.date)+' · '+esc(w.reason)+'</small></div><b style="font-size:13px">'+rp((+w.qty||0)*(it?it.cost:0))+'</b><button class="btn bad sm" onclick="A.wasteDel(\''+w.id+'\')">Hapus</button></div>'});return h+'</div>'}
/* ---------- modal & form ---------- */
function modal(h){var m=$('#modal');m.innerHTML='<div class="sheet">'+h+'</div>';m.classList.add('on')}function close(){$('#modal').classList.remove('on');$('#modal').innerHTML=''}
function menuOpts(sel,outlet){return '<option value="">Pilih menu</option>'+S.menus.filter(function(m){return !outlet||m.outlet===outlet}).map(function(m){return '<option value="'+m.id+'"'+(m.id===sel?' selected':'')+'>'+esc(m.name)+' · '+rp(m.price)+'</option>'}).join('')}
function ingOpts(sel){return '<option value="">Pilih bahan</option>'+Object.keys(IT).map(function(k){var i=IT[k];return '<option value="'+i.pid+'"'+(i.pid===sel?' selected':'')+'>'+esc(i.n)+' ('+esc(i.u)+')</option>'}).join('')}
function lnRow(kind,l,outlet){l=l||{};return '<div class="ln"><select'+(kind==='ing'?' onchange="A.calc()"':'')+'>'+(kind==='ing'?ingOpts(l.pid):menuOpts(l.menu,outlet))+'</select><input type="number" min="0" step="any" placeholder="'+(kind==='ing'?'Jml/porsi':'Porsi')+'" value="'+(l.qty||'')+'"'+(kind==='ing'?' oninput="A.calc()"':'')+'><button type="button" onclick="this.parentNode.remove();A.calc()" aria-label="Hapus">&times;</button></div>'}
function lns(kind,ls,outlet){var h='<div id="lns">';(ls&&ls.length?ls:[{}]).forEach(function(l){h+=lnRow(kind,l,outlet)});return h+'</div><button type="button" class="btn sec sm" onclick="A.addLn(\''+kind+'\')">+ Tambah baris</button>'}
function readLns(kind){var o=[],sn={};document.querySelectorAll('#lns .ln').forEach(function(r){var s=r.querySelector('select').value,q=+r.querySelector('input').value;if(!s||!(q>0))return;if(sn[s]){sn[s].qty+=q;return}sn[s]=kind==='ing'?{pid:s,qty:q}:{menu:s,qty:q};o.push(sn[s])});return o}
function outSel(v){return '<select id="ot">'+OUTLETS.map(function(o){return '<option'+(o===v?' selected':'')+'>'+o+'</option>'}).join('')+'</select>'}
var A=window.A={
tab:function(t){if(t==='fo'){goApp('/fo?h='+encodeURIComponent(CS.hotel.id));return}U.tab=t;U.outlet='';render()},outlet:function(v){U.outlet=v;render()},close:close,
addLn:function(k){var d=document.createElement('div'),ot=$('#ot');d.innerHTML=lnRow(k,null,k==='menu'&&ot&&U.sale?ot.value:'');$('#lns').appendChild(d.firstChild)},
calc:function(){var e=$('#mc');if(!e)return;var c=+($('#ex')||{}).value||0;readLns('ing').forEach(function(l){var it=IT[l.pid];c+=l.qty*(it?it.cost:0)});var p=+($('#pr')||{}).value||0,f=p>0?c/p*100:0;e.innerHTML='HPP <b>'+rp(c)+'</b> per porsi · Food cost <b>'+pc(f)+'%</b> (target '+S.set.fcTarget+'%) · Margin <b>'+rp(p-c)+'</b>'},
seed:function(){fetch('/api/fnb/seed',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({hotel:H.id})}).then(function(r){return r.json().then(function(j){return {s:r.status,j:j}})}).then(function(x){if(x.s===200){S=x.j.state;V=x.j.version;BASE=clone(S);render();toast('Data contoh dimuat')}else toast(x.j.error||'Gagal memuat data contoh')}).catch(function(){toast('Gagal memuat data contoh')})},
/* penjualan */
saleForm:function(){U.sale=1;modal('<h2>Catat penjualan</h2><label class="f">Tanggal<input id="dt" type="date" value="'+today()+'"></label><label class="f">Outlet'+outSel('Restoran').replace('<select id="ot">','<select id="ot" onchange="A.saleOutlet()">')+'</label>'+(INH.length?'<label class="f">Bebankan ke kamar tamu (opsional)<select id="rm"><option value="">Tidak, dibayar di outlet</option>'+INH.map(function(x){return '<option value="'+x.id+'">Kamar '+esc(x.room)+' · '+esc(x.name)+'</option>'}).join('')+'</select></label>':'')+'<div class="f" style="margin-bottom:0">Menu terjual</div>'+lns('menu',null,'Restoran')+'<div class="acts"><button class="btn sec" onclick="A.close()">Batal</button><button class="btn" onclick="A.saleSave()">Simpan</button></div>')},
saleOutlet:function(){var o=$('#ot').value;document.querySelectorAll('#lns select').forEach(function(s){s.innerHTML=menuOpts('',o)})},
saleSave:function(){var ls=readLns('menu');if(!ls.length){toast('Pilih menu dan isi jumlah porsi');return}var s={id:'s'+uid(),date:$('#dt').value||today(),outlet:$('#ot').value,lines:ls.map(function(l){return {menu:l.menu,qty:l.qty}}),by:ME.u||'',note:'',ap:1};var rm=$('#rm')&&$('#rm').value;if(rm){var g=INH.filter(function(x){return x.id===rm})[0];if(g){s.resId=g.id;s.room=g.room}}S.sales.push(s);S.seq.s=(S.seq.s||0)+1;
useStock('Penjualan '+s.outlet,s.id.slice(1),ls.map(function(l){var m=find(S.menus,l.menu);return {ing:m?m.ing:[],n:l.qty}}),'out');close();save();U.tab='jual';render();toast('Penjualan dicatat'+(s.room?' dan ditagihkan ke kamar '+s.room:'')+(LINK.on?'. Stok bahan dipotong otomatis.':'')+(GATED&&s.date===today()?' Pendapatan masuk Finance setelah Front Office menutup hari.':''))},
saleView:function(id){var s=find(S.sales,id),h='<h2>'+esc(s.outlet)+'</h2><div class="calc">'+fd(s.date)+' · dicatat oleh '+esc(s.by||'-')+(s.room?'<br>Dibebankan ke kamar <b>'+esc(s.room)+'</b> (masuk folio tamu di Front Office)':'')+'</div>';s.lines.forEach(function(l){var m=find(S.menus,l.menu);h+='<div class="row"><div class="g"><b>'+esc(m?m.name:'Menu dihapus')+'</b><small>'+l.qty+' porsi</small></div><b style="font-size:13px">'+rp(m?l.qty*m.price:0)+'</b></div>'});
modal(h+'<div class="row"><div class="g"><b>Total</b></div><b>'+rp(lineRev(s.lines))+'</b></div><div class="acts"><button class="btn bad" onclick="A.saleDel(\''+id+'\')">Hapus penjualan</button><button class="btn sec" onclick="A.close()">Tutup</button></div>')},
saleDel:function(id){if(!confirm('Hapus penjualan ini? Stok bahan dikembalikan dan pendapatan di Finance dikoreksi.'))return;var s=find(S.sales,id);
useStock('Koreksi penjualan '+s.outlet,id.slice(1),s.lines.map(function(l){var m=find(S.menus,l.menu);return {ing:m?m.ing:[],n:l.qty}}),'in');S.sales=S.sales.filter(function(x){return x.id!==id});close();save();render();toast('Penjualan dihapus')},
/* menu */
menuForm:function(id){var m=id?find(S.menus,id):{code:'',name:'',cat:'Makanan',outlet:'Restoran',price:'',extra:0,ing:[]};
modal('<h2>'+(id?'Ubah menu':'Tambah menu')+'</h2><label class="f">Nama menu<input id="nn" value="'+esc(m.name)+'"></label><label class="f">Kode<input id="cd" value="'+esc(m.code)+'"></label><label class="f">Outlet'+outSel(m.outlet)+'</label><label class="f">Kategori<select id="ct"><option'+(m.cat==='Makanan'?' selected':'')+'>Makanan</option><option'+(m.cat==='Minuman'?' selected':'')+'>Minuman</option></select></label><label class="f">Harga jual (per porsi atau per orang)<input id="pr" type="number" min="0" value="'+m.price+'" oninput="A.calc()"></label><div class="f" style="margin-bottom:0">Resep: bahan dari gudang per porsi</div>'+lns('ing',m.ing)+'<label class="f">Bahan lain di luar gudang (Rp per porsi, mis. sayur, bumbu segar)<input id="ex" type="number" min="0" value="'+(m.extra||0)+'" oninput="A.calc()"></label><div class="calc" id="mc"></div><div class="acts">'+(id?'<button class="btn bad" onclick="A.menuDel(\''+id+'\')">Hapus</button>':'')+'<button class="btn sec" onclick="A.close()">Batal</button><button class="btn" onclick="A.menuSave(\''+(id||'')+'\')">Simpan</button></div>');A.calc()},
menuSave:function(id){var n=$('#nn').value.trim(),p=+$('#pr').value;if(!n||!(p>0)){toast('Isi nama dan harga jual');return}var m=id?find(S.menus,id):{id:'m'+uid()};if(!id){S.menus.push(m);S.seq.m=(S.seq.m||0)+1}
m.name=n;m.code=$('#cd').value.trim()||('M'+S.seq.m);m.outlet=$('#ot').value;m.cat=$('#ct').value;m.price=p;m.extra=+$('#ex').value||0;m.ing=readLns('ing');close();save();render();toast('Menu disimpan')},
menuDel:function(id){if(!confirm('Hapus menu ini? Riwayat penjualannya tidak ikut terhitung lagi.'))return;S.menus=S.menus.filter(function(m){return m.id!==id});close();save();render()},
/* waste */
wasteForm:function(){modal('<h2>Catat waste</h2><label class="f">Tanggal<input id="dt" type="date" value="'+today()+'"></label><label class="f">Bahan<select id="bh">'+ingOpts('')+'</select></label><label class="f">Jumlah<input id="qt" type="number" min="0" step="any"></label><label class="f">Alasan<select id="rs">'+REASONS.map(function(r){return '<option>'+r+'</option>'}).join('')+'</select></label><div class="acts"><button class="btn sec" onclick="A.close()">Batal</button><button class="btn" onclick="A.wasteSave()">Simpan</button></div>')},
wasteSave:function(){var p=$('#bh').value,q=+$('#qt').value;if(!p||!(q>0)){toast('Pilih bahan dan isi jumlah');return}var w={id:'w'+uid(),date:$('#dt').value||today(),pid:p,qty:q,reason:$('#rs').value,by:ME.u||'',ap:1};S.waste.push(w);S.seq.w=(S.seq.w||0)+1;
useStock('Waste: '+w.reason,w.id.slice(1),[{ing:[{pid:p,qty:1}],n:q}],'out');close();save();U.tab='waste';render();toast('Waste dicatat')},
wasteDel:function(id){if(!confirm('Hapus catatan waste? Stok bahan dikembalikan.'))return;var w=find(S.waste,id);useStock('Koreksi waste',id.slice(1),[{ing:[{pid:w.pid,qty:1}],n:w.qty}],'in');S.waste=S.waste.filter(function(x){return x.id!==id});save();render()},
/* banquet */
eventForm:function(){U.sale=0;modal('<h2>Acara banquet</h2><label class="f">Nama acara<input id="en"></label><label class="f">Tanggal<input id="dt" type="date" value="'+today()+'"></label><label class="f">Jumlah tamu (orang)<input id="px" type="number" min="1"></label><label class="f">Harga paket per orang<input id="pp" type="number" min="0"></label><div class="f" style="margin-bottom:0">Paket menu (porsi per orang)</div>'+lns('menu',[{qty:1}],'Banquet')+'<div class="acts"><button class="btn sec" onclick="A.close()">Batal</button><button class="btn" onclick="A.eventSave()">Simpan</button></div>')},
eventSave:function(){var n=$('#en').value.trim(),px=+$('#px').value,pp=+$('#pp').value,ls=readLns('menu');if(!n||!(px>0)||!(pp>=0)||!ls.length){toast('Isi nama, jumlah tamu, harga, dan minimal satu menu');return}S.events.push({id:'e'+uid(),name:n,date:$('#dt').value||today(),outlet:'Banquet',pax:px,pricePax:pp,lines:ls,status:'Rencana',ap:0});S.seq.e=(S.seq.e||0)+1;close();save();U.tab='acara';render();toast('Acara dicatat')},
eventView:function(id){var e=find(S.events,id),h='<h2>'+esc(e.name)+' <span class="chip '+({Rencana:'pri',Selesai:'ok',Batal:'bad'}[e.status]||'')+'">'+e.status+'</span></h2><div class="calc">'+fd(e.date)+' · '+e.pax+' orang × '+rp(e.pricePax)+' = <b>'+rp(evRev(e))+'</b><br>Perkiraan HPP '+rp(evCost(e))+' ('+pc(evRev(e)>0?evCost(e)/evRev(e)*100:0)+'%)</div>';
(e.lines||[]).forEach(function(l){var m=find(S.menus,l.menu);h+='<div class="row"><div class="g"><b>'+esc(m?m.name:'Menu dihapus')+'</b><small>'+l.qty+' porsi per orang × '+e.pax+' orang</small></div></div>'});
h+='<div class="acts">';if(e.status==='Rencana')h+='<button class="btn bad" onclick="A.eventSet(\''+id+'\',\'Batal\')">Batalkan</button><button class="btn" onclick="A.eventSet(\''+id+'\',\'Selesai\')">Selesaikan acara</button>';modal(h+'<button class="btn sec" onclick="A.close()">Tutup</button></div>')},
eventSet:function(id,st){var e=find(S.events,id);if(st==='Selesai'&&!confirm('Tandai acara selesai? Stok bahan dipotong dan pendapatan masuk ke Finance.'))return;e.status=st;
if(st==='Selesai'&&!e.ap){e.ap=1;useStock('Banquet: '+e.name,id.slice(1),(e.lines||[]).map(function(l){var m=find(S.menus,l.menu);return {ing:m?m.ing:[],n:e.pax*(+l.qty||1)}}),'out')}close();save();render();toast(st==='Selesai'?'Acara selesai: stok dan pendapatan tercatat':'Acara dibatalkan')}
};
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});$('#modal').addEventListener('click',function(e){if(e.target===this)close()});
window.__T={S:function(){return S},A:A,Q:function(){return Q},cost:cost,stats:stats,render:render,IT:function(){return IT}};
render();
})();
</script></body></html>
`;
