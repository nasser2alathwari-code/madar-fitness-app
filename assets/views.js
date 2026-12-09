/* Madar web — views: nutrition, coach, progress, watch, settings + modals + cmdk */
(function () {
"use strict";
const M = window.MADAR;
const C = M.C, D = M.D;
let S = M.S;
const t = M.t, L = M.L, fmt = M.fmt, esc = M.esc, $ = M.$, ring = M.ring;
const sync = function(){ S = M.S; };

/* ================= Nutrition ================= */
function render_nutrition(){
  const c = M.calc();
  const dt = M.dayTotals(M.dayIndexToday());
  const di = (S.planDay===null||S.planDay===undefined) ? M.dayIndexToday() : S.planDay;
  const plan = (S.aiMeals && S.aiMeals[di]) ? S.aiMeals[di] : C.MEAL_PLAN[di] || [];
  const isAi = !!(S.aiMeals && S.aiMeals[di]);

  let planTabs="";
  for(let i=0;i<7;i++) planTabs+='<button class="btn xs'+(i===di?" primary":"")+'" data-pd="'+i+'">'+(i+1)+'</button>';

  let meals="";
  plan.forEach(function(m){
    const items = m.items || m.i || [];
    let k=0, rows="";
    items.forEach(function(it){
      const id = it.f || it.food_en || it.food;
      const g = it.g || it.grams || 0;
      const f = C.FOOD_MAP[id];
      const mm = M.foodMacros(id,g);
      k+=mm.kcal;
      rows+='<div class="kv"><span>'+esc(f?L(f):(it.food_ar||it.name||id))+' · '+fmt(g,0)+' g</span><b>'+fmt(mm.kcal,0)+'</b></div>';
    });
    meals+='<div class="card pad-s" style="padding:14px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:13.5px">'+esc(t("nutrition."+m.n||m.slot))+'</b><span class="chip mint">'+fmt(k,0)+' '+t("common.kcal")+'</span></div>'+rows+'</div>';
  });
  let sw="";
  ["breakfast","lunch","snack","dinner"].forEach(function(sl){
    const s=C.SWAPS[sl]; if(!s) return;
    sw+='<div style="margin-bottom:6px"><b class="tiny">'+esc(t("nutrition."+sl))+'</b><div class="tiny muted">'+esc((S.lang==="ar"?s.ar:s.en).join(" · "))+'</div></div>';
  });

  const log = S.foodLog[M.todayKey()]||[];
  let logHtml = "";
  if(!log.length) logHtml='<div class="empty"><span class="ic">🥗</span>'+esc(t("nutrition.noResults"))+'</div>';
  else{
    logHtml = log.map(function(e,i){
      const f=C.FOOD_MAP[e.id]; const mm=M.foodMacros(e.id,e.g);
      return '<div class="row"><div class="rt"><b>'+esc(f?L(f):e.id)+'</b><span>'+fmt(e.g,0)+' g · '+fmt(mm.kcal,0)+' '+t("common.kcal")+' · P'+fmt(mm.p,0)+' C'+fmt(mm.c,0)+' F'+fmt(mm.f,0)+'</span></div>'+
        '<div class="qty"><button class="qty-btn" data-fm="'+i+'" data-fa="-1">−</button><span class="v">'+fmt(e.g,0)+'</span><button class="qty-btn" data-fm="'+i+'" data-fa="1">+</button>'+
        '<button class="qty-btn" data-fd="'+i+'" style="color:var(--bad)">✕</button></div></div>';
    }).join("");
    logHtml+='<div class="btn-row mt"><button class="btn sm danger" data-act="clearlog">🗑 '+esc(t("nutrition.clearLog"))+'</button></div>';
  }

  const wg = M.waterGoal();
  const cur = S.water[M.todayKey()]||0;
  let cups="";
  for(let i=0;i<wg;i++) cups+='<button class="cup'+(i<cur?" on":"")+'" data-cup="'+(i+1)+'"></button>';

  $("v-nutrition").innerHTML =
  '<div class="grid gauto-lg">'+
    '<div class="card"><div class="card-h"><h3>🎯 <span>'+esc(t("nutrition.targets"))+'</span></h3><div class="spacer"></div><button class="btn xs" data-act="profile">⚙</button></div>'+
      '<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-bottom:16px">'+
        ring(c.cal?Math.round(dt.kcal/c.cal*100):0,116,fmt(dt.kcal,0),t("common.kcal"))+
        '<div style="flex:1;min-width:210px">'+
          M.barRow(t("common.protein"),dt.p,c.pg,"mint")+
          M.barRow(t("common.carbs"),dt.c,c.cg,"")+
          M.barRow(t("common.fat"),dt.f,c.fg,"warm")+
        '</div></div>'+
      '<div class="kv"><span>'+esc(t("nutrition.daily"))+'</span><b>'+fmt(c.cal,0)+' '+esc(t("common.kcal"))+'</b></div>'+
      '<div class="kv"><span>'+esc(t("common.protein"))+'</span><b>'+fmt(c.pg,0)+' g</b></div>'+
      '<div class="kv"><span>'+esc(t("common.carbs"))+'</span><b>'+fmt(c.cg,0)+' g</b></div>'+
      '<div class="kv"><span>'+esc(t("common.fat"))+'</span><b>'+fmt(c.fg,0)+' g</b></div>'+
    '</div>'+
    '<div class="card"><div class="card-h"><h3>💧 <span>'+esc(t("nutrition.water"))+'</span></h3><div class="spacer"></div><span class="chip sky">'+cur+' / '+wg+'</span></div>'+
      '<div class="cups">'+cups+'</div>'+
      '<div class="btn-row mt"><button class="btn sm" data-act="water+">➕</button><button class="btn sm ghost" data-act="water0">↺</button></div>'+
      '<div class="divider"></div>'+
      '<div class="card-h"><h3>📸 <span>'+esc(t("nutrition.photo"))+'</span></h3></div>'+
      '<div class="note info mb">'+esc(t("settings.privacyText"))+'</div>'+
      '<button class="btn primary block" data-act="camera">📸 '+esc(t("nutrition.snapMeal"))+'</button>'+
    '</div>'+
  '</div>'+
  '<div class="grid gauto-lg mt">'+
    '<div class="card"><div class="card-h"><h3>🗓 <span>'+esc(t("nutrition.mealPlan"))+'</span></h3><div class="spacer"></div>'+
      (isAi?'<span class="chip mint">'+esc(t("nutrition.generatedByAi"))+'</span>':'')+'</div>'+
      '<div class="btn-row mb" style="gap:5px">'+planTabs+
        '<button class="btn xs" data-act="ai-meal"'+(window.AI&&window.AI.isConfigured()?"":" style='display:none'")+'>✦ '+esc(t("nutrition.regenerate"))+'</button></div>'+
      '<div class="list">'+meals+'</div>'+
      '<div class="note mt">'+sw+'</div>'+
      '<div class="note warn mt">'+esc(t("nutrition.planNote"))+'</div>'+
    '</div>'+
    '<div class="card"><div class="card-h"><h3>🔍 <span>'+esc(t("nutrition.log"))+'</span></h3><div class="spacer"></div><span class="chip">'+log.length+'</span></div>'+
      '<input id="foodSearch" placeholder="'+esc(t("nutrition.searchFood"))+'">'+
      '<div id="foodResults" class="list mt-s"></div>'+
      '<div class="divider"></div>'+
      '<div class="card-h"><h3>📝 <span>'+esc(t("nutrition.log"))+'</span></h3></div>'+
      '<div class="list" id="foodLog">'+logHtml+'</div>'+
    '</div>'+
  '</div>'+
  '<div class="card mt"><div class="card-h"><h3>🧺 <span>'+esc(t("nutrition.groceries"))+'</span></h3><div class="spacer"></div>'+
    '<button class="btn xs" data-act="copylist">📋 '+esc(t("common.copy"))+'</button></div>'+
    '<div id="groceryList" class="grid gauto"></div></div>';

  // behaviours
  $("v-nutrition").querySelectorAll("[data-pd]").forEach(function(b){ b.onclick=function(){ S.planDay=parseInt(b.getAttribute("data-pd"),10); M.save(); render_nutrition(); }; });
  $("v-nutrition").querySelectorAll("[data-cup]").forEach(function(b){ b.onclick=function(){
    const n=parseInt(b.getAttribute("data-cup"),10), k=M.todayKey();
    S.water[k] = (S.water[k]===n)? n-1 : n; if(S.water[k]<0) S.water[k]=0;
    M.save(); render_nutrition();
  };});
  $("v-nutrition").querySelectorAll("[data-act]").forEach(function(b){ b.onclick=function(){
    const a=b.getAttribute("data-act");
    if(a==="camera") openCamera();
    else if(a==="water+"){ const k=M.todayKey(); S.water[k]=(S.water[k]||0)+1; M.save(); render_nutrition(); }
    else if(a==="water0"){ S.water[M.todayKey()]=0; M.save(); render_nutrition(); }
    else if(a==="profile") openProfile();
    else if(a==="clearlog"){ S.foodLog[M.todayKey()]=[]; M.save(); render_nutrition(); }
    else if(a==="ai-meal") aiMeals(di);
    else if(a==="copylist") copyGrocery();
  };});
  $("v-nutrition").querySelectorAll("[data-fm]").forEach(function(b){ b.onclick=function(){
    const i=parseInt(b.getAttribute("data-fm"),10), d=parseInt(b.getAttribute("data-fa"),10), k=M.todayKey();
    const l=S.foodLog[k]; l[i].g=Math.max(0,l[i].g+d*10);
    if(l[i].g<=0) l.splice(i,1);
    S.foodLog[k]=l; M.save(); render_nutrition();
  };});
  $("v-nutrition").querySelectorAll("[data-fd]").forEach(function(b){ b.onclick=function(){
    const i=parseInt(b.getAttribute("data-fd"),10), k=M.todayKey();
    S.foodLog[k].splice(i,1); M.save(); render_nutrition();
  };});
  const fs=$("foodSearch");
  fs.oninput=function(){ foodSearch(fs.value); };
  foodSearch("");
  renderGrocery();
}
function foodSearch(q){
  const box=$("foodResults"); if(!box) return;
  q=(q||"").trim().toLowerCase();
  if(!q){ box.innerHTML='<div class="tiny muted">'+esc(t("nutrition.searchFood"))+'</div>'; return; }
  const hits=C.FOODS.filter(function(f){ return (f.ar+" "+f.en).toLowerCase().indexOf(q)>=0; }).slice(0,8);
  if(!hits.length){ box.innerHTML='<div class="tiny muted">'+esc(t("nutrition.noResults"))+'</div>'; return; }
  box.innerHTML=hits.map(function(f){
    return '<div class="row"><div class="rt"><b>'+esc(L(f))+'</b><span>'+fmt(f.kcal,0)+' '+esc(t("common.kcal"))+' · P'+fmt(f.p,0)+' C'+fmt(f.c,0)+' F'+fmt(f.f,0)+'</span></div>'+
      '<button class="btn xs" data-add="'+f.id+'">+</button></div>';
  }).join("");
  box.querySelectorAll("[data-add]").forEach(function(b){ b.onclick=function(){ addFood(b.getAttribute("data-add"),100); }; });
}
function addFood(id,g){
  const k=M.todayKey();
  S.foodLog[k]=S.foodLog[k]||[];
  S.foodLog[k].push({id:id,g:g});
  M.save();
  M.toast(L(C.FOOD_MAP[id])+" +"+fmt(g,0)+"g","ok");
  if(S.tab==="nutrition") render_nutrition(); else if(S.tab==="dash") M.go("dash");
}
function renderGrocery(){
  const box=$("groceryList"); if(!box) return;
  const totals={};
  C.MEAL_PLAN.forEach(function(day){ day.forEach(function(m){ (m.i||[]).forEach(function(it){ totals[it.f]=(totals[it.f]||0)+it.g; }); }); });
  const cats=["protein","grains","legume","veg","fruit","dairy","fat"];
  const names={protein:{ar:"بروتينات",en:"Protein"},grains:{ar:"كربوهيدرات",en:"Carbs"},legume:{ar:"بقوليات",en:"Legumes"},veg:{ar:"خضار",en:"Vegetables"},fruit:{ar:"فواكه",en:"Fruits"},dairy:{ar:"ألبان",en:"Dairy"},fat:{ar:"دهون",en:"Fats"}};
  let h="";
  cats.forEach(function(cat){
    const items=C.FOODS.filter(function(f){return f.cat===cat && totals[f.id];});
    if(!items.length) return;
    h+='<div class="card pad-s" style="padding:13px"><div class="tiny muted" style="font-weight:800;margin-bottom:7px">'+esc(L(names[cat]))+'</div>'+
      items.map(function(f){
        const on=!!S.grocery[f.id];
        return '<label class="row" style="padding:7px 9px;margin-bottom:5px"><input type="checkbox" data-gr="'+f.id+'" '+(on?"checked":"")+' style="width:15px;height:15px"><div class="rt"><b class="tiny '+(on?"strike":"")+'">'+esc(L(f))+'</b></div><span class="tiny muted">'+fmt(totals[f.id],0)+'g</span></label>';
      }).join("")+'</div>';
  });
  box.innerHTML=h||'<div class="empty">🧺</div>';
  box.querySelectorAll("[data-gr]").forEach(function(cb){ cb.onchange=function(){ S.grocery[cb.getAttribute("data-gr")]=cb.checked; M.save(); }; });
}
function groceryText(){
  const totals={};
  C.MEAL_PLAN.forEach(function(day){ day.forEach(function(m){ (m.i||[]).forEach(function(it){ totals[it.f]=(totals[it.f]||0)+it.g; }); }); });
  let out=t("nutrition.groceries")+":\n";
  Object.keys(totals).forEach(function(id){ const f=C.FOOD_MAP[id]; if(f) out+="- "+L(f)+": "+fmt(totals[id],0)+" g\n"; });
  return out;
}
function copyGrocery(){
  const txt=groceryText();
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt); M.toast(t("msg.copied"),"ok"); }
  else M.toast(t("msg.error"),"bad");
}

/* ================= Coach ================= */
function render_coach(){
  const ready = window.AI && window.AI.isConfigured();
  const st = window.AI ? window.AI.status() : {model:"",mode:""};
  let chatHtml="";
  if(!S.chat.length && !ready){
    chatHtml='<div class="empty"><span class="ic">✦</span>'+esc(t("coach.notReady"))+
      '<div class="btn-row mt" style="justify-content:center"><button class="btn primary" data-act="tosettings">'+esc(t("settings.ai"))+'</button></div></div>';
  }else if(!S.chat.length){
    chatHtml='<div class="empty"><span class="ic">✦</span>'+esc(t("coach.suggestions"))+
      '<div class="btn-row mt" style="justify-content:center">'+
      '<button class="btn sm" data-q="'+esc(t("coach.q1"))+'">'+esc(t("coach.q1"))+'</button>'+
      '<button class="btn sm" data-q="'+esc(t("coach.q2"))+'">'+esc(t("coach.q2"))+'</button>'+
      '<button class="btn sm" data-q="'+esc(t("coach.q3"))+'">'+esc(t("coach.q3"))+'</button>'+
      '</div></div>';
  }else{
    chatHtml=S.chat.map(function(m){
      if(m.role==="user") return '<div class="msg me"><div class="msg-av">🙋</div><div class="bub">'+esc(m.text)+'</div></div>';
      return '<div class="msg ai"><div class="msg-av">✦</div><div class="bub">'+esc(m.text)+'</div></div>';
    }).join("");
  }
  $("v-coach").innerHTML =
  '<div class="card"><div class="card-h"><h3>✦ <span>'+esc(t("coach.title"))+'</span></h3><div class="spacer"></div>'+
    '<span class="chip '+(ready?"mint":"")+'">'+(ready?esc(t("coach.ready")):esc(t("coach.offline")))+'</span>'+
    (ready?'<span class="chip">'+esc(st.model)+'</span>':'')+
    (S.chat.length?'<button class="btn xs" data-act="clearchat">'+esc(t("coach.clear"))+'</button>':'')+
    '</div>'+
    '<div class="note info mb">'+esc(t("coach.context"))+'</div>'+
    '<div class="chat" id="chatBox">'+chatHtml+'</div>'+
    '<div class="composer">'+
      '<textarea id="coachInput" rows="1" placeholder="'+esc(t("coach.placeholder"))+'"></textarea>'+
      '<button class="btn primary" data-act="send">'+esc(t("coach.send"))+'</button>'+
    '</div>'+
  '</div>'+
  '<div class="grid gauto-lg mt">'+
    '<div class="card"><div class="card-h"><h3>📅 <span>'+esc(t("coach.weeklyReview"))+'</span></h3></div>'+
      '<div class="note mb">'+esc(t("dash.insights"))+'</div>'+
      '<div id="insightBox">'+(S.aiInsight?'<div class="note info">'+esc(S.aiInsight)+'</div>':'<div class="tiny muted">'+esc(t("dash.noInsights"))+'</div>')+'</div>'+
      '<div class="btn-row mt">'+
        '<button class="btn sm" data-act="ai-insight"'+(ready?"":" disabled")+'>✦ '+esc(t("coach.weeklyReview"))+'</button>'+
        '<button class="btn sm" data-act="ai-week"'+(ready?"":" disabled")+'>✦ '+esc(t("coach.regeneratePlan"))+'</button>'+
        '<button class="btn sm" data-act="ai-meal"'+(ready?"":" disabled")+'>✦ '+esc(t("nutrition.regenerate"))+'</button>'+
      '</div>'+
    '</div>'+
    '<div class="card"><div class="card-h"><h3>🛡 <span>'+esc(t("settings.privacy"))+'</span></h3></div>'+
      '<div class="note">'+esc(t("coach.disclaimer"))+'</div>'+
      '<div class="note info mt">'+esc(t("settings.privacyText"))+'</div>'+
    '</div>'+
  '</div>';

  const inp=$("coachInput");
  inp.onkeydown=function(e){
    if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); send(); }
  };
  inp.oninput=function(){ inp.style.height="auto"; inp.style.height=Math.min(150,inp.scrollHeight)+"px"; };
  $("v-coach").querySelectorAll("[data-act]").forEach(function(b){ b.onclick=function(){
    const a=b.getAttribute("data-act");
    if(a==="send") send();
    else if(a==="clearchat"){ S.chat=[]; M.save(); render_coach(); }
    else if(a==="tosettings") M.go("settings");
    else if(a==="ai-insight") aiInsight();
    else if(a==="ai-week") aiWeek();
    else if(a==="ai-meal") aiMeals(S.planDay===null||S.planDay===undefined?M.dayIndexToday():S.planDay);
  };});
  $("v-coach").querySelectorAll("[data-q]").forEach(function(b){ b.onclick=function(){ inp.value=b.getAttribute("data-q"); send(); }; });
  const cb=$("chatBox"); if(cb) cb.scrollTop=cb.scrollHeight;
}
function coachContext(){
  const c=M.calc(), wc=M.weekCompletion(), dt=M.dayTotals(M.dayIndexToday());
  return {
    profile:S.profile, goal:S.profile.goal, targetCalories:c.cal, targetProtein:c.pg,
    tdee:c.tdee, bmi:Number(c.bmi.toFixed(1)), weightKg:avgW(),
    adherencePct:wc.pct, setsDone:wc.done, setsPlanned:wc.planned,
    todayKcal:Math.round(dt.kcal), todayProtein:Math.round(dt.p),
    recentWeights:(S.weights||[]).slice(-8), streakDays:M.streakDays()
  };
}
function avgW(){ return M.avgWeight(); }
async function send(){
  const inp=$("coachInput"); if(!inp) return;
  const text=(inp.value||"").trim();
  if(!text) return;
  if(!(window.AI&&window.AI.isConfigured())){ M.toast(t("msg.aiNotReady"),"bad"); M.go("settings"); return; }
  inp.value="";
  S.chat.push({role:"user",text:text});
  M.save(); render_coach();
  const box=$("chatBox");
  const pend=document.createElement("div");
  pend.className="msg ai"; pend.id="pendingMsg";
  pend.innerHTML='<div class="msg-av">✦</div><div class="bub typing"><i></i><i></i><i></i></div>';
  box.appendChild(pend); box.scrollTop=box.scrollHeight;
  const ctx=coachContext();
  const system = (S.lang==="ar"
    ? "أنت مدرب تدريبات وتغذية داخل تطبيق مادار. أجب بالعربية وباختصار عملي (٣–٦ جمل) مع نصائح قابلة للتنفيذ. استخدم بيانات المستخدم المرفقة إن كانت مفيدة. لا تقدم تشخيصًا طبيًا."
    : "You are a training and nutrition coach inside the Madar app. Reply in English, brief and practical (3-6 sentences) with actionable steps. Use the attached user data when helpful. Never give medical diagnoses.");
  const messages=[
    {role:"system",content:system},
    {role:"system",content:"USER DATA: "+JSON.stringify(ctx)}
  ];
  (S.chat||[]).slice(-10).forEach(function(m){ messages.push({role:m.role==="user"?"user":"assistant",content:m.text}); });
  messages.push({role:"user",content:text});
  const res=await window.AI.chat(messages,{timeoutMs:60000});
  if(pend.parentNode) pend.parentNode.removeChild(pend);
  if(!res.ok){
    S.chat.push({role:"assistant",text:"⚠ "+res.error});
  }else{
    S.chat.push({role:"assistant",text:res.text});
  }
  M.save(); render_coach();
}
async function aiInsight(){
  if(!(window.AI&&window.AI.isConfigured())){ M.toast(t("msg.aiNotReady"),"bad"); return; }
  const res=await window.AI.weeklyInsight(coachContext());
  if(res.ok){ S.aiInsight=res.text; M.save(); if(S.tab==="coach") render_coach(); if(S.tab==="dash") M.go("dash"); M.toast(t("msg.saved"),"ok"); }
  else M.toast(res.error,"bad");
}
async function aiWeek(){
  if(!(window.AI&&window.AI.isConfigured())){ M.toast(t("msg.aiNotReady"),"bad"); M.go("settings"); return; }
  M.toast(t("coach.thinking"));
  const p=S.profile;
  const res=await window.AI.generateWeekPlan({
    age:p.age, sex:p.sex, heightCm:p.height, weightKg:p.weight, activityLevel:p.act,
    goal:p.goal, goalWeightKg:p.goalWeight, equipment:"full-gym"
  },{week:S.week, daysPerWeek:6, limitations:[]});
  if(!res.ok || !res.plan){ M.toast(res.error||t("msg.error"),"bad"); return; }
  applyAiPlan(res.plan);
  M.toast(t("coach.planGenerated"),"ok");
  M.go("workout");
}
function applyAiPlan(plan){
  S.aiPlan=plan; S.lastWeek=S.week;
  const days=plan.days||[];
  days.forEach(function(d){
    const target=C.DAYS.filter(function(x){return x.id==="d"+d.day;})[0];
    if(!target) return;
    if(d.isRest || !d.exercises || !d.exercises.length){
      target.items=[];
      return;
    }
    target.items=d.exercises.map(function(e){
      const known=Object.keys(C.EX).filter(function(id){
        const x=C.EX[id];
        return (x.en.toLowerCase()===String(e.name_en||"").toLowerCase()) || (x.ar===e.name_ar);
      })[0];
      const id=known || ("ai_"+String(e.name_en||e.name_ar||"x").toLowerCase().replace(/[^a-z0-9]+/g,"_"));
      if(!C.EX[id]){
        C.EX[id]={id:id,ar:e.name_ar||e.name_en||id,en:e.name_en||id,m:e.muscle||"full",
          rest:e.restSeconds||90,tempo:e.tempo||"2-0-1",
          n_ar:e.note_ar||"",n_en:e.note_en||"",alt:e.alternatives||[],lvl:"mid",eq:"gym"};
      }
      return {x:id,s:Math.max(1,e.sets||3),r:e.reps||"8-12"};
    });
  });
  M.save();
}
async function aiMeals(di){
  if(!(window.AI&&window.AI.isConfigured())){ M.toast(t("msg.aiNotReady"),"bad"); M.go("settings"); return; }
  M.toast(t("coach.thinking"));
  const c=M.calc(); const p=S.profile;
  const res=await window.AI.generateMealPlan({
    age:p.age, sex:p.sex, heightCm:p.height, weightKg:p.weight, activityLevel:p.act,
    goal:p.goal, goalWeightKg:p.goalWeight, targetCalories:c.cal, targetProtein:c.pg
  }, di);
  if(!res.ok || !res.meals){ M.toast(res.error||t("msg.error"),"bad"); return; }
  S.aiMeals=S.aiMeals||{};
  S.aiMeals[di]=res.meals.map(function(m){
    return {n:m.slot, items:(m.items||[]).map(function(it){
      const f=C.FOODS.filter(function(x){ return x.en===it.food_en || x.ar===it.food_ar; })[0];
      return {f:f?f.id:(it.food_en||it.food_ar), g:it.grams||100};
    })};
  });
  M.save(); M.toast(t("coach.mealGenerated"),"ok");
  if(S.tab==="nutrition") render_nutrition(); else M.go("nutrition");
}

/* ================= Progress ================= */
function render_progress(){
  const w=(S.weights||[]).slice().sort(function(a,b){return a.d<b.d?-1:1;});
  let wh="";
  if(!w.length) wh='<div class="empty"><span class="ic">⚖</span>'+esc(t("progress.noData"))+'</div>';
  else{
    const last=w[w.length-1], first=w[0], diff=last.kg-first.kg;
    wh+='<div class="kv"><span>'+esc(t("progress.latest"))+'</span><b>'+fmt(M.kg(last.kg),1)+' '+esc(M.unitLabel())+' · '+last.d+'</b></div>';
    if(w.length>1) wh+='<div class="kv"><span>'+esc(t("progress.change"))+'</span><b style="color:'+(diff<=0?"var(--ok)":"var(--warn)")+'">'+(diff>0?"+":"")+fmt(M.kg(diff),1)+' '+esc(M.unitLabel())+'</b></div>';
    w.slice(-7).reverse().forEach(function(x){
      wh+='<div class="kv"><span>'+x.d+'</span><b>'+fmt(M.kg(x.kg),1)+' '+esc(M.unitLabel())+(x.fat?(" · "+fmt(x.fat,1)+"%"):"")+'</b></div>';
    });
  }
  const meas=Object.keys(S.meas||{}).sort().reverse().slice(0,5);
  let mh = meas.length ? meas.map(function(d){
    const x=S.meas[d];
    return '<div class="kv"><span>'+d+'</span><b>'+fmt(x.chest||0,0)+" / "+fmt(x.waist||0,0)+" / "+fmt(x.arm||0,0)+" / "+fmt(x.thigh||0,0)+' cm</b></div>';
  }).join("") : '<div class="empty" style="padding:22px">'+esc(t("progress.noMeas"))+'</div>';

  const aw=C.ACHIEVEMENTS.map(function(a){
    let ok=false;
    if(a.id==="first") ok=M.weekCompletion().done>0;
    else if(a.id==="streak3") ok=M.streakDays()>=3;
    else if(a.id==="streak7") ok=M.streakDays()>=7;
    else if(a.id==="w1") ok=weekDone(1);
    else if(a.id==="w4") ok=weekDone(4);
    else if(a.id==="vol50k") ok=totalVol()>=50000;
    else if(a.id==="protein") ok=M.dayTotals(M.dayIndexToday()).p>=100;
    else if(a.id==="log5") ok=(S.weights||[]).length>=5;
    else if(a.id==="meals") ok=Object.keys(S.foodLog||{}).length>=7;
    else if(a.id==="hydrate") ok=(S.water[M.todayKey()]||0)>=M.waterGoal();
    else if(a.id==="master") ok=M.weekCompletion().done>=30;
    else if(a.id==="photo") ok=(S.photos||0)>=5;
    return {a:a,ok:ok};
  });

  $("v-progress").innerHTML =
  '<div class="grid gauto-lg">'+
    '<div class="card"><div class="card-h"><h3>📉 <span>'+esc(t("progress.weightLog"))+'</span></h3><div class="spacer"></div>'+
      '<button class="btn sm primary" data-act="log-weight">➕ '+esc(t("progress.addWeight"))+'</button></div>'+
      '<div class="chart-box"><canvas id="weightChart" height="240"></canvas></div>'+
      '<div class="legend"><span><i style="background:#5839CE"></i>'+esc(t("progress.weight"))+'</span></div>'+
      '<div class="divider"></div>'+wh+'</div>'+
    '<div class="card"><div class="card-h"><h3>📏 <span>'+esc(t("progress.measurements"))+'</span></h3></div>'+
      '<div class="form-row">'+
        '<div class="field"><label>'+esc(t("progress.chest"))+'</label><input type="number" id="mChest" step="0.5" value="'+((S.meas[latestMeasDate()]||{}).chest||"")+'"></div>'+
        '<div class="field"><label>'+esc(t("progress.waist"))+'</label><input type="number" id="mWaist" step="0.5" value="'+((S.meas[latestMeasDate()]||{}).waist||"")+'"></div>'+
        '<div class="field"><label>'+esc(t("progress.arm"))+'</label><input type="number" id="mArm" step="0.5" value="'+((S.meas[latestMeasDate()]||{}).arm||"")+'"></div>'+
        '<div class="field"><label>'+esc(t("progress.thigh"))+'</label><input type="number" id="mThigh" step="0.5" value="'+((S.meas[latestMeasDate()]||{}).thigh||"")+'"></div>'+
      '</div>'+
      '<div class="btn-row mt"><button class="btn primary sm" data-act="save-meas">💾 '+esc(t("progress.save"))+'</button></div>'+
      '<div class="divider"></div>'+mh+'</div>'+
  '</div>'+
  '<div class="grid gauto-lg mt">'+
    '<div class="card"><div class="card-h"><h3>🏗 <span>'+esc(t("progress.volume"))+'</span></h3></div>'+
      '<div class="chart-box"><canvas id="volChart" height="230"></canvas></div></div>'+
    '<div class="card"><div class="card-h"><h3>🏅 <span>'+esc(t("progress.achievements"))+'</span></h3><div class="spacer"></div>'+
      '<span class="chip">'+aw.filter(function(x){return x.ok;}).length+' / '+aw.length+'</span></div>'+
      '<div class="badge-row">'+aw.map(function(x){
        return '<div class="award '+(x.ok?"got":"locked")+'"><span class="ai">'+x.a.ic+'</span><div><b>'+esc(L(x.a))+'</b><span>'+esc(S.lang==="ar"?x.a.dar:x.a.den)+'</span></div></div>';
      }).join("")+'</div></div>'+
  '</div>';

  $("v-progress").querySelectorAll("[data-act]").forEach(function(b){ b.onclick=function(){
    const a=b.getAttribute("data-act");
    if(a==="log-weight") openWeight();
    else if(a==="save-meas"){
      S.meas=S.meas||{};
      S.meas[M.todayKey()]={chest:parseFloat($("mChest").value)||0,waist:parseFloat($("mWaist").value)||0,arm:parseFloat($("mArm").value)||0,thigh:parseFloat($("mThigh").value)||0};
      M.save(); M.toast(t("msg.saved"),"ok"); render_progress();
    }
  };});
  M.drawWeightChart(); M.drawVolChart();
}
function latestMeasDate(){ const k=Object.keys(S.meas||{}).sort(); return k.length?k[k.length-1]:""; }
function weekDone(wk){
  const saved=S.week; S.week=wk;
  let p=0,d=0;
  C.DAYS.forEach(function(x){ p+=M.plannedSets(x.id); d+=M.doneSets(x.id); });
  S.week=saved;
  return p>0 && d>=p*0.9;
}
function totalVol(){ const v=M.volumeByMuscle(); let s=0; Object.keys(v).forEach(function(k){s+=v[k];}); return s; }

/* ================= Watch / Health Connect ================= */
const HC_ALIAS={
  steps:["steps","step_count","daily_steps","steps_count","StepCount"],
  sleep:["sleep","sleep_duration","sleep_minutes","sleepduration","SleepSession","sleep_duration_minutes"],
  activeMinutes:["active_minutes","exercise_minutes","active_duration","active_minutes_exercise","ActiveMinutes"],
  restingHr:["resting_hr","resting_heart_rate","restingheartrate","RestingHeartRate","heart_rate","heartrate","average_heart_rate","avg_heart_rate"],
  weight:["weight","body_weight","weight_kg","bodyweight","Weight"],
  distance:["distance","distance_meters","distance_km","Distance"],
  calories:["active_calories","activity_calories","calories","active_calories_burned","ActiveCaloriesBurned"]
};
function render_watch(){
  const h=S.health||{};
  const lastSync=S.lastSync;
  let cards="";
  C.HEALTH_FIELDS.forEach(function(f){
    const v=h[f.id];
    const has = v!==undefined && v!==null && v!==0;
    cards+='<div class="stat '+(has?"ok":"")+'"><div class="lbl">'+f.ic+' '+esc(L(f))+'</div><div class="val">'+(has?fmt(v,0):"—")+'<small>'+esc(f.unit)+'</small></div></div>';
  });
  $("v-watch").innerHTML =
  '<div class="hero"><h2>'+esc(t("watch.title"))+'</h2><p>'+esc(t("watch.sub"))+'</p>'+
    '<div class="btn-row mt">'+
      '<button class="btn mint" data-act="import">⬆ '+esc(t("watch.import"))+'</button>'+
      '<button class="btn" data-act="watchexport">⌚ '+esc(t("watch.exportForWatch"))+'</button>'+
    '</div></div>'+
  '<div class="grid g4 mt">'+cards+'</div>'+
  '<div class="grid gauto-lg mt">'+
    '<div class="card"><div class="card-h"><h3>⌚ <span>'+esc(t("watch.galaxy"))+'</span></h3></div>'+
      '<div class="note mb">'+esc(t("watch.permissionHint"))+'</div>'+
      '<div class="kv"><span>'+esc(t("watch.source"))+'</span><b>'+esc(h.source||t("watch.notConnected"))+'</b></div>'+
      '<div class="kv"><span>'+esc(t("watch.lastSync"))+'</span><b>'+esc(lastSync||"—")+'</b></div>'+
      '<div class="kv"><span>'+esc(t("watch.permission"))+'</span><b>'+esc(S.includeActivity?t("common.yes"):t("common.no"))+'</b></div>'+
      '<label class="switch mt"><input type="checkbox" id="actTgl" '+(S.includeActivity?"checked":"")+'><i></i><span>'+esc(t("watch.useInCalories"))+'</span></label>'+
      '<div class="note warn mt">'+esc(t("watch.useInCaloriesHint"))+'</div>'+
    '</div>'+
    '<div class="card"><div class="card-h"><h3>📥 <span>'+esc(t("watch.import"))+'</span></h3></div>'+
      '<div class="note mb">'+esc(t("watch.importHint"))+'</div>'+
      '<div id="watchDrop" style="border:1.5px dashed var(--line-2);border-radius:var(--r-lg);padding:26px;text-align:center;cursor:pointer">'+
        '<div style="font-size:30px;opacity:.5">📄</div>'+
        '<div class="tiny muted mt-s">'+esc(t("watch.importHint"))+'</div>'+
      '</div>'+
      '<input type="file" id="watchFile" class="vh" accept=".json,.csv,application/json,text/csv">'+
      '<div class="divider"></div>'+
      '<div class="btn-row"><button class="btn" data-act="import">⬆ '+esc(t("watch.import"))+'</button></div>'+
    '</div>'+
  '</div>';
  const inp=$("watchFile");
  inp.onchange=function(){ if(inp.files&&inp.files[0]) readHealthFile(inp.files[0]); };
  $("watchDrop").onclick=function(){ inp.click(); };
  $("actTgl").onchange=function(){ S.includeActivity=this.checked; M.save(); M.toast(t("msg.saved"),"ok"); };
  $("v-watch").querySelectorAll("[data-act]").forEach(function(b){ b.onclick=function(){
    const a=b.getAttribute("data-act");
    if(a==="import") inp.click();
    else if(a==="watchexport") exportWatch();
  };});
}
function readHealthFile(file){
  const rd=new FileReader();
  rd.onload=function(){
    try{
      const data=parseHealth(rd.result, file.name);
      if(!data || !Object.keys(data).length){ M.toast(t("watch.noFile"),"bad"); return; }
      S.health=Object.assign({}, S.health||{}, data);
      S.health.source=file.name;
      S.lastSync=new Date().toLocaleString();
      M.save(); M.toast(t("watch.imported"),"ok"); render_watch();
    }catch(e){ M.toast(t("msg.error"),"bad"); }
  };
  rd.readAsText(file);
}
function parseHealth(text, name){
  const out={};
  const raw=(text||"").trim();
  if(raw.indexOf(",")>=0 && raw.indexOf("{")<0){
    const lines=raw.split(/\r?\n/).filter(function(l){return l.trim();});
    if(lines.length<2) return out;
    const head=lines[0].split(",").map(function(h){return h.trim().replace(/^"|"$/g,"").toLowerCase();});
    lines.slice(1).forEach(function(l){
      const cells=l.split(",").map(function(c){return c.trim().replace(/^"|"$/g,"");});
      head.forEach(function(h,i){ mapField(out,h,cells[i]); });
    });
    return out;
  }
  let obj;
  try{ obj=JSON.parse(raw); }catch(e){ return out; }
  let arr;
  if(Array.isArray(obj)) arr=obj;
  else if(obj&&typeof obj==="object"){
    arr=null;
    ["data","records","entries","items","healthData","points"].forEach(function(k){ if(!arr&&Array.isArray(obj[k])) arr=obj[k]; });
    if(!arr) arr=[obj];
  } else arr=[];
  arr.forEach(function(rec){
    if(!rec||typeof rec!=="object") return;
    const dt=String(rec.dataTypeName||rec.type||rec.metric||rec.name||"").toLowerCase().replace(/\s+/g,"_");
    const un=rec.unit||rec.units||rec.unitString||"";
    if(rec.value!==undefined) mapField(out, dt, rec.value, un);
    if(rec.startTime&&rec.endTime&&dt.indexOf("sleep")>=0){
      const st=Date.parse(rec.startTime), en=Date.parse(rec.endTime);
      if(isFinite(st)&&isFinite(en)&&en>st) mapField(out, "sleep", (en-st)/60000, "min");
    }
    Object.keys(rec).forEach(function(k){
      if(k==="dataTypeName"||k==="value"||k==="unit"||k==="units"||k==="unitString"||k==="startTime"||k==="endTime") return;
      mapField(out, k.toLowerCase(), rec[k]);
    });
  });
  return out;
}
function hcHit(key, aliases){
  const k=String(key).toLowerCase().replace(/\s+/g,"_");
  if(aliases.indexOf(k)>=0) return true;
  const seg=k.split(".").pop();
  if(aliases.indexOf(seg)>=0) return true;
  for(let i=0;i<aliases.length;i++){ const a=aliases[i]; if(a.length>3 && k.indexOf(a)>=0) return true; }
  return false;
}
function mapField(out, rawKey, rawVal, unit){
  if(rawKey===undefined||rawKey===null||rawVal===undefined||rawVal===null) return;
  const key=String(rawKey).toLowerCase().replace(/\s+/g,"_");
  let val=rawVal;
  if(typeof val==="object") return;
  let num=parseFloat(String(val).replace(/[^0-9.\-]/g,""));
  if(!isFinite(num)) return;
  Object.keys(HC_ALIAS).forEach(function(field){
    const aliases=HC_ALIAS[field].map(function(a){return a.toLowerCase();});
    if(hcHit(key, aliases)){
      const u=String(unit||"").toLowerCase();
      if(field==="weight"){ if(u==="g"||u==="grams"||(!u&&num>1000)) num=num/1000; }
      else if(field==="sleep"){ if(u==="ms"||(!u&&num>600)) num=num/60000; else if(u==="s"||u==="sec"||u==="seconds") num=num/60; else if(u==="h"||u==="hr"||u==="hours") num=num*60; }
      else if(field==="distance"){ if(u==="m"||u==="meters"||(!u&&num>2000)) num=num/1000; }
      else if(field==="calories"){ if(u==="kj"||u==="kilojoule"||u==="kilojoules") num=num/4.184; }
      out[field]=Math.round(num*10)/10;
    }
  });
}
function exportWatch(){
  const c=M.calc();
  const payload={
    generated:new Date().toISOString(),
    week:S.week,
    user:{goal:S.profile.goal, goalWeightKg:S.profile.goalWeight, tdee:c.tdee, targetKcal:c.cal, proteinG:c.pg},
    schedule:C.DAYS.map(function(d,i){
      return {day:i+1, name:L(d), isRest:d.rest,
        exercises:d.items.map(function(it){
          const e=C.EX[it.x];
          return {name:L(e), muscle:e.m, sets:M.weekSetsFor(d.id,it,i), reps:it.r, restSeconds:e.rest, tempo:e.tempo};
        })};
    })
  };
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url; a.download="madar-watch-"+M.todayKey()+".json";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); },1200);
  M.toast(t("msg.exported"),"ok");
}

/* ================= Settings ================= */
function render_settings(){
  const st=window.AI?window.AI.getConfig():{mode:"direct",baseUrl:"",model:"",apiKey:"",proxyUrl:""};
  let sw="";
  for(let i=1;i<=4;i++) sw+='<option value="'+i+'"'+(S.startWeek===i?" selected":"")+'>'+esc(t("week."+i))+'</option>';
  $("v-settings").innerHTML =
  '<div class="grid gauto-lg">'+
    '<div class="card"><div class="card-h"><h3>🎛 <span>'+esc(t("settings.prefs"))+'</span></h3></div>'+
      '<div class="kv"><span>'+esc(t("settings.language"))+'</span><div class="seg" id="setLang"><button data-lang="ar" class="'+(S.lang==="ar"?"on":"")+'">العربية</button><button data-lang="en" class="'+(S.lang==="en"?"on":"")+'">English</button></div></div>'+
      '<div class="kv"><span>'+esc(t("settings.theme"))+'</span><div class="seg" id="setTheme"><button data-theme="night" class="'+(S.theme==="night"?"on":"")+'">🌙 '+esc(t("settings.night"))+'</button><button data-theme="day" class="'+(S.theme==="day"?"on":"")+'">☀ '+esc(t("settings.day"))+'</button></div></div>'+
      '<div class="kv"><span>'+esc(t("settings.units"))+'</span><div class="seg" id="setUnits"><button data-unit="kg" class="'+(S.unit==="kg"?"on":"")+'">kg</button><button data-unit="lb" class="'+(S.unit==="lb"?"on":"")+'">lb</button></div></div>'+
      '<div class="kv"><span>'+esc(t("settings.startWeek"))+'</span><select id="setStartWeek" style="width:auto;min-width:120px">'+sw+'</select></div>'+
      '<div class="divider"></div>'+
      '<div class="form-row">'+
        '<div class="field"><label>'+esc(t("p.age"))+'</label><input type="number" id="pAge" value="'+S.profile.age+'"></div>'+
        '<div class="field"><label>'+esc(t("common.name"))+'</label><input id="pName" value="'+esc(S.profile.name||"")+'"></div>'+
        '<div class="field"><label>'+esc(t("p.height"))+'</label><input type="number" id="pHeight" value="'+S.profile.height+'"></div>'+
        '<div class="field"><label>'+esc(t("p.weight"))+'</label><input type="number" id="pWeight" step="0.1" value="'+M.kg(S.profile.weight).toFixed(1)+'"></div>'+
        '<div class="field"><label>'+esc(t("p.goal"))+'</label><select id="pGoal"><option value="cut"'+(S.profile.goal==="cut"?" selected":"")+'>'+esc(t("goal.cut"))+'</option><option value="maintain"'+(S.profile.goal==="maintain"?" selected":"")+'>'+esc(t("goal.maintain"))+'</option><option value="bulk"'+(S.profile.goal==="bulk"?" selected":"")+'>'+esc(t("goal.bulk"))+'</option></select></div>'+
        '<div class="field"><label>'+esc(t("p.goalWeight"))+'</label><input type="number" id="pGoalW" step="0.5" value="'+M.kg(S.profile.goalWeight).toFixed(1)+'"></div>'+
      '</div>'+
      '<div class="field mt"><label>'+esc(t("workout.equipment"))+'</label><div class="seg" id="pEquip">'+
      '<button data-eq="gym" class="'+(S.profile.equipment==="home"?"":"on")+'">'+t("workout.gym")+'</button>'+
      '<button data-eq="home" class="'+(S.profile.equipment==="home"?"on":"")+'">'+t("workout.home")+'</button></div></div>'+
    '<div class="btn-row mt"><button class="btn primary" data-act="saveprofile">💾 '+esc(t("common.save"))+'</button></div>'+
    '</div>'+
    '<div class="card"><div class="card-h"><h3>✦ <span>'+esc(t("settings.ai"))+'</span></h3><div class="spacer"></div>'+
      '<span class="chip '+(window.AI&&window.AI.isConfigured()?"mint":"")+'">'+(window.AI&&window.AI.isConfigured()?esc(t("coach.ready")):esc(t("coach.offline")))+'</span></div>'+
      '<div class="seg mb" id="aiMode"><button data-mode="direct" class="'+(st.mode==="direct"?"on":"")+'">'+esc(t("settings.aiDirect"))+'</button><button data-mode="proxy" class="'+(st.mode==="proxy"?"on":"")+'">'+esc(t("settings.aiRelay"))+'</button></div>'+
      '<div id="aiDirectFields">'+
        '<div class="form-row mb">'+
          '<div class="field"><label>'+esc(t("settings.aiBaseUrl"))+'</label><input id="aiBase" value="'+esc(st.baseUrl||"")+'" placeholder="https://api.openai.com/v1"></div>'+
          '<div class="field"><label>'+esc(t("settings.aiModel"))+'</label><input id="aiModel" value="'+esc(st.model||"")+'" placeholder="gpt-4o-mini"></div>'+
        '</div>'+
        '<div class="field mb"><label>'+esc(t("settings.aiKey"))+' ('+esc(t("common.optional"))+')</label><input type="password" id="aiKey" value="'+esc(st.apiKey||"")+'" autocomplete="off"></div>'+
      '</div>'+
      '<div id="aiProxyFields" style="display:none">'+
        '<div class="field mb"><label>'+esc(t("settings.aiProxyUrl"))+'</label><input id="aiProxy" value="'+esc(st.proxyUrl||"")+'" placeholder="https://your-server.example"></div>'+
      '</div>'+
      '<div class="note info mb">'+esc(t("settings.aiExplain"))+'</div>'+
      '<div class="btn-row"><button class="btn primary" data-act="saveai">💾 '+esc(t("settings.aiSave"))+'</button>'+
      '<button class="btn" data-act="testai">⚡ '+esc(t("settings.aiTest"))+'</button></div>'+
      '<div id="aiStatus" class="mt-s"></div>'+
    '</div>'+
  '</div>'+
  '<div class="grid gauto-lg mt">'+
    '<div class="card"><div class="card-h"><h3>💾 <span>'+esc(t("settings.data"))+'</span></h3></div>'+
      '<div class="note mb">'+esc(t("settings.dataHint"))+'</div>'+
      '<div class="btn-row">'+
        '<button class="btn" data-act="export">⬇ '+esc(t("settings.export"))+'</button>'+
        '<button class="btn" data-act="import">⬆ '+esc(t("settings.import"))+'</button>'+
        '<button class="btn danger" data-act="reset">🗑 '+esc(t("settings.reset"))+'</button>'+
      '</div>'+
      '<div class="divider"></div>'+
      '<div class="kv"><span>'+esc(t("progress.weightLog"))+'</span><b>'+(S.weights||[]).length+'</b></div>'+
      '<div class="kv"><span>'+esc(t("nutrition.log"))+'</span><b>'+Object.keys(S.foodLog||{}).length+'</b></div>'+
      '<div class="kv"><span>'+esc(t("progress.measurements"))+'</span><b>'+Object.keys(S.meas||{}).length+'</b></div>'+
      '<div class="kv"><span>'+esc(t("watch.title"))+'</span><b>'+(Object.keys(S.health||{}).length?'✓':'—')+'</b></div>'+
    '</div>'+
    '<div class="card"><div class="card-h"><h3>ℹ <span>'+esc(t("settings.about"))+'</span></h3></div>'+
      '<div class="kv"><span>'+esc(t("settings.version"))+'</span><b>2.0</b></div>'+
      '<div class="note mt">'+esc(t("settings.license"))+'</div>'+
      '<div class="note warn mt">'+esc(t("coach.disclaimer"))+'</div>'+
      '<div class="note info mt">'+esc(t("settings.comingSoon"))+'</div>'+
    '</div>'+
  '</div>';

  $("setLang").querySelectorAll("button").forEach(function(b){ b.onclick=function(){ S.lang=b.getAttribute("data-lang"); M.save(); M.applyLang(); }; });
  var pEq=$("pEquip"); if(pEq) pEq.querySelectorAll("button").forEach(function(b){ b.onclick=function(){ S.profile.equipment=b.getAttribute("data-eq"); S.sets={}; S.activeDays={}; M.save(); render_settings(); M.toast(t("msg.saved"),"ok"); }; });
  $("setTheme").querySelectorAll("button").forEach(function(b){ b.onclick=function(){ S.theme=b.getAttribute("data-theme"); M.applyTheme(); M.save(); render_settings(); }; });
  $("setUnits").querySelectorAll("button").forEach(function(b){ b.onclick=function(){ S.unit=b.getAttribute("data-unit"); M.save(); render_settings(); M.go(S.tab); }; });
  $("setStartWeek").onchange=function(){ S.startWeek=parseInt(this.value,10)||1; S.week=S.startWeek; M.save(); };
  $("aiMode").querySelectorAll("button").forEach(function(b){ b.onclick=function(){
    $("aiMode").querySelectorAll("button").forEach(function(x){ x.classList.remove("on"); });
    b.classList.add("on");
    const m=b.getAttribute("data-mode");
    $("aiDirectFields").style.display = m==="direct"?"":"none";
    $("aiProxyFields").style.display = m==="proxy"?"":"none";
  };});
  $("v-settings").querySelectorAll("[data-act]").forEach(function(b){ b.onclick=async function(){
    const a=b.getAttribute("data-act");
    if(a==="saveprofile"){
      S.profile.age=parseInt($("pAge").value,10)||S.profile.age;
      S.profile.name=$("pName").value||"";
      S.profile.height=parseInt($("pHeight").value,10)||S.profile.height;
      S.profile.weight=Math.round(M.fromKg(parseFloat($("pWeight").value)||M.kg(S.profile.weight))*10)/10;
      S.profile.goal=$("pGoal").value;
      S.profile.goalWeight=Math.round(M.fromKg(parseFloat($("pGoalW").value)||M.kg(S.profile.goalWeight))*10)/10;
      M.save(); M.toast(t("msg.saved"),"ok"); M.go(S.tab);
    }
    else if(a==="saveai"){
      const mode=$("aiMode").querySelector("button.on").getAttribute("data-mode");
      if(window.AI) window.AI.setConfig({
        mode:mode, baseUrl:$("aiBase").value.trim(), model:$("aiModel").value.trim(),
        apiKey:$("aiKey").value.trim(), proxyUrl:$("aiProxy").value.trim()
      });
      M.save(); M.toast(t("msg.saved"),"ok"); render_settings();
    }
    else if(a==="testai"){
      if(window.AI) window.AI.setConfig({
        mode:$("aiMode").querySelector("button.on").getAttribute("data-mode"),
        baseUrl:$("aiBase").value.trim(), model:$("aiModel").value.trim(),
        apiKey:$("aiKey").value.trim(), proxyUrl:$("aiProxy").value.trim()
      });
      const box=$("aiStatus"); box.innerHTML='<div class="skel" style="height:18px;width:160px"></div>';
      const res=window.AI?await window.AI.testConnection():{ok:false,message:"AI module unavailable"};
      render_settings();
      const box2=$("aiStatus");
      if(box2){ const icon=res.ok?"\u2713 ":"\u26a0 "; box2.innerHTML='<div class="note '+((res.ok?"mint":"warn"))+'">'+icon+esc(res.message)+' <span class="tiny muted">('+(res.latencyMs||0)+'ms)</span></div>'; }
    }
    else if(a==="export") exportData();
    else if(a==="import") importData();
    else if(a==="reset") askReset();
  };});
}

/* ================= Exercise library (880 exercises) ================= */
var LIBQ={q:"",m:"",e:"",l:"",page:0};
function libRender(){
  const grid=$("libGrid"); if(!grid) return;
  const all=C.LIB||[];
  const q=LIBQ.q;
  const list=all.filter(function(e){
    const r=e.row;
    if(LIBQ.m && e.m!==LIBQ.m) return false;
    if(LIBQ.e && r[4]!==LIBQ.e) return false;
    if(LIBQ.l && r[2]!==LIBQ.l) return false;
    if(q){
      let hay=(e.ar+" "+e.en+" "+r[4]+" "+r[5]+" "+r[7]).toLowerCase();
      if(window.EX_AR) hay+=" "+(window.EX_AR.muscles(r[5])||"")+" "+(window.EX_AR.label(window.EX_AR.EQUIP,r[4],r[4])||"").toLowerCase();
      if(hay.indexOf(q)<0) return false;
    }
    return true;
  });
  const per=36;
  const shown=list.slice(0,(LIBQ.page+1)*per);
  const cnt=$("libCount");
  if(cnt) cnt.textContent=list.length+" "+t("library.count")+(list.length>shown.length?(" ("+shown.length+"/"+list.length+")"):"");
  const more=$("libMore");
  if(more) more.style.display=(shown.length>=list.length)?"none":"block";
  if(!shown.length){ grid.innerHTML='<div class="lib-empty">'+esc(t("workout.noResults"))+'</div>'; return; }
  grid.innerHTML=shown.map(function(e){
    const r=e.row, m=C.MUSCLE[e.m]||{};
    const img=C.dbMediaLocal(r[9])||C.dbMediaRemote(r[9],0);
    const lv=window.EX_AR?window.EX_AR.label(window.EX_AR.LEVEL,r[2],r[2]):r[2];
    return '<div class="lib-card" data-lib="'+esc(e.id)+'"><div class="lib-img">'+(img?'<img loading="lazy" src="'+img+'" alt="">':'')+'</div>'+
      '<div class="lib-b"><b>'+esc(L(e))+'</b><span>'+esc(L(m))+' · '+esc(lv)+'</span></div></div>';
  }).join("");
  grid.querySelectorAll("[data-lib]").forEach(function(card){
    card.onclick=function(){ openExercise(card.getAttribute("data-lib")); };
  });
  grid.querySelectorAll(".lib-img img").forEach(function(im){
    im.onerror=function(){ if(im.parentNode) im.parentNode.classList.add("nofimg"); im.style.display="none"; };
  });
}
function render_library(){
  const box=$("v-library"); if(!box) return;
  const all=C.LIB||[];
  const F={m:{},e:{},l:{}};
  all.forEach(function(e){ F.m[e.m]=1; F.e[e.row[4]]=1; F.l[e.row[2]]=1; });
  const optM=Object.keys(F.m).map(function(m){ const mm=C.MUSCLE[m]||{}; return '<option value="'+m+'">'+esc(L(mm)||m)+'</option>'; }).join("");
  const optE=Object.keys(F.e).map(function(k){ return '<option value="'+esc(k)+'">'+esc(window.EX_AR?window.EX_AR.label(window.EX_AR.EQUIP,k,k):k)+'</option>'; }).join("");
  const optL=Object.keys(F.l).map(function(k){ return '<option value="'+esc(k)+'">'+esc(window.EX_AR?window.EX_AR.label(window.EX_AR.LEVEL,k,k):k)+'</option>'; }).join("");
  box.innerHTML=
    '<div class="card mb"><div class="card-h"><h3>📚 <span>'+esc(t("library.title"))+'</span></h3><div class="spacer"></div><span class="chip brand">'+all.length+' '+esc(t("library.exercises"))+'</span></div>'+
    '<input id="libQ" placeholder="'+esc(t("library.search"))+'">'+
    '<div class="form-row mt"><div class="field"><label>'+esc(t("library.muscle"))+'</label><select id="libM"><option value="">'+esc(t("library.all"))+'</option>'+optM+'</select></div>'+
    '<div class="field"><label>'+esc(t("library.equipment"))+'</label><select id="libE"><option value="">'+esc(t("library.all"))+'</option>'+optE+'</select></div>'+
    '<div class="field"><label>'+esc(t("library.level"))+'</label><select id="libL"><option value="">'+esc(t("library.all"))+'</option>'+optL+'</select></div></div>'+
    '<div class="tiny muted mt-s" id="libCount"></div></div>'+
    '<div class="lib-grid" id="libGrid"></div>'+
    '<div class="btn-row mt"><button class="btn" id="libMore">'+esc(t("library.more"))+'</button></div>';
  const q=$("libQ"), m=$("libM"), e=$("libE"), l=$("libL");
  if(q) q.value=LIBQ.q;
  if(m) m.value=LIBQ.m;
  if(e) e.value=LIBQ.e;
  if(l) l.value=LIBQ.l;
  if(q) q.oninput=function(){ LIBQ.q=q.value.trim().toLowerCase(); LIBQ.page=0; libRender(); };
  if(m) m.onchange=function(){ LIBQ.m=m.value; LIBQ.page=0; libRender(); };
  if(e) e.onchange=function(){ LIBQ.e=e.value; LIBQ.page=0; libRender(); };
  if(l) l.onchange=function(){ LIBQ.l=l.value; LIBQ.page=0; libRender(); };
  const more=$("libMore");
  if(more) more.onclick=function(){ LIBQ.page++; libRender(); };
  libRender();
}
window.render_library=render_library;

function openDbExercise(e){
  const r=e.row, A=window.EX_AR;
  const g=A?A.guide(r):null;
  const m=C.MUSCLE[e.m]||{ar:"",en:"",ic:"💪"};
  const prim=A?A.muscles(r[5]):(m.ar||"");
  const sec=A?A.muscles(r[6]):"";
  const eq=A?A.label(A.EQUIP,r[4],r[4]):r[4];
  const lv=A?A.label(A.LEVEL,r[2],r[2]):r[2];
  const ct=A?A.label(A.CAT,r[7],r[7]):r[7];
  const mch=A?A.label(A.MECH,r[3],r[3]):r[3];
  const frc=A?A.label(A.FORCE,r[8],r[8]):r[8];
  const slug=r[9];
  const f0=slug?(C.dbMediaLocal(slug)||C.dbMediaRemote(slug,0)):"";
  const f1=slug?(C.dbMediaLocal(slug,1)||C.dbMediaRemote(slug,1)):"";
  const enSteps=r.slice(10).filter(function(x){ return String(x).trim(); });
  const steps=g?g.steps:[];
  const q=encodeURIComponent(r[1]+" exercise demonstration");
  let demo='<div class="note warn">'+esc(t("library.noImg"))+'</div>';
  if(f0){
    demo='<div class="demo"><div class="demo-stage"><img id="demoImg0" class="demo-img on" src="'+f0+'" alt="">'+
      (f1?'<img id="demoImg1" class="demo-img" src="'+f1+'" alt="">':'')+'</div>'+
      '<div class="demo-bar"><button class="btn sm" id="demoPlay">▶ '+esc(t("library.play"))+'</button><span class="tiny muted" id="demoCap">'+esc(t("library.frameStart"))+'</span></div>'+
      (f1?'<div class="demo-pair"><div><img src="'+f0+'" alt=""><span>'+esc(t("library.frameStart"))+'</span></div><div><img src="'+f1+'" alt=""><span>'+esc(t("library.frameEnd"))+'</span></div></div>':'')+
      '</div>';
  }
  const html=
    '<div class="sheet-head"><div style="flex:1"><h3>'+esc(L(e))+'</h3><div class="m-sub">'+esc(e.en)+'</div></div><button class="icon-btn" data-close>✕</button></div>'+
    demo+
    '<div class="chips mt"><span class="chip brand">'+(m.ic||"💪")+' '+esc(L(m))+'</span>'+
      (lv?'<span class="chip">'+esc(lv)+'</span>':'')+(eq?'<span class="chip">'+esc(eq)+'</span>':'')+
      (ct?'<span class="chip sky">'+esc(ct)+'</span>':'')+(mch?'<span class="chip">'+esc(mch)+'</span>':'')+
      (frc?'<span class="chip">'+esc(frc)+'</span>':'')+'</div>'+
    '<div class="kv mt"><span>'+esc(t("library.target"))+'</span><b>'+esc(prim||"-")+'</b></div>'+
    (sec?'<div class="kv"><span>'+esc(t("library.secondary"))+'</span><b>'+esc(sec)+'</b></div>':'')+
    '<div class="kv"><span>'+esc(t("exercise.tempo"))+'</span><b>'+esc(g?g.tempo:"2-1-2")+'</b></div>'+
    '<div class="kv"><span>'+esc(t("common.reps"))+'</span><b>'+esc(g?g.reps:"8-12")+'</b></div>'+
    '<div class="kv"><span>'+esc(t("common.rest"))+'</span><b>'+esc(g?g.rest:"90")+'s</b></div>'+
    '<div class="mt"><b style="font-size:12.5px">'+esc(t("library.steps"))+'</b><div class="guide-steps">'+
      steps.map(function(s,i){ return '<div><i>'+(i+1)+'</i><span>'+esc(s)+'</span></div>'; }).join("")+'</div></div>'+
    (enSteps.length?'<div class="mt"><b style="font-size:12.5px">'+esc(t("library.enSteps"))+'</b><div class="guide-steps">'+
      enSteps.map(function(s,i){ return '<div><i>'+(i+1)+'</i><span>'+esc(s)+'</span></div>'; }).join("")+'</div></div>':'')+
    '<div class="note info mt">'+esc(t("library.videoNote"))+'</div>'+
    '<div class="btn-row mt"><button class="btn primary" data-addday="'+esc(e.id)+'">+ '+esc(t("library.add"))+'</button>'+
    '<a class="btn" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query='+q+'">▶ '+esc(t("exercise.watchVideo"))+'</a>'+
    '<button class="btn ghost" data-close>'+esc(t("common.close"))+'</button></div>';
  const mm=sheet(html);
  mm.querySelectorAll("[data-close]").forEach(function(b){ b.onclick=closeSheet; });
  mm.querySelectorAll(".demo-img,.demo-pair img").forEach(function(im){
    im.onerror=function(){ im.style.visibility="hidden"; };
  });
  const play=$("demoPlay");
  if(play){
    let on=false;
    play.onclick=function(){
      on=!on;
      play.innerHTML=on?("|| "+t("library.pause")):("> "+t("library.play"));
      if(on){
        window.__demoTimer=setInterval(function(){
          const a=$("demoImg0"), b=$("demoImg1");
          if(!a||!b) return;
          const aOn=a.classList.contains("on");
          a.classList.toggle("on", !aOn); b.classList.toggle("on", aOn);
          const cap=$("demoCap"); if(cap) cap.textContent=aOn?t("library.frameEnd"):t("library.frameStart");
        },1400);
      } else if(window.__demoTimer){ clearInterval(window.__demoTimer); window.__demoTimer=null; }
    };
  }
  const addBtn=mm.querySelector("[data-addday]");
  if(addBtn) addBtn.onclick=function(){
    const id=addBtn.getAttribute("data-addday");
    const days=M.planDays();
    const d=days.filter(function(x){ return x.id===S.day; })[0];
    if(!d){ M.toast(t("msg.error"),"bad"); return; }
    d.items=d.items||[];
    d.items.push({x:id,s:3,r:(g?g.reps:"8-12")});
    M.save(); closeSheet(); M.toast(t("library.added"),"ok");
    if(window.render_workout) window.render_workout();
  };
}
function openSwapPicker(day, newId){
  const items=day.items||[];
  const mm=sheet('<div class="sheet-head"><div style="flex:1"><h3>'+esc(t("library.swapTitle"))+'</h3><div class="m-sub">'+esc(t("library.swapSub"))+'</div></div><button class="icon-btn" data-close>✕</button></div>'+
    '<div class="list">'+items.map(function(it,i){
      const ex=C.EX[it.x]||{};
      return '<div class="row"><div class="rt"><b>'+esc(ex.ar||it.x)+'</b></div><button class="btn xs" data-sw="'+i+'">'+esc(t("workout.swap"))+'</button></div>';
    }).join("")+'</div>');
  mm.querySelectorAll("[data-close]").forEach(function(b){ b.onclick=closeSheet; });
  mm.querySelectorAll("[data-sw]").forEach(function(b){
    b.onclick=function(){
      const i=parseInt(b.getAttribute("data-sw"),10);
      day.items[i].x=newId;
      M.save(); closeSheet();
      if(window.render_workout) window.render_workout();
      M.toast(t("msg.saved"),"ok");
    };
  });
}
window.openSwapPicker=openSwapPicker;

/* ================= Exercise form guide ================= */
function openExercise(exId){
  const e=C.EX[exId]; if(!e) return;
  if(e.db){ openDbExercise(e); return; }
  const m=C.MUSCLE[e.m]||{ar:"",en:"",ic:"💪"};
  const img=(C.mediaUrl&&C.mediaUrl(exId))||"";
  const nw=M.nextWeight?M.nextWeight(exId):null;
  const rec=(M.S.lifts&&M.S.lifts[exId])||null;
  const q=encodeURIComponent((e.en||"")+" tutorial");
  const mm=sheet(
    '<div class="sheet-head"><div style="flex:1"><h3>'+esc(L(e))+'</h3><div class="m-sub">'+esc(L(m))+' · '+esc(e.tempo)+'</div></div>'+
    '<button class="icon-btn" data-close>✕</button></div>'+
    (img?'<div class="exw-img"><img src="'+img+'" alt="'+esc(L(e))+'"></div>':'')+
    '<div class="kv"><span>'+t("exercise.tempo")+'</span><b>'+esc(e.tempo)+'</b></div>'+
    '<div class="kv"><span>'+t("common.rest")+'</span><b>'+e.rest+'s</b></div>'+
    (rec?'<div class="kv"><span>'+t("exercise.lastLoad")+'</span><b>'+fmt(rec.kg,1)+' '+esc(M.unitLabel())+'</b></div>':'')+
    (nw?'<div class="kv"><span>'+t("exercise.nextLoad")+'</span><b style="color:'+(nw.dir==="up"?"var(--ok)":(nw.dir==="down"?"var(--warn)":"var(--txt-1)"))+'">'+fmt(nw.kg,1)+' '+esc(M.unitLabel())+'</b></div>':'')+
    '<div class="ex-note mt">💡 '+esc(S.lang==="ar"?e.n_ar:e.n_en)+'</div>'+
    '<div class="btn-row mt"><a class="btn primary" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query='+q+'">▶ '+t("exercise.watchVideo")+'</a>'+
    '<button class="btn" data-close>'+t("common.close")+'</button></div>');
  mm.querySelectorAll("[data-close]").forEach(function(b){ b.onclick=closeSheet; });
  const im=mm.querySelector(".exw-img img");
  if(im) im.onerror=function(){
    const rm=(C.mediaRemote&&C.mediaRemote(exId))||"";
    if(rm && im.getAttribute("src")!==rm){
      im.src=rm;
      im.onerror=function(){ im.parentNode.classList.add("nofimg"); };
    } else { im.parentNode.classList.add("nofimg"); }
  };
}
window.openExercise=openExercise;
/* ================= Modals ================= */
function sheet(html){
  const m=$("modal");
  m.innerHTML=html;
  $("modalBg").classList.add("on");
  return m;
}
function closeSheet(){ if(window.__demoTimer){ clearInterval(window.__demoTimer); window.__demoTimer=null; } $("modalBg").classList.remove("on"); }
function openWeight(){
  const m=sheet('<div class="sheet-head"><div style="flex:1"><h3>'+esc(t("progress.addWeight"))+'</h3><div class="m-sub">'+esc(t("progress.weightLog"))+'</div></div>'+
    '<button class="icon-btn" data-close>✕</button></div>'+
    '<div class="form-row mb">'+
      '<div class="field"><label>'+esc(t("common.date"))+'</label><input type="date" id="wDate" value="'+M.todayKey()+'"></div>'+
      '<div class="field"><label>'+esc(t("progress.weight"))+' ('+esc(M.unitLabel())+')</label><input type="number" id="wKg" step="0.1" value="'+M.kg(M.avgWeight()).toFixed(1)+'"></div>'+
      '<div class="field"><label>'+esc(t("progress.bodyFat"))+'</label><input type="number" id="wFat" step="0.1" placeholder="—"></div>'+
    '</div>'+
    '<div class="btn-row"><button class="btn primary" id="wSave">💾 '+esc(t("common.save"))+'</button><button class="btn ghost" data-close>'+esc(t("common.cancel"))+'</button></div>');
  m.querySelectorAll("[data-close]").forEach(function(b){ b.onclick=closeSheet; });
  $("wSave").onclick=function(){
    const d=$("wDate").value||M.todayKey();
    const v=Math.round(M.fromKg(parseFloat($("wKg").value)||0)*10)/10;
    const fat=parseFloat($("wFat").value);
    if(!v){ M.toast(t("msg.error"),"bad"); return; }
    S.weights=(S.weights||[]).filter(function(x){return x.d!==d;});
    S.weights.push({d:d,kg:v,fat:isFinite(fat)?fat:null});
    S.weights.sort(function(a,b){return a.d<b.d?-1:1;});
    S.profile.weight=v;
    M.save(); closeSheet(); M.toast(t("msg.saved"),"ok");
    if(S.tab==="progress") render_progress(); else M.go(S.tab);
  };
}
function openFood(){
  const m=sheet('<div class="sheet-head"><div style="flex:1"><h3>'+esc(t("nutrition.addFood"))+'</h3><div class="m-sub">'+esc(t("nutrition.searchFood"))+'</div></div>'+
    '<button class="icon-btn" data-close>✕</button></div>'+
    '<input id="fSearch" placeholder="'+esc(t("nutrition.searchFood"))+'">'+
    '<div id="fList" class="list mt"></div>');
  m.querySelectorAll("[data-close]").forEach(function(b){ b.onclick=closeSheet; });
  function paint(q){
    const hits=C.FOODS.filter(function(f){ return !q || (f.ar+" "+f.en).toLowerCase().indexOf(q)>=0; }).slice(0,30);
    $("fList").innerHTML=hits.map(function(f){
      return '<div class="row"><div class="rt"><b>'+esc(L(f))+'</b><span>'+fmt(f.kcal,0)+' '+esc(t("common.kcal"))+' · P'+fmt(f.p,0)+'</span></div>'+
      '<div class="qty"><input type="number" id="g_'+f.id+'" value="100" step="5" style="width:74px"><button class="btn xs" data-add="'+f.id+'">+</button></div></div>';
    }).join("");
    $("fList").querySelectorAll("[data-add]").forEach(function(b){ b.onclick=function(){
      const id=b.getAttribute("data-add");
      const g=parseFloat(($("g_"+id)||{}).value)||100;
      addFood(id,g); closeSheet();
    };});
  }
  paint("");
  $("fSearch").oninput=function(){ paint($("fSearch").value.trim().toLowerCase()); };
}
function openProfile(){
  const p=S.profile;
  const m=sheet('<div class="sheet-head"><div style="flex:1"><h3>'+esc(t("modal.profileTitle"))+'</h3><div class="m-sub">'+esc(t("settings.prefs"))+'</div></div>'+
    '<button class="icon-btn" data-close>✕</button></div>'+
    '<div class="form-row mb">'+
      '<div class="field"><label>'+esc(t("common.name"))+'</label><input id="pmName" value="'+esc(p.name||"")+'"></div>'+
      '<div class="field"><label>Age</label><input type="number" id="pmAge" value="'+p.age+'"></div>'+
      '<div class="field"><label>Sex</label><select id="pmSex"><option value="m"'+(p.sex==="m"?" selected":"")+'>♂</option><option value="f"'+(p.sex==="f"?" selected":"")+'>♀</option></select></div>'+
      '<div class="field"><label>Height (cm)</label><input type="number" id="pmH" value="'+p.height+'"></div>'+
      '<div class="field"><label>Weight (kg)</label><input type="number" id="pmW" step="0.1" value="'+p.weight+'"></div>'+
      '<div class="field"><label>Activity</label><select id="pmAct">'+
        '<option value="1.2"'+(p.act==1.2?" selected":"")+'>'+esc(t("act.1.2"))+'</option>'+
        '<option value="1.375"'+(p.act==1.375?" selected":"")+'>'+esc(t("act.1.375"))+'</option>'+
        '<option value="1.55"'+(p.act==1.55?" selected":"")+'>'+esc(t("act.1.55"))+'</option>'+
        '<option value="1.725"'+(p.act==1.725?" selected":"")+'>'+esc(t("act.1.725"))+'</option></select></div>'+
      '<div class="field"><label>Goal</label><select id="pmGoal">'+
        '<option value="cut"'+(p.goal==="cut"?" selected":"")+'>'+esc(t("goal.cut"))+'</option>'+
        '<option value="maintain"'+(p.goal==="maintain"?" selected":"")+'>'+esc(t("goal.maintain"))+'</option>'+
        '<option value="bulk"'+(p.goal==="bulk"?" selected":"")+'>'+esc(t("goal.bulk"))+'</option></select></div>'+
      '<div class="field"><label>Goal weight (kg)</label><input type="number" id="pmGW" step="0.5" value="'+p.goalWeight+'"></div>'+
    '</div>'+
    '<div class="btn-row"><button class="btn primary" id="pmSave">💾 '+esc(t("common.save"))+'</button><button class="btn ghost" data-close>'+esc(t("common.cancel"))+'</button></div>');
  m.querySelectorAll("[data-close]").forEach(function(b){ b.onclick=closeSheet; });
  $("pmSave").onclick=function(){
    S.profile.name=$("pmName").value||"";
    S.profile.age=parseInt($("pmAge").value,10)||p.age;
    S.profile.sex=$("pmSex").value;
    S.profile.height=parseInt($("pmH").value,10)||p.height;
    S.profile.weight=parseFloat($("pmW").value)||p.weight;
    S.profile.act=parseFloat($("pmAct").value)||p.act;
    S.profile.goal=$("pmGoal").value;
    S.profile.goalWeight=parseFloat($("pmGW").value)||p.goalWeight;
    M.save(); closeSheet(); M.toast(t("msg.saved"),"ok"); M.go(S.tab);
  };
}
let stream=null;
function openCamera(){
  const m=sheet('<div class="sheet-head"><div style="flex:1"><h3>'+esc(t("nutrition.snapMeal"))+'</h3><div class="m-sub">'+esc(t("nutrition.analyzing"))+'</div></div>'+
    '<button class="icon-btn" data-close>✕</button></div>'+
    '<div class="cam-stage" id="camStage"><video id="camVideo" playsinline muted autoplay></video>'+
    '<div class="cam-frame"></div><div id="camMsg" class="center" style="position:absolute;color:#fff;font-size:13px"></div></div>'+
    '<div class="shots mt" id="camShots"></div>'+
    '<div class="btn-row mt"><button class="btn primary" id="camSnap">📸 '+esc(t("nutrition.snapMeal"))+'</button>'+
    '<button class="btn" id="camFile">'+esc(t("common.open"))+'</button></div>'+
    '<input type="file" id="camInput" class="vh" accept="image/*" capture="environment">');
  m.querySelectorAll("[data-close]").forEach(function(b){ b.onclick=function(){ stopCam(); closeSheet(); }; });
  const shots=[];
  $("camFile").onclick=function(){ $("camInput").click(); };
  $("camInput").onchange=function(){ if(this.files&&this.files[0]){ readPhoto(this.files[0]); } };
  $("camSnap").onclick=function(){
    const v=$("camVideo");
    if(!v||!v.videoWidth){ M.toast(t("msg.camDenied"),"bad"); return; }
    const cv=document.createElement("canvas");
    cv.width=v.videoWidth; cv.height=v.videoHeight;
    cv.getContext("2d").drawImage(v,0,0,cv.width,cv.height);
    readPhotoData(cv.toDataURL("image/jpeg",0.85));
  };
  function readPhoto(file){
    const rd=new FileReader();
    rd.onload=function(){ readPhotoData(rd.result); };
    rd.readAsDataURL(file);
  }
  function readPhotoData(dataUrl){
    shots.push(dataUrl);
    $("camShots").innerHTML=shots.map(function(s,i){ return '<div class="shot"><img src="'+s+'"><button data-rm="'+i+'">✕</button></div>'; }).join("");
    $("camShots").querySelectorAll("[data-rm]").forEach(function(b){ b.onclick=function(){ shots.splice(parseInt(b.getAttribute("data-rm"),10),1); readPhotoDataRefresh(); }; });
    analyzePhoto(dataUrl);
  }
  function readPhotoDataRefresh(){
    $("camShots").innerHTML=shots.map(function(s,i){ return '<div class="shot"><img src="'+s+'"><button data-rm="'+i+'">✕</button></div>'; }).join("");
    $("camShots").querySelectorAll("[data-rm]").forEach(function(b){ b.onclick=function(){ shots.splice(parseInt(b.getAttribute("data-rm"),10),1); readPhotoDataRefresh(); }; });
  }
  if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
    navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(s){
      stream=s; $("camVideo").srcObject=s; $("camMsg").textContent="";
    }).catch(function(){ $("camMsg").textContent=t("msg.camDenied"); });
  }else{ $("camMsg").textContent=t("msg.camDenied"); }
}
function stopCam(){ if(stream){ stream.getTracks().forEach(function(tr){tr.stop(); }); stream=null; } }
async function analyzePhoto(dataUrl){
  if(!(window.AI&&window.AI.isConfigured())){ M.toast(t("msg.aiNotReady"),"bad"); return; }
  const box=$("modalBox");
  const status=document.createElement("div");
  status.className="note info mt";
  status.textContent=t("nutrition.analyzing");
  box.appendChild(status);
  const res=await window.AI.analyzeMeal(dataUrl,{hint:""});
  status.remove();
  if(!res.ok || !res.items || !res.items.length){
    M.toast(res.error||t("coach.analysisFailed"),"bad");
    return;
  }
  S.photos=(S.photos||0)+1;
  M.save();
  showMealReview(res.items, res.summary);
}
function showMealReview(items, summary){
  const m=sheet('<div class="sheet-head"><div style="flex:1"><h3>'+esc(t("nutrition.review"))+'</h3><div class="m-sub">'+esc(summary||"")+'</div></div>'+
    '<button class="icon-btn" data-close>✕</button></div>'+
    '<div class="list" id="mealItems">'+items.map(function(it,i){
      const conf=Math.round((it.confidence||0)*100);
      return '<div class="row"><div class="rt"><b>'+esc(it.name_ar||it.name_en||"")+'</b><span>'+fmt(it.grams||0,0)+' g · '+fmt(it.kcal||0,0)+' '+esc(t("common.kcal"))+' · P'+fmt(it.protein||0,0)+' C'+fmt(it.carbs||0,0)+' F'+fmt(it.fat||0,0)+'</span></div>'+
        '<span class="chip '+(conf>66?"mint":"amber")+'">'+conf+'%</span>'+
        '<div class="qty"><button class="qty-btn" data-mi="'+i+'" data-ma="-1">−</button><span class="v">'+fmt(it.grams||0,0)+'</span><button class="qty-btn" data-mi="'+i+'" data-ma="1">+</button></div></div>';
    }).join("")+'</div>'+
    '<div class="btn-row mt"><button class="btn primary" id="mealAdd">➕ '+esc(t("nutrition.addToLog"))+'</button><button class="btn ghost" data-close>'+esc(t("common.cancel"))+'</button></div>');
  m.querySelectorAll("[data-close]").forEach(function(b){ b.onclick=closeSheet; });
  m.querySelectorAll("[data-mi]").forEach(function(b){ b.onclick=function(){
    const i=parseInt(b.getAttribute("data-mi"),10), d=parseInt(b.getAttribute("data-ma"),10);
    items[i].grams=Math.max(0,(items[i].grams||0)+d*10);
    showMealReview(items, summary);
  };});
  $("mealAdd").onclick=function(){
    const k=M.todayKey();
    S.foodLog[k]=S.foodLog[k]||[];
    items.forEach(function(it){
      const f=C.FOODS.filter(function(x){ return x.ar===it.name_ar || x.en===it.name_en; })[0];
      if(f) S.foodLog[k].push({id:f.id,g:it.grams||100});
      else S.foodLog[k].push({id:"__custom__",g:it.grams||100,custom:{name:it.name_ar||it.name_en,kcal:it.kcal,protein:it.protein,carbs:it.carbs,fat:it.fat}});
    });
    M.save(); closeSheet(); M.toast(t("msg.saved"),"ok");
    if(S.tab==="nutrition") render_nutrition(); else M.go(S.tab);
  };
}

/* ================= Data I/O ================= */
function exportData(){
  const blob=new Blob([JSON.stringify(S,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url; a.download="madar-backup-"+M.todayKey()+".json";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); },1200);
  M.toast(t("msg.exported"),"ok");
}
function exportCsv(){
  const rows=[["date","weight_kg","body_fat","adherence_pct","kcal_target","kcal_eaten","protein_g","steps","sleep_min"]];
  const wc=M.weekCompletion();
  (S.weights||[]).forEach(function(w){ rows.push([w.d,w.kg,w.fat||"",wc.pct,Math.round(M.calc().cal),Math.round(M.dayTotals(M.dayIndexToday()).kcal),Math.round(M.dayTotals(M.dayIndexToday()).p),(S.health||{}).steps||"",(S.health||{}).sleep||""]); });
  const csv=rows.map(function(r){ return r.join(","); }).join("\n");
  const blob=new Blob([csv],{type:"text/csv"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url; a.download="madar-progress-"+M.todayKey()+".csv";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); },1200);
  M.toast(t("msg.exported"),"ok");
}
function importData(){
  const inp=document.createElement("input");
  inp.type="file"; inp.accept="application/json,.json";
  inp.onchange=function(){
    const f=inp.files&&inp.files[0]; if(!f) return;
    const rd=new FileReader();
    rd.onload=function(){
      try{
        const o=JSON.parse(rd.result);
        if(!o||typeof o!=="object") throw new Error("bad");
        M.S=M.merge(o); S=M.S;
        M.save(); M.applyLang(); M.toast(t("msg.imported"),"ok");
      }catch(e){ M.toast(t("msg.error"),"bad"); }
    };
    rd.readAsText(f);
  };
  inp.click();
}
function askReset(){
  const m=sheet('<div class="sheet-head"><div style="flex:1"><h3>'+esc(t("settings.reset"))+'</h3><div class="m-sub">'+esc(t("settings.dataHint"))+'</div></div></div>'+
    '<div class="btn-row"><button class="btn danger" id="rsYes">🗑 '+esc(t("common.delete"))+'</button><button class="btn ghost" data-close>'+esc(t("common.cancel"))+'</button></div>');
  m.querySelectorAll("[data-close]").forEach(function(b){ b.onclick=closeSheet; });
  $("rsYes").onclick=function(){
    M.Vault.clear();
    try{ localStorage.removeItem("madar.state.v2"); localStorage.removeItem("fitprog.v1"); }catch(e){}
    if(window.AI&&window.AI.reset) window.AI.reset();
    M.S=M.copy(M.DEF); S=M.S;
    M.save(); closeSheet(); M.toast(t("msg.resetDone"),"ok"); M.applyTheme(); M.applyLang();
  };
}

/* ================= Command palette ================= */
const cmdk = (function(){
  let open=false, sel=0, items=[];
  function commands(){
    const out=[];
    const tabs=[["dash","◈","nav.dash"],["workout","🏋","nav.workout"],["nutrition","🥗","nav.nutrition"],["coach","✦","nav.coach"],["progress","◔","nav.progress"],["watch","⌚","nav.watch"],["settings","⚙","nav.settings"]];
    tabs.forEach(function(x){ out.push({ic:x[1],label:t(x[2]),sub:t("app.sub"),run:function(){ M.go(x[0]); }}); });
    out.push({ic:"⚖",label:t("dash.logWeight"),sub:t("progress.weightLog"),run:openWeight});
    out.push({ic:"📸",label:t("dash.logMeal"),sub:t("nutrition.photo"),run:openCamera});
    out.push({ic:"🥗",label:t("nutrition.addFood"),sub:t("nutrition.log"),run:openFood});
    out.push({ic:"💾",label:t("settings.export"),sub:t("settings.data"),run:exportData});
    out.push({ic:"⬇",label:t("progress.title"),sub:t("progress.weightLog"),run:exportCsv});
    out.push({ic:"🗑",label:t("settings.reset"),sub:t("settings.data"),run:askReset});
    return out;
  }
  function paint(q){
    q=(q||"").trim().toLowerCase();
    const all=commands();
    items = q ? all.filter(function(c){ return (c.label+" "+c.sub).toLowerCase().indexOf(q)>=0; }) : all;
    if(sel>=items.length) sel=0;
    const box=$("cmdkList");
    if(!items.length){ box.innerHTML='<div class="empty" style="padding:26px">'+esc(t("cmdk.noResults"))+'</div>'; return; }
    box.innerHTML=items.map(function(c,i){
      return '<button class="cmdk-item'+(i===sel?" sel":"")+'" data-i="'+i+'"><span class="ic">'+c.ic+'</span><div><b>'+esc(c.label)+'</b><span>'+esc(c.sub||"")+'</span></div></button>';
    }).join("");
    box.querySelectorAll("[data-i]").forEach(function(b){
      b.onclick=function(){ run(parseInt(b.getAttribute("data-i"),10)); };
      b.onmouseenter=function(){ sel=parseInt(b.getAttribute("data-i"),10); paint(q); };
    });
  }
  function run(i){
    const c=items[i]; if(!c) return;
    close();
    setTimeout(function(){ c.run(); },10);
  }
  function openCmd(){
    open=true; sel=0;
    $("cmdk").classList.add("on");
    $("cmdkInput").value="";
    paint("");
    setTimeout(function(){ $("cmdkInput").focus(); },30);
  }
  function close(){ open=false; $("cmdk").classList.remove("on"); }
  $("cmdkInput").oninput=function(){ sel=0; paint(this.value); };
  $("cmdkInput").onkeydown=function(e){
    if(e.key==="ArrowDown"){ e.preventDefault(); sel=Math.min(items.length-1,sel+1); paint(this.value); }
    else if(e.key==="ArrowUp"){ e.preventDefault(); sel=Math.max(0,sel-1); paint(this.value); }
    else if(e.key==="Enter"){ e.preventDefault(); run(sel); }
    else if(e.key==="Escape"){ close(); }
  };
  document.addEventListener("keydown",function(e){
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==="k"){ e.preventDefault(); open?close():openCmd(); }
    if(e.key==="Escape" && open) close();
  });
  return {open:openCmd, close:close};
})();

/* ================= Timer ================= */
let tm={left:0,iv:null,on:false};
function pad2(n){ return n<10?("0"+n):String(n); }
function startTimer(sec){
  tm.left=sec||90; tm.on=true;
  $("timer").classList.add("on");
  $("timerLbl").textContent=t("workout.restTimer");
  $("timerVal").textContent=pad2(Math.floor(tm.left/60))+":"+pad2(tm.left%60);
  if(tm.iv) clearInterval(tm.iv);
  tm.iv=setInterval(function(){
    if(!tm.on) return;
    tm.left--;
    $("timerVal").textContent=pad2(Math.floor(tm.left/60))+":"+pad2(tm.left%60);
    if(tm.left<=0){
      tm.on=false; if(tm.iv) clearInterval(tm.iv); tm.iv=null;
      $("timer").classList.remove("on");
      M.toast(t("coach.ready")===t("coach.ready")?"⏱ "+t("common.done"):"⏱","ok");
    }
  },1000);
}

/* ================= Init ================= */
async function init(){
  S = await M.Vault.load();
  M.S = S;
  M.applyTheme();
  document.documentElement.lang=S.lang;
  document.documentElement.dir=S.lang==="ar"?"rtl":"ltr";
  $("modalBg").onclick=function(e){ if(e.target===this) closeSheet(); };
  $("timerStop").onclick=function(){ tm.on=false; if(tm.iv) clearInterval(tm.iv); $("timer").classList.remove("on"); };
  $("timerPlus").onclick=function(){ startTimer((tm.left||0)+30); };
  $("themeBtn").onclick=function(){ S.theme=S.theme==="night"?"day":"night"; M.applyTheme(); M.save(); M.go(S.tab); };
  $("langSeg").querySelectorAll("button").forEach(function(b){ b.onclick=function(){ S.lang=b.getAttribute("data-lang"); M.save(); M.applyLang(); }; });
  window.addEventListener("resize",function(){ if(S.tab==="progress"){ M.drawWeightChart(); M.drawVolChart(); } });
  window.addEventListener("online",function(){ M.toast(t("msg.online"),"ok"); selfUpdate(); });
  window.addEventListener("offline",function(){ M.toast(t("msg.offline")); });
  M.applyLang();
  if("serviceWorker" in navigator && location.protocol.indexOf("http")===0){
    navigator.serviceWorker.register("sw.js").catch(function(){});
  }
}
async function selfUpdate(){
  if(!(window.AI&&window.AI.isConfigured())) return;
  try{
    const res=await window.AI.syncContent({profile:S.profile, recentTips:C.TIPS.length});
    if(res.ok && res.items && res.items.tips && res.items.tips.length){
      C.TIPS.length=0;
      res.items.tips.slice(0,12).forEach(function(x){ if(x&&x.ar&&x.en) C.TIPS.push({ar:x.ar,en:x.en}); });
      M.save();
      if(S.tab==="dash") M.go("dash");
    }
  }catch(e){}
}

window.openWeight=openWeight;
window.openFood=openFood;
window.openCamera=openCamera;
window.startTimer=startTimer;
window.cmdk=cmdk;
window.aiInsight=aiInsight;
window.aiWeek=aiWeek;
window.aiMeals=aiMeals;
window.render_nutrition=render_nutrition;
window.render_coach=render_coach;
window.render_progress=render_progress;
window.render_watch=render_watch;
window.render_settings=render_settings;
window.pickExercise=function(){ return -1; };
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();
