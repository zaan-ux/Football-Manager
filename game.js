'use strict';
/* =========================================================
   ФУТБОЛЬНЫЙ МЕНЕДЖЕР v3
   Авто-матчи · слоты сохранений · ручной состав · новый дизайн
   ========================================================= */

/* ---------- Утилиты ---------- */
const $=(id)=>document.getElementById(id);
const ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const pick=(a)=>a[Math.floor(Math.random()*a.length)];
const chance=(p)=>Math.random()<p;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmtM=(m)=>m>=1000?(m/1000).toFixed(2)+' млрд €':(m>=1?m.toFixed(1)+' млн €':Math.round(m*1000)+' тыс. €');
const shuffle=(a)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;};
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const esc=(s)=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');

const MAX_WEEK=38;
const EURO_WEEKS=[10,16,22,28];
const FORMS={'4-3-3':[1,4,3,3],'4-4-2':[1,4,4,2],'3-5-2':[1,3,5,2],'4-2-3-1':[1,4,5,1],'5-3-2':[1,5,3,2]};
const SLOTS=3;
const SPEEDS=[{ms:1100,l:'1x'},{ms:450,l:'2x'},{ms:150,l:'4x'}];

/* ---------- Дизайн (внедряется сам, index.html не трогаем) ---------- */
function injectStyles(){
  if(document.getElementById('fm_style')) return;
  const st=document.createElement('style'); st.id='fm_style';
  st.textContent=`
:root{--bg1:#072e1f;--bg2:#0f5132;--accent:#ffd23f;--accent2:#23d18b;--panel:rgba(255,255,255,.07);--line:rgba(255,255,255,.14);--txt:#f2f7f4;--dim:#9fb8aa;--bad:#ff6b6b;--good:#4cd964}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;background:linear-gradient(160deg,var(--bg1),var(--bg2) 70%,#0a3a26);color:var(--txt);font-family:'Segoe UI',system-ui,-apple-system,Arial,sans-serif}
#app{max-width:520px;margin:0 auto;padding:10px 12px 30px}
.center{text-align:center}
.muted{color:var(--dim)}
.startlogo{font-size:30px;font-weight:900;text-align:center;padding:26px 8px 6px;letter-spacing:1px;color:var(--accent);text-shadow:0 2px 12px rgba(0,0,0,.5)}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px;margin:10px 0}
.panel.good{border-color:var(--good);background:rgba(76,217,100,.12)}
h2,h3{margin:8px 0}
.header{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:linear-gradient(135deg,#0b4029,#1a6b3c);border:1px solid var(--line);border-radius:16px;padding:12px;margin:8px 0 12px;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.header b{font-size:18px;width:100%}
.stat{font-size:12px;color:var(--dim);background:rgba(0,0,0,.25);padding:3px 8px;border-radius:20px}
button{background:rgba(255,255,255,.1);color:var(--txt);border:1px solid var(--line);border-radius:22px;padding:8px 14px;font-size:14px;font-weight:600;cursor:pointer;transition:.15s;margin:3px 3px 3px 0}
button:active{transform:scale(.96)}
button.primary{background:linear-gradient(135deg,var(--accent),#ffb703);color:#1d1400;border-color:transparent;box-shadow:0 4px 12px rgba(255,210,63,.35)}
button.danger{background:rgba(255,107,107,.15);border-color:rgba(255,107,107,.5);color:#ffb3b3}
.tabs{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 8px}
.tabs button{border-radius:18px;font-size:13px;white-space:nowrap;padding:7px 12px}
.tabs button.on{background:var(--accent2);color:#04240f;border-color:transparent}
.grid{display:grid;gap:8px}
.g3{grid-template-columns:repeat(3,1fr)}
@media(max-width:420px){.g3{grid-template-columns:repeat(2,1fr)}}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:10px;cursor:pointer}
.card.sel{border-color:var(--accent);background:rgba(255,210,63,.12);box-shadow:0 0 0 2px rgba(255,210,63,.3)}
.card button{display:inline-block;margin:4px 4px 0 0;font-size:12px;padding:5px 10px}
.player{display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.22);border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:6px 0}
.player.sel{border-color:var(--accent)}
.pos{background:var(--accent2);color:#04240f;font-weight:800;font-size:11px;border-radius:8px;padding:3px 7px;min-width:38px;text-align:center}
.ovr{font-weight:900;font-size:16px;min-width:30px;text-align:center;color:var(--accent)}
.ovr.good{color:var(--good)}.ovr.badc{color:var(--bad)}
.nm{flex:1;font-size:14px;font-weight:600}
.nm small{display:block;color:var(--dim);font-weight:400;font-size:11px;margin-top:2px}
.tag{font-size:11px;font-weight:700}
.score{font-size:44px;font-weight:900;letter-spacing:2px;color:#fff}
.score span{display:block;font-size:13px;color:var(--dim);font-weight:400;letter-spacing:0}
.events{max-height:340px;overflow-y:auto}
.ev{padding:6px 8px;border-left:3px solid var(--line);margin:4px 0;font-size:13px}
.ev.goal{border-color:var(--accent);background:rgba(255,210,63,.1);font-weight:700}
.ev.red{border-color:var(--bad);background:rgba(255,107,107,.12)}
.ev.info{color:var(--dim)}
.ev .m{color:var(--dim);font-weight:700;margin-right:6px}
table{width:100%;border-collapse:collapse;font-size:13px}
th{color:var(--dim);text-align:left;padding:6px 4px;border-bottom:1px solid var(--line)}
td{padding:6px 4px;border-bottom:1px solid rgba(255,255,255,.06)}
tr.myrow td{background:rgba(255,210,63,.12);font-weight:700}
tr.euro4 td:first-child{color:var(--good);font-weight:800}
`;
  document.head.appendChild(st);
}

/* ---------- Игроки ---------- */
function playerValue(ovr,age){
  const base=Math.pow(Math.max(ovr-40,1),3)/900;
  const f=age<=23?1.35:(age<=29?1.0:(age<=32?0.7:0.45));
  return +(base*f).toFixed(1);
}
function genName(league){
  const f=chance(0.22)?FIRST.int:FIRST[league];
  const l=chance(0.10)?LAST.int:LAST[league];
  return pick(f)+' '+pick(l);
}
function mkPlayer(name,pos,ovr,age){
  ovr=clamp(Math.round(ovr),55,93);
  const pot=Math.min(94,ovr+(age<23?ri(1,7):ri(0,2)));
  const value=playerValue(ovr,age);
  return {name:name,pos:pos,age:age,ovr:ovr,pot:pot,inj:0,value:value,wage:+(0.1+value*0.004).toFixed(2)};
}
function genPlayers(league,rating){
  const plan=['ВРТ','ВРТ','ВРТ','ЗАЩ','ЗАЩ','ЗАЩ','ЗАЩ','ЗАЩ','ЗАЩ','ЗАЩ','ПЗС','ПЗС','ПЗС','ПЗС','ПЗС','ПЗС','ПЗС','ПЗС','НАП','НАП','НАП','НАП'];
  const players=[];
  plan.forEach((pos,i)=>{
    const age=ri(17,34);
    let ovr=rating-ri(0,10)+(i<6?2:0);
    if(age<21) ovr-=3;
    players.push(mkPlayer(genName(league),pos,ovr,age));
  });
  return players;
}
function realPlayers(list,rating){
  return list.map(t=>{
    const age=ri(19,33);
    const p=mkPlayer(t.n,t.p,t.r,age);
    p.ovr=clamp(t.r,55,93);
    p.value=playerValue(p.ovr,age);
    p.wage=+(0.1+p.value*0.004).toFixed(2);
    return p;
  });
}

/* ---------- Мир ---------- */
function buildWorld(){
  const clubs=[]; let id=0;
  for(const L of LEAGUES){
    for(const t of L.teams){
      clubs.push({id:id, league:L.id, name:t.n, stadium:t.s, rating:t.r, formation:'4-3-3',
        budget:Math.round((t.r-68)*20+(t.r>84?120:30)),
        players:t.players?realPlayers(t.players,t.r):genPlayers(L.id,t.r),
        lineup:null, morale:70});
      id++;
    }
  }
  return clubs;
}
function roundRobin(ids){
  const arr=ids.slice();
  if(arr.length%2) arr.push(null);
  const rounds=[];
  for(let r=0;r<arr.length-1;r++){
    const rd=[];
    for(let i=0;i<arr.length/2;i++){
      const a=arr[i], b=arr[arr.length-1-i];
      if(a!=null&&b!=null) rd.push(r%2?[b,a]:[a,b]);
    }
    rounds.push(rd);
    arr.splice(1,0,arr.pop());
  }
  return shuffle(rounds.concat(rounds.map(rd=>rd.map(m=>[m[1],m[0]]))));
}

/* ---------- Состояние ---------- */
let S=null;
let startLeague=null, startTeam=-1, pendingSlot=-1;
let autoTimer=null, autoOn=true, speedIdx=0;

function newGame(clubId, clubsPre, slot){
  const clubs=clubsPre||buildWorld();
  const schedules={};
  for(const L of LEAGUES){
    const ids=clubs.filter(c=>c.league===L.id).map(c=>c.id);
    schedules[L.id]=roundRobin(ids);
  }
  const table={};
  for(const L of LEAGUES){
    table[L.id]={};
    clubs.filter(c=>c.league===L.id).forEach(c=>{table[L.id][c.id]={pts:0,w:0,d:0,l:0,gf:0,ga:0};});
  }
  S={view:'hub', tab:'ov', msg:null, clubId:clubId, slot:slot, season:1, week:1, clubs:clubs,
     schedules:schedules, table:table, euro:null, news:[], history:[], offers:[],
     freeAgents:[], marketCache:null, marketCacheWeek:-1, weekPlayed:[], live:null};
  genFreeAgents();
  setupEuro();
  addNews('Добро пожаловать в '+clubs[clubId].name+'! Бюджет: '+fmtM(clubs[clubId].budget)+'. Удачи, тренер!');
  save();
}

const myClub=()=>S.clubs[S.clubId];
const myLeague=()=>myClub().league;
const windowsOpen=()=>(S.week<=4)||(S.week>=20&&S.week<=24);
const wageTotal=(c)=>sum(c.players,p=>p.wage);
function addNews(t){ S.news.unshift({w:S.week,s:S.season,text:t}); if(S.news.length>40) S.news.pop(); }
function msg(t){ S.msg=t; }

function tableSort(lid){
  const rows=Object.keys(S.table[lid]).map(id=>({id:+id, t:S.table[lid][id]}));
  const allZero=rows.every(r=>r.t.pts===0);
  if(allZero) return rows.map(r=>r.id).sort((a,b)=>S.clubs[b].rating-S.clubs[a].rating);
  return rows
    .sort((a,b)=> b.t.pts-a.t.pts || (b.t.gf-b.t.ga)-(a.t.gf-a.t.ga) || b.t.gf-a.t.gf || S.clubs[b].rating-S.clubs[a].rating)
    .map(r=>r.id);
}

/* ---------- Состав ---------- */
const bucketOf=(pos)=>pos==='ВРТ'?'gk':(pos==='ЗАЩ'?'def':(pos==='ПЗС'?'mid':'fw'));
function pickXI(c){
  const f=FORMS[c.formation]||FORMS['4-3-3'];
  const fit=c.players.filter(p=>p.inj===0);
  const byPos={};
  for(const p of fit){ const k=bucketOf(p.pos); if(!byPos[k]) byPos[k]=[]; byPos[k].push(p); }
  for(const k in byPos) byPos[k].sort((a,b)=>b.ovr-a.ovr);
  const used=new Set();
  const xi={gk:[],def:[],mid:[],fw:[]};
  if(Array.isArray(c.lineup)){
    const lim={gk:f[0],def:f[1],mid:f[2],fw:f[3]};
    for(const nm of c.lineup){
      const p=c.players.find(x=>x.name===nm);
      if(!p||p.inj>0||used.has(p)) continue;
      const k=bucketOf(p.pos);
      if(xi[k].length<lim[k]){ xi[k].push(p); used.add(p); }
    }
  }
  const take=(k,n)=>{
    const src=(byPos[k]||[]).filter(p=>!used.has(p));
    for(let i=0;i<n;i++){ if(src[i]){ xi[k].push(src[i]); used.add(src[i]); } }
  };
  take('gk',f[0]-xi.gk.length); take('def',f[1]-xi.def.length);
  take('mid',f[2]-xi.mid.length); take('fw',f[3]-xi.fw.length);
  const rest=fit.filter(p=>!used.has(p)).sort((a,b)=>b.ovr-a.ovr);
  const fill=(k,need)=>{for(let i=0;i<need;i++){const p=rest.shift(); if(p){xi[k].push(p); used.add(p);}}};
  fill('gk',f[0]-xi.gk.length); fill('def',f[1]-xi.def.length);
  fill('mid',f[2]-xi.mid.length); fill('fw',f[3]-xi.fw.length);
  const bench=fit.filter(p=>!used.has(p));
  return {gk:xi.gk,def:xi.def,mid:xi.mid,fw:xi.fw,bench:bench};
}
const avgF=(a)=>a.length?sum(a,p=>p.ovr)/a.length:60;
function strengthOf(xi){
  const gk=avgF(xi.gk), defn=avgF(xi.def), mid=avgF(xi.mid), fw=avgF(xi.fw);
  return {att:fw*0.55+mid*0.45, def:gk*0.45+defn*0.55};
}
const mm=(c)=>0.95+c.morale*0.0007;

/* ---------- Симуляция ---------- */
function simGoals(att,defn,mod){
  const xg=clamp(1.35*Math.pow(att/Math.max(defn,40),2.4)*mod,0.15,4.5);
  let g=0;
  for(let i=0;i<9;i++){ if(chance(xg/9)) g++; }
  return g;
}
function simQuick(hc,ac){
  const A=strengthOf(pickXI(hc)), B=strengthOf(pickXI(ac));
  return {gh:simGoals(A.att,B.def,1.12*mm(hc)), ga:simGoals(B.att,A.def,1.0*mm(ac))};
}
function applyResult(hc,ac,gh,ga,isLeague,live){
  if(isLeague){
    const th=S.table[hc.league][hc.id], ta=S.table[ac.league][ac.id];
    th.gf+=gh; th.ga+=ga; ta.gf+=ga; ta.ga+=gh;
    if(gh>ga){th.pts+=3; th.w++; ta.l++; hc.morale=clamp(hc.morale+6,40,95); ac.morale=clamp(ac.morale-6,40,95);}
    else if(gh<ga){ta.pts+=3; ta.w++; th.l++; ac.morale=clamp(ac.morale+6,40,95); hc.morale=clamp(hc.morale-6,40,95);}
    else {th.pts++; ta.pts++; th.d++; ta.d++;}
    if(!live) hc.budget=+(hc.budget+1.5).toFixed(1);
  } else {
    if(gh>ga){hc.morale=clamp(hc.morale+4,40,95); ac.morale=clamp(ac.morale-4,40,95);}
    else if(ga>gh){ac.morale=clamp(ac.morale+4,40,95); hc.morale=clamp(hc.morale-4,40,95);}
  }
  if(!live){
    for(const c of [hc,ac]){
      const xi=pickXI(c);
      const all=[...xi.gk,...xi.def,...xi.mid,...xi.fw];
      for(const p of all){ if(chance(0.02)) p.inj=ri(1,4); }
    }
  }
}

/* ---------- Еврокубок ---------- */
function setupEuro(){
  const groups=[];
  for(const L of LEAGUES){ const ids=tableSort(L.id); groups.push(ids.slice(0,3)); }
  const fourths=[];
  for(const L of LEAGUES){ const ids=tableSort(L.id); if(ids.length>3) fourths.push(ids[3]); }
  fourths.sort((a,b)=>S.clubs[b].rating-S.clubs[a].rating);
  if(fourths.length) groups.push([fourths[0]]);
  let teams=shuffle(groups.flat());
  while(teams.length<16){
    const L=LEAGUES[ri(0,LEAGUES.length-1)];
    const ids=tableSort(L.id);
    const cand=ids[ri(4,5)];
    if(cand!=null && !teams.includes(cand)) teams.push(cand);
  }
  teams=teams.slice(0,16);
  const ties=[];
  for(let i=0;i<8;i++) ties.push([teams[i],teams[15-i]]);
  S.euro={round:'1/8 финала', ties:ties, winners:[], history:[]};
}
function recordEuro(h,a,gh,ga){
  const E=S.euro;
  if(!E) return;
  const ti=E.ties.findIndex(t=>(t[0]===h&&t[1]===a)||(t[0]===a&&t[1]===h));
  if(ti<0) return;
  let winner;
  if(gh>ga) winner=h;
  else if(ga>gh) winner=a;
  else winner=(S.clubs[h].rating+Math.random()*7>S.clubs[a].rating+Math.random()*7)?h:a;
  E.winners.push(winner);
  E.ties.splice(ti,1);
  addNews('🇪🇺 Еврокубок: '+S.clubs[h].name+' — '+S.clubs[a].name+' '+gh+':'+ga+(gh===ga?', пенальти: '+S.clubs[winner].name:'')+'.');
  if(E.ties.length===0){
    if(E.winners.length===1){
      E.winner=E.winners[0];
      addNews('🏆 Победитель Еврокубка: '+S.clubs[E.winner].name+'!');
    } else {
      E.history.push({round:E.round, winners:E.winners.map(w=>S.clubs[w].name)});
      const w=shuffle(E.winners);
      const nt=[];
      for(let i=0;i<w.length;i+=2) nt.push([w[i],w[i+1]]);
      E.round=(E.round==='1/8 финала'?'1/4 финала':(E.round==='1/4 финала'?'1/2 финала':'Финал'));
      E.ties=nt; E.winners=[];
    }
  }
}
function simEuroRound(){
  if(!S.euro) return;
  const list=S.euro.ties.slice();
  for(const t of list){
    if(t[0]===S.clubId||t[1]===S.clubId) continue;
    const r=simQuick(S.clubs[t[0]],S.clubs[t[1]]);
    recordEuro(t[0],t[1],r.gh,r.ga);
  }
}

/* ---------- Недельный цикл ---------- */
function weeklyTick(){
  for(const c of S.clubs){
    c.budget=+(c.budget + 4 + c.rating*0.08 - wageTotal(c)*0.6).toFixed(1);
    if(c.budget<0){
      if(c.players.length>18){
        const p=c.players.slice().sort((a,b)=>a.ovr-b.ovr)[0];
        const price=+(p.value*0.7).toFixed(1);
        c.players.splice(c.players.indexOf(p),1);
        c.budget=+(c.budget+price).toFixed(1);
        if(c.id===S.clubId) addNews('⚠ Долги клуба: продан '+p.name+' за '+fmtM(price)+'.');
      } else c.budget=0;
    }
    c.morale=clamp(c.morale+ri(-2,2),40,95);
    for(const p of c.players) if(p.inj>0) p.inj--;
  }
  aiTransfers();
  genOffers();
  if(chance(0.35)){
    const rumors=['Скауты %C присматриваются к нападающим из других лиг.','Фанаты %C довольны игрой команды.','В стане %C обсуждают новую тактическую схему.','Рекордная посещаемость на матче клуба %C.','Тренерский штаб %C работает над стандартами.'];
    const c=pick(S.clubs);
    addNews('📰 '+pick(rumors).replace('%C',c.name));
  }
}
function aiTransfers(){
  if(!windowsOpen()) return;
  const others=S.clubs.filter(c=>c.id!==S.clubId);
  const n=ri(1,3);
  for(let i=0;i<n;i++){
    const buyer=pick(others);
    const seller=pick(others.filter(c=>c.id!==buyer.id));
    if(!seller) continue;
    const cand=seller.players.filter(p=>p.ovr<=buyer.rating+2);
    if(!cand.length) continue;
    const p=pick(cand);
    const cost=+(p.value*1.15).toFixed(1);
    if(buyer.budget<cost || seller.players.length<=18) continue;
    buyer.budget=+(buyer.budget-cost).toFixed(1);
    seller.budget=+(seller.budget+cost).toFixed(1);
    seller.players.splice(seller.players.indexOf(p),1);
    buyer.players.push(p);
    addNews('🔄 '+buyer.name+' купил '+p.name+' ('+p.ovr+') у '+seller.name+' за '+fmtM(cost)+'.');
  }
}
function genFreeAgents(){
  S.freeAgents=[];
  for(let i=0;i<10;i++){
    const ovr=ri(62,80), age=ri(19,33);
    const v=playerValue(ovr,age);
    S.freeAgents.push({name:genName(pick(['eng','esp','ita','ger','fra'])),pos:pick(['ВРТ','ЗАЩ','ПЗС','ПЗС','НАП']),
      age:age,ovr:ovr,pot:Math.min(94,ovr+ri(0,4)),inj:0,value:v,wage:+(0.1+v*0.004).toFixed(2)});
  }
}
function genOffers(){
  if(!windowsOpen()||chance(0.55)) return;
  const c=myClub();
  if(c.players.length<19) return;
  const p=pick(c.players);
  const b=pick(S.clubs.filter(x=>x.id!==c.id));
  const amount=+(p.value*(1.05+Math.random()*0.3)).toFixed(1);
  S.offers.push({p:p, from:b.name, amount:amount});
  addNews('📩 '+b.name+' предлагает '+fmtM(amount)+' за '+p.name+'. Смотри «Трансферы».');
}

/* ---------- Трансферы ---------- */
function marketList(){
  if(S.marketCache && S.marketCacheWeek===S.week) return S.marketCache;
  const list=[];
  for(const p of S.freeAgents) list.push({free:true, player:p});
  const pool=[];
  for(const c of S.clubs){
    if(c.id===S.clubId) continue;
    const top=c.players.slice().sort((a,b)=>b.ovr-a.ovr).slice(0,6);
    for(const p of top) pool.push({club:c, player:p});
  }
  shuffle(pool);
  list.push(...pool.slice(0,24));
  S.marketCache=list; S.marketCacheWeek=S.week;
  return list;
}
function buyM(i){
  const entry=marketList()[i];
  if(!entry) return;
  const c=myClub();
  if(!windowsOpen()){ msg('⛔ Трансферное окно закрыто! Окна: туры 1–4 и 20–24.'); render(); return; }
  if(c.players.length>=30){ msg('⛔ Состав переполнен (максимум 30 игроков).'); render(); return; }
  const cost=entry.free?entry.player.value:+(entry.player.value*1.25).toFixed(1);
  if(c.budget<cost){ msg('⛔ Не хватает бюджета: нужно '+fmtM(cost)+'.'); render(); return; }
  c.budget=+(c.budget-cost).toFixed(1);
  if(entry.free){ const i2=S.freeAgents.indexOf(entry.player); if(i2>=0) S.freeAgents.splice(i2,1); }
  else { const i2=entry.club.players.indexOf(entry.player); if(i2>=0) entry.club.players.splice(i2,1); }
  c.players.push(entry.player);
  addNews('✅ '+c.name+' подписал '+entry.player.name+' ('+entry.player.pos+', рейтинг '+entry.player.ovr+') за '+fmtM(cost)+'.');
  S.marketCache=null;
  save(); render();
}
function sellPlayer(idx){
  const c=myClub();
  if(!windowsOpen()){ msg('⛔ Трансферное окно закрыто! Окна: туры 1–4 и 20–24.'); render(); return; }
  if(c.players.length<=16){ msg('⛔ Нельзя продавать: в составе должно оставаться минимум 16 игроков.'); render(); return; }
  const p=c.players[idx];
  const price=+(p.value*0.85).toFixed(1);
  c.budget=+(c.budget+price).toFixed(1);
  c.players.splice(idx,1);
  addNews('💰 '+p.name+' продан за '+fmtM(price)+'.');
  save(); render();
}
function acceptOffer(i){
  const o=S.offers[i];
  if(!o) return;
  const c=myClub();
  const idx=c.players.indexOf(o.p);
  if(idx<0){ S.offers.splice(i,1); render(); return; }
  c.budget=+(c.budget+o.amount).toFixed(1);
  c.players.splice(idx,1);
  addNews('💰 '+o.p.name+' продан в '+o.from+' за '+fmtM(o.amount)+'.');
  S.offers.splice(i,1);
  S.marketCache=null;
  save(); render();
}
function rejectOffer(i){ if(S.offers[i]){ S.offers.splice(i,1); save(); render(); } }

/* ---------- Матч: автоигра ---------- */
function stopAuto(){ if(autoTimer){ clearTimeout(autoTimer); autoTimer=null; } }
function scheduleAuto(){
  stopAuto();
  if(!S.live||!S.live.autoPlay||S.live.min>=90) return;
  autoTimer=setTimeout(()=>{ autoTimer=null; if(S.live&&S.live.autoPlay) liveTick(10); }, SPEEDS[speedIdx].ms);
}
function toggleAuto(){
  if(!S.live) return;
  S.live.autoPlay=!S.live.autoPlay;
  autoOn=S.live.autoPlay;
  if(S.live.autoPlay) scheduleAuto(); else stopAuto();
  render();
}
function cycleSpeed(){
  speedIdx=(speedIdx+1)%SPEEDS.length;
  if(S.live&&S.live.autoPlay) scheduleAuto();
  render();
}

/* ---------- Матч пользователя (live) ---------- */
function matchKey(fx){ return S.week+':'+fx.home+'-'+fx.away; }
function userFixtures(){
  const out=[];
  const rd=S.schedules[myLeague()][S.week-1];
  if(rd){
    for(const m of rd){
      if(m[0]===S.clubId||m[1]===S.clubId) out.push({type:'lg', home:m[0], away:m[1]});
    }
  }
  if(S.euro && EURO_WEEKS.includes(S.week)){
    for(const t of S.euro.ties){
      if(t[0]===S.clubId||t[1]===S.clubId) out.push({type:'eu', home:t[0], away:t[1]});
    }
  }
  return out;
}
function openLive(fx){
  if(S.weekPlayed.includes(matchKey(fx))){ const rest=userFixtures().find(f=>!S.weekPlayed.includes(matchKey(f))); if(rest) openLive(rest); else finishWeek(); return; }
  const hc=S.clubs[fx.home], ac=S.clubs[fx.away];
  S.live={fx:fx, type:fx.type, home:fx.home, away:fx.away, min:0, hs:0, as:0, events:[],
    xiH:pickXI(hc), xiA:pickXI(ac), modsH:1, modsA:1, subsLeft:5, subMode:false, selOut:null,
    yl:{h:{},a:{}}, key:matchKey(fx), autoPlay:autoOn};
  S.live.events.push({m:0, cls:'info', text:(S.live.type==='eu'?'🇪🇺 Еврокубок: ':'🏟 ')+hc.stadium+'. Свисток! '+hc.name+' — '+ac.name});
  S.view='match'; render(); scheduleAuto();
}
const xiAll=(xi)=>[...xi.gk,...xi.def,...xi.mid,...xi.fw];
function scorerPick(xi){
  const pool=[];
  for(const p of xi.fw) pool.push({p:p,w:4});
  for(const p of xi.mid) pool.push({p:p,w:2.5});
  for(const p of xi.def) pool.push({p:p,w:0.6});
  let r=Math.random()*sum(pool,x=>x.w);
  for(const x of pool){ r-=x.w; if(r<=0) return x.p; }
  return pool[0].p;
}
function liveTick(mins){
  if(!S.live) return;
  const hc=S.clubs[S.live.home], ac=S.clubs[S.live.away];
  for(let i=0;i<mins && S.live.min<90;i++){
    S.live.min++;
    const A=strengthOf(S.live.xiH), B=strengthOf(S.live.xiA);
    if(chance(clamp(1.35*Math.pow(A.att/B.def,2.4)*1.12*S.live.modsH*mm(hc)/90,0,0.12))){
      const p=scorerPick(S.live.xiH);
      S.live.hs++;
      S.live.events.push({m:S.live.min, cls:'goal', text:'⚽ ГОЛ! '+p.name+' ('+hc.name+') — '+S.live.hs+':'+S.live.as});
    }
    if(chance(clamp(1.35*Math.pow(B.att/A.def,2.4)*1.0*S.live.modsA*mm(ac)/90,0,0.12))){
      const p=scorerPick(S.live.xiA);
      S.live.as++;
      S.live.events.push({m:S.live.min, cls:'goal', text:'⚽ ГОЛ! '+p.name+' ('+ac.name+') — '+S.live.hs+':'+S.live.as});
    }
    if(chance(0.012)) cardLive('h');
    if(chance(0.012)) cardLive('a');
    if(chance(0.004)) injuryLive('h');
    if(chance(0.004)) injuryLive('a');
    if(S.live.min===45) aiSub('a');
    if(S.live.min===80 && S.live.as>S.live.hs) aiSub('h');
    if(S.live.min===80 && S.live.hs>S.live.as) aiSub('a');
  }
  if(S.live.min>=90) finishLive(); else { render(); scheduleAuto(); }
}
function cardLive(side){
  const L=S.live;
  const xi=side==='h'?L.xiH:L.xiA;
  const all=xiAll(xi);
  if(!all.length) return;
  const p=pick(all);
  L.yl[side][p.name]=(L.yl[side][p.name]||0)+1;
  if(L.yl[side][p.name]>=2){
    L.events.push({m:L.min, cls:'red', text:'🟥 КРАСНАЯ карточка! '+p.name+' покидает поле'});
    const arrs=['gk','def','mid','fw'];
    for(const k of arrs){ const i=xi[k].indexOf(p); if(i>=0){ xi[k].splice(i,1); xi.bench.push(p); break; } }
    L[side==='h'?'modsH':'modsA']*=0.88;
  } else {
    L.events.push({m:L.min, cls:'', text:'🟨 Жёлтая карточка: '+p.name});
  }
}
function injuryLive(side){
  const L=S.live;
  const xi=side==='h'?L.xiH:L.xiA;
  const all=xiAll(xi);
  if(!all.length) return;
  const p=pick(all);
  p.inj=ri(1,3);
  L.events.push({m:L.min, cls:'', text:'🚑 Травма: '+p.name+' (вне игры '+p.inj+' нед.)'});
  const same=(xi.bench||[]).find(b=>b.pos===p.pos);
  if(same){
    const arrs=['gk','def','mid','fw'];
    for(const k of arrs){ const i=xi[k].indexOf(p); if(i>=0){ xi[k].splice(i,1); xi[k].push(same); break; } }
    xi.bench.splice(xi.bench.indexOf(same),1);
    xi.bench.push(p);
    L.events.push({m:L.min, cls:'info', text:'🔁 Автозамена: '+same.name+' выходит на поле'});
  }
}
function aiSub(side){
  const L=S.live;
  const xi=side==='h'?L.xiH:L.xiA;
  if(!xi.bench.length) return;
  const all=xiAll(xi);
  const out=all.sort((a,b)=>a.ovr-b.ovr)[0];
  const same=xi.bench.find(b=>b.pos===out.pos)||xi.bench[0];
  if(!same) return;
  const arrs=['gk','def','mid','fw'];
  for(const k of arrs){ const i=xi[k].indexOf(out); if(i>=0){ xi[k].splice(i,1); xi[k].push(same); break; } }
  xi.bench.splice(xi.bench.indexOf(same),1);
  xi.bench.push(out);
}
function tactic(kind){
  const L=S.live;
  if(!L) return;
  if(kind==='attack'){ L.modsH=clamp(L.modsH*1.22,0.5,2.2); L.modsA=clamp(L.modsA*1.12,0.5,2.2); L.events.push({m:L.min,cls:'info',text:'📢 Тренер требует играть агрессивнее!'}); }
  else if(kind==='park'){ L.modsH=clamp(L.modsH*0.75,0.5,2.2); L.modsA=clamp(L.modsA*0.72,0.5,2.2); L.events.push({m:L.min,cls:'info',text:'📢 Тренер велит сушить игру у своей штрафной.'}); }
  else { L.modsH=1; L.modsA=1; L.events.push({m:L.min,cls:'info',text:'📢 Тренер вернул обычный план игры.'}); }
  render();
}
function toggleSub(){
  const L=S.live;
  if(!L) return;
  L.subMode=!L.subMode; L.selOut=null; render();
}
function selOut(side,pos,idx){
  const L=S.live;
  L.selOut={side:side,pos:pos,idx:idx};
  L.events.push({m:L.min,cls:'info',text:'Выбери игрока на замену…'});
  render();
}
function doSub(bIdx){
  const L=S.live;
  if(!L||!L.selOut||L.subsLeft<=0) return;
  const xi=L.selOut.side==='h'?L.xiH:L.xiA;
  const p=xi[L.selOut.pos][L.selOut.idx];
  const b=xi.bench[bIdx];
  if(!p||!b) return;
  xi[L.selOut.pos].splice(L.selOut.idx,1);
  xi[L.selOut.pos].push(b);
  xi.bench.splice(bIdx,1);
  xi.bench.push(p);
  L.subsLeft--;
  L.events.push({m:L.min,cls:'info',text:'🔁 Замена: '+b.name+' вместо '+p.name});
  L.selOut=null; L.subMode=false;
  save(); render();
}
function finishLive(){
  const L=S.live;
  if(!L) return;
  stopAuto();
  const hc=S.clubs[L.home], ac=S.clubs[L.away];
  L.events.push({m:90,cls:'info',text:'🕯 Финальный свисток: '+L.hs+':'+L.as});
  applyResult(hc,ac,L.hs,L.as,L.type==='lg',true);
  S.history.push({w:S.week,type:L.type,h:L.home,a:L.away,gh:L.hs,ga:L.as});
  S.weekPlayed.push(L.key);
  if(L.type==='eu') recordEuro(L.home,L.away,L.hs,L.as);
  S.live=null;
  const fx=userFixtures().find(f=>!S.weekPlayed.includes(matchKey(f)));
  if(fx) openLive(fx);
  else finishWeek();
}

/* ---------- Тур, сезон ---------- */
function startWeek(){
  const fx=userFixtures();
  if(fx.length) openLive(fx[0]);
  else finishWeek();
}
function finishWeek(){
  S.view='hub';
  for(const L of LEAGUES){
    const rd=S.schedules[L.id][S.week-1];
    if(!rd) continue;
    for(const m of rd){
      const key=S.week+':'+m[0]+'-'+m[1];
      if(S.weekPlayed.includes(key)) continue;
      const r=simQuick(S.clubs[m[0]],S.clubs[m[1]]);
      applyResult(S.clubs[m[0]],S.clubs[m[1]],r.gh,r.ga,true,false);
      S.history.push({w:S.week,type:'lg',h:m[0],a:m[1],gh:r.gh,ga:r.ga});
      S.weekPlayed.push(key);
    }
  }
  simEuroRound();
  weeklyTick();
  S.week++;
  S.weekPlayed=[];
  S.marketCache=null;
  if(S.week>MAX_WEEK) endSeason();
  save(); render();
}
function endSeason(){
  for(const L of LEAGUES){
    const ids=tableSort(L.id);
    ids.forEach((id,i)=>{ S.clubs[id].budget=+(S.clubs[id].budget+(ids.length-i)*4).toFixed(1); });
  }
  const champ=tableSort(myLeague())[0];
  addNews('🏁 Сезон '+S.season+' завершён. Чемпион лиги: '+S.clubs[champ].name+'.');
  if(champ===S.clubId) addNews('🏆 ВЫ ЧЕМПИОН! Браво, тренер!');
  if(S.euro&&S.euro.winner!=null) addNews('🏆 Обладатель Еврокубка: '+S.clubs[S.euro.winner].name+'.');
  for(const c of S.clubs){
    for(const p of c.players){
      p.age++;
      if(p.age<24){ if(chance(0.65)) p.ovr=clamp(p.ovr+ri(1,3),55,94); }
      else if(p.age>=31){ if(chance(0.6)) p.ovr=clamp(p.ovr-ri(1,2),55,94); }
      p.value=playerValue(p.ovr,p.age);
      p.wage=+(0.1+p.value*0.004).toFixed(2);
    }
    c.morale=70;
    if(c.lineup) c.lineup=c.lineup.filter(nm=>c.players.some(p=>p.name===nm));
  }
  S.season++; S.week=1; S.weekPlayed=[];
  S.table={};
  for(const L of LEAGUES){
    S.table[L.id]={};
    S.clubs.filter(c=>c.league===L.id).forEach(c=>{S.table[L.id][c.id]={pts:0,w:0,d:0,l:0,gf:0,ga:0};});
  }
  S.schedules={};
  for(const L of LEAGUES){
    const ids=S.clubs.filter(c=>c.league===L.id).map(c=>c.id);
    S.schedules[L.id]=roundRobin(ids);
  }
  setupEuro();
  genFreeAgents();
  S.marketCache=null; S.offers=[]; S.live=null; S.view='hub';
  addNews('📅 Начинается сезон '+S.season+'! Новая жеребьёвка лиг и Еврокубка.');
}

/* ---------- Сохранения: 3 слота ---------- */
function slotKey(n){ return 'fm_save_slot'+n; }
function slotData(n){
  try{
    const d=localStorage.getItem(slotKey(n));
    if(!d) return null;
    const o=JSON.parse(d);
    if(!o||o.clubId==null||!o.clubs) return null;
    return o;
  }catch(e){ return null; }
}
function save(){
  if(!S||S.slot<1) return;
  try{ localStorage.setItem(slotKey(S.slot),JSON.stringify(S)); }catch(e){}
}
function loadSlot(n){
  stopAuto();
  const o=slotData(n);
  if(!o){ msg('Слот пуст.'); render(); return; }
  S=o; S.slot=n;
  if(S.live){ S.live=null; S.view='hub'; }
  if(S.view==='start') S.view='hub';
  S.msg=null;
  render();
}
function deleteSlot(n){
  try{ localStorage.removeItem(slotKey(n)); }catch(e){}
  if(S&&S.slot===n){ S=null; }
  render();
}
function manualSave(){
  if(!S) return;
  save();
  msg('💾 Игра сохранена в слот '+S.slot+'.');
  render();
}
function toMenu(){
  if(S) save();
  stopAuto();
  S=null; startLeague=null; startTeam=-1; pendingSlot=-1;
  render();
}
function resetSave(){
  if(S&&S.slot>=1) deleteSlot(S.slot);
  else { S=null; render(); }
}

/* =========================================================
   ИНТЕРФЕЙС
   ========================================================= */
function render(){
  const app=$('app');
  if(!app) return;
  if(!S||S.view==='start'){ renderStart(app); return; }
  if(S.view==='match'&&S.live){ renderMatch(app); return; }
  renderHub(app);
}
function pickLeague(id){ startLeague=id; startTeam=-1; render(); }
function setStartTeam(i){ startTeam=i; render(); }
function chooseSlot(n){ pendingSlot=n; startLeague=null; startTeam=-1; render(); }
function beginCareer(){
  const L=LEAGUES.find(x=>x.id===startLeague);
  if(!L||startTeam<0||pendingSlot<1) return;
  const name=L.teams[startTeam].n;
  const clubs=buildWorld();
  const idx=clubs.findIndex(c=>c.name===name);
  newGame(idx,clubs,pendingSlot);
  render();
}
function setTab(t){ S.tab=t; S.msg=null; render(); }
function setFormation(f){ myClub().formation=f; msg('Тактика изменена: '+f+'. Ручной состав проверен и пересобран.'); save(); render(); }

/* ---------- Ручной состав ---------- */
function addLineup(idx){
  const c=myClub();
  const p=c.players[idx];
  if(!p) return;
  if(p.inj>0){ msg('⛔ '+p.name+' травмирован.'); render(); return; }
  c.lineup=c.lineup||[];
  if(c.lineup.includes(p.name)){ msg('Этот игрок уже в составе.'); render(); return; }
  const f=FORMS[c.formation]||FORMS['4-3-3'];
  const lim={gk:f[0],def:f[1],mid:f[2],fw:f[3]};
  const xi=pickXI(c);
  const k=bucketOf(p.pos);
  const manualCount=xi[k].filter(x=>(c.lineup||[]).includes(x.name)).length;
  if(manualCount>=lim[k]){ msg('⛔ Место в схеме '+c.formation+' для позиции уже занято.'); render(); return; }
  c.lineup.push(p.name);
  save(); render();
}
function rmLineup(name){
  const c=myClub();
  if(!c.lineup) return;
  const i=c.lineup.indexOf(name);
  if(i>=0) c.lineup.splice(i,1);
  save(); render();
}
function clearLineup(){
  myClub().lineup=null;
  msg('Состав сброшен: игра подбирает лучшую основу автоматически.');
  save(); render();
}

/* ---------- Стартовый экран со слотами ---------- */
function slotCard(n){
  const o=slotData(n);
  let h='<div class="card">';
  h+='<b>Слот '+n+'</b>';
  if(o){
    const club=o.clubs[o.clubId];
    h+='<div class="muted">'+esc(club?club.name:'?')+' · сезон '+o.season+' · тур '+Math.min(o.week,MAX_WEEK)+'</div>';
    h+='<button class="primary" onclick="loadSlot('+n+')">▶ Продолжить</button>';
    h+='<button onclick="deleteSlot('+n+')">🗑 Стереть</button>';
  } else {
    h+='<div class="muted">Пусто</div>';
    h+='<button onclick="chooseSlot('+n+')">＋ Новая игра</button>';
  }
  h+='</div>';
  return h;
}
function renderStart(app){
  let h='<div class="startlogo">⚽ ФУТБОЛЬНЫЙ МЕНЕДЖЕР</div>';
  h+='<div class="center muted">Топ-5 лиг · 96 клубов · реальные игроки · трансферы · Еврокубок</div>';
  h+='<div class="panel"><h2>Сохранения</h2><div class="grid g3">';
  for(let i=1;i<=SLOTS;i++) h+=slotCard(i);
  h+='</div></div>';
  if(pendingSlot>0){
    h+='<div class="panel"><h2>Новая игра — слот '+pendingSlot+'. Выбери лигу</h2>';
    for(const L of LEAGUES) h+='<button class="'+(startLeague===L.id?'primary':'')+'" onclick="pickLeague(\''+L.id+'\')">'+L.short+'</button>';
    if(startLeague){
      const L=LEAGUES.find(x=>x.id===startLeague);
      h+='<h2>Выбери клуб — '+L.short+'</h2><div class="grid g3">';
      L.teams.forEach((t,i)=>{
        h+='<div class="card '+(startTeam===i?'sel':'')+'" onclick="setStartTeam('+i+')"><b>'+t.n+'</b>';
        h+='<div class="muted">'+t.s+'</div><div class="muted">Сила команды: <b>'+t.r+'</b></div></div>';
      });
      h+='</div>';
      if(startTeam>=0) h+='<div class="center" style="margin-top:12px"><button class="primary" onclick="beginCareer()">▶ Начать карьеру</button></div>';
    }
    h+='</div>';
  }
  h+='<div class="center muted">Прогресс хранится в 3 слотах. Кнопка «Сохранить» — в шапке игры.</div>';
  app.innerHTML=h;
}

function nextFixtureText(){
  for(let w=S.week; w<=MAX_WEEK; w++){
    const rd=S.schedules[myLeague()][w-1];
    if(rd){
      for(const m of rd){
        if(m[0]===S.clubId) return 'дома vs '+S.clubs[m[1]].name+' (тур '+w+')';
        if(m[1]===S.clubId) return 'в гостях @ '+S.clubs[m[0]].name+' (тур '+w+')';
      }
    }
  }
  return '—';
}
function renderHub(app){
  const c=myClub();
  let h='';
  if(S.msg) h+='<div class="panel good">'+esc(S.msg)+'</div>';
  h+='<div class="header"><b>⚽ '+c.name+'</b>';
  h+='<span class="stat">Сезон <b>'+S.season+'</b></span>';
  h+='<span class="stat">Тур <b>'+Math.min(S.week,MAX_WEEK)+'</b></span>';
  h+='<span class="stat">Бюджет: <b>'+fmtM(c.budget)+'</b></span>';
  h+='<span class="stat">Мораль: <b>'+c.morale+'</b></span>';
  h+='<span class="stat">Далее: <b>'+nextFixtureText()+'</b></span>';
  h+='<span style="margin-left:auto"><button class="primary" onclick="startWeek()">▶ Играть тур</button>';
  h+='<button onclick="manualSave()">💾 Сохранить</button>';
  h+='<button onclick="toMenu()">🏠 Меню</button></span></div>';
  const tabs=[['ov','Обзор'],['sq','Состав'],['tc','Тактика'],['tbl','Таблица'],['cal','Календарь'],['tr','Трансферы'],['eu','Еврокубок']];
  h+='<div class="tabs">';
  for(const t of tabs) h+='<button class="'+(S.tab===t[0]?'on':'')+'" onclick="setTab(\''+t[0]+'\')">'+t[1]+'</button>';
  h+='</div><div class="panel">';
  if(S.tab==='ov') h+=tabOverview();
  else if(S.tab==='sq') h+=tabSquad();
  else if(S.tab==='tc') h+=tabTactics();
  else if(S.tab==='tbl') h+=tabTable(myLeague());
  else if(S.tab==='cal') h+=tabCalendar();
  else if(S.tab==='tr') h+=tabTransfers();
  else h+=tabEuro();
  h+='</div>';
  h+='<div class="center"><button class="danger" onclick="resetSave()">🗑 Начать карьеру заново (слот '+S.slot+')</button></div>';
  app.innerHTML=h;
}
function tabOverview(){
  const c=myClub();
  const ids=tableSort(myLeague());
  const pos=ids.indexOf(S.clubId)+1;
  const top=c.players.slice().sort((a,b)=>b.ovr-a.ovr).slice(0,5);
  let h='<h3>Положение в лиге: '+pos+'-е место</h3>';
  h+='<p class="muted">Схема: '+c.formation+' · Игроков: '+c.players.length+' · Зарплаты: '+fmtM(wageTotal(c)*0.6)+' в неделю</p>';
  if(S.euro){
    let euInfo='Не участвует';
    if(S.euro.ties.some(t=>t[0]===S.clubId||t[1]===S.clubId)) euInfo='Играет в '+S.euro.round;
    else if(S.euro.winner===S.clubId) euInfo='🏆 Победитель!';
    else if(S.euro.winners.includes(S.clubId)) euInfo='Прошёл '+S.euro.round;
    h+='<p class="muted">🇪🇺 Еврокубок: '+euInfo+'</p>';
  }
  h+='<h3>Лидеры команды</h3>';
  for(const p of top) h+='<div class="player"><span class="pos">'+p.pos+'</span><span class="ovr">'+p.ovr+'</span><span class="nm">'+esc(p.name)+'<small>'+p.age+' лет · цена '+fmtM(p.value)+(p.inj?' · 🚑 '+p.inj+' нед.':'')+'</small></span></div>';
  h+='<h3>Новости</h3>';
  for(const n of S.news.slice(0,7)) h+='<div class="ev"><span class="m">С'+n.s+'·Т'+n.w+'</span>'+esc(n.text)+'</div>';
  return h;
}
function tabSquad(){
  const c=myClub();
  let h='<p class="muted">Игроков: '+c.players.length+' из 30 · мин. 16. Травмы заживают со временем.</p>';
  const groups=[['ВРТ','Вратари'],['ЗАЩ','Защитники'],['ПЗС','Полузащитники'],['НАП','Нападающие']];
  for(const g of groups){
    const list=c.players.filter(p=>p.pos===g[0]).sort((a,b)=>b.ovr-a.ovr);
    h+='<h3>'+g[1]+'</h3>';
    list.forEach((p)=>{
      const idx=c.players.indexOf(p);
      h+='<div class="player"><span class="pos">'+p.pos+'</span><span class="ovr '+ (p.ovr>=85?'good':(p.ovr<65?'badc':'')) +'">'+p.ovr+'</span>';
      h+='<span class="nm">'+esc(p.name)+'<small>'+p.age+' лет · потенциал '+p.pot+' · цена '+fmtM(p.value)+' · зарплата '+fmtM(p.wage)+'/нед</small></span>';
      if(p.inj>0) h+='<span class="tag" style="color:var(--bad)">🚑 '+p.inj+' нед.</span>';
      if(windowsOpen()) h+='<button onclick="sellPlayer('+idx+')">Продать</button>';
      h+='</div>';
    });
  }
  return h;
}
function tabTactics(){
  const c=myClub();
  let h='<p>Схема задаёт число мест в основе. Состав собираешь вручную: добавляй игроков из запаса, убирай лишних. Если мест не хватает — игра достроит состав лучшими по рейтингу.</p>';
  for(const f in FORMS) h+='<button class="'+(c.formation===f?'primary':'')+'" onclick="setFormation(\''+f+'\')">'+f+'</button>';
  h+='<button onclick="clearLineup()">⚙ Авто-состав</button>';
  const xi=pickXI(c);
  const f=FORMS[c.formation]||FORMS['4-3-3'];
  const lim={gk:f[0],def:f[1],mid:f[2],fw:f[3]};
  h+='<h3>Текущий состав ('+c.formation+')</h3>';
  const rows=[['gk','ВРТ'],['def','ЗАЩ'],['mid','ПЗС'],['fw','НАП']];
  for(const r of rows){
    h+='<p class="muted">'+r[1]+': занято '+xi[r[0]].length+' из '+lim[r[0]]+'</p>';
    xi[r[0]].forEach((p)=>{
      const manual=c.lineup&&c.lineup.includes(p.name);
      const idx=c.players.indexOf(p);
      h+='<div class="player"><span class="pos">'+r[1]+'</span><span class="ovr">'+p.ovr+'</span>';
      h+='<span class="nm">'+esc(p.name)+(manual?' <span class="tag" style="color:var(--accent)">твой выбор</span>':' <span class="muted">авто</span>')+'</span>';
      h+='<button onclick="rmLineup(\''+p.name.replace(/'/g,"\\'")+'\')">✖</button>';
      h+='<button onclick="addLineup('+idx+')">↺</button>';
      h+='</div>';
    });
  }
  h+='<h3>Запас (нажми, чтобы поставить в основу)</h3>';
  xi.bench.forEach((p)=>{
    const idx=c.players.indexOf(p);
    h+='<div class="player"><span class="pos">'+p.pos+'</span><span class="ovr '+ (p.ovr>=85?'good':'') +'">'+p.ovr+'</span>';
    h+='<span class="nm">'+esc(p.name)+'<small>'+p.age+' лет'+(p.inj?' · 🚑 травма':'')+'</small></span>';
    h+=(p.inj?'':'<button class="primary" onclick="addLineup('+idx+')">＋ В основу</button>');
    h+='</div>';
  });
  return h;
}
function tabTable(lid){
  const ids=tableSort(lid);
  const L=LEAGUES.find(x=>x.id===lid);
  let h='<h3>'+L.short+' — сезон '+S.season+'</h3>';
  h+='<table><tr><th>#</th><th>Клуб</th><th>И</th><th>В</th><th>Н</th><th>П</th><th>ГЗ</th><th>ГП</th><th>О</th></tr>';
  ids.forEach((id,i)=>{
    const t=S.table[lid][id];
    const cls=(id===S.clubId?' class="myrow"':(i<3?' class="euro4"':''));
    h+='<tr'+cls+'><td>'+(i+1)+'</td><td>'+esc(S.clubs[id].name)+'</td><td>'+(t.w+t.d+t.l)+'</td><td>'+t.w+'</td><td>'+t.d+'</td><td>'+t.l+'</td><td>'+t.gf+'</td><td>'+t.ga+'</td><td><b>'+t.pts+'</b></td></tr>';
  });
  h+='</table><p class="muted">Топ-3 лиги (+ лучший 4-й) попадают в Еврокубок.</p>';
  return h;
}
function tabCalendar(){
  let h='<h3>Календарь и результаты</h3><table><tr><th>Тур</th><th></th><th>Матч</th><th>Счёт</th></tr>';
  for(let w=1;w<=MAX_WEEK;w++){
    const rd=S.schedules[myLeague()][w-1];
    if(rd){
      for(const m of rd){
        if(m[0]!==S.clubId&&m[1]!==S.clubId) continue;
        const done=S.history.find(x=>x.w===w&&x.type==='lg'&&x.h===m[0]&&x.a===m[1]);
        const home=done?done.gh:null, away=done?done.ga:null;
        const opp=S.clubs[m[0]===S.clubId?m[1]:m[0]].name;
        const res=done?(m[0]===S.clubId?home+' : '+away:away+' : '+home):'—';
        h+='<tr'+(done?'':' class="myrow"')+'><td>'+w+'</td><td>'+(done?'':'🕐')+'</td><td>'+(m[0]===S.clubId?'🏠':'✈')+' vs '+esc(opp)+'</td><td>'+res+'</td></tr>';
      }
    }
    if(S.euro&&EURO_WEEKS.includes(w)){
      const done=S.history.find(x=>x.w===w&&x.type==='eu'&&(x.h===S.clubId||x.a===S.clubId));
      if(done){
        const res=done.h===S.clubId?done.gh+' : '+done.ga:done.ga+' : '+done.gh;
        h+='<tr><td>'+w+'</td><td>🇪🇺</td><td>'+(done.h===S.clubId?'🏠':'✈')+' Еврокубок</td><td>'+res+'</td></tr>';
      }
    }
  }
  h+='</table>';
  return h;
}
function tabTransfers(){
  const c=myClub();
  let h='<h3>Трансферы</h3>';
  h+='<p>'+(windowsOpen()?'<span class="good">Окно ОТКРЫТО</span>':'<span class="badc">Окно закрыто</span>')+' · Бюджет: <b>'+fmtM(c.budget)+'</b></p>';
  if(S.offers.length){
    h+='<h3>Предложения по твоим игрокам</h3>';
    S.offers.forEach((o,i)=>{
      h+='<div class="player"><span class="pos">'+o.p.pos+'</span><span class="ovr">'+o.p.ovr+'</span>';
      h+='<span class="nm">'+esc(o.p.name)+'<small>'+o.from+' предлагает '+fmtM(o.amount)+'</small></span>';
      h+='<button class="primary" onclick="acceptOffer('+i+')">Принять</button><button onclick="rejectOffer('+i+')">Отклонить</button></div>';
    });
  }
  h+='<h3>Рынок игроков</h3>';
  if(!windowsOpen()) h+='<p class="muted">Покупать можно в туры 1–4 и 20–24. Продавать — тоже.</p>';
  const list=marketList();
  for(let i=0;i<list.length;i++){
    const e=list[i];
    const p=e.player;
    h+='<div class="player"><span class="pos">'+p.pos+'</span><span class="ovr">'+p.ovr+'</span>';
    h+='<span class="nm">'+esc(p.name)+'<small>'+(e.free?'Свободный агент':esc(e.club.name))+' · '+p.age+' лет · потенциал '+p.pot+' · цена '+(e.free?fmtM(p.value):fmtM(+(p.value*1.25).toFixed(1)))+'</small></span>';
    h+=(windowsOpen()?'<button class="primary" onclick="buyM('+i+')">Купить</button>':'');
    h+='</div>';
  }
  return h;
}
function tabEuro(){
  let h='<h3>🇪🇺 Еврокубок — '+S.season+' сезон</h3>';
  if(!S.euro){ h+='<p class="muted">Розыгрыш скоро начнётся.</p>'; return h; }
  h+='<p class="muted">Стадия: <b>'+S.euro.round+'</b> · матчи в туры '+EURO_WEEKS.join(', ')+'.</p>';
  if(S.euro.history.length){
    h+='<h3>Прошедшие стадии</h3>';
    for(const r of S.euro.history) h+='<p class="muted">'+r.round+': дальше прошли — '+r.winners.join(', ')+'.<br></p>';
  }
  if(S.euro.winner!=null){ h+='<p class="good">🏆 Победитель турнира: '+esc(S.clubs[S.euro.winner].name)+'</p>'; return h; }
  h+='<h3>Пары текущей стадии</h3>';
  for(const t of S.euro.ties){
    const mine=(t[0]===S.clubId||t[1]===S.clubId);
    const done=S.history.find(x=>x.w===S.week&&x.type==='eu'&&(x.h===t[0]&&x.a===t[1]||x.h===t[1]&&x.a===t[0]));
    h+='<div class="player"><span class="nm"><b>'+esc(S.clubs[t[0]].name)+'</b> — <b>'+esc(S.clubs[t[1]].name)+'</b>'+(mine?' <span class="tag" style="color:var(--accent)">твой матч</span>':'')+(done?' <small>'+done.gh+':'+done.ga+'</small>':'')+'</span></div>';
  }
  return h;
}
function renderMatch(app){
  const L=S.live;
  const hc=S.clubs[L.home], ac=S.clubs[L.away];
  let h='<div class="panel center"><span class="tag">'+(L.type==='eu'?'🇪🇺 Еврокубок':'🏟 Чемпионат')+' · тур '+Math.min(S.week,MAX_WEEK)+'</span>';
  h+='<h2>'+esc(hc.name)+' — '+esc(ac.name)+'</h2>';
  h+='<div class="score">'+L.hs+' : '+L.as+'<span>'+L.min+'-я минута · '+(L.autoPlay?'▶ идёт сам ('+SPEEDS[speedIdx].l+')':'⏸ пауза')+'</span></div></div>';
  h+='<div class="panel"><b>Управление:</b> ';
  h+='<button class="primary" onclick="toggleAuto()">'+(L.autoPlay?'⏸ Пауза':'▶ Автоигра')+'</button>';
  h+='<button onclick="cycleSpeed()">⏩ Скорость '+SPEEDS[speedIdx].l+'</button>';
  h+='<button onclick="tactic(\'attack\')">⚽ Атаковать</button>';
  h+='<button onclick="tactic(\'park\')">🛡 Сушить</button>';
  h+='<button onclick="tactic(\'normal\')">⚖ План</button>';
  h+='<button onclick="toggleSub()">'+(L.subMode?'✖ Замены':'🔁 Замены')+'</button>';
  h+=' <span class="muted">Замен: '+L.subsLeft+'</span></div>';
  if(L.subMode){
    h+='<div class="panel"><h3>Замены</h3>';
    if(!L.selOut) h+='<p class="muted">Сначала выбери игрока, которого заменишь (кликни по нему в списке основы).</p>';
    else h+='<p class="muted">Замена: игрок на поле выбран. Теперь выбери запасного.</p>';
    const rows=[['gk','ВРТ'],['def','ЗАЩ'],['mid','ПЗС'],['fw','НАП']];
    h+='<h3>Основа (кликни, чтобы заменить)</h3>';
    for(const r of rows){
      L.xiH[r[0]].forEach((p,i)=>{
        const sel=L.selOut&&L.selOut.pos===r[0]&&L.selOut.idx===i;
        h+='<div class="player '+(sel?'sel':'')+'" onclick="selOut(\'h\',\''+r[0]+'\','+i+')"><span class="pos">'+r[1]+'</span><span class="ovr">'+p.ovr+'</span><span class="nm">'+esc(p.name)+'</span></div>';
      });
    }
    h+='<h3>Запас</h3>';
    L.xiH.bench.forEach((p,i)=>{
      h+='<div class="player" onclick="doSub('+i+')"><span class="pos">'+p.pos+'</span><span class="ovr">'+p.ovr+'</span><span class="nm">'+esc(p.name)+'<small>нажми, чтобы выпустить</small></span></div>';
    });
    h+='</div>';
  }
  h+='<div class="panel"><h3>События матча</h3><div class="events">';
  for(const e of L.events) h+='<div class="ev '+(e.cls||'')+'"><span class="m">'+e.m+'\''+'</span>'+esc(e.text)+'</div>';
  h+='</div></div>';
  h+='<div class="center"><button class="primary" onclick="liveTick(90)">⏩ До конца матча</button></div>';
  app.innerHTML=h;
}

/* ---------- Запуск ---------- */
function startApp(){ injectStyles(); render(); }
if(typeof document!=='undefined'&&typeof LEAGUES!=='undefined') startApp();
