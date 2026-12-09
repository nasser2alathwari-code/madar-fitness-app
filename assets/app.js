/* Madar web — core: state, encrypted vault, router, dashboard, workout */
(function () {
"use strict";
const C = window.CONTENT;
const D = window.I18N;
const SKEY = "madar.state.v2";

/* ================= State ================= */
const DEF = {
  lang:"ar", theme:"night", unit:"kg", tab:"dash",
  profile:{age:30, sex:"m", height:175, weight:80, act:1.375, goal:"cut", goalWeight:74, equipment:"gym"},
  week:1, cycle:1, day:"d1", planDay:null, lastWeek:null,
  sets:{}, notes:{}, activeDays:{}, foodLog:{}, water:{}, weights:[], meas:{}, grocery:{}, lifts:{}, wUsed:{},
  health:{}, includeActivity:false, chat:[], photos:0, aiInsight:null, lastSync:null
};
let S = DEF;

function copy(o){ return JSON.parse(JSON.stringify(o)); }

/* ================= Encrypted local vault ================= */
const Vault = (function(){
  const DBN = "madar-vault", VER = "2";
  let dbp = null;
  function open(){
    if(dbp) return dbp;
    dbp = new Promise(function(res){
      let rq;
      try{ rq = indexedDB.open(DBN, VER); }catch(e){ res(null); return; }
      rq.onupgradeneeded = function(ev){
        const db = ev.target.result;
        if(!db.objectStoreNames.contains("keys")) db.createObjectStore("keys");
        if(!db.objectStoreNames.contains("data")) db.createObjectStore("data");
      };
      rq.onsuccess = function(){ res(rq.result); };
      rq.onerror = function(){ res(null); };
    });
    return dbp;
  }
  function tx(store, mode, fn){
    return open().then(function(db){
      if(!db) return null;
      return new Promise(function(res){
        const t = db.transaction(store, mode);
        const st = t.objectStore(store);
        let out;
        try{ out = fn(st); }catch(e){ res(null); return; }
        t.oncomplete = function(){ res(out && out.result !== undefined ? out.result : out); };
        t.onerror = function(){ res(null); };
      });
    });
  }
  function get(store, key){
    return open().then(function(db){
      if(!db) return null;
      return new Promise(function(res){
        const rq = db.transaction(store,"readonly").objectStore(store).get(key);
        rq.onsuccess = function(){ res(rq.result || null); };
        rq.onerror = function(){ res(null); };
      });
    });
  }
  function put(store, key, val){
    return open().then(function(db){
      if(!db) return null;
      return new Promise(function(res){
        const t = db.transaction(store,"readwrite");
        t.objectStore(store).put(val, key);
        t.oncomplete = function(){ res(true); };
        t.onerror = function(){ res(null); };
      });
    });
  }
  function hasCrypto(){ return !!(window.crypto && window.crypto.subtle && window.isSecureContext !== false); }
  function b64(buf){
    const b = new Uint8Array(buf); let s = "";
    for(let i=0;i<b.length;i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }
  function unb64(str){
    const s = atob(str); const a = new Uint8Array(s.length);
    for(let i=0;i<s.length;i++) a[i] = s.charCodeAt(i);
    return a;
  }
  async function key(){
    let k = await get("keys","state");
    if(k) return k;
    if(!hasCrypto()) return null;
    try{
      k = await crypto.subtle.generateKey({name:"AES-GCM",length:256}, false, ["encrypt","decrypt"]);
      await put("keys","state",k);
      return k;
    }catch(e){ return null; }
  }
  return {
    async load(){
      const rec = await get("data","state");
      if(rec && rec.iv && rec.ct && hasCrypto()){
        try{
          const k = await key();
          if(k){
            const pt = await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(rec.iv)}, k, unb64(rec.ct));
            const obj = JSON.parse(new TextDecoder().decode(pt));
            return merge(obj);
          }
        }catch(e){ /* fall through */ }
      }
      if(rec && rec.plain) return merge(rec.plain);
      try{
        const raw = localStorage.getItem(SKEY);
        if(raw) return merge(JSON.parse(raw));
      }catch(e){}
      return copy(DEF);
    },
    async save(obj){
      const k = await key();
      if(k && hasCrypto()){
        try{
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const data = new TextEncoder().encode(JSON.stringify(obj));
          const ct = await crypto.subtle.encrypt({name:"AES-GCM",iv:iv}, k, data);
          await put("data","state",{iv:b64(iv), ct:b64(ct), v:VER});
          return true;
        }catch(e){}
      }
      try{ localStorage.setItem(SKEY, JSON.stringify(obj)); }catch(e){}
      return false;
    },
    async clear(){ await tx("data","readwrite", function(st){ st.delete("state"); }); }
  };
})();
function merge(o){
  const base = copy(DEF);
  if(!o || typeof o!=="object") return base;
  Object.keys(base).forEach(function(k){ if(o[k]!==undefined && o[k]!==null) base[k]=o[k]; });
  base.profile = Object.assign(copy(DEF.profile), o.profile||{});
  return base;
}
function save(){ Vault.save(S); }

/* ================= Helpers ================= */
const $ = function(id){ return document.getElementById(id); };
function t(k){ const d = S.lang==="ar"?D.ar:D.en; return d[k]!==undefined ? d[k] : k; }
function L(o){ if(!o) return ""; return S.lang==="ar" ? (o.ar||"") : (o.en||""); }
function fmt(n,d){ d=d||0; if(!isFinite(n)) return "0"; return Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}); }
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function todayKey(){ const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function dayIndexToday(){ return (new Date().getDay()+6)%7; }
function kg(v){ return S.unit==="lb" ? v*2.20462 : v; }
function fromKg(v){ return S.unit==="lb" ? v/2.20462 : v; }
function unitLabel(){ return S.unit==="lb" ? t("unit.lb") : t("unit.kg"); }
function plural(n,one,many){ return n===1?one:many; }

/* ================= Calculations ================= */
function calc(){
  const p = S.profile;
  const w = +p.weight||70, h = +p.height||175, age = +p.age||30, act = +p.act||1.375;
  const bmr = 10*w + 6.25*h - 5*age + (p.sex==="m"?5:-161);
  const activity = actKcal();
  const tdee = Math.round(bmr*act + activity);
  let cal, pp, cp, fp, wc;
  if(p.goal==="cut"){ cal=Math.round(tdee*0.8); pp=2.0; cp=0.4; fp=0.3; wc=-(w*0.0075); }
  else if(p.goal==="bulk"){ cal=Math.round(tdee*1.12); pp=1.8; cp=0.5; fp=0.25; wc=(w*0.0025); }
  else { cal=tdee; pp=1.8; cp=0.45; fp=0.3; wc=0; }
  const bmi = w/Math.pow(h/100,2);
  const gw = +p.goalWeight||w;
  return {
    bmr:Math.round(bmr), tdee:tdee, cal:cal,
    pg:Math.round(pp*w), cg:Math.round(cal*cp/4), fg:Math.round(cal*fp/9),
    bmi:bmi, bmiCat: bmi<18.5?"under":(bmi<25?"normal":"over"),
    idealMin:18.5*h*h/10000, idealMax:24.9*h*h/10000,
    wc:wc, weeks: wc===0?0:(gw-w)/wc, gw:gw, goal:p.goal, activity:activity
  };
}
function actKcal(){
  if(!S.includeActivity) return 0;
  const h = S.health||{};
  const act = Math.round((h.activeMinutes||0)*4.5);
  const steps = Math.max(0,(h.steps||0)-4000);
  return act + Math.round(steps*0.04);
}
function foodMacros(fid,g){ const f=C.FOOD_MAP[fid]; if(!f) return {kcal:0,p:0,c:0,f:0}; const r=g/100; return {kcal:f.kcal*r,p:f.p*r,c:f.c*r,f:f.f*r}; }
function dayTotals(di){
  const list = S.foodLog[todayKey()]||[];
  let kcal=0,p=0,c=0,f=0;
  list.forEach(function(e){ const m=foodMacros(e.id,e.g); kcal+=m.kcal;p+=m.p;c+=m.c;f+=m.f; });
  return {kcal:kcal,p:p,c:c,f:f,n:list.length};
}
function planTotals(di){
  const plan = (S.aiMeals && S.aiMeals[di]) || C.MEAL_PLAN[di] || [];
  let kcal=0,p=0,c=0,f=0;
  plan.forEach(function(m){
    (m.items||m.i||[]).forEach(function(it){
      const id = it.f || it.food_en || it.food;
      const g = it.g || it.grams || 0;
      const m2 = foodMacros(id,g);
      kcal+=m2.kcal;p+=m2.p;c+=m2.c;f+=m2.f;
    });
  });
  return {kcal:kcal,p:p,c:c,f:f};
}
function waterGoal(){ return Math.max(6, Math.round((+S.profile.weight||70)*35/250)); }
function weekSetsFor(dayId, item, idx){
  const base = item.s;
  if(S.week===1) return base;
  if(S.week===2||S.week===3) return base + (idx<2?1:0);
  return Math.max(2, Math.round(base*0.6));
}
function getSets(day,ex){ const k=day+"|"+ex; if(!Array.isArray(S.sets[k])) S.sets[k]=[]; return S.sets[k]; }
function plannedSets(dayId){
  const d = planDays().filter(function(x){return x.id===dayId;})[0];
  if(!d || !d.items.length) return 0;
  let n=0; planItems(d).forEach(function(it,idx){ n += weekSetsFor(dayId,it,idx); });
  return n;
}
function doneSets(dayId){
  const d = planDays().filter(function(x){return x.id===dayId;})[0];
  if(!d || !d.items.length) return 0;
  let n=0; planItems(d).forEach(function(it){ const a=getSets(dayId,it.x); for(let i=0;i<a.length;i++) if(a[i]) n++; });
  return n;
}
function volumeByMuscle(){
  const out={}; Object.keys(C.MUSCLE).forEach(function(m){ out[m]=0; });
  C.DAYS.forEach(function(d){
    d.items.forEach(function(it){
      const e = C.EX[it.x]; if(!e) return;
      const a = getSets(d.id,it.x); let n=0;
      for(let i=0;i<a.length;i++) if(a[i]) n++;
      if(out[e.m]!==undefined) out[e.m] += n*repMid(it.r);
    });
  });
  return out;
}
function repMid(r){
  const s=String(r);
  if(s.indexOf("m")>=0 && s.indexOf("s")<0 && s.indexOf("-")<0) return 0;
  const parts=s.split("-").map(function(p){ return parseFloat(p)||0; });
  if(parts.length>1) return Math.round((parts[0]+parts[1])/2);
  return parts[0]||0;
}
function weekCompletion(){
  let planned=0,done=0;
  C.DAYS.forEach(function(d){ planned+=plannedSets(d.id); done+=doneSets(d.id); });
  return {planned:planned,done:done,pct: planned?Math.round(done/planned*100):0};
}
function streakDays(){
  const A=S.activeDays||{}; let n=0;
  for(let i=0;i<400;i++){
    const d=new Date(); d.setDate(d.getDate()-i);
    const key=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
    if(A[key]) n++; else if(i>0) break;
  }
  return n;
}
function avgWeight(){
  const w=(S.weights||[]).slice().sort(function(a,b){return a.d<b.d?-1:1;});
  if(!w.length) return +S.profile.weight||70;
  return w[w.length-1].kg;
}

/* ================= Shell ================= */
const TABS = [
  {id:"dash", ic:"◈", k:"nav.dash", group:"nav.group.train"},
  {id:"workout", ic:"🏋", k:"nav.workout", group:"nav.group.train"},
  {id:"library", ic:"📚", k:"nav.library", group:"nav.group.train"},
  {id:"nutrition", ic:"🥗", k:"nav.nutrition", group:"nav.group.train"},
  {id:"coach", ic:"✦", k:"nav.coach", group:"nav.group.train"},
  {id:"progress", ic:"◔", k:"nav.progress", group:"nav.group.data"},
  {id:"watch", ic:"⌚", k:"nav.watch", group:"nav.group.data"},
  {id:"settings", ic:"⚙", k:"nav.settings", group:"nav.group.system"}
];
function renderNav(){
  let h="",lastGroup=null;
  TABS.forEach(function(tb){
    if(tb.group!==lastGroup){ h+='<div class="rail-label">'+t(tb.group)+'</div>'; lastGroup=tb.group; }
    h+='<button class="nav-item'+(S.tab===tb.id?" on":"")+'" data-tab="'+tb.id+'"><span class="ni-ic">'+tb.ic+'</span><span>'+t(tb.k)+'</span></button>';
  });
  h+='</div><div class="rail-foot">';
  h+='<button class="ai-pill'+(window.AI&&window.AI.isConfigured()?" live":"")+'" data-act="cmdk"><span class="ai-dot"></span><span>'+(window.AI&&window.AI.isConfigured()?t("coach.ready"):t("coach.offline"))+'</span></button>';
  h+='</div>';
  const rail=$("rail");
  rail.innerHTML='<div class="brand"><div class="brand-mark">💪</div><div class="brand-txt"><b>'+t("app.title")+'</b><span>'+t("app.sub")+'</span></div></div><nav class="nav" id="navlist"></nav>';
  $("navlist").innerHTML=h;
  rail.querySelectorAll("[data-tab]").forEach(function(el){ el.onclick=function(){ go(el.getAttribute("data-tab")); }; });
  rail.querySelectorAll("[data-act]").forEach(function(el){ el.onclick=function(){ window.cmdk && window.cmdk.open(); }; });
  let tb="";
  TABS.forEach(function(x){ tb+='<button data-tab="'+x.id+'" class="'+(S.tab===x.id?"on":"")+'"><span class="ic">'+x.ic+'</span>'+t(x.k)+'</button>'; });
  $("tabbar").innerHTML=tb;
  document.querySelectorAll("#tabbar [data-tab]").forEach(function(el){ el.onclick=function(){ go(el.getAttribute("data-tab")); }; });
}
function go(id){
  S.tab=id; save();
  document.querySelectorAll(".view").forEach(function(v){ v.classList.toggle("on", v.id==="v-"+id); });
  renderNav();
  const title = (TABS.filter(function(x){return x.id===id;})[0]||{}).k;
  $("pageTitle").textContent = t(title);
  $("pageSub").textContent = pageSub(id);
  const fn = window["render_"+id];
  if(fn) fn();
  window.scrollTo({top:0,behavior:"smooth"});
}
function pageSub(id){
  if(id==="dash") return t("app.tagline");
  if(id==="workout") return t("workout.program");
  if(id==="library") return t("library.sub");
  if(id==="nutrition") return t("nutrition.targets");
  if(id==="coach") return t("coach.subtitle");
  if(id==="progress") return t("progress.title");
  if(id==="watch") return t("watch.sub");
  return t("settings.prefs");
}
function applyTheme(){ document.documentElement.setAttribute("data-theme",S.theme); }
function applyLang(){
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang==="ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach(function(el){ el.textContent=t(el.getAttribute("data-t")); });
  document.querySelectorAll("[data-t-ph]").forEach(function(el){ el.setAttribute("placeholder", t(el.getAttribute("data-t-ph"))); });
  renderNav();
  go(S.tab);
}

/* ================= Toast ================= */
let toastN=0;
function toast(msg, kind){
  const box=$("toasts"); if(!box) return;
  const el=document.createElement("div");
  el.className="toast "+(kind||"");
  el.innerHTML='<span>'+(kind==="ok"?"✓":kind==="bad"?"✕":"●")+'</span><span>'+esc(msg)+'</span>';
  box.appendChild(el);
  setTimeout(function(){ el.classList.add("out"); setTimeout(function(){ el.remove(); },260); }, 2600+Math.min(2000,toastN++*90));
}

/* ================= Ring helper ================= */
function ring(pct, size, label, sub, color){
  size=size||104;
  const r=(size-12)/2, c=2*Math.PI*r;
  const off = c*(1-Math.max(0,Math.min(100,pct))/100);
  const col = color || "var(--accent)";
  return '<div class="ring" style="width:'+size+'px;height:'+size+'px">'+
    '<svg width="'+size+'" height="'+size+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--surface-3)" stroke-width="9"/>'+
    '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+off+'"/></svg>'+
    '<div class="ring-txt"><b>'+(label!==undefined?label:pct+"%")+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</div></div>';
}

/* ================= Dashboard ================= */
function render_dash(){
  const c = calc();
  const di = dayIndexToday();
  const day = C.DAYS[di];
  const wc = weekCompletion();
  const dt = dayTotals(di);
  const done = doneSets(day.id), plan = plannedSets(day.id);

  let hero =
    '<div class="hero">'+
      '<div class="row" style="border:none;background:none;padding:0;align-items:flex-start;gap:22px;flex-wrap:wrap">'+
        '<div style="flex:1;min-width:240px">'+
          '<h2>'+t("dash.hello")+' · '+esc(S.profile.name||"")+'</h2>'+
          '<p>'+(day.rest ? t("dash.restDay") : t("dash.todayFocus")+": <b style='color:#fff'>"+esc(L(day))+"</b>")+'</p>'+
          '<div class="hero-stats">'+
            '<div class="hero-stat"><b>'+fmt(c.tdee,0)+'</b><span>'+t("dash.energy")+' ('+t("common.kcal")+')</span></div>'+
            '<div class="hero-stat"><b>'+fmt(c.cal,0)+'</b><span>'+t("dash.calTarget")+'</span></div>'+
            '<div class="hero-stat"><b>'+fmt(c.pg,0)+'</b><span>'+t("common.protein")+' g</span></div>'+
            '<div class="hero-stat"><b>'+streakDays()+'</b><span>'+t("dash.streak")+'</span></div>'+
          '</div>'+
        '</div>'+
        '<div style="display:flex;gap:18px;align-items:center">'+
          ring(plan?Math.round(done/plan*100):0, 128, (plan?Math.round(done/plan*100):0)+"%", t("dash.weekProgress"), "#BBF3D7")+
        '</div>'+
      '</div>'+
      '<div class="btn-row mt">';
  if(!day.rest) hero+='<button class="btn mint lg" data-act="start-workout">▶ '+t("dash.startNow")+'</button>';
  hero+='<button class="btn" data-act="log-weight">⚖ '+t("dash.logWeight")+'</button>'+
        '<button class="btn" data-act="photo">📸 '+t("dash.logMeal")+'</button>'+
        '<button class="btn" data-act="ask">✦ '+t("dash.aiCoach")+'</button></div></div>';

  const stats =
    '<div class="grid g4 mb">'+
      statTile("⚖ "+t("dash.weight"), fmt(kg(avgWeight()),1)+' <small>'+unitLabel()+'</small>', c.bmiCat==="over"?t("goal.cut"):(S.profile.goal==="bulk"?t("goal.bulk"):t("goal.maintain")), "")+
      statTile("🔥 "+t("dash.kcalLeft"), fmt(Math.max(0,c.cal-dt.kcal),0)+' <small>'+t("common.kcal")+'</small>', fmt(dt.kcal,0)+" / "+fmt(c.cal,0), "ok")+
      statTile("🥩 "+t("dash.proteinLeft"), fmt(Math.max(0,c.pg-dt.p),0)+' <small>g</small>', fmt(dt.p,0)+" / "+fmt(c.pg,0), "mint")+
      statTile("📈 "+t("dash.adherence"), wc.pct+'%', wc.done+" / "+wc.planned+" "+t("common.sets"), "warm")+
    '</div>';

  const macros =
    '<div class="card"><div class="card-h"><h3>🎯 <span data-t="dash.macros">'+t("dash.macros")+'</span></h3><span class="sub">'+t("nutrition.daily")+'</span></div>'+
      '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">'+
        ring(c.cal?Math.round(dt.kcal/c.cal*100):0, 108, fmt(dt.kcal,0), t("common.kcal"))+
        '<div style="flex:1;min-width:200px">'+
          barRow(t("common.kcal"), dt.kcal, c.cal, "")+
          barRow(t("common.protein"), dt.p, c.pg, "mint")+
          barRow(t("common.carbs"), dt.c, c.cg, "")+
          barRow(t("common.fat"), dt.f, c.fg, "warm")+
        '</div>'+
      '</div></div>';

  const week =
    '<div class="card"><div class="card-h"><h3>🗓 <span>'+t("dash.adherence")+'</span></h3><div class="spacer"></div><span class="chip brand">'+t("week."+S.week)+'</span></div>'+
      '<div class="strip">'+C.DAYS.map(function(d,i){
        const p=plannedSets(d.id), dn=doneSets(d.id);
        const cls = dn>0 ? (dn>=p?"on":"part") : (d.rest?"rest":"");
        return '<div class="d '+cls+'" title="'+esc(L(d))+'">'+(i+1)+'</div>';
      }).join("")+'</div>'+
      '<div class="divider"></div>'+
      '<div class="kv"><span>'+t("dash.sessions")+'</span><b>'+Object.keys(S.activeDays||{}).length+'</b></div>'+
      '<div class="kv"><span>'+t("dash.exercises")+'</span><b>'+wc.done+'</b></div>'+
      '<div class="kv"><span>'+t("dash.volToday")+'</span><b>'+fmt(Object.keys(volumeByMuscle()).reduce(function(a,k){return a+volumeByMuscle()[k];},0),0)+'</b></div>'+
    '</div>';

  const insight = localInsights(c);
  const ins =
    '<div class="card"><div class="card-h"><h3>💡 <span>'+t("dash.insights")+'</span></h3><div class="spacer"></div>'+
      (window.AI&&window.AI.isConfigured()?'<button class="btn xs" data-act="ai-insight">✦ '+t("coach.weeklyReview")+'</button>':'')+'</div>'+
      (S.aiInsight ? '<div class="note info">'+esc(S.aiInsight)+'</div>' : '<div class="list">'+insight.map(function(x){
        return '<div class="row"><span style="font-size:18px">'+x.ic+'</span><div class="rt"><b>'+esc(x.t)+'</b><span>'+esc(x.s)+'</span></div></div>';
      }).join("")+'</div>')+
    '</div>';

  $("v-dash").innerHTML = hero + stats +
    '<div class="grid gauto-lg">'+macros+week+'</div>'+
    '<div class="grid gauto-lg mt">'+ins+
      '<div class="card"><div class="card-h"><h3>⚡ <span>'+t("dash.quickActions")+'</span></h3></div>'+
      '<div class="btn-row">'+
        '<button class="btn" data-act="log-weight">⚖ '+t("dash.logWeight")+'</button>'+
        '<button class="btn" data-act="photo">📸 '+t("dash.logMeal")+'</button>'+
        '<button class="btn" data-act="open-food">🥗 '+t("nutrition.addFood")+'</button>'+
        '<button class="btn" data-act="ask">✦ '+t("dash.aiCoach")+'</button>'+
        '<button class="btn" data-act="open-cmdk">⌘ '+t("cmdk.placeholder")+'</button>'+
      '</div><div class="divider"></div><div class="note">'+esc(tipsToday())+'</div></div>'+
    '</div>';

  bindDash();
}
function statTile(lbl, val, hint, kind){
  return '<div class="stat '+(kind||"")+'"><div class="lbl">'+esc(lbl)+'</div><div class="val">'+val+'</div>'+(hint?'<div class="hint">'+esc(hint)+'</div>':'')+'</div>';
}
function barRow(lbl, v, m, kind){
  const pct = m>0?Math.min(100,Math.round(v/m*100)):0;
  return '<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px"><span style="color:var(--txt-3);font-weight:700">'+esc(lbl)+'</span><span><b>'+fmt(v,0)+'</b> <span class="muted">/ '+fmt(m,0)+'</span></span></div><div class="bar '+(kind||"")+'"><i style="width:'+pct+'%"></i></div></div>';
}
function tipsToday(){
  const tp = C.TIPS[new Date().getDate()%C.TIPS.length];
  return L(tp);
}
function localInsights(c){
  const out=[];
  const wc = weekCompletion();
  const dt = dayTotals(dayIndexToday());
  if(!Object.keys(S.weights||{}).length && !(S.weights||[]).length){
    out.push({ic:"⚖", t:t("dash.logWeight"), s:t("progress.noData")});
  }
  if(dt.p < c.pg*0.6 && dt.n>0) out.push({ic:"🥩", t:t("dash.proteinLeft")+" "+fmt(c.pg-dt.p,0)+"g", s:t("common.protein")});
  if(wc.planned && wc.pct<50) out.push({ic:"🔥", t:t("dash.adherence")+" "+wc.pct+"%", s:t("workout.markAll")});
  const h=S.health||{};
  if(h.steps) out.push({ic:"👟", t:fmt(h.steps,0)+" "+t("watch.steps"), s:t("watch.stepsToday")});
  if(!out.length) out.push({ic:"✦", t:t("dash.noInsights"), s:t("coach.context")});
  return out.slice(0,4);
}
function bindDash(){
  document.querySelectorAll("#v-dash [data-act]").forEach(function(b){
    b.onclick=function(){
      const a=b.getAttribute("data-act");
      if(a==="log-weight") window.openWeight();
      else if(a==="photo") window.openCamera();
      else if(a==="ask"){ go("coach"); setTimeout(function(){ const el=$("coachInput"); if(el) el.focus(); },260); }
      else if(a==="open-food") window.openFood();
      else if(a==="start-workout") go("workout");
      else if(a==="open-cmdk") window.cmdk.open();
      else if(a==="ai-insight") window.aiInsight();
    };
  });
}

/* ================= Program evolution ================= */
const BODYWEIGHT=["plank","side_plank","ab_wheel","wall_sit","mountain_climber","burpee","jumping_jack","russian_twist","dead_bug","hanging_leg_raise","band_row","band_row_wide","band_face_pull"];
const LIGHT=["db_curl","db_fly","ohp_db","lateral_raise","hammer_curl","floor_press","rdl_db","goblet","split_squat","pushup","pike_pushup"];
function isBodyweight(id){ return BODYWEIGHT.indexOf(id)>=0; }
function stepFor(id){ return LIGHT.indexOf(id)>=0 ? 1 : 2.5; }
function repRange(str){
  const m=String(str||"").match(/(\d+)\s*-\s*(\d+)/);
  if(m) return {lo:parseInt(m[1],10), hi:parseInt(m[2],10)};
  const n=parseInt(String(str||"").replace(/[^0-9]/g,""),10);
  return isFinite(n) ? {lo:n, hi:n} : {lo:0, hi:0};
}
function planDays(){ return (S.profile.equipment==="home" && C.HOME_DAYS) ? C.HOME_DAYS : C.DAYS; }
function cycleVariant(){
  const c=Math.max(1, S.cycle||1), w=Math.min(4, Math.max(1, S.week||1));
  return (c-1)*2 + (w>=3 ? 1 : 0);
}
function planItems(day){
  if(!day || !day.items) return [];
  const home=(S.profile.equipment==="home");
  const v=cycleVariant();
  return day.items.map(function(it){
    const e=C.EX[it.x]; if(!e) return it;
    const alts=(e.alt||[]).filter(function(a){ const ax=C.EX[a]; return !!ax; });
    const ok = home ? alts.filter(function(a){ return C.isHomeOk(a); }) : alts.filter(function(a){ return !C.isHomeOk(a); });
    const pool = ok.length ? ok : alts;
    if(!pool.length || v===0) return it;
    return {x:pool[v % pool.length], s:it.s, r:it.r, base:it.x};
  });
}
function weightUsed(dayId, exId){ const k=dayId+"|"+exId; return (S.wUsed && S.wUsed[k]!==undefined) ? S.wUsed[k] : null; }
function setWeightUsed(dayId, exId, kg){ S.wUsed=S.wUsed||{}; S.wUsed[dayId+"|"+exId]=kg; }
function recordLift(dayId, exId, kg, reps, top, bottom){
  if(isBodyweight(exId) || !kg) return;
  S.lifts=S.lifts||{};
  const prev=S.lifts[exId];
  if(!prev || kg>prev.kg || (kg===prev.kg && reps>prev.reps)) S.lifts[exId]={kg:kg, reps:reps, top:top, bottom:bottom};
}
function nextWeight(exId){
  const rec=(S.lifts||{})[exId];
  if(!rec || isBodyweight(exId)) return null;
  const step=stepFor(exId);
  if(rec.reps>=rec.top) return {kg:rec.kg+step, delta:step, dir:"up"};
  if(rec.reps<rec.bottom){ const down=Math.round(rec.kg*0.9*2)/2; return {kg:down, delta:-(rec.kg-down), dir:"down"}; }
  return {kg:rec.kg, delta:0, dir:"same"};
}
/* ================= Workout ================= */
function render_workout(){
  const days = planDays();
  let wp = "";
  for(let i=1;i<=4;i++) wp+='<button class="btn sm'+(S.week===i?" primary":"")+'" data-week="'+i+'">'+t("week."+i)+'</button>';
  wp+='<span class="spacer"></span><span class="chip brand">'+t("workout.cycle")+' '+S.cycle+'</span>';
  wp+='<button class="btn sm" data-act="newcycle">↻ '+t("workout.newCycle")+'</button>';
  wp+='<button class="btn sm'+(window.AI&&window.AI.isConfigured()?"":" hidden")+'" data-act="ai-week">✦ '+t("workout.useAiPlan")+'</button>';

  let dt="";
  days.forEach(function(d,i){
    const p=plannedSets(d.id), dn=doneSets(d.id);
    dt+='<button class="day-tab'+(S.day===d.id?" on":"")+'" data-day="'+d.id+'"><div class="d1">DAY '+(i+1)+'</div><div class="d2">'+d.ic+' '+esc(L(d))+'</div><div class="d3">'+dn+' / '+p+' '+t("common.sets")+'</div></button>';
  });

  const day = days.filter(function(d){return d.id===S.day;})[0] || days[0];
  const ps = plannedSets(day.id), ds = doneSets(day.id);

  let body;
  if(day.rest){
    body = '<div class="note warn mb">'+t("workout.deload")+'</div><div class="list">'+
      C.MOBILITY.map(function(m,i){ return '<div class="row"><span class="chip brand">'+(i+1)+'</span><div class="rt"><b>'+esc(L(m))+'</b></div></div>'; }).join("")+'</div>';
  }else{
    body = '<div class="card mb"><div class="card-h"><h3>🔥 <span>'+t("workout.warmup")+'</span></h3></div>'+
      '<div class="list">'+C.WARMUP.map(function(w,i){ return '<div class="row"><span class="chip sky">'+(i+1)+'</span><div class="rt"><b>'+esc(L(w))+'</b></div></div>'; }).join("")+'</div></div>';
    let eh="", planned=0, done=0;
    planItems(day).forEach(function(it,idx){
      const e=C.EX[it.x]; if(!e) return;
      const n = weekSetsFor(day.id,it,idx);
      planned+=n;
      const arr=getSets(day.id,it.x);
      while(arr.length<n) arr.push(false);
      if(arr.length>n) arr.length=n;
      let dn=0; for(let i=0;i<arr.length;i++) if(arr[i]) dn++;
      done+=dn;
      const m=C.MUSCLE[e.m]||{ar:"",en:"",ic:"💪"};
      let chips="";
      for(let i=0;i<n;i++) chips+='<button class="set'+(arr[i]?" on":"")+'" data-ex="'+e.id+'" data-si="'+i+'">'+(i+1)+'<small>'+t("common.sets")+'</small></button>';
      let alts="";
      (e.alt||[]).forEach(function(a){ const ax=C.EX[a]; if(ax) alts+='<span class="chip">'+esc(L(ax))+'</span>'; });
      const bw=isBodyweight(e.id);
      const nw=nextWeight(e.id);
      const cur=weightUsed(day.id,e.id);
      const wVal = cur!==null ? cur : (nw ? nw.kg : "");
      let wRow="";
      if(!bw){
        let chip="";
        if(nw && nw.dir==="up") chip='<span class="chip mint">'+t("workout.progressUp")+' +'+nw.delta+'</span>';
        else if(nw && nw.dir==="down") chip='<span class="chip warn">'+t("workout.progressDown")+' '+nw.delta+'</span>';
        wRow='<div class="ex-w"><label>'+t("workout.weight")+'</label><input type="number" step="0.5" min="0" data-w="'+e.id+'" value="'+wVal+'">'+chip+'</div>';
      }
      eh+='<div class="ex'+(dn>=n&&n>0?" done":"")+'" data-exopen="'+e.id+'">'+
        '<div class="ex-head"><div class="ex-ic">'+(m.ic||"💪")+'</div><div style="flex:1;min-width:0">'+
          '<div class="ex-name">'+esc(L(e))+'<span class="chip brand">'+esc(L(m))+'</span></div>'+
          '<div class="ex-meta"><span><b>'+t("common.sets")+':</b> '+n+'</span><span><b>'+t("common.reps")+':</b> '+esc(it.r)+'</span>'+
          '<span><b>'+t("common.rest")+':</b> '+e.rest+'s</span><span><b>'+t("workout.tempo")+':</b> '+esc(e.tempo)+'</span></div>'+
        '</div></div>'+
        '<div class="sets">'+chips+'</div>'+
        wRow+
        '<div class="ex-note">💡 '+esc(S.lang==="ar"?e.n_ar:e.n_en)+'</div>'+
        (alts?'<div class="ex-note" style="padding-top:0"><span class="tiny muted">'+t("workout.alternatives")+':</span> '+alts+'</div>':'')+
        '</div>';
    });
    body+='<div class="list">'+eh+'</div>';
  }

  $("v-workout").innerHTML =
    '<div class="card mb"><div class="card-h"><h3>🗓 <span>'+t("workout.week")+'</span></h3><div class="spacer"></div><span class="chip brand">'+t("phase."+S.week)+'</span></div>'+
      '<div class="btn-row mb">'+wp+'</div>'+
      '<div class="note">'+(S.week===4?t("workout.deload"):"<b>"+t("workout.focus")+":</b> "+t("phase."+S.week)+" — "+t("workout.phaseNote"))+'</div></div>'+
    '<div class="card mb"><div class="card-h"><h3>📆 <span>'+t("workout.selectDay")+'</span></h3><div class="spacer"></div>'+
      '<div class="seg" id="eqSeg"><button data-eq="gym" class="'+(S.profile.equipment==="home"?"":"on")+'">'+t("workout.gym")+'</button>'+
      '<button data-eq="home" class="'+(S.profile.equipment==="home"?"on":"")+'">'+t("workout.home")+'</button></div></div>'+
    '<div class="day-tabs">'+dt+'</div></div>'+
    '<div class="grid gauto-lg">'+
      '<div>'+body+'</div>'+
      '<div>'+
        '<div class="card mb"><div class="card-h"><h3>📊 <span>'+t("workout.summary")+'</span></h3></div>'+
          '<div style="display:flex;gap:16px;align-items:center;margin-bottom:14px">'+ring(ps?Math.round(ds/ps*100):0,92,ds+"/"+ps,t("common.sets"))+'</div>'+
          '<div class="kv"><span>'+t("workout.volume")+'</span><b>'+fmt(planItems(day).reduce(function(a,it){const arr=getSets(day.id,it.x);let n=0;for(let i=0;i<arr.length;i++)if(arr[i])n++;return a+n*repMid(it.r);},0),0)+'</b></div>'+
          '<div class="kv"><span>'+t("dash.adherence")+'</span><b>'+(ps?Math.round(ds/ps*100):0)+'%</b></div>'+
          '<div class="kv"><span>'+t("common.week")+'</span><b>'+t("week."+S.week)+'</b></div>'+
          '<div class="btn-row mt">'+
            '<button class="btn" data-act="rest">⏱ '+t("workout.startRest")+'</button>'+
            '<button class="btn" data-act="markall">✓ '+t("workout.markAll")+'</button>'+
            '<button class="btn danger sm" data-act="clear">✕ '+t("workout.clear")+'</button>'+
          '</div>'+
        '</div>'+
        '<div class="card mb"><div class="card-h"><h3>📝 <span>'+t("workout.sessionNotes")+'</span></h3></div>'+
          '<textarea id="sessNotes" rows="4" placeholder="'+esc(t("workout.notesPh"))+'">'+esc(S.notes[S.day]||"")+'</textarea>'+
          '<div class="btn-row mt"><button class="btn sm" data-act="savenotes">💾 '+t("workout.saveNotes")+'</button></div>'+
        '</div>'+
        '<div class="card"><div class="card-h"><h3>📚 <span>'+t("workout.library")+'</span></h3></div>'+
          '<input id="exSearch" placeholder="'+esc(t("workout.searchExercise"))+'">'+
          '<div id="exResults" class="list mt-s"></div>'+
        '</div>'+
      '</div>'+
    '</div>';

  document.querySelectorAll("#v-workout [data-week]").forEach(function(b){ b.onclick=function(){ S.week=parseInt(b.getAttribute("data-week"),10); save(); render_workout(); }; });
  document.querySelectorAll("#v-workout [data-day]").forEach(function(b){ b.onclick=function(){ S.day=b.getAttribute("data-day"); save(); render_workout(); }; });
  document.querySelectorAll("#v-workout .set").forEach(function(b){
    b.onclick=function(){
      const ex=b.getAttribute("data-ex"), si=parseInt(b.getAttribute("data-si"),10);
      const arr=getSets(S.day,ex);
      arr[si]=!arr[si];
      S.sets[S.day+"|"+ex]=arr;
      if(arr[si]){ S.activeDays=S.activeDays||{}; S.activeDays[todayKey()]=true; }
      const dObj=planDays().filter(function(d){return d.id===S.day;})[0];
      const items=planItems(dObj);
      const ix=items.map(function(i){return i.x;}).indexOf(ex);
      const it=items[ix];
      const plannedN=weekSetsFor(S.day, it||{s:1}, ix<0?0:ix);
      let dn2=0; for(let i=0;i<arr.length;i++) if(arr[i]) dn2++;
      if(dn2>=plannedN && plannedN>0 && it){
        const inp=document.querySelector('#v-workout input[data-w="'+ex+'"]');
        const kg=inp?parseFloat(inp.value):0;
        const rr=repRange(it.r);
        if(kg) setWeightUsed(S.day,ex,kg);
        recordLift(S.day,ex,kg,rr.hi,rr.hi,rr.lo);
      }
      save(); render_workout();
      if(arr[si]){ const e=C.EX[ex]; window.startTimer(e.rest||90); }
    };
  });
  document.querySelectorAll("#v-workout input[data-w]").forEach(function(inp){
    inp.onchange=function(){ setWeightUsed(S.day, inp.getAttribute("data-w"), parseFloat(inp.value)||0); save(); };
  });
  document.querySelectorAll("#v-workout [data-exopen]").forEach(function(el){
    el.querySelector(".ex-name").style.cursor="pointer";
    el.querySelector(".ex-name").onclick=function(ev){ ev.stopPropagation(); window.openExercise(el.getAttribute("data-exopen")); };
  });
  var eqSeg=document.getElementById("eqSeg");
  if(eqSeg) eqSeg.querySelectorAll("button").forEach(function(b){
    b.onclick=function(){ S.profile.equipment=b.getAttribute("data-eq"); S.sets={}; S.activeDays={}; save(); render_workout(); };
  });
  document.querySelectorAll("#v-workout [data-act]").forEach(function(b){
    b.onclick=function(){
      const a=b.getAttribute("data-act");
      if(a==="rest") window.startTimer(90);
      else if(a==="newcycle"){ S.cycle=(S.cycle||1)+1; S.week=1; S.sets={}; save(); render_workout(); toast(t("workout.newCycleDone"),"ok"); }
      else if(a==="markall"){
        const d=planDays().filter(function(x){return x.id===S.day;})[0];
        if(!d||!d.items.length) return;
        planItems(d).forEach(function(it,idx){
          const n=weekSetsFor(d.id,it,idx);
          const arr=getSets(d.id,it.x);
          while(arr.length<n) arr.push(false);
          arr.length=n;
          for(let i=0;i<n;i++) arr[i]=true;
          S.sets[d.id+"|"+it.x]=arr;
        });
        S.activeDays=S.activeDays||{}; S.activeDays[todayKey()]=true;
        save(); render_workout(); toast(t("msg.saved"),"ok");
      }
      else if(a==="clear"){
        const d=planDays().filter(function(x){return x.id===S.day;})[0];
        if(d) d.items.forEach(function(it){ S.sets[d.id+"|"+it.x]=[]; });
        save(); render_workout();
      }
      else if(a==="savenotes"){ S.notes[S.day]=($("sessNotes")||{}).value||""; save(); toast(t("msg.saved"),"ok"); }
      else if(a==="ai-week") window.aiWeek();
    };
  });
  const es=$("exSearch");
  if(es){
    es.oninput=function(){ renderExerciseSearch(es.value); };
    renderExerciseSearch("");
  }
}
function renderExerciseSearch(q){
  const box=$("exResults"); if(!box) return;
  q=(q||"").trim().toLowerCase();
  if(!q){ box.innerHTML='<div class="tiny muted">'+esc(t("workout.muscleGroups"))+': '+Object.keys(C.MUSCLE).map(function(m){ return '<span class="chip" style="margin:2px">'+esc(L(C.MUSCLE[m]))+'</span>'; }).join("")+'</div>'; return; }
  const hits=Object.keys(C.EX).filter(function(id){
    const e=C.EX[id];
    return (e.ar+" "+e.en+" "+(e.alt||[]).join(" ")).toLowerCase().indexOf(q)>=0;
  }).slice(0,14);
  if(!hits.length){ box.innerHTML='<div class="tiny muted">'+esc(t("workout.noResults"))+'</div>'; return; }
  box.innerHTML=hits.map(function(id){
    const e=C.EX[id], m=C.MUSCLE[e.m]||{};
    return '<div class="row"><span class="ex-ic" style="width:34px;height:34px;font-size:15px">'+(m.ic||"💪")+'</span><div class="rt"><b>'+esc(L(e))+'</b><span>'+esc(L(m))+' · '+t("common.sets")+' 3 · '+t("common.reps")+' 8-12</span></div><button class="btn xs" data-openex="'+id+'">'+t("library.view")+'</button><button class="btn xs" data-swap="'+id+'">'+t("workout.swap")+'</button></div>';
  }).join("");
  box.querySelectorAll("[data-openex]").forEach(function(b){
    b.onclick=function(){ const id=b.getAttribute("data-openex"); if(window.openExercise) window.openExercise(id); };
  });
  box.querySelectorAll("[data-swap]").forEach(function(b){
    b.onclick=function(){
      const id=b.getAttribute("data-swap");
      const d=planDays().filter(function(x){return x.id===S.day;})[0];
      if(!d||!d.items.length){ toast(t("msg.error"),"bad"); return; }
      if(window.openSwapPicker) window.openSwapPicker(d,id);
    };
  });
}

/* ================= Charts ================= */
function setupCanvas(id){
  const c=$(id); if(!c) return null;
  const dpr=window.devicePixelRatio||1;
  const w=c.clientWidth||600;
  const h=parseInt(c.getAttribute("height"),10)||220;
  c.width=Math.round(w*dpr); c.height=Math.round(h*dpr);
  c.style.height=h+"px";
  const ctx=c.getContext("2d");
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  return {ctx:ctx,w:w,h:h};
}
function cssVar(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function drawWeightChart(){
  const box=setupCanvas("weightChart"); if(!box) return;
  const ctx=box.ctx,W=box.w,H=box.h;
  const data=(S.weights||[]).slice().sort(function(a,b){return a.d<b.d?-1:1;});
  if(!data.length){ ctx.fillStyle=cssVar("--txt-3"); ctx.font="13px Cairo, sans-serif"; ctx.textAlign="center"; ctx.fillText(t("progress.noData"), W/2, H/2); return; }
  const P={l:46,r:18,t:20,b:30};
  const vals=data.map(function(d){return d.kg;});
  let mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals);
  const sp=Math.max(1.2,mx-mn); mn-=sp*0.3; mx+=sp*0.3;
  const X=function(i){ return P.l+(data.length===1?0:(i/(data.length-1))*(W-P.l-P.r)); };
  const Y=function(v){ return P.t+(1-(v-mn)/(mx-mn))*(H-P.t-P.b); };
  ctx.strokeStyle=cssVar("--line"); ctx.lineWidth=1;
  ctx.fillStyle=cssVar("--txt-3"); ctx.font="10px Inter, sans-serif"; ctx.textAlign="right";
  for(let g=0;g<=4;g++){
    const v=mn+(mx-mn)*g/4, y=Y(v);
    ctx.beginPath(); ctx.moveTo(P.l,y); ctx.lineTo(W-P.r,y); ctx.stroke();
    ctx.fillText(v.toFixed(1), P.l-8, y+3);
  }
  // area fill
  const grad=ctx.createLinearGradient(0,P.t,0,H-P.b);
  grad.addColorStop(0,"rgba(88,57,206,.34)"); grad.addColorStop(1,"rgba(88,57,206,0)");
  ctx.beginPath(); data.forEach(function(d,i){ if(i===0) ctx.moveTo(X(i),Y(d.kg)); else ctx.lineTo(X(i),Y(d.kg)); });
  ctx.lineTo(X(data.length-1),H-P.b); ctx.lineTo(X(0),H-P.b); ctx.closePath();
  ctx.fillStyle=grad; ctx.fill();
  ctx.strokeStyle=cssVar("--accent"); ctx.lineWidth=2.6; ctx.lineJoin="round"; ctx.beginPath();
  data.forEach(function(d,i){ if(i===0) ctx.moveTo(X(i),Y(d.kg)); else ctx.lineTo(X(i),Y(d.kg)); });
  ctx.stroke();
  data.forEach(function(d,i){
    ctx.fillStyle=cssVar("--accent"); ctx.beginPath(); ctx.arc(X(i),Y(d.kg),3.6,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=cssVar("--surface"); ctx.beginPath(); ctx.arc(X(i),Y(d.kg),1.6,0,Math.PI*2); ctx.fill();
  });
  ctx.fillStyle=cssVar("--txt-3"); ctx.textAlign="center";
  const step=Math.max(1,Math.ceil(data.length/6));
  data.forEach(function(d,i){ if(i%step===0||i===data.length-1) ctx.fillText(d.d.slice(5), X(i), H-10); });
}
function drawVolChart(){
  const box=setupCanvas("volChart"); if(!box) return;
  const ctx=box.ctx,W=box.w,H=box.h;
  const vol=volumeByMuscle();
  const keys=Object.keys(vol).filter(function(k){return vol[k]>0;});
  if(!keys.length){ ctx.fillStyle=cssVar("--txt-3"); ctx.font="13px Cairo, sans-serif"; ctx.textAlign="center"; ctx.fillText(t("progress.noData"), W/2, H/2); return; }
  keys.sort(function(a,b){return vol[b]-vol[a];});
  const P={l:104,r:50,t:16,b:18};
  const mx=Math.max.apply(null,keys.map(function(k){return vol[k];}));
  const rowH=(H-P.t-P.b)/keys.length;
  keys.forEach(function(k,i){
    const y=P.t+i*rowH;
    const w=Math.max(4,(vol[k]/mx)*(W-P.l-P.r));
    ctx.fillStyle=cssVar("--txt-2"); ctx.font="11px Cairo, sans-serif"; ctx.textAlign="right";
    ctx.fillText(L(C.MUSCLE[k]), P.l-9, y+rowH*0.66);
    const g=ctx.createLinearGradient(P.l,0,P.l+w,0);
    g.addColorStop(0,cssVar("--accent")); g.addColorStop(1,"rgba(63,169,245,.85)");
    ctx.fillStyle=g;
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(P.l, y+rowH*0.2, w, rowH*0.58, 5); else ctx.rect(P.l, y+rowH*0.2, w, rowH*0.58);
    ctx.fill();
    ctx.fillStyle=cssVar("--txt-2"); ctx.textAlign="left"; ctx.font="11px Inter, sans-serif";
    ctx.fillText(fmt(vol[k],0), P.l+w+7, y+rowH*0.66);
  });
}

window.MADAR = { get S(){return S;}, set S(v){S=v;}, save:save, calc:calc, t:t, L:L, fmt:fmt, $:$,
  C:C, D:D, go:go, toast:toast, ring:ring, barRow:barRow, statTile:statTile,
  dayTotals:dayTotals, planTotals:planTotals, weekCompletion:weekCompletion, volumeByMuscle:volumeByMuscle,
  drawWeightChart:drawWeightChart, drawVolChart:drawVolChart, streakDays:streakDays,
  waterGoal:waterGoal, kg:kg, fromKg:fromKg, unitLabel:unitLabel, esc:esc, todayKey:todayKey,
  dayIndexToday:dayIndexToday, getSets:getSets, plannedSets:plannedSets, doneSets:doneSets,
  weekSetsFor:weekSetsFor, Vault:Vault, DEF:DEF, copy:copy, merge:merge,
  applyTheme:applyTheme, applyLang:applyLang, renderNav:renderNav, foodMacros:foodMacros,
  planDays:planDays, planItems:planItems, cycleVariant:cycleVariant, nextWeight:nextWeight,
  recordLift:recordLift, weightUsed:weightUsed, setWeightUsed:setWeightUsed, repRange:repRange, isBodyweight:isBodyweight,
  avgWeight:avgWeight, localInsights:localInsights };
window.render_dash=render_dash;
window.render_workout=render_workout;
})();
