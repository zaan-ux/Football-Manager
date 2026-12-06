'use strict';
/* ФУТБОЛЬНЫЙ МЕНЕДЖЕР v5.3.6 — база v5.3.5 + карточка игрока в «Составе»: статистика, контракт, продажа с потолком цены по рейтингу (60-75:+3, 75-80:+5, 80-85:+10, 85-91:+30 млн €). Требует data.js ВЫШЕ game.js в index.html. */
const $=(id)=>document.getElementById(id);
const ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const pick=(a)=>a[Math.floor(Math.random()*a.length)];
const chance=(p)=>Math.random()<p;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmtM=(m)=>m>=1000?(m/1000).toFixed(2)+' млрд €':(m>=1?m.toFixed(1)+' млн €':Math.round(m*1000)+' тыс. €');
const shuffle=(a)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;};
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const esc=(s)=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const MAX_WEEK=38, EURO_WEEKS=[10,16,22,28,33,37];
const FORMS={'4-3-3':[1,4,3,3],'4-4-2':[1,4,4,2],'3-5-2':[1,3,5,2],'4-2-3-1':[1,4,5,1],'5-3-2':[1,5,3,2]};
const SLOTS=3, SPEEDS=[{ms:1100,l:'1x'},{ms:450,l:'2x'},{ms:150,l:'4x'}];
function injectStyles(){
  if(document.getElementById('fm_style')) return;
  const st=document.createElement('style'); st.id='fm_style';
  st.textContent=`
:root{--accent:#1d8a7f;--teal:#2f7f75;--panel:#fff;--line:#d4e0dd;--txt:#2c3e46;--dim:#7d929c;--bad:#d9534f;--good:#2e9e6b;--sh:0 2px 8px rgba(44,62,70,.08)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;background:linear-gradient(180deg,#eef3f2,#e2ebe9 80%);color:var(--txt);font-family:'Segoe UI',system-ui,Arial,sans-serif}
#app{max-width:520px;margin:0 auto;padding:10px 12px 40px}
.center{text-align:center}.muted{color:var(--dim)}.good{color:var(--good)}.badc{color:var(--bad)}
.startlogo{font-size:28px;font-weight:900;text-align:center;padding:28px 8px 6px;color:var(--accent)}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px;margin:10px 0;box-shadow:var(--sh)}
.panel.good{border-color:var(--good);background:#e9f7f0}
h2,h3{margin:10px 0 6px;color:var(--accent)}
.header{display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:12px;margin:6px 0 12px;box-shadow:var(--sh)}
.header b{font-size:19px;width:100%;color:var(--accent)}
.stat{font-size:12px;color:var(--dim);background:#eef3f1;padding:3px 9px;border-radius:20px}
button{background:#fff;color:var(--accent);border:1px solid var(--line);border-radius:22px;padding:9px 15px;font-size:14px;font-weight:700;cursor:pointer;margin:3px 4px 3px 0;box-shadow:0 1px 4px rgba(44,62,70,.08)}
button:active{transform:scale(.96)}
button.primary{background:var(--accent);color:#fff;border-color:transparent;box-shadow:0 3px 10px rgba(29,138,127,.4)}
button.danger{background:#fdf1f0;border-color:#f2c8c6;color:var(--bad)}
.seg{display:flex;background:#e4edeb;border-radius:14px;padding:4px;gap:4px;margin:8px 0}
.seg button{flex:1;border:none;background:transparent;border-radius:10px;padding:9px 6px;font-size:13px;margin:0;box-shadow:none}
.seg button.on{background:var(--accent);color:#fff}
.grid{display:grid;gap:8px}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}
@media(max-width:420px){.g3{grid-template-columns:repeat(2,1fr)}}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:11px;cursor:pointer;box-shadow:var(--sh)}
.card b{font-size:16px}.card .muted{font-size:12px;margin-top:2px}
.card.sel{border-color:var(--accent);background:#e6f4f1;box-shadow:0 0 0 2px rgba(29,138,127,.3)}
.nextmatch{display:flex;align-items:center;gap:10px;background:#e6f4f1;border:1px solid rgba(29,138,127,.35);border-radius:14px;padding:12px;margin:10px 0}
.nextmatch>div{flex:1}
.adbtn{width:100%;text-align:center;margin:6px 0 2px}
input.mkt{width:100%;background:#fff;border:1px solid var(--line);border-radius:12px;color:var(--txt);padding:10px 12px;font-size:14px;margin:4px 0 8px;outline:none}
input.mkt:focus{border-color:var(--accent)}
.player{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:6px 0;box-shadow:var(--sh)}
.player.sel{border-color:var(--accent)}.player.tired{border-color:rgba(217,83,79,.5)}
.pos{background:#2e9e6b;color:#fff;font-weight:800;font-size:11px;border-radius:8px;padding:3px 7px;min-width:38px;text-align:center}
.ovr{font-weight:900;font-size:16px;min-width:30px;text-align:center;color:var(--accent)}
.ovr.good{color:var(--good)}.ovr.badc{color:var(--bad)}
.nm{flex:1;font-size:14px;font-weight:600;min-width:0}
.nm small{display:block;color:var(--dim);font-weight:400;font-size:11px;margin-top:2px}
.tag{font-size:11px;font-weight:700}
.score{font-size:44px;font-weight:900;letter-spacing:2px;color:var(--accent)}
.score span{display:block;font-size:13px;color:var(--dim);font-weight:400;letter-spacing:0}
.pitch{position:relative;background:linear-gradient(180deg,#2fa45c,#1d8a4b 55%,#17763f);border-radius:14px;aspect-ratio:3/4;overflow:hidden;border:3px solid #d4e0dd;margin:8px 0}
.pitch:before{content:'';position:absolute;left:50%;top:0;bottom:0;width:2px;background:rgba(255,255,255,.45)}
.pitch:after{content:'';position:absolute;left:50%;top:50%;width:26%;aspect-ratio:1;border:2px solid rgba(255,255,255,.45);border-radius:50%;transform:translate(-50%,-50%)}
.dot{position:absolute;width:40px;height:48px;transform:translate(-50%,-50%);filter:drop-shadow(0 2px 4px rgba(0,0,0,.45))}
.dot .av{display:block;width:34px;height:34px;border-radius:50%;overflow:hidden;margin:0 auto;border:2px solid #fff;background:#ccc;box-shadow:0 2px 4px rgba(0,0,0,.4)}
.dot .num{display:block;text-align:center;font-size:10px;font-weight:800;color:#fff;text-shadow:0 1px 2px #000;line-height:12px;margin-top:1px}
.dot .sb{display:block;text-align:center;font-size:8px;font-weight:700;color:#fff;text-shadow:0 1px 2px #000;line-height:10px;white-space:nowrap;overflow:hidden}
.dot.opp .av{border-color:#cfe4f7}
.dot.gk .av{border-color:#ffd23f;box-shadow:0 0 0 2px rgba(255,210,63,.6)}
.dot.empty{background:rgba(255,255,255,.25);border:2px dashed rgba(255,255,255,.9);box-shadow:none;border-radius:50%;width:36px;height:36px;flex-direction:column;display:flex;align-items:center;justify-content:center}
.dot.empty .ph{font-size:15px;font-weight:800;color:#fff;line-height:16px}
.dot.empty .lb{font-size:8px;font-weight:700;color:#eafff2;line-height:9px}
.dot.pick{box-shadow:0 0 0 3px #ffd23f;border-radius:50%}
.av{display:inline-block;width:24px;height:24px;border-radius:50%;overflow:hidden;vertical-align:-6px;background:#dde8e5}
.av svg,.dot .av svg{width:100%;height:100%;display:block}
.events{max-height:280px;overflow-y:auto}
.ev{padding:6px 8px;border-left:3px solid var(--line);margin:4px 0;font-size:13px}
.ev.goal{border-color:var(--accent);background:#e6f4f1;font-weight:700}
.ev.red{border-color:var(--bad);background:#fdf1f0}
.ev.info{color:var(--dim)}
.ev .m{color:var(--dim);font-weight:700;margin-right:6px}
table{width:100%;border-collapse:collapse;font-size:13px}
th{color:var(--dim);text-align:left;padding:6px 4px;border-bottom:2px solid var(--accent)}
td{padding:6px 4px;border-bottom:1px solid var(--line)}
tr.myrow td{background:#e6f4f1;font-weight:700}
tr.euro4 td:first-child{color:var(--good);font-weight:800}
.bar{height:10px;background:#dde8e5;border-radius:8px;overflow:hidden;margin:4px 0 8px}
.bar>i{display:block;height:100%;border-radius:8px}
.trophy{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px;margin:6px 0;box-shadow:var(--sh)}
.trophy .ic{font-size:26px}
.nav{position:sticky;top:0;z-index:50;display:flex;background:var(--teal);margin:0 -12px;box-shadow:0 2px 8px rgba(47,127,117,.35)}
.nav button{flex:1;background:transparent;border:none;border-radius:0;margin:0;padding:8px 2px 9px;font-size:10px;color:#cfe8e4;font-weight:700;box-shadow:none}
.nav .ic{display:block;font-size:19px;margin-bottom:2px}
.nav button.on{color:#fff}
.nav button.on:after{content:'';display:block;height:3px;background:#ffd23f;border-radius:2px;margin:3px 4px 0}
.fired{padding:40px 10px;text-align:center}
.fired .big{font-size:56px}
`;
  document.head.appendChild(st);
}
function playerValue(ovr,age){
  const base=Math.pow(Math.max(ovr-40,1),3)/800;
  const f=age<=21?1.6:(age<=25?1.35:(age<=29?1.0:(age<=32?0.65:0.4)));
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
  return {name:name,pos:pos,age:age,ovr:ovr,pot:pot,inj:0,fit:100,value:value,wage:+(0.1+value*0.004).toFixed(2),num:ri(1,99),goals:0};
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
function fillSquad(list,league,rating){
  const need={'ВРТ':3,'ЗАЩ':7,'ПЗС':8,'НАП':4};
  const cnt={};
  for(const p of list) cnt[p.pos]=(cnt[p.pos]||0)+1;
  while(list.length<22){
    let pos=null;
    for(const k of ['ВРТ','ЗАЩ','ПЗС','НАП']){ if((cnt[k]||0)<need[k]){ pos=k; break; } }
    if(!pos) pos=pick(['ВРТ','ЗАЩ','ПЗС','НАП']);
    list.push(mkPlayer(genName(league),pos,clamp(rating-ri(1,8),55,88),ri(17,29)));
    cnt[pos]=(cnt[pos]||0)+1;
  }
  return list;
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
function buildWorld(){
  const clubs=[]; let id=0;
  for(const L of LEAGUES){
    for(const t of L.teams){
      const base=t.players?realPlayers(t.players,t.r):genPlayers(L.id,t.r);
      clubs.push({id:id, league:L.id, name:t.n, stadium:t.s, rating:t.r, formation:'4-3-3',
        budget:clamp(Math.round((t.r-68)*15+20),20,200),
        players:fillSquad(base,L.id,t.r),
        morale:70, adUsed:false});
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
let S=null, startLeague=null, startTeam=-1, pendingSlot=-1, startMsg=null, autoTimer=null, autoOn=true, speedIdx=0;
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
     freeAgents:[], marketCache:null, marketCacheWeek:-1, weekPlayed:[], live:null, pre:null,
     trophies:[], trust:{owner:65,fans:65}, sacked:false, offerScr:null, sellScr:null,
     mkt:{q:'',pos:'all',sort:'ovr',tab:'search'}};
  genFreeAgents();
  setupEuro();
  addNews('Добро пожаловать в '+clubs[clubId].name+'! Бюджет: '+fmtM(clubs[clubId].budget)+'. Состав собирай на доске перед матчем!');
  save();
}
const myClub=()=>S.clubs[S.clubId];
const myLeague=()=>myClub().league;
const windowsOpen=()=>(S.week<=4)||(S.week>=20&&S.week<=24);
const wageTotal=(c)=>sum(c.players,p=>p.wage);
function ratingOf(id){ const c=S.clubs[id]; return c?c.rating:0; }
function addNews(t){ S.news.unshift({w:S.week,s:S.season,text:t}); if(S.news.length>40) S.news.pop(); }
function msg(t){ S.msg=t; }
function tableSort(lid){
  const t=S.table[lid];
  if(!t) return [];
  const rows=Object.keys(t).map(id=>({id:+id, t:t[id]})).filter(r=>S.clubs[r.id]);
  const allZero=rows.every(r=>r.t.pts===0);
  if(allZero) return rows.map(r=>r.id).sort((a,b)=>ratingOf(b)-ratingOf(a));
  return rows
    .sort((a,b)=> b.t.pts-a.t.pts || (b.t.gf-b.t.ga)-(a.t.gf-a.t.ga) || b.t.gf-a.t.gf || ratingOf(b)-ratingOf(a))
    .map(r=>r.id);
}
function groupSort(g){
  return Object.keys(g.table).map(Number)
    .filter(id=>S.clubs[id])
    .sort((a,b)=> g.table[b].pts-g.table[a].pts || (g.table[b].gf-g.table[b].ga)-(g.table[a].gf-g.table[a].ga) || g.table[b].gf-g.table[a].gf || ratingOf(b)-ratingOf(a));
}
const bucketOf=(pos)=>pos==='ВРТ'?'gk':(pos==='ЗАЩ'?'def':(pos==='ПЗС'?'mid':'fw'));
const effOvr=(p)=>{ if(!p) return 60; return p.ovr*(0.72+0.28*((p.fit==null?100:p.fit)/100)); };
function pickXI(c){
  const f=FORMS[c.formation]||FORMS['4-3-3'];
  const fit=c.players.filter(p=>p.inj===0);
  const byPos={};
  for(const p of fit){ const k=bucketOf(p.pos); if(!byPos[k]) byPos[k]=[]; byPos[k].push(p); }
  for(const k in byPos) byPos[k].sort((a,b)=>effOvr(b)-effOvr(a));
  const xi={gk:[],def:[],mid:[],fw:[],bench:[]};
  ['gk','def','mid','fw'].forEach((k,idx)=>{ xi[k]=(byPos[k]||[]).slice(0,f[idx]); });
  const used=new Set([...xi.gk,...xi.def,...xi.mid,...xi.fw]);
  xi.bench=fit.filter(p=>!used.has(p));
  return xi;
}
function fatigueMatch(xi,bench){
  for(const k of ['gk','def','mid','fw']){
    for(const p of xi[k]){
      if(!p) continue;
      p.fit=clamp((p.fit==null?100:p.fit)-ri(14,22),15,100);
      if(p.fit<35 && chance(0.04)) p.inj=Math.max(p.inj,ri(1,2));
    }
  }
  for(const p of (bench||[])) p.fit=clamp((p.fit==null?100:p.fit)+12,0,100);
}
function recoverAll(){
  for(const c of S.clubs){ for(const p of c.players) p.fit=clamp((p.fit==null?100:p.fit)+6,0,100); }
}
const avgF=(a)=>a.length?sum(a,effOvr)/a.length:60;
function strengthOf(xi){
  const gk=avgF(xi.gk), defn=avgF(xi.def), mid=avgF(xi.mid), fw=avgF(xi.fw);
  return {att:fw*0.55+mid*0.45, def:gk*0.45+defn*0.55};
}
const overallOf=(c)=>{const s=strengthOf(pickXI(c));return Math.round((s.att+s.def)/2);};
const mm=(c)=>0.95+c.morale*0.0007;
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
function distributeGoals(c,n){
  const xi=pickXI(c);
  const all=[...xi.fw,...xi.mid,...xi.def].filter(Boolean);
  if(!all.length) return;
  for(let i=0;i<n;i++){
    const pool=all.map(p=>({p:p,w:(p.pos==='НАП'?4:(p.pos==='ПЗС'?2.5:0.6))}));
    let r=Math.random()*sum(pool,x=>x.w);
    for(const x of pool){ r-=x.w; if(r<=0){ x.p.goals=(x.p.goals||0)+1; break; } }
  }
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
    distributeGoals(hc,gh); distributeGoals(ac,ga);
    for(const c of [hc,ac]){
      const xi=pickXI(c);
      fatigueMatch(xi,xi.bench);
    }
  }
}
function trustAfter(res){
  const t=S.trust;
  if(res>0){ t.owner=clamp(t.owner+3,0,100); t.fans=clamp(t.fans+4,0,100); }
  else if(res===0){ t.owner=clamp(t.owner+1,0,100); t.fans=clamp(t.fans-1,0,100); }
  else { t.owner=clamp(t.owner-4,0,100); t.fans=clamp(t.fans-5,0,100); }
  if(t.owner<=0){ S.sacked=true; S.view='fired'; stopAuto(); save(); render(); return true; }
  return false;
}
function userRes(hid,aid,gh,ga){
  const my=(hid===S.clubId)?gh:ga, op=(hid===S.clubId)?ga:gh;
  return my>op?1:(my<op?-1:0);
}
function setupEuro(){
  let cand=[];
  for(const L of LEAGUES){ const ids=tableSort(L.id); cand.push(...ids.slice(0,3)); }
  const fourths=[];
  for(const L of LEAGUES){ const ids=tableSort(L.id); if(ids.length>3) fourths.push(ids[3]); }
  fourths.sort((a,b)=>ratingOf(b)-ratingOf(a));
  if(fourths.length) cand.push(fourths[0]);
  let guard=0;
  while(cand.length<16 && guard++<200){
    const L=LEAGUES[ri(0,LEAGUES.length-1)];
    const ids=tableSort(L.id);
    const candId=ids[ri(4,5)];
    if(candId!=null && !cand.includes(candId)) cand.push(candId);
  }
  cand=cand.filter(id=>S.clubs[id]);
  cand.sort((a,b)=>ratingOf(b)-ratingOf(a));
  cand=cand.slice(0,16);
  while(cand.length<16){
    const extra=S.clubs.find(c=>!cand.includes(c.id));
    if(!extra) break;
    cand.push(extra.id);
  }
  const groups=[[],[],[],[]];
  cand.forEach((id,i)=>{
    const row=Math.floor(i/4), col=i%4;
    const pos=(row%2===0)?col:3-col;
    groups[pos].push(id);
  });
  const G=groups.map((ids,gi)=>{
    const table={};
    ids.forEach(id=>{table[id]={pts:0,w:0,d:0,l:0,gf:0,ga:0};});
    return {name:'Группа '+'ABCD'[gi], teams:ids, table:table, rounds:roundRobin(ids).slice(0,3)};
  });
  S.euro={stage:'group', round:'Групповой этап', groups:G, md:0, playoffs:null, history:[], winner:null};
}
function euroResult(g,h,a,gh,ga){
  const th=g.table[h], ta=g.table[a];
  th.gf+=gh; th.ga+=ga; ta.gf+=ga; ta.ga+=gh;
  if(gh>ga){th.pts+=3;th.w++;ta.l++;} else if(gh<ga){ta.pts+=3;ta.w++;th.l++;} else {th.pts++;ta.pts++;th.d++;ta.d++;}
  addNews('🌍 '+g.name+': '+S.clubs[h].name+' — '+S.clubs[a].name+' '+gh+':'+ga+'.');
}
function playoffResult(h,a,gh,ga){
  const P=S.euro.playoffs;
  const ti=P.ties.findIndex(t=>(t[0]===h&&t[1]===a)||(t[0]===a&&t[1]===h));
  if(ti<0) return;
  let winner;
  if(gh>ga) winner=h;
  else if(ga>gh) winner=a;
  else winner=(ratingOf(h)+Math.random()*7>ratingOf(a)+Math.random()*7)?h:a;
  P.winners.push(winner); P.ties.splice(ti,1);
  addNews('🌍 Плей-офф: '+S.clubs[h].name+' — '+S.clubs[a].name+' '+gh+':'+ga+(gh===ga?', пенальти: '+S.clubs[winner].name:'')+'.');
}
function applyEuroMatch(h,a,gh,ga){
  if(!S.euro) return;
  if(S.euro.stage==='group'){
    const g=S.euro.groups.find(x=>x.teams.includes(h)&&x.teams.includes(a));
    if(g) euroResult(g,h,a,gh,ga);
  } else if(S.euro.stage==='playoff'){
    playoffResult(h,a,gh,ga);
  }
}
function euroWeek(){
  if(!S.euro||!EURO_WEEKS.includes(S.week)) return;
  if(S.euro.stage==='group'){
    const gi=S.euro.md;
    if(gi>=3) return;
    for(const g of S.euro.groups){
      for(const m of g.rounds[gi]){
        const key=matchKey({home:m[0],away:m[1]});
        if(S.weekPlayed.includes(key)) continue;
        const r=simQuick(S.clubs[m[0]],S.clubs[m[1]]);
        distributeGoals(S.clubs[m[0]],r.gh); distributeGoals(S.clubs[m[1]],r.ga);
        euroResult(g,m[0],m[1],r.gh,r.ga);
        S.history.push({w:S.week,type:'eu',h:m[0],a:m[1],gh:r.gh,ga:r.ga});
        S.weekPlayed.push(key);
      }
    }
    S.euro.md++;
    if(S.euro.md>=3){
      const q=[];
      for(const g of S.euro.groups){ const ids=groupSort(g); q.push(ids[0],ids[1]); }
      shuffle(q);
      const ties=[];
      for(let i=0;i<q.length;i+=2) ties.push([q[i],q[i+1]]);
      S.euro.playoffs={ties:ties, winners:[]};
      S.euro.stage='playoff'; S.euro.round='1/4 финала';
      addNews('🌍 Групповой этап завершён. Стартует плей-офф!');
    }
  } else if(S.euro.stage==='playoff'){
    for(const t of S.euro.playoffs.ties.slice()){
      const key=matchKey({home:t[0],away:t[1]});
      if(S.weekPlayed.includes(key)) continue;
      const r=simQuick(S.clubs[t[0]],S.clubs[t[1]]);
      distributeGoals(S.clubs[t[0]],r.gh); distributeGoals(S.clubs[t[1]],r.ga);
      playoffResult(t[0],t[1],r.gh,r.ga);
      S.history.push({w:S.week,type:'eu',h:t[0],a:t[1],gh:r.gh,ga:r.ga});
      S.weekPlayed.push(key);
    }
    if(S.euro.playoffs.ties.length===0){
      if(S.euro.playoffs.winners.length===1){
        S.euro.winner=S.euro.playoffs.winners[0];
        S.euro.stage='done'; S.euro.round='Турнир завершён';
      } else {
        S.euro.history.push({round:S.euro.round, winners:S.euro.playoffs.winners.map(x=>S.clubs[x].name)});
        const w=shuffle(S.euro.playoffs.winners);
        const nt=[];
        for(let i=0;i<w.length;i+=2) nt.push([w[i],w[i+1]]);
        S.euro.playoffs={ties:nt, winners:[]};
        S.euro.round=(S.euro.round==='1/4 финала'?'1/2 финала':'Финал');
      }
    }
  }
}
function weeklyTick(){
  for(const c of S.clubs){
    c.budget=+(c.budget + 4 + c.rating*0.08 - wageTotal(c)*0.6).toFixed(1);
    if(c.budget>200) c.budget=200;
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
    c.adUsed=false;
    for(const p of c.players) if(p.inj>0) p.inj--;
  }
  recoverAll();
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
    const cost=+(askingPrice(p,seller)).toFixed(1);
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
      age:age,ovr:ovr,pot:Math.min(94,ovr+ri(0,4)),inj:0,fit:100,value:v,wage:+(0.1+v*0.004).toFixed(2),num:ri(1,99),goals:0});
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
const clubMarkup=(c)=>!c?1:(c.rating>=88?1.35:(c.rating>=84?1.22:(c.rating>=80?1.12:1.05)));
const askingPrice=(p,c)=>c?+(p.value*clubMarkup(c)).toFixed(1):p.value;
const mPrice=(e)=>e.free?e.player.value:askingPrice(e.player,e.club);
function mktFiltered(){
  let list=marketList().slice();
  if(S.mkt.tab==='free') list=list.filter(e=>e.free);
  if(S.mkt.pos!=='all') list=list.filter(e=>e.player.pos===S.mkt.pos);
  if(S.mkt.q){ const q=S.mkt.q.toLowerCase(); list=list.filter(e=>e.player.name.toLowerCase().includes(q)); }
  if(S.mkt.sort==='ovr') list.sort((a,b)=>b.player.ovr-a.player.ovr);
  else if(S.mkt.sort==='cheap') list.sort((a,b)=>mPrice(a)-mPrice(b));
  else list.sort((a,b)=>mPrice(b)-mPrice(a));
  return list;
}
function setMktTab(t){ S.mkt.tab=t; render(); }
function setMktPos(p){ S.mkt.pos=p; render(); }
function setMktSort(s){ S.mkt.sort=s; render(); }
function mktMore(){ S.mkt.limit=(S.mkt.limit||30)+30; render(); }
function mktType(v){ S.mkt.q=v; render(); const el=$('mkt_q'); if(el){ el.focus(); try{el.setSelectionRange(v.length,v.length);}catch(e){} } }
function marketList(){
  if(S.marketCache && S.marketCacheWeek===S.week) return S.marketCache;
  const list=[];
  for(const p of S.freeAgents) list.push({free:true, player:p});
  const pool=[];
  for(const c of S.clubs){
    if(c.id===S.clubId) continue;
    for(const p of c.players) pool.push({club:c, player:p});
  }
  shuffle(pool);
  list.push(...pool);
  S.marketCache=list; S.marketCacheWeek=S.week;
  return list;
}
function buyM(i){
  const entry=mktFiltered()[i];
  if(!entry) return;
  const c=myClub();
  if(!windowsOpen()){ msg('⛔ Трансферное окно закрыто! Окна: туры 1–4 и 20–24.'); render(); return; }
  if(c.players.length>=30){ msg('⛔ Состав переполнен (максимум 30 игроков).'); render(); return; }
  const p=entry.player;
  if(entry.free){
    const cost=mPrice(entry);
    if(c.budget<cost){ msg('⛔ Не хватает бюджета: нужно '+fmtM(cost)+'.'); render(); return; }
    c.budget=+(c.budget-cost).toFixed(1);
    const i2=S.freeAgents.indexOf(p); if(i2>=0) S.freeAgents.splice(i2,1);
    p.fit=100; c.players.push(p);
    addNews('✅ '+c.name+' подписал свободного агента '+p.name+' ('+p.ovr+') за '+fmtM(cost)+'.');
    S.marketCache=null; save(); render(); return;
  }
  const seller=entry.club;
  if(seller.players.length<=18){ msg('⛔ '+seller.name+' не продаст '+p.name+': состав останется ниже минимума.'); render(); return; }
  S.offerScr={p:p, clubId:seller.id, ask:mPrice(entry)};
  render();
}
function doOffer(){
  const o=S.offerScr;
  if(!o) return;
  const el=$('offer_amt');
  if(!el) return;
  const off=Math.round(parseFloat(String(el.value).replace(',','.'))*10)/10;
  if(!off||off<=0){ msg('⛔ Некорректная сумма.'); render(); return; }
  const c=myClub();
  if(off>c.budget){ msg('⛔ В бюджете нет столько: есть '+fmtM(c.budget)+'.'); render(); return; }
  const seller=S.clubs[o.clubId], p=o.p;
  const complete=()=>{
    c.budget=+(c.budget-off).toFixed(1);
    seller.budget=+(seller.budget+off).toFixed(1);
    const i2=seller.players.indexOf(p); if(i2>=0) seller.players.splice(i2,1);
    p.fit=100; c.players.push(p);
    addNews('✅ '+c.name+' купил '+p.name+' ('+p.ovr+') у '+seller.name+' за '+fmtM(off)+'.');
    S.offerScr=null; S.marketCache=null; save(); render();
  };
  if(off>=o.ask){ complete(); return; }
  if(off>=o.ask*0.9 && chance(0.5)){ msg('🤝 '+seller.name+' после раздумий согласился на '+fmtM(off)+' за '+p.name+'.'); complete(); return; }
  S.offerScr=null;
  addNews('❌ '+seller.name+' отклонил предложение '+fmtM(off)+' за '+p.name+'. Клуб просит '+fmtM(o.ask)+'.');
  msg('❌ '+seller.name+' отказал: мало денег. Цена клуба — '+fmtM(o.ask)+'.');
  save(); render();
}
function cancelOffer(){ S.offerScr=null; render(); }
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
const sellCap=(p)=>(p.ovr<=75?3:(p.ovr<=80?5:(p.ovr<=85?10:30)));
function openPlayer(idx){ const p=myClub().players[idx]; if(!p) return; S.sellScr={p:p}; render(); }
function closePlayer(){ S.sellScr=null; render(); }
function doSell(){
  const s=S.sellScr;
  if(!s) return;
  const c=myClub(), p=s.p;
  if(!windowsOpen()){ msg('⛔ Трансферное окно закрыто! Окна: туры 1–4 и 20–24.'); render(); return; }
  if(c.players.length<=16){ msg('⛔ Нельзя продавать: в составе должно оставаться минимум 16 игроков.'); render(); return; }
  const el=$('sell_amt');
  if(!el) return;
  const price=Math.round(parseFloat(String(el.value).replace(',','.'))*10)/10;
  if(!price||price<=0){ msg('⛔ Некорректная сумма.'); render(); return; }
  const cap=sellCap(p);
  if(price>p.value+cap){ msg('⛔ Максимум для '+p.name+': '+fmtM(p.value+cap)+' — потолок зависит от рейтинга.'); render(); return; }
  const idx=c.players.indexOf(p);
  if(idx<0){ S.sellScr=null; render(); return; }
  c.players.splice(idx,1);
  c.budget=+(c.budget+price).toFixed(1);
  addNews('💰 '+p.name+' продан за '+fmtM(price)+'.');
  S.sellScr=null;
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
function adAmount(){ const c=myClub(); return +(0.3+c.rating*0.01).toFixed(1); }
function adReward(){
  const c=myClub();
  if(c.adUsed){ msg('📺 Ролик уже показан на этой неделе. Жди следующего тура.'); render(); return; }
  c.adUsed=true;
  const amt=adAmount();
  c.budget=+(c.budget+amt).toFixed(1);
  msg('📺 Ролик показан: спонсор перечислил '+fmtM(amt)+' в бюджет.');
  save(); render();
}
function stopAuto(){ if(autoTimer){ clearTimeout(autoTimer); autoTimer=null; } }
function scheduleAuto(){
  stopAuto();
  if(!S||!S.live||!S.live.autoPlay||S.live.min>=90) return;
  autoTimer=setTimeout(()=>{ autoTimer=null; if(S&&S.live&&S.live.autoPlay) liveTick(10); }, SPEEDS[speedIdx].ms);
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
function setMatchView(v){ if(S.live){ S.live.viewT=v; render(); } }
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
    if(S.euro.stage==='group'){
      if(S.euro.md<3){
        for(const g of S.euro.groups){
          for(const m of g.rounds[S.euro.md]){
            if(m[0]===S.clubId||m[1]===S.clubId) out.push({type:'eu', home:m[0], away:m[1]});
          }
        }
      }
    } else if(S.euro.stage==='playoff'){
      for(const t of S.euro.playoffs.ties){
        if(t[0]===S.clubId||t[1]===S.clubId) out.push({type:'eu', home:t[0], away:t[1]});
      }
    }
  }
  return out;
}
function openLive(fx, xiH){
  if(S.weekPlayed.includes(matchKey(fx))){ const rest=userFixtures().find(f=>!S.weekPlayed.includes(matchKey(f))); if(rest) openPreMatch(rest); else finishWeek(); return; }
  const hc=S.clubs[fx.home], ac=S.clubs[fx.away];
  S.live={fx:fx, type:fx.type, home:fx.home, away:fx.away, min:0, hs:0, as:0, events:[],
    xiH:xiH||pickXI(hc), xiA:pickXI(ac), modsH:1, modsA:1, subsLeft:5, subMode:false, selOut:null,
    yl:{h:{},a:{}}, key:matchKey(fx), autoPlay:autoOn, viewT:'field'};
  S.live.events.push({m:0, cls:'info', text:(S.live.type==='eu'?'🌍 Еврокубок: ':'🏟 ')+hc.stadium+'. Свисток! '+hc.name+' — '+ac.name});
  S.view='match'; render(); scheduleAuto();
}
const xiAll=(xi)=>[...xi.gk,...xi.def,...xi.mid,...xi.fw];
function scorerPick(xi){
  const pool=[];
  for(const p of xi.fw) if(p) pool.push({p:p,w:4});
  for(const p of xi.mid) if(p) pool.push({p:p,w:2.5});
  for(const p of xi.def) if(p) pool.push({p:p,w:0.6});
  if(!pool.length) return null;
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
    if(chance(clamp(1.35*Math.pow(A.att/Math.max(B.def,40),2.4)*1.12*S.live.modsH*mm(hc)/90,0,0.12))){
      const p=scorerPick(S.live.xiH);
      if(p){
        p.goals=(p.goals||0)+1;
        S.live.hs++;
        S.live.events.push({m:S.live.min, cls:'goal', text:'⚽ ГОЛ! '+p.name+' ('+hc.name+') — '+S.live.hs+':'+S.live.as});
      }
    }
    if(chance(clamp(1.35*Math.pow(B.att/Math.max(A.def,40),2.4)*1.0*S.live.modsA*mm(ac)/90,0,0.12))){
      const p=scorerPick(S.live.xiA);
      if(p){
        p.goals=(p.goals||0)+1;
        S.live.as++;
        S.live.events.push({m:S.live.min, cls:'goal', text:'⚽ ГОЛ! '+p.name+' ('+ac.name+') — '+S.live.hs+':'+S.live.as});
      }
    }
    if(chance(0.012)) cardLive('h');
    if(chance(0.012)) cardLive('a');
    if(chance(0.0015)) injuryLive('h');
    if(chance(0.0015)) injuryLive('a');
    if(S.live.min===45) aiSub('a');
    if(S.live.min===80 && S.live.as>S.live.hs) aiSub('h');
    if(S.live.min===80 && S.live.hs>S.live.as) aiSub('a');
  }
  if(S.live.min>=90) finishLive(); else { render(); scheduleAuto(); }
}
function cardLive(side){
  const L=S.live;
  const xi=side==='h'?L.xiH:L.xiA;
  const all=xiAll(xi).filter(Boolean);
  if(!all.length) return;
  const p=pick(all);
  L.yl[side][p.name]=(L.yl[side][p.name]||0)+1;
  if(L.yl[side][p.name]>=2){
    L.events.push({m:L.min, cls:'red', text:'🟥 КРАСНАЯ карточка! '+p.name+' покидает поле'});
    for(const k of ['gk','def','mid','fw']){ const i=xi[k].indexOf(p); if(i>=0){ xi[k][i]=null; break; } }
    L[side==='h'?'modsH':'modsA']*=0.88;
  } else {
    L.events.push({m:L.min, cls:'', text:'🟨 Жёлтая карточка: '+p.name});
  }
}
function injuryLive(side){
  const L=S.live;
  const xi=side==='h'?L.xiH:L.xiA;
  const all=xiAll(xi).filter(Boolean);
  if(!all.length) return;
  const p=pick(all);
  p.inj=ri(1,3);
  L.events.push({m:L.min, cls:'', text:'🚑 Травма: '+p.name+' (вне игры '+p.inj+' нед.)'});
  const same=(xi.bench||[]).find(b=>b.pos===p.pos);
  if(same){
    for(const k of ['gk','def','mid','fw']){ const i=xi[k].indexOf(p); if(i>=0){ xi[k][i]=same; break; } }
    xi.bench.splice(xi.bench.indexOf(same),1);
    L.events.push({m:L.min, cls:'info', text:'🔁 Автозамена: '+same.name+' выходит на поле'});
  }
}
function aiSub(side){
  const L=S.live;
  const xi=side==='h'?L.xiH:L.xiA;
  if(!xi.bench.length) return;
  const all=xiAll(xi).filter(Boolean);
  if(!all.length) return;
  const out=all.sort((a,b)=>a.ovr-b.ovr)[0];
  const same=xi.bench.find(b=>bucketOf(b.pos)===bucketOf(out.pos))||xi.bench[0];
  if(!same) return;
  for(const k of ['gk','def','mid','fw']){ const i=xi[k].indexOf(out); if(i>=0){ xi[k][i]=same; break; } }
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
  xi[L.selOut.pos][L.selOut.idx]=b;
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
  fatigueMatch(L.xiH,L.xiH.bench);
  fatigueMatch(L.xiA,L.xiA.bench);
  applyResult(hc,ac,L.hs,L.as,L.type==='lg',true);
  S.history.push({w:S.week,type:L.type,h:L.home,a:L.away,gh:L.hs,ga:L.as});
  S.weekPlayed.push(L.key);
  if(L.type==='eu') applyEuroMatch(L.home,L.away,L.hs,L.as);
  S.live=null;
  if(L.home===S.clubId||L.away===S.clubId){
    if(trustAfter(userRes(L.home,L.away,L.hs,L.as))) return;
  }
  const fx=userFixtures().find(f=>!S.weekPlayed.includes(matchKey(f)));
  if(fx) openPreMatch(fx);
  else finishWeek();
}
function openPreMatch(fx){
  if(S.weekPlayed.includes(matchKey(fx))){
    const rest=userFixtures().find(f=>!S.weekPlayed.includes(matchKey(f)));
    if(rest) openPreMatch(rest); else finishWeek();
    return;
  }
  S.pre={fx:fx, xi:pickXI(myClub()), sel:null};
  S.view='pre'; render();
}
function preBack(){
  S.pre=null;
  S.view='hub';
  render();
}
function preFormation(f){
  myClub().formation=f;
  S.pre.xi=pickXI(myClub());
  S.pre.sel=null;
  save(); render();
}
function preAuto(){
  S.pre.xi=pickXI(myClub());
  S.pre.sel=null;
  msg('Состав собран автоматически: самые свежие игроки в основе.');
  render();
}
const ROWY={gk:88,def:70,mid:48,fw:26};
const ROWLBL={gk:'ВРТ',def:'ЗАЩ',mid:'ПЗС',fw:'НАП'};
function preSlotTap(k,i){
  const xi=S.pre.xi;
  if(xi[k][i]){
    xi.bench.push(xi[k][i]);
    xi[k][i]=null;
    S.pre.sel=null;
    render(); return;
  }
  S.pre.sel=(S.pre.sel&&S.pre.sel.k===k&&S.pre.sel.i===i)?null:{k:k,i:i};
  render();
}
function preAssign(idx){
  if(!S.pre.sel) return;
  const xi=S.pre.xi;
  const k=S.pre.sel.k, i=S.pre.sel.i;
  const p=xi.bench[idx];
  if(!p) return;
  if(p.inj>0){ msg('⛔ '+p.name+' травмирован.'); render(); return; }
  if(bucketOf(p.pos)!==k){ msg('⛔ На место «'+ROWLBL[k]+'» нужен игрок позиции '+ROWLBL[k]+'.'); render(); return; }
  const cur=xi[k][i];
  if(cur) xi.bench.push(cur);
  xi.bench.splice(idx,1);
  xi[k][i]=p;
  S.pre.sel=null;
  if((p.fit||100)<40) msg('⚠ '+p.name+' сильно устал ('+p.fit+'%) — будет играть хуже.');
  render();
}
function preStart(){
  const xi=S.pre.xi;
  let total=0, empty=false;
  for(const k of ['gk','def','mid','fw']){
    for(const p of xi[k]){ if(p) total++; else empty=true; }
  }
  if(empty||total!==11){ msg('⛔ Заполни все 11 мест на доске — сейчас '+total+'.'); render(); return; }
  const fx=S.pre.fx;
  S.pre=null;
  openLive(fx,xi);
}
function renderPre(app){
  const c=myClub();
  const fx=S.pre.fx;
  const opp=S.clubs[fx.home===S.clubId?fx.away:fx.home];
  const xi=S.pre.xi;
  const f=FORMS[c.formation]||FORMS['4-3-3'];
  const lim={gk:f[0],def:f[1],mid:f[2],fw:f[3]};
  let h='<div class="panel center">';
  h+='<span class="tag">'+(fx.type==='eu'?'🌍 Еврокубок':'🏟 Чемпионат')+' · тур '+Math.min(S.week,MAX_WEEK)+'</span>';
  h+='<h2>'+esc(c.name)+' — '+esc(opp.name)+'</h2>';
  h+='<p class="muted">Нажми пустое место на поле, затем игрока из запаса. Нажатие по игроку на поле — убрать в запас.</p></div>';
  h+='<div class="panel"><b>Схема:</b> ';
  for(const fm in FORMS) h+='<button class="'+(c.formation===fm?'primary':'')+'" onclick="preFormation(\''+fm+'\')">'+fm+'</button>';
  h+='<button onclick="preAuto()">⚙ Авто-состав</button></div>';
  h+='<div class="pitch">';
  for(const k of ['fw','mid','def','gk']){
    const n=lim[k];
    for(let i=0;i<n;i++){
      const x=n===1?50:(12+(76*i)/(n-1));
      const y=ROWY[k];
      const p=xi[k][i];
      if(p){
        h+='<div class="dot" style="left:'+x.toFixed(1)+'%;top:'+y+'%" onclick="preSlotTap(\''+k+'\','+i+')">'
          +'<span class="av">'+avatarSVG(p,false)+'</span>'
          +'<span class="sb">'+esc(p.name.split(' ').pop())+'</span></div>';
      } else {
        const sel=S.pre.sel&&S.pre.sel.k===k&&S.pre.sel.i===i;
        h+='<div class="dot empty'+(sel?' pick':'')+'" style="left:'+x.toFixed(1)+'%;top:'+y+'%" onclick="preSlotTap(\''+k+'\','+i+')">'
          +'<span class="ph">+</span><span class="lb">'+ROWLBL[k]+'</span></div>';
      }
    }
  }
  h+='</div>';
  if(S.pre.sel){
    h+='<div class="panel"><h3>Выбери игрока на место «'+ROWLBL[S.pre.sel.k]+'»</h3>';
    let any=false;
    xi.bench.forEach((p,idx)=>{
      if(bucketOf(p.pos)!==S.pre.sel.k) return;
      any=true;
      h+='<div class="player" onclick="preAssign('+idx+')"><span class="pos">'+p.pos+'</span><span class="ovr">'+p.ovr+'</span>';
      h+='<span class="nm">'+avatarHTML(p)+esc(p.name)+'</span>'+fitTag(p)+'</div>';
    });
    if(!any) h+='<p class="muted">Подходящих игроков в запасе нет — освободи место или смени схему.</p>';
    h+='<button onclick="preSlotTap(\''+S.pre.sel.k+'\','+S.pre.sel.i+')">Отмена</button></div>';
  } else {
    h+='<h3>Запас ('+xi.bench.length+')</h3>';
    xi.bench.forEach((p)=>{
      h+='<div class="player'+(p.inj>0?' tired':'')+'"><span class="pos">'+p.pos+'</span><span class="ovr">'+p.ovr+'</span>';
      h+='<span class="nm">'+avatarHTML(p)+esc(p.name)+(p.inj>0?'<small>🚑 травма</small>':'<small>нажми «+» на пустом месте на поле</small>')+'</span>'+fitTag(p)+'</div>';
    });
  }
  const filled=['gk','def','mid','fw'].reduce((s,k)=>s+xi[k].filter(Boolean).length,0);
  h+='<div class="center" style="margin-top:12px"><button class="primary" onclick="preStart()">▶ Начать матч ('+filled+'/11)</button> <button onclick="preBack()">← Назад</button></div>';
  app.innerHTML=h;
}
function startWeek(){
  const fx=userFixtures();
  if(fx.length) openPreMatch(fx[0]);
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
  euroWeek();
  weeklyTick();
  S.week++;
  S.weekPlayed=[];
  S.marketCache=null;
  if(S.week>MAX_WEEK) endSeason();
  save(); render();
}
function endSeason(){
  const champ=tableSort(myLeague())[0];
  const champName=S.clubs[champ].name;
  const euroIncome={};
  if(S.euro){
    for(const g of S.euro.groups){ for(const id of g.teams) euroIncome[id]=(euroIncome[id]||0)+20; }
    for(const r of S.euro.history){
      for(const nm of r.winners){
        const cc=S.clubs.find(x=>x.name===nm);
        if(cc) euroIncome[cc.id]=(euroIncome[cc.id]||0)+25;
      }
    }
    if(S.euro.winner!=null) euroIncome[S.euro.winner]=(euroIncome[S.euro.winner]||0)+60;
  }
  let myIncome=0;
  for(const L of LEAGUES){
    const order=tableSort(L.id);
    order.forEach((id,i)=>{
      const prize=25+(order.length-i)*6;
      const eu=euroIncome[id]||0;
      S.clubs[id].budget=+(S.clubs[id].budget+prize+eu).toFixed(1);
      if(S.clubs[id].budget>200) S.clubs[id].budget=200;
      if(id===S.clubId) myIncome=prize+eu;
    });
  }
  if(S.euro&&S.euro.winner!=null){
    const euName=S.clubs[S.euro.winner].name;
    addNews('🏆 Обладатель Еврокубка: '+euName+'.');
    S.trophies.push({season:S.season,type:'euro',club:S.euro.winner,text:euName+' выиграл Еврокубок'});
  }
  addNews('🏁 Сезон '+S.season+' завершён. Чемпион лиги: '+champName+'.');
  S.trophies.push({season:S.season,type:'champion',club:champ,text:champName+' — чемпион лиги'});
  if(champ===S.clubId){ addNews('🏆 ВЫ ЧЕМПИОН! Браво, тренер!'); S.trust.owner=clamp(S.trust.owner+12,0,100); S.trust.fans=clamp(S.trust.fans+15,0,100); }
  let best=null;
  for(const c of S.clubs){
    for(const p of c.players){
      const score=(p.goals||0)*2+p.ovr;
      if(!best||score>best.score) best={p:p,c:c,score:score};
    }
  }
  if(best){
    addNews('🥇 Золотой мяч получает '+best.p.name+' ('+best.c.name+') — '+best.p.goals+' голов в сезоне.');
    S.trophies.push({season:S.season,type:'ball',club:best.c.id,player:best.p.name,goals:best.p.goals,text:best.p.name+' — Золотой мяч'});
  }
  const ids=tableSort(myLeague());
  const pos=ids.indexOf(S.clubId)+1;
  if(pos>Math.ceil(ids.length*0.7)){ S.trust.owner=clamp(S.trust.owner-10,0,100); S.trust.fans=clamp(S.trust.fans-8,0,100); }
  else if(pos<=4 && champ!==S.clubId){ S.trust.owner=clamp(S.trust.owner+5,0,100); S.trust.fans=clamp(S.trust.fans+5,0,100); }
  addNews('💵 Доход за сезон: '+fmtM(myIncome)+' (место '+pos+' в лиге'+((euroIncome[S.clubId]||0)>0?'+ Еврокубок':'')+').');
  for(const c of S.clubs){
    for(const p of c.players){
      p.age++;
      if(p.age<24){ if(chance(0.65)) p.ovr=clamp(p.ovr+ri(1,3),55,94); }
      else if(p.age>=31){ if(chance(0.6)) p.ovr=clamp(p.ovr-ri(1,2),55,94); }
      p.goals=0; p.fit=100;
      p.value=playerValue(p.ovr,p.age);
      p.wage=+(0.1+p.value*0.004).toFixed(2);
    }
    c.morale=70;
    c.adUsed=false;
  }
  if(S.trust.owner<=0){ S.sacked=true; S.view='fired'; save(); return; }
  S.season++; S.week=1; S.weekPlayed=[];
  S.table={};
  for(const L of LEAGUES){
    S.table[L.id]={};
    S.clubs.filter(c=>c.league===L.id).forEach(c=>{S.table[L.id][c.id]={pts:0,w:0,d:0,l:0,gf:0,ga:0};});
  }
  S.schedules={};
  for(const L of LEAGUES){
    const ids2=S.clubs.filter(c=>c.league===L.id).map(c=>c.id);
    S.schedules[L.id]=roundRobin(ids2);
  }
  setupEuro();
  genFreeAgents();
  S.marketCache=null; S.offers=[]; S.live=null; S.pre=null; S.view='hub'; S.offerScr=null; S.sellScr=null;
  addNews('📅 Начинается сезон '+S.season+'! Новая жеребьёвка лиг и Еврокубка.');
}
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
  if(!o){ startMsg='Слот пуст.'; render(); return; }
  if(!Array.isArray(o.clubs)||!o.table||!o.schedules){
    startMsg='⚠ Слот '+n+' сделан в старой версии и несовместим. Начни новую карьеру в этом слоте.';
    render(); return;
  }
  S=o; S.slot=n;
  S.mkt=S.mkt||{q:'',pos:'all',sort:'ovr',tab:'search'};
  if(!S.trust) S.trust={owner:65,fans:65};
  if(!S.trophies) S.trophies=[];
  if(S.sacked==null) S.sacked=false;
  for(const c of S.clubs){
    c.budget=Math.min(+(+c.budget).toFixed(1),200);
    if(c.players.length<22) fillSquad(c.players,c.league,c.rating);
    for(const p of c.players){
      if(p.goals==null) p.goals=0;
      if(p.fit==null) p.fit=100;
    }
  }
  if(S.live) S.live=null;
  if(S.pre) S.pre=null;
  S.view='hub'; S.msg=null; S.offerScr=null; S.sellScr=null;
  try{
    if(!S.euro||!S.euro.groups||!S.euro.stage) setupEuro();
  }catch(e){
    setupEuro();
    S.msg='🌍 Еврокубок перерисован под новую систему групп.';
  }
  if(S.sacked) S.view='fired';
  render();
}
function deleteSlot(n){
  try{ localStorage.removeItem(slotKey(n)); }catch(e){}
  if(S&&S.slot===n){ S=null; startMsg='Слот '+n+' удалён. Можно начать новую карьеру.'; }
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
function render(){
  const app=$('app');
  if(!app) return;
  if(!S||S.view==='start'){ renderStart(app); return; }
  if(S.view==='pre'&&S.pre){ renderPre(app); return; }
  if(S.view==='match'&&S.live){ renderMatch(app); return; }
  if(S.view==='fired'){ renderFired(app); return; }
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
function setFormation(f){ myClub().formation=f; msg('Схема изменена: '+f+'.'); save(); render(); }
function hashStr(s){let h=0;for(let i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0;}return Math.abs(h);}
function avatarSVG(p,opp){
  const h=hashStr(p.name||'?');
  const skins=['#ffdbac','#f1c27d','#e0ac69','#c68642','#8d5524'];
  const hairs=['#1b1b1b','#3e2a1e','#6b4423','#a05a2c','#d8b26e','#c9c9c9'];
  const skin=skins[h%5];
  const hair=hairs[(h>>2)%6];
  const jcol=(p.pos==='ВРТ')?'#ffd23f':(opp?'#4aa3ff':'#35d07f');
  return '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">'
    +'<circle cx="20" cy="15" r="11" fill="'+skin+'"/>'
    +'<path d="M9 13 Q20 2 31 13 Q31 7 20 5 Q9 7 9 13 Z" fill="'+hair+'"/>'
    +'<circle cx="15.5" cy="15" r="1.6" fill="#222"/>'
    +'<circle cx="24.5" cy="15" r="1.6" fill="#222"/>'
    +'<path d="M16 20 Q20 23 24 20" stroke="#7a4a21" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
    +'<path d="M8 40 Q8 30 20 30 Q32 30 32 40 Z" fill="'+jcol+'"/>'
    +'</svg>';
}
function avatarHTML(p,cls){
  return '<span class="av '+(cls||'')+'">'+avatarSVG(p,false)+'</span>';
}
function fitTag(p){
  const f=(p.fit==null?100:p.fit);
  if(f>=85) return '';
  const col=f>=60?'var(--accent)':'var(--bad)';
  const warn=f<40?' ⚠':'';
  return '<span class="tag" style="color:'+col+'">🔋 '+f+'%'+warn+'</span>';
}
function slotCard(n){
  const o=slotData(n);
  let h='<div class="card">';
  h+='<b>Слот '+n+'</b>';
  if(o && !Array.isArray(o.clubs)){
    h+='<div class="muted">⚠ Сделан в старой версии</div>';
    h+='<button onclick="deleteSlot('+n+')">🗑 Стереть</button>';
    h+='</div>';
    return h;
  }
  if(o){
    const club=o.clubs[o.clubId];
    const tr=(o.trophies||[]).length;
    h+='<div class="muted">'+esc(club?club.name:'?')+' · сезон '+(o.season||1)+' · тур '+Math.min(o.week||1,MAX_WEEK)+(tr?' · 🏆 '+tr:'')+'</div>';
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
  h+='<div class="center muted">Топ-5 лиг · реальные цены · усталость · Еврокубок · Золотой мяч</div>';
  if(startMsg) h+='<div class="panel good">'+esc(startMsg)+'</div>';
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
function renderFired(app){
  let h='<div class="fired">';
  h+='<div class="big">💼</div>';
  h+='<h2>Вас уволили</h2>';
  h+='<p class="muted">Доверие владельца упало до нуля. Такое случается, когда результаты не радуют. Но карьера не закончена — трофеи остаются в истории.</p>';
  if(S&&S.trophies&&S.trophies.length){
    h+='<h3>Ваши трофеи</h3>';
    for(const t of S.trophies) h+='<div class="trophy"><span class="ic">'+(t.type==='champion'?'🏆':(t.type==='euro'?'🌍':'🥇'))+'</span><span>Сезон '+t.season+' — '+esc(t.text)+'</span></div>';
  }
  h+='<div style="margin-top:16px">';
  h+='<button class="primary" onclick="resetSave()">🔄 Начать заново (слот '+S.slot+')</button>';
  h+='<button onclick="toMenu()">🏠 В меню</button>';
  h+='</div></div>';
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
const NAV=[['ov','🏠','Клуб'],['sq','👥','Состав'],['tbl','📊','Таблица'],['tr','🔄','Трансферы'],['eu','🌍','Еврокубок'],['tp','🏆','Трофеи']];
function renderHub(app){
  const c=myClub();
  const t=S.trust;
  let h='<div class="nav">';
  for(const n of NAV) h+='<button class="'+(S.tab===n[0]?'on':'')+'" onclick="setTab(\''+n[0]+'\')"><span class="ic">'+n[1]+'</span>'+n[2]+'</button>';
  h+='</div>';
  if(S.msg) h+='<div class="panel good">'+esc(S.msg)+'</div>';
  h+='<div class="header"><b>⚽ '+esc(c.name)+'</b>';
  h+='<span class="stat">Сезон <b>'+S.season+'</b></span>';
  h+='<span class="stat">Тур <b>'+Math.min(S.week,MAX_WEEK)+'</b></span>';
  h+='<span class="stat">💼 '+t.owner+'%</span>';
  h+='<span class="stat">👥 '+t.fans+'%</span>';
  h+='<span style="margin-left:auto"><button onclick="manualSave()">💾</button>';
  h+='<button onclick="toMenu()">🏠</button></span></div>';
  if(S.tab==='ov') h+=tabOverview();
  else if(S.tab==='sq') h+=tabSquad();
  else if(S.tab==='tbl') h+=tabTableWrap();
  else if(S.tab==='tr') h+=tabTransfers();
  else if(S.tab==='eu') h+=tabEuro();
  else h+=tabTrophies();
  app.innerHTML=h;
}
function trustBar(label,val,col){
  return '<p class="muted" style="margin:8px 0 0">'+label+': <b>'+val+'%</b></p><div class="bar"><i style="width:'+val+'%;background:'+col+'"></i></div>';
}
function tabOverview(){
  const c=myClub();
  const ids=tableSort(myLeague());
  const pos=ids.indexOf(S.clubId)+1;
  const tired=c.players.filter(p=>p.inj===0&&(p.fit||100)<55);
  let h='<h3>Положение в лиге: '+pos+'-е место</h3>';
  h+=trustBar('💼 Доверие владельца',S.trust.owner,S.trust.owner>50?'var(--good)':(S.trust.owner>20?'var(--accent)':'var(--bad)'));
  h+=trustBar('👥 Доверие фанатов',S.trust.fans,S.trust.fans>50?'var(--good)':(S.trust.fans>20?'var(--accent)':'var(--bad)'));
  if(S.trust.owner<25) h+='<p class="muted">⚠ Владелец недоволен: при доверии 0% вас уволят. Пора побеждать.</p>';
  if(tired.length) h+='<p class="muted">🔋 Устали: '+tired.map(p=>esc(p.name)).join(', ')+'. Дай им отдых перед следующим матчем.</p>';
  const fx=userFixtures()[0];
  if(fx){
    const opp=S.clubs[fx.home===S.clubId?fx.away:fx.home];
    const myS=overallOf(c), opS=overallOf(opp);
    h+='<div class="nextmatch"><div>';
    h+='<div class="muted">'+(fx.type==='eu'?'🌍 Еврокубок · ':'Чемпионат · ')+'тур '+S.week+(fx.home===S.clubId?' · дома':' · в гостях')+'</div>';
    h+='<b>'+esc(c.name)+' — '+esc(opp.name)+'</b>';
    h+='<div class="muted">Сила: '+myS+' против '+opS+'</div>';
    h+='</div><button class="primary" onclick="startWeek()">▶ Играть</button></div>';
  } else {
    h+='<p class="muted">Матчей в этом туре нет.</p>';
  }
  if(!c.adUsed && fx) h+='<button class="adbtn primary" onclick="adReward()">📺 Ролик: спонсор, +'+fmtM(adAmount())+' в бюджет</button>';
  h+='<div class="grid g2">';
  h+='<div class="card"><b>'+fmtM(c.budget)+'</b><div class="muted">Бюджет</div></div>';
  h+='<div class="card"><b>'+fmtM(wageTotal(c)*0.6)+'</b><div class="muted">Зарплаты в неделю</div></div>';
  h+='<div class="card"><b>'+c.players.length+'</b><div class="muted">Игроков в составе</div></div>';
  h+='<div class="card"><b>'+c.formation+'</b><div class="muted">Схема (меняется перед матчем)</div></div>';
  h+='</div>';
  if(S.euro){
    let euInfo='Не участвует';
    if(S.euro.stage==='group'&&S.euro.groups.some(g=>g.teams.includes(S.clubId))) euInfo='Группа · '+(S.euro.md+1)+'-й тур';
    else if(S.euro.stage==='playoff') euInfo=S.euro.round;
    else if(S.euro.winner===S.clubId) euInfo='🏆 Победитель!';
    h+='<p class="muted">🌍 Еврокубок: '+euInfo+'</p>';
  }
  h+='<h3>Новости</h3>';
  for(const n of S.news.slice(0,7)) h+='<div class="ev"><span class="m">С'+n.s+'·Т'+n.w+'</span>'+esc(n.text)+'</div>';
  return h;
}
function tabSquad(){
  const c=myClub();
  let h='<h3>Заявка клуба</h3>';
  h+='<p class="muted">Игроков: '+c.players.length+' из 30 · мин. 16. Нажми на игрока — карточка со статистикой и продажей.</p>';
  if(S.sellScr){
    const p=S.sellScr.p;
    const cap=sellCap(p);
    const maxP=+(p.value+cap).toFixed(1);
    h+='<div class="panel good">';
    h+='<h3>'+esc(p.name)+'</h3>';
    h+='<p class="muted">'+p.pos+' · рейтинг <b>'+p.ovr+'</b> · возраст '+p.age+' лет · потенциал '+p.pot+'</p>';
    h+='<div class="grid g2">';
    h+='<div class="card"><b>'+(p.goals||0)+'</b><div class="muted">Голы в сезоне</div></div>';
    h+='<div class="card"><b>'+(p.fit==null?100:p.fit)+'%</b><div class="muted">Свежесть</div></div>';
    h+='<div class="card"><b>'+fmtM(p.wage*0.6)+'</b><div class="muted">Зарплата в неделю</div></div>';
    h+='<div class="card"><b>'+fmtM(p.value)+'</b><div class="muted">Рыночная цена</div></div>';
    h+='</div>';
    if(p.inj>0) h+='<p class="badc">🚑 Травма: вне игры ещё '+p.inj+' нед.</p>';
    h+='<p class="muted">📋 Контракт до конца сезона '+S.season+'. Потолок цены по рейтингу: <b>'+fmtM(maxP)+'</b> (рыночная цена +'+cap+' млн €).</p>';
    h+='<input id="sell_amt" class="mkt" type="number" step="0.1" min="0" inputmode="decimal" value="'+p.value+'">';
    h+='<div class="center"><button class="primary" onclick="doSell()">Продать за эту сумму</button> <button onclick="closePlayer()">← Назад</button></div>';
    h+='</div>';
    return h;
  }
  const groups=[['ВРТ','Вратари'],['ЗАЩ','Защитники'],['ПЗС','Полузащитники'],['НАП','Нападающие']];
  for(const g of groups){
    const list=c.players.filter(p=>p.pos===g[0]).sort((a,b)=>b.ovr-a.ovr);
    h+='<h3>'+g[1]+'</h3>';
    list.forEach((p)=>{
      const idx=c.players.indexOf(p);
      const f=p.fit==null?100:p.fit;
      const tired=p.inj===0&&f<55;
      h+='<div class="player'+(tired?' tired':'')+'" onclick="openPlayer('+idx+')"><span class="pos">'+p.pos+'</span><span class="ovr">'+p.ovr+'</span>';
      h+='<span class="nm">'+avatarHTML(p)+esc(p.name)+'<small>#'+(p.num||'?')+' · '+p.age+' лет · голы '+(p.goals||0)+' · цена '+fmtM(p.value)+'</small></span>';
      if(p.inj>0) h+='<span class="tag" style="color:var(--bad)">🚑 '+p.inj+' нед.</span>';
      else h+=fitTag(p);
      h+='</div>';
    });
  }
  return h;
}
function tabTableWrap(){
  let h='<div class="seg"><button class="'+(S.calMode?'':'on')+'" onclick="setCal(0)">📊 Таблица</button><button class="'+(S.calMode?'on':'')+'" onclick="setCal(1)">📅 Календарь</button></div>';
  return h+(S.calMode?tabCalendar():tabTable(myLeague()));
}
function setCal(v){ S.calMode=!!v; render(); }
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
  h+='</table><p class="muted">Топ-3 лиги (+ лучший 4-й) играют групповой этап Еврокубка. В конце сезона — призовые за место.</p>';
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
      const done=S.history.filter(x=>x.w===w&&x.type==='eu'&&(x.h===S.clubId||x.a===S.clubId));
      for(const d of done){
        const res=d.h===S.clubId?d.gh+' : '+d.ga:d.ga+' : '+d.gh;
        h+='<tr><td>'+w+'</td><td>🌍</td><td>'+(d.h===S.clubId?'🏠':'✈')+' vs '+esc(S.clubs[d.h===S.clubId?d.a:d.h].name)+'</td><td>'+res+'</td></tr>';
      }
    }
  }
  h+='</table>';
  return h;
}
function tabTransfers(){
  S.mkt=S.mkt||{q:'',pos:'all',sort:'ovr',tab:'search'};
  const c=myClub();
  let h='<h3>Трансферы</h3>';
  let left='';
  if(windowsOpen()) left=(S.week<=4)?' · осталось '+(5-S.week)+' нед.':' · осталось '+(25-S.week)+' нед.';
  h+='<p>'+(windowsOpen()?'<span class="good">Окно ОТКРЫТО'+left+'</span>':'<span class="badc">Окно закрыто · туры 1–4 и 20–24</span>')+' · Бюджет: <b>'+fmtM(c.budget)+'</b></p>';
  if(S.offerScr){
    const o=S.offerScr, seller=S.clubs[o.clubId];
    h+='<div class="panel good">';
    h+='<h3>Предложение за '+esc(o.p.name)+'</h3>';
    h+='<p class="muted">'+esc(seller.name)+' · рейтинг '+o.p.ovr+' · '+o.p.pos+'. Клуб просит <b>'+fmtM(o.ask)+'</b>. Твой бюджет: '+fmtM(c.budget)+'.</p>';
    h+='<input id="offer_amt" class="mkt" type="number" step="0.1" min="0" inputmode="decimal" value="'+o.ask+'">';
    h+='<div class="center"><button class="primary" onclick="doOffer()">Отправить предложение</button> <button onclick="cancelOffer()">Отмена</button></div>';
    h+='<p class="muted">Предложение от 90% цены клуб иногда принимает. Ниже — почти всегда отказ.</p>';
    h+='</div>';
    return h;
  }
  if(S.offers.length){
    h+='<h3>Предложения по твоим игрокам</h3>';
    S.offers.forEach((o,i)=>{
      h+='<div class="player"><span class="pos">'+o.p.pos+'</span><span class="ovr">'+o.p.ovr+'</span>';
      h+='<span class="nm">'+avatarHTML(o.p)+esc(o.p.name)+'<small>'+o.from+' предлагает '+fmtM(o.amount)+'</small></span>';
      h+='<button class="primary" onclick="acceptOffer('+i+')">Принять</button><button onclick="rejectOffer('+i+')">Отклонить</button></div>';
    });
  }
  h+='<div class="seg"><button class="'+(S.mkt.tab==='search'?'on':'')+'" onclick="setMktTab(\'search\')">🔍 Поиск</button><button class="'+(S.mkt.tab==='free'?'on':'')+'" onclick="setMktTab(\'free\')">🆓 Свободные агенты</button></div>';
  h+='<input id="mkt_q" class="mkt" placeholder="Поиск по фамилии" value="'+esc(S.mkt.q)+'" oninput="mktType(this.value)">';
  h+='<div class="seg">';
  const posOpts=[['all','Все'],['ВРТ','ВРТ'],['ЗАЩ','ЗАЩ'],['ПЗС','ПЗС'],['НАП','НАП']];
  for(const p of posOpts) h+='<button class="'+(S.mkt.pos===p[0]?'on':'')+'" onclick="setMktPos(\''+p[0]+'\')">'+p[1]+'</button>';
  h+='</div>';
  h+='<div class="seg">';
  h+='<button class="'+(S.mkt.sort==='ovr'?'on':'')+'" onclick="setMktSort(\'ovr\')">Рейтинг</button>';
  h+='<button class="'+(S.mkt.sort==='cheap'?'on':'')+'" onclick="setMktSort(\'cheap\')">↘ Дешевле</button>';
  h+='<button class="'+(S.mkt.sort==='exp'?'on':'')+'" onclick="setMktSort(\'exp\')">↗ Дороже</button>';
  h+='</div>';
  S.mkt.limit=S.mkt.limit||30;
  const list=mktFiltered();
  if(!list.length) h+='<p class="muted">Никого не найдено. Попробуй другой запрос.</p>';
  const shown=list.slice(0,S.mkt.limit);
  for(let i=0;i<shown.length;i++){
    const e=shown[i], p=e.player;
    const priceLbl=e.free?('цена '+fmtM(mPrice(e))):('просит '+fmtM(mPrice(e)));
    h+='<div class="player"><span class="pos">'+p.pos+'</span><span class="ovr">'+p.ovr+'</span>';
    h+='<span class="nm">'+avatarHTML(p)+esc(p.name)+'<small>#'+(p.num||'?')+' · '+(e.free?'Свободный агент':esc(e.club.name))+' · '+p.age+' лет · голы '+(p.goals||0)+' · '+priceLbl+'</small></span>';
    h+=(windowsOpen()?'<button class="primary" onclick="buyM('+i+')">'+(e.free?'Купить':'Предложить')+'</button>':'');
    h+='</div>';
  }
  if(list.length>shown.length) h+='<div class="center"><button onclick="mktMore()">Показать ещё ('+(list.length-shown.length)+')</button></div>';
  return h;
}
function tabEuro(){
  let h='<h3>🌍 Еврокубок — сезон '+S.season+'</h3>';
  if(!S.euro){ h+='<p class="muted">Розыгрыш скоро начнётся.</p>'; return h; }
  h+='<p class="muted">Стадия: <b>'+S.euro.round+'</b> · туры '+EURO_WEEKS.join(', ')+'.</p>';
  if(S.euro.winner!=null){ h+='<p class="good">🏆 Победитель турнира: '+esc(S.clubs[S.euro.winner].name)+'</p>'; return h; }
  if(S.euro.stage==='group'){
    h+='<p class="muted">Матчдень '+(S.euro.md+1)+' из 3 · топ-2 из каждой группы идут в плей-офф.</p>';
    for(const g of S.euro.groups){
      const ids=groupSort(g);
      h+='<h3>'+g.name+'</h3><table><tr><th>Клуб</th><th>И</th><th>В</th><th>Н</th><th>П</th><th>О</th></tr>';
      ids.forEach((id,i)=>{
        const t=g.table[id];
        h+='<tr'+(id===S.clubId?' class="myrow"':'')+(i<2?' class="euro4"':'')+'><td>'+esc(S.clubs[id].name)+'</td><td>'+(t.w+t.d+t.l)+'</td><td>'+t.w+'</td><td>'+t.d+'</td><td>'+t.l+'</td><td><b>'+t.pts+'</b></td></tr>';
      });
      h+='</table>';
    }
  } else if(S.euro.stage==='playoff'){
    for(const t of S.euro.playoffs.ties){
      const mine=(t[0]===S.clubId||t[1]===S.clubId);
      h+='<div class="player"><span class="nm"><b>'+esc(S.clubs[t[0]].name)+'</b> — <b>'+esc(S.clubs[t[1]].name)+'</b>'+(mine?' <span class="tag" style="color:var(--accent)">твой матч</span>':'')+'</span></div>';
    }
    if(S.euro.history.length){
      h+='<h3>Прошедшие стадии</h3>';
      for(const r of S.euro.history) h+='<p class="muted">'+r.round+': дальше прошли — '+r.winners.join(', ')+'.</p>';
    }
  } else {
    h+='<p class="muted">Ждём новый розыгрыш в следующем сезоне.</p>';
  }
  return h;
}
function tabTrophies(){
  let h='<h3>🏆 Трофеи</h3>';
  const mine=S.trophies.filter(t=>t.club===S.clubId);
  if(mine.length){
    h+='<p class="muted">Витрина твоего клуба:</p>';
    for(const t of mine) h+='<div class="trophy"><span class="ic">'+(t.type==='champion'?'🏆':(t.type==='euro'?'🌍':'🥇'))+'</span><span><b>Сезон '+t.season+'</b><br><span class="muted">'+esc(t.text)+'</span></span></div>';
  } else {
    h+='<p class="muted">Витрина пока пуста. Чемпионство, Еврокубок и Золотой мяч ждут своего часа.</p>';
  }
  const balls=S.trophies.filter(t=>t.type==='ball');
  if(balls.length){
    h+='<h3>🥇 Золотой мяч по сезонам</h3>';
    for(const b of balls) h+='<div class="trophy"><span class="ic">🥇</span><span><b>'+esc(b.player)+'</b> ('+esc(S.clubs[b.club].name)+')<br><span class="muted">Сезон '+b.season+' · '+b.goals+' голов</span></span></div>';
  }
  h+='<h3>⚽ Лучшие бомбардиры сезона '+S.season+'</h3>';
  const scorers=[];
  for(const c of S.clubs){ for(const p of c.players){ if((p.goals||0)>0) scorers.push({p:p,c:c,g:p.goals}); } }
  scorers.sort((a,b)=>b.g-a.g);
  if(scorers.length){
    h+='<table><tr><th>#</th><th>Игрок</th><th>Клуб</th><th>Голы</th></tr>';
    scorers.slice(0,8).forEach((s,i)=>{
      h+='<tr'+(s.c.id===S.clubId?' class="myrow"':'')+'><td>'+(i+1)+'</td><td>'+avatarHTML(s.p)+esc(s.p.name)+'</td><td>'+esc(s.c.name)+'</td><td><b>'+s.g+'</b></td></tr>';
    });
    h+='</table>';
  } else {
    h+='<p class="muted">Голов ещё не было — всё впереди.</p>';
  }
  return h;
}
function pitchHTML(){
  const L=S.live;
  let h='<div class="pitch">';
  const put=(xi,row,y,opp)=>{
    const n=xi[row].length;
    xi[row].forEach((p,i)=>{
      if(!p) return;
      const x=n===1?50:(12+(76*i)/(n-1));
      const yy=opp?100-y:y;
      const cls='dot'+(opp?' opp':'')+(row==='gk'?' gk':'');
      h+='<div class="'+cls+'" style="left:'+x.toFixed(1)+'%;top:'+yy+'%">'
        +'<span class="av">'+avatarSVG(p,opp)+'</span>'
        +'<span class="num">'+(p.num||p.ovr)+'</span></div>';
    });
  };
  put(L.xiH,'gk',88,false); put(L.xiH,'def',70,false); put(L.xiH,'mid',48,false); put(L.xiH,'fw',26,false);
  put(L.xiA,'gk',12,true); put(L.xiA,'def',30,true); put(L.xiA,'mid',52,true); put(L.xiA,'fw',74,true);
  h+='</div>';
  return h;
}
function renderMatch(app){
  const L=S.live;
  const hc=S.clubs[L.home], ac=S.clubs[L.away];
  let h='<div class="panel center"><span class="tag">'+(L.type==='eu'?'🌍 Еврокубок':'🏟 Чемпионат')+' · тур '+Math.min(S.week,MAX_WEEK)+'</span>';
  h+='<h2>'+esc(hc.name)+' — '+esc(ac.name)+'</h2>';
  h+='<div class="score">'+L.hs+' : '+L.as+'<span>'+L.min+'-я минута · '+(L.autoPlay?'▶ идёт сам ('+SPEEDS[speedIdx].l+')':'⏸ пауза')+'</span></div></div>';
  h+='<div class="seg"><button class="'+(L.viewT==='field'?'on':'')+'" onclick="setMatchView(\'field\')">Поле</button><button class="'+(L.viewT==='squad'?'on':'')+'" onclick="setMatchView(\'squad\')">Состав</button></div>';
  if(L.viewT==='squad'){
    h+='<div class="panel"><h3>Состав на поле</h3>';
    const rows=[['gk','ВРТ'],['def','ЗАЩ'],['mid','ПЗС'],['fw','НАП']];
    for(const r of rows){
      L.xiH[r[0]].forEach((p,i)=>{
        if(!p) return;
        const sel=L.selOut&&L.selOut.pos===r[0]&&L.selOut.idx===i;
        h+='<div class="player '+(sel?'sel':'')+'" onclick="selOut(\'h\',\''+r[0]+'\','+i+')"><span class="pos">'+r[1]+'</span><span class="ovr">'+p.ovr+'</span><span class="nm">'+avatarHTML(p)+esc(p.name)+' #'+(p.num||'?')+'</span>'+fitTag(p)+'</div>';
      });
    }
    h+='<h3>Запас</h3>';
    L.xiH.bench.forEach((p,i)=>{
      h+='<div class="player" onclick="doSub('+i+')"><span class="pos">'+p.pos+'</span><span class="ovr">'+p.ovr+'</span><span class="nm">'+avatarHTML(p)+esc(p.name)+'<small>нажми, чтобы выпустить</small></span>'+fitTag(p)+'</div>';
    });
    h+='</div>';
  } else {
    h+=pitchHTML();
    if(L.subMode) h+='<p class="muted center">Режим замен: открой вкладку «Состав», чтобы выбрать игроков.</p>';
  }
  h+='<div class="panel"><b>Управление:</b> ';
  h+='<button class="primary" onclick="toggleAuto()">'+(L.autoPlay?'⏸ Пауза':'▶ Автоигра')+'</button>';
  h+='<button onclick="cycleSpeed()">⏩ '+SPEEDS[speedIdx].l+'</button>';
  h+='<button onclick="tactic(\'attack\')">⚽ Атака</button>';
  h+='<button onclick="tactic(\'park\')">🛡 Сушить</button>';
  h+='<button onclick="toggleSub()">'+(L.subMode?'✖ Замены':'🔁 Замены')+'</button>';
  h+=' <span class="muted">Замен: '+L.subsLeft+'</span></div>';
  h+='<div class="panel"><h3>События матча</h3><div class="events">';
  for(const e of L.events) h+='<div class="ev '+(e.cls||'')+'"><span class="m">'+e.m+'\''+'</span>'+esc(e.text)+'</div>';
  h+='</div></div>';
  h+='<div class="center"><button class="primary" onclick="liveTick(90)">⏩ К результату</button></div>';
  app.innerHTML=h;
}
function startApp(){
  if(typeof LEAGUES==='undefined'){
    const app=document.getElementById('app');
    if(app) app.innerHTML='<div class="panel" style="border-color:#d9534f"><h3>⚠️ Не найден data.js</h3><p class="muted">Файл данных не подключён или загрузился с ошибкой. Проверь, что в index.html строка с data.js стоит ВЫШЕ строки с game.js.</p></div>';
    return;
  }
  injectStyles();
  render();
}
if(typeof document!=='undefined'){
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',startApp);
  else startApp();
    }
