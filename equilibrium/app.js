'use strict';

const ICONS={
  run:'<circle cx="15" cy="4" r="2"/><path d="M7 20l4-5 4 2 3 5M4 13l5-4 4 1 5 3h3M10 16l3-6"/>',
  stairs:'<path d="M3 20h5v-5h5v-5h5V5h3M4 13l7-7M7 6h4v4"/>',
  drop:'<path d="M12 2C8 7 5 11 5 15a7 7 0 0 0 14 0c0-4-3-8-7-13ZM8 15c0 2 1 3 3 4"/>',
  box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5M12 12v10M8 5l9 5"/>',
  bridge:'<path d="M2 18h20M4 18V9m16 9V9M4 9c2 4 5 6 8 6s6-2 8-6M8 13v5m4-3v3m4-5v5"/>',
  flask:'<path d="M9 2h6m-5 0v8l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V2M8 15h8"/>',
  atom:'<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1"/>',
  book:'<path d="M12 6c-2-2-5-3-9-2v15c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2Zm0 0v15"/>',
  bolt:'<path d="M13 2 5 14h6l-1 8 9-12h-6l1-8Z"/>',
  play:'<path d="m8 4 13 8-13 8V4Z"/>',pause:'<path d="M8 5v14m8-14v14"/>',
  reset:'<path d="M4 11a8 8 0 1 1 2 7m-3-8V5m0 5h5"/>',
  fullscreen:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  sound:'<path d="M3 10h4l4-4v12l-4-4H3zm12 0q3 2 0 4m2-7q6 5 0 10"/>',
  mute:'<path d="M3 10h4l4-4v12l-4-4H3zm13 0 5 5m0-5-5 5"/>',
  check:'<path d="m5 12 4 4 10-10"/>',
  time:'<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6"/>',
  pressure:'<path d="M4 20h16M5 16h14M12 4v10m-4-4 4 4 4-4"/>',
};
const icon = name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||ICONS.bolt}</svg>`;
const app=document.querySelector('#app');
const KEY='heroes-equilibrium-progress-v1';
const questions=createQuestions();
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let saved=loadProgress();
let current={screen:'home'};
let arena=null,experiment=null,quiz=null,quizResult=null;
let setup={factor:'all',mode:'practice'};
let soundContext=null,displayMode=false;
let lastFrame=performance.now(),lastPaint=0;
const $=id=>document.getElementById(id);
const tr=(ar,en)=>saved.language==='en'?en:ar;
const challengeTitle=()=>tr('تحدّي الامتحان','Exam Challenge');
const holdHint=()=>tr('ادخل المنطقة المحددة واثبت فيها ٣ ثواني والعمليتين شغّالين.','Stay inside the target zone for 3 seconds with both processes running.');

function loadProgress(){
  try{
    const value=JSON.parse(localStorage.getItem(KEY)||'{}');
    return {wins:value.wins&&typeof value.wins==='object'?value.wins:{},correct:value.correct&&typeof value.correct==='object'?value.correct:{},best:value.best&&typeof value.best==='object'?value.best:{},sound:value.sound===true,language:HeroesLanguage.get(value.language==='ar'?'ar':'en')};
  }catch{return {wins:{},correct:{},best:{},sound:false,language:HeroesLanguage.get()};}
}
function storeProgress(){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{/* The game remains playable without browser storage. */}}
function tone(success){
  if(!saved.sound)return;
  try{
    soundContext ||= new (window.AudioContext||window.webkitAudioContext)();
    if(soundContext.state==='suspended')soundContext.resume().catch(()=>{});
    const t=soundContext.currentTime;
    [success?440:218,success?660:184,success?880:160].forEach((hz,i)=>{
      const osc=soundContext.createOscillator(),gain=soundContext.createGain(),offset=t+i*.09;
      osc.type='sine';osc.frequency.value=hz;gain.gain.setValueAtTime(.001,offset);gain.gain.exponentialRampToValueAtTime(.05,offset+.021);gain.gain.exponentialRampToValueAtTime(.001,offset+.17);osc.connect(gain).connect(soundContext.destination);osc.start(offset);osc.stop(offset+.18);
    });
  }catch{/* Sound is optional on devices without Web Audio. */}
}
function setSound(){
  $('sound').setAttribute('aria-pressed',String(saved.sound));
  const label=saved.sound?tr('كتم الصوت','Mute sound'):tr('تشغيل الصوت','Unmute sound');
  $('sound').setAttribute('aria-label',label);$('sound').title=label;
  $('sound').innerHTML=icon(saved.sound?'sound':'mute');
}
function updateDisplayLabel(){
  const label=displayMode?tr('إنهاء وضع العرض','Exit presentation mode'):tr('وضع العرض للشاشة','Presentation mode');
  $('present').setAttribute('aria-label',label);$('present').title=label;
  $('exit-present').textContent=tr('إنهاء وضع العرض','Exit presentation mode');
}
function setDisplay(active){
  displayMode=active;document.body.classList.toggle('presentation',active);$('exit-present').hidden=!active;
  $('present').setAttribute('aria-pressed',String(active));
  updateDisplayLabel();
  if(active&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
  else if(!active&&document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
}
function localizeShell(){
  const root=document.documentElement;
  root.lang=saved.language;root.dir=tr('rtl','ltr');
  document.title=tr('Heroes Equilibrium | الاتزان في الحركة','Heroes Equilibrium | Equilibrium in Motion');
  document.querySelector('meta[name="description"]').content=tr('ألعاب الاتزان الديناميكي وتحديات Le Chatelier بالمعادلات','Dynamic equilibrium games and equation-based Le Chatelier challenges');
  document.querySelector('.brand').setAttribute('aria-label',tr('معمل البطل، الرئيسية','Heroes Lab home'));
  document.querySelector('.nav').setAttribute('aria-label',tr('أقسام اللعبة','Game sections'));
  document.querySelector('.nav [data-go="home"]').textContent=tr('الألعاب','Games');
  document.querySelector('.nav [data-go="quiz"]').textContent=challengeTitle();
  document.querySelector('#site-footer a').textContent=tr('المرجع العلمي · OpenStax','Science reference · OpenStax');
  $('analysis-label').textContent=tr('التحليل الكيميائي','Chemical Analysis');
  $('equilibrium-label').textContent=tr('الاتزان الكيميائي','Chemical Equilibrium');
  const lang=$('language');
  lang.textContent=tr('English','عربي');lang.lang=tr('en','ar');
  lang.setAttribute('aria-label',tr('عرض اللعبة بالإنجليزي','Switch to Arabic'));
  setSound();updateDisplayLabel();
}
function toggleLanguage(){
  saved.language=tr('en','ar');HeroesLanguage.set(saved.language);storeProgress();localizeShell();
  if(arena)renderArena(arena.world,arena);
  else if(current.screen==='study')renderStudy();
  else if(experiment)renderLab(experiment);
  else if(quiz)renderQuestion(false);
  else if(quizResult)renderQuizResult(quizResult);
  else if(current.screen==='quiz')renderQuizIntro();
  else renderHome();
}
function go(route){
  const hash='#'+route;
  if(location.hash!==hash)location.hash=hash;
  if(current.route!==route)renderRoute(route);
}
function routeFromLocation(){return location.hash.slice(1)||'home';}
function gameHead(title,desc,extra=''){
  return `<div class="game-head"><div><button class="crumb" data-go="home" type="button">${tr('كل الألعاب','All games')}</button><h1 tabindex="-1">${title}</h1>${desc?`<p>${desc}</p>`:''}</div>${extra}</div>`;
}
function balanced(rates){return rates[0]===rates[1]&&rates[0]>0;}
function worldStatus(s){
  const difference=s.rates[0]-s.rates[1];
  if(!s.running)return [tr('متوقفة مؤقتًا','Paused'),'still'];
  if(balanced(s.rates))return [tr('اتزان ديناميكي','Dynamic equilibrium'),'balanced'];
  if(s.rates[0]===0&&s.rates[1]===0)return [tr('سكون','Both processes stopped'),'still'];
  if(s.amount<=0||s.amount>=100)return [worldCopy(s.world).boundary[s.amount<=0?0:1],''];
  if(s.world.type==='position')return [difference>0?tr('بيتحرّك للأمام','Moving forward'):tr('بيرجع للخلف','Moving backward'),''];
  return [difference>0?tr('الكمية بتزيد','Amount rising'):tr('الكمية بتقل','Amount falling'),''];
}
function equilibriumSticker(){
  return `<div class="equilibrium-sticker">
    <img src="../lab-logo-cutout.png" width="38" height="42" alt="">
    <div class="sticker-copy">
      <strong class="sticker-slogan">${tr('سرعة اللي رايح قد سرعة اللي راجع','Same rate forward and backward')}</strong>
      <span class="sticker-rates">
        <span class="sticker-forward">${tr('معدّل التفاعل الطردي','Forward reaction rate')}</span>
        <span class="sticker-equals" aria-label="${tr('يساوي','equals')}">=</span>
        <span class="sticker-reverse">${tr('معدّل التفاعل العكسي','Reverse reaction rate')}</span>
      </span>
    </div>
  </div>`;
}

function arenaAnalogyKey(world) {
  return `<div class="arena-analogy-key" aria-label="${tr('ربط المحاكاة بالتفاعل الكيميائي','How the simulation models a reaction')}">
    <span><strong>${world.labels[0]}</strong><small>${tr('معدّل التفاعل الطردي','Forward reaction rate')}</small></span>
    <span><strong>${world.labels[1]}</strong><small>${tr('معدّل التفاعل العكسي','Reverse reaction rate')}</small></span>
    <span><strong>${world.quantity}</strong><small>${tr('تركيز المادة','Concentration')}</small></span>
  </div>`;
}
function rateAnalogy(index){
  const english = index===0?'Forward reaction rate':'Reverse (backward) reaction rate';
  return tr(`يمثّل ${index===0?'معدّل التفاعل الطردي':'معدّل التفاعل العكسي'} <bdi lang="en">(${english})</bdi>`, `Represents the ${english.toLowerCase()}`);
}
function concentrationAnalogy(){
  return tr('يمثّل تركيز المادة <bdi lang="en">(Concentration)</bdi>','Represents concentration');
}
function equilibriumReading(s){
  if(!s.running)return tr('المحاكاة متوقفة مؤقتًا.','Simulation paused.');
  if(balanced(s.rates))return tr(
    'المعدّلان متساويان والعمليتان مستمرّتان. ثبات المؤشر يمثّل ثبات التركيز.',
    'The rates are equal and both processes continue. A steady reading represents constant concentration.'
  );
  if(s.rates[0]===0&&s.rates[1]===0)return tr(
    'العمليتان متوقفتان. ثبات المؤشر هنا سببه السكون.',
    'Both processes have stopped. The reading is steady because there is no activity.'
  );
  return tr(
    'المعدّلان مختلفان. في التفاعل الكيميائي، التركيزات بتتغيّر لحدّ ما المعدّلين يتساووا.',
    'The rates differ. In a chemical reaction, concentrations change until the rates match.'
  );
}
function rateRow(label,unit,n,index,color){
  return `<div class="rate-row" style="--channel:${color}"><div class="rate-caption"><label for="rate-${index}">${label}<small class="rate-analogy" id="rate-analogy-${index}">${rateAnalogy(index)}</small></label><output id="rate-out-${index}" for="rate-${index}"><bdi dir="ltr">${n.toFixed(1)}</bdi> ${unit}</output></div><div class="rate-control"><button type="button" data-step-rate="${index}" data-by="-0.5" aria-label="${tr('قلّل','Decrease')} ${label}">−</button><input id="rate-${index}" type="range" min="0" max="10" step="0.5" value="${n}" data-rate="${index}"><button type="button" data-step-rate="${index}" data-by="0.5" aria-label="${tr('زوّد','Increase')} ${label}">+</button></div></div>`;
}
function playGlyph(running){return `${icon(running?'pause':'play')} ${running?tr('وقّف','Pause'):tr('كمّل','Resume')}`;}
function drawThumbnail(canvas,world){
  Scene.draw(canvas,world.id,{amount:world.id==='molecules'?37:50,t:1.4,rates:[5.5,5.5],travel:[8,8],balanced:true});
}

Scene.artReady.then(()=>{
  for(const id of ['runner','stairs','study']){
    const canvas=app.querySelector(`[data-thumbnail="${id}"]`);
    if(canvas)drawThumbnail(canvas,Worlds.find(world=>world.id===id));
  }
});

function renderHome(){
  const total=Object.keys(saved.wins).filter(id=>Worlds.some(w=>w.id===id)).length;
  app.innerHTML=`<section class="hero hero-equilibrium" aria-labelledby="game-title"><div class="hero-art" aria-hidden="true"></div><div class="hero-copy"><h1 id="game-title" tabindex="-1">${tr('سرعة اللي رايح','Same rate forward')} <span>${tr('قد سرعة اللي راجع','and backward')}</span></h1><p>${tr('اتحكّم في عمليّتين عكس بعض وحافظ على الاتزان. بعدها ادخل المفاعل وتوقّع اتجاه التفاعل.','Balance two opposing processes. Then enter the reactor and predict which way the equilibrium will shift.')}</p><div class="button-row"><button type="button" class="button primary" data-go="play/runner">${icon('play')} ${tr('العب التريدميل','Play Treadmill')}</button><button type="button" class="button soft" data-go="lab">${icon('flask')} ${tr('ادخل المفاعل','Open Reactor')}</button></div></div></section>
    <section class="home-content" aria-labelledby="worlds-title"><div class="section-head"><h2 id="worlds-title">${tr('ألعاب الاتزان','Equilibrium Games')}</h2><p class="small-text">${tr(`${total} من ${Worlds.length} تحدّيات مكتملة`,`${total} of ${Worlds.length} challenges complete`)}</p></div>
    <div class="card-grid">${Worlds.map(worldCopy).map(w=>`<button class="world-card" type="button" data-go="play/${w.id}" style="--world:${w.theme}" aria-label="${w.name}${saved.wins[w.id]?tr('، التحدّي مكتمل',', challenge complete'):''}"><canvas data-thumbnail="${w.id}" width="576" height="312" class="card-visual" aria-hidden="true"></canvas><span class="card-body"><span><strong>${w.name}</strong>${tr(`<span class="en">${w.en}</span>`,'')}</span><span class="card-icon${saved.wins[w.id]?' completed':''}" aria-hidden="true">${icon(saved.wins[w.id]?'check':w.icon)}</span></span></button>`).join('')}</div></section>
    <section class="portal"><div><h2>Le Chatelier</h2><p>${tr(`غيّر التركيز أو الضغط أو الحرارة في المفاعل، وطبّق القواعد على ${questions.length} سؤال بالمعادلات.`,`Change concentration, pressure or temperature in the reactor. Then try ${questions.length} equation-based questions.`)}</p></div><div class="button-row"><button class="button ghost" data-go="lab" type="button">${tr('المفاعل','Reactor')}</button><button class="button violet" data-go="quiz" type="button">${challengeTitle()}</button></div></section>`;
  app.querySelectorAll('[data-thumbnail]').forEach(canvas=>drawThumbnail(canvas,Worlds.find(w=>w.id===canvas.dataset.thumbnail)));
}

function newArena(world){
  const target=world.id==='molecules'?36:50;
  return {world,target,amount:target,rates:[...world.start],t:0,travel:[0,0],running:true,speed:1,mode:'free',difficulty:'normal',phase:'ready',wave:1,hold:0,countdown:0,readyUntil:0,steadySince:null,pausedAt:null,samples:[],sampleTime:0};
}
function renderArena(original,state=newArena(original)){
  arena=state;
  const world=worldCopy(original),challenge=arena.mode==='challenge';
  const stepButton=arena.phase==='won'?tr('العب التحدّي تاني','Play again'):arena.phase==='ready'?tr('ابدأ التحدّي','Start challenge'):tr('التحدّي شغّال','Challenge in progress');
  app.innerHTML=gameHead(world.name,world.story,`${equilibriumSticker()}<nav class="present-hide"><button class="button soft light" data-go="lab" type="button">Le Chatelier</button></nav>`)+`
  <div class="workspace"><div><section class="stage" aria-label="${world.name}"><div class="stage-head"><span id="world-status" class="status" role="status"></span><div class="stage-actions"><button class="button ghost" type="button" id="world-pause">${playGlyph(arena.running)}</button><button class="button ghost" type="button" id="world-reset">${icon('reset')} ${tr('إعادة','Reset')}</button></div></div><div class="canvas-frame"><canvas class="scene-canvas" id="scene" width="1152" height="624" aria-label="${tr(`محاكاة ${world.name}`,`${world.name} simulation`)}" role="img"></canvas>${arenaAnalogyKey(world)}</div><div class="hud"><div class="readout concentration-readout"><span>${world.quantity}<small class="rate-analogy">${concentrationAnalogy()}</small></span> <output id="world-value" dir="ltr"></output></div><div class="readout"><span>${tr('الفرق بين المعدّلين','Net rate')}</span> <output id="world-diff" dir="ltr"></output></div><div class="position-track" id="position-track" aria-hidden="true"><span style="left:${arena.target-7}%" class="target-band"></span><i id="position-marker"></i></div><p class="equilibrium-reading" id="equilibrium-reading"></p></div></section>
  <nav class="switcher" aria-label="${tr('الألعاب الأخرى','Other games')}">${Worlds.map(worldCopy).map(w=>`<button type="button" class="${w.id===world.id?'current':''}" style="--world:${w.theme}" data-go="play/${w.id}" title="${w.name}" aria-label="${w.name}" ${w.id===world.id?'aria-current="page"':''}>${icon(w.icon)}</button>`).join('')}</nav></div>
  <aside class="stack"><section class="panel"><h2>${tr('التحكّم','Controls')}</h2><div class="segmented" aria-label="${tr('طريقة اللعب','Game mode')}"><button class="${challenge?'':'active'}" type="button" data-world-mode="free" aria-pressed="${!challenge}">${tr('لعب حر','Free Play')}</button><button class="${challenge?'active':''}" type="button" data-world-mode="challenge" aria-pressed="${challenge}">${tr('تحدّي الاتزان','Challenge')}</button></div>${rateRow(world.labels[0],world.units,arena.rates[0],0,world.theme)}${rateRow(world.labels[1],world.units,arena.rates[1],1,'#b9a0ff')}<div class="rate-row" id="start-level" ${challenge?'hidden':''}><label for="level" class="form-label">${world.type==='position'?tr('غيّر نقطة البداية','Set starting position'):tr('غيّر الكمية الحالية','Set current amount')}</label><input type="range" min="0" max="100" id="level" value="${arena.amount}" style="--channel:#79e7b1"></div><div class="rate-row"><label for="speed" class="form-label">${tr('سرعة العرض','Playback speed')}</label><select class="form-control" id="speed"><option value="0.5">${tr('نصف السرعة','Half speed')}</option><option value="1">${tr('السرعة العادية','Normal speed')}</option><option value="1.5">${tr('سرعة ونص','1.5× speed')}</option></select></div></section>
  <section class="panel challenge" id="challenge-panel" ${challenge?'':'hidden'}><h2>${tr('ثبّت الاتزان','Hold equilibrium')}</h2><label for="difficulty" class="form-label">${tr('نوع التحدّي','Challenge type')}</label><select class="form-control" id="difficulty"><option value="normal">${tr('ثبّت الاتزان','Hold equilibrium')}</option><option value="double">${tr('ثبّت الاتزان ورجّعه بعد الاختلال','Hold and restore equilibrium')}</option></select><p id="challenge-text" style="margin-top:10px">${holdHint()}</p><div class="bar-track" id="hold-bar" role="progressbar" aria-label="${tr('زمن الثبات','Time in equilibrium')}" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0"><i></i></div><button class="button primary" type="button" id="challenge-start" ${arena.phase==='active'||arena.phase==='countdown'?'disabled':''}>${stepButton}</button></section>
  <section class="panel"><h3>${world.quantity} ${tr('مع الوقت','over time')}</h3><canvas class="scope" id="scope" width="550" height="104" aria-hidden="true"></canvas><div class="axis-label" dir="ltr" aria-hidden="true"><span>${tr('من ٦ ثواني','6 seconds ago')}</span><span>${tr('دلوقتي','Now')}</span></div><p class="hint" style="margin-top:11px">${world.insight}</p></section></aside></div>`;
  $('speed').value=arena.speed;$('difficulty').value=arena.difficulty;
  updateArena();
}
function setRate(index,value){
  if(!arena||index>1)return;
  arena.rates[index]=clamp(Math.round(Number(value)*2)/2,0,10);
  if(!balanced(arena.rates)){arena.steadySince=null;arena.hold=0;}
  $(`rate-${index}`).value=arena.rates[index];
  $(`rate-out-${index}`).innerHTML=`<bdi dir="ltr">${arena.rates[index].toFixed(1)}</bdi> ${worldCopy(arena.world).units}`;
  updateArena();
}
function togglePlay(){
  if(!arena)return;
  const s=arena,now=performance.now();
  s.running=!s.running;
  if(!s.running)s.pausedAt=now;
  else if(s.pausedAt!==null){
    if(s.phase==='countdown')s.readyUntil+=now-s.pausedAt;
    if(s.steadySince!==null)s.steadySince+=now-s.pausedAt;
    s.pausedAt=null;
  }
  $('world-pause').innerHTML=playGlyph(s.running);updateArena();
}
function arenaReset(){
  const {world,mode,speed,difficulty}=arena;
  arena=newArena(world);arena.mode=mode;arena.speed=speed;arena.difficulty=difficulty;
  if(mode==='challenge'){arena.running=false;$('challenge-start').textContent=tr('ابدأ التحدّي','Start challenge');$('challenge-start').disabled=false;}
  $('level').value=arena.target;
  setRate(0,world.start[0]);setRate(1,world.start[1]);$('world-pause').innerHTML=playGlyph(arena.running);
  updateArena();
}
function arenaMode(mode){
  if(mode===arena.mode)return;
  arena.mode=mode;
  app.querySelectorAll('[data-world-mode]').forEach(el=>{const active=el.dataset.worldMode===mode;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active));});
  $('challenge-panel').hidden=mode!=='challenge';$('start-level').hidden=mode==='challenge';arenaReset();
}
function startChallenge(){
  if(arena.mode!=='challenge')return;
  arena.phase='countdown';arena.countdown=2.4;arena.readyUntil=performance.now()+2400;arena.hold=0;arena.steadySince=null;arena.pausedAt=null;arena.running=true;arena.amount=arena.target;arena.samples=[];arena.wave=1;
  const n=arena.world.start;
  setRate(0,n[0]);setRate(1,n[1]);
  $('challenge-start').disabled=true;$('challenge-start').textContent=tr('التحدّي شغّال','Challenge in progress');$('world-pause').innerHTML=playGlyph(true);updateArena();
}
function updateArena(){
  const s=arena;if(!s||!$('scene'))return;
  const [label,cls]=worldStatus(s);
  const badge=$('world-status');
  const status=s.phase==='countdown'?`${tr('استعد','Get ready')} · ${Math.max(1,Math.ceil(s.countdown))}`:label;
  if(badge.textContent!==status){badge.textContent=status;badge.className=`status ${cls}`;}
  const val=`${s.amount.toFixed(0)}%`;
  const valueEl=$('world-value');if(valueEl.textContent!==val)valueEl.textContent=val;
  const diff=s.rates[0]-s.rates[1],diffLabel=`${diff>0?'+':''}${diff.toFixed(1)}`;
  const diffEl=$('world-diff');if(diffEl.textContent!==diffLabel)diffEl.textContent=diffLabel;
  const reading = $('equilibrium-reading');
  const explanation = equilibriumReading(s);
  if(reading.textContent!==explanation)reading.textContent=explanation;
  reading.classList.toggle('at-equilibrium',s.running&&balanced(s.rates));
  $('position-marker').style.left=`${s.amount}%`;
  $('position-track').classList.toggle('show-target',s.mode==='challenge');
  if(s.mode==='challenge'){
    const text=$('challenge-text');const inside=Math.abs(s.amount-s.target)<=7;
    const roundHint=inside?(balanced(s.rates)?tr('كمّل ثبات لحد ما المؤشّر يتملي.','Hold steady until the bar fills.'):tr('إنت جوّه الهدف. ساوي المعدّلين وخليهُم أكبر من صفر.','You’re in the target zone. Match the rates and keep both above zero.')):tr('رجّع المؤشّر للمنطقة المحددة وبعدها ساوي المعدّلين.','Return to the target zone, then match the rates.');
    const prompt=s.phase==='won'?tr('نجحت! المعدّلين متساويين والنظام ثابت في الهدف.','Success! Both rates match and the system held steady in the target zone.'):s.phase==='active'?`${s.wave===2?tr('المعدّل التاني اتغيّر. ','The second rate changed. '):''}${roundHint}`:holdHint();
    if(text.textContent!==prompt)text.textContent=prompt;
    const bar=$('hold-bar'),rounded=s.hold.toFixed(1);
    if(bar.getAttribute('aria-valuenow')!==rounded){bar.setAttribute('aria-valuenow',rounded);bar.firstElementChild.style.width=`${s.hold/3*100}%`;}
    bar.firstElementChild.classList.toggle('success',s.phase==='won');
  }
}
function tickArena(dt,now){
  const s=arena;
  if(s.running){
    const elapsed=dt*s.speed;
    s.t+=elapsed;s.travel=s.travel.map((v,i)=>v+elapsed*s.rates[i]);
    if(s.mode==='challenge'&&s.phase==='countdown'){
      s.countdown=(s.readyUntil-now)/1000;if(s.countdown<=0)s.phase='active';
    }else {
      const delta=s.rates[0]-s.rates[1], move=s.world.type==='position'?3.9:3.1;
      s.amount=clamp(s.amount+delta*elapsed*move,0,100);
      if(s.mode==='challenge'&&s.phase==='active'){
        if(Math.abs(s.amount-s.target)<=7&&balanced(s.rates))s.steadySince??=now;
        else s.steadySince=null;
        s.hold=s.steadySince===null?0:Math.min(3,(now-s.steadySince)/1000);
        if(s.hold>=3){
          if(s.difficulty==='double'&&s.wave===1){
            s.wave=2;s.hold=0;setRate(1,s.rates[1]<=8?s.rates[1]+2:s.rates[1]-2);
          }else{
            s.phase='won';saved.wins[s.world.id]=true;storeProgress();tone(true);$('challenge-start').disabled=false;$('challenge-start').textContent=tr('العب التحدّي تاني','Play again');
          }
        }
      }
    }
    s.sampleTime+=dt;
    if(s.sampleTime>=.10){s.sampleTime-=.10;s.samples.push(s.amount);if(s.samples.length>61)s.samples.shift();}
  }
  Scene.draw($('scene'),s.world.id,{...s,balanced:balanced(s.rates)});
  Scene.scope($('scope'),s.samples,s.world);updateArena();
}

function labCounts(r){return termsOf(r).map((_,i)=>[13,11,17,10][i]);}
function renderLab(state=null){
  experiment=state??{r:Reactions[0],factor:'concentration',index:0,change:1,strength:3,prediction:null,started:null,model:null,counts:labCounts(Reactions[0]),volume:1,heat:0,t:0,shift:null,reported:false};
  app.innerHTML=gameHead(tr('مفاعل Le Chatelier','Le Chatelier Reactor'),tr('اختار معادلة، غيّر عامل واحد، وتوقّع اتجاه التفاعل قبل ما تشغّل التجربة.','Choose an equation, change one condition, and predict the shift before running the experiment.'),`<nav class="present-hide"><button class="button violet light" type="button" data-go="quiz">${challengeTitle()}</button></nav>`)+`
  <div class="workspace"><section class="stage" aria-label="${tr('محاكاة المفاعل','Reactor simulation')}"><div class="stage-head"><span class="status balanced" role="status" id="lab-status"></span><button type="button" class="button ghost light" id="lab-reset">${icon('reset')} ${tr('إعادة الاتزان','Reset equilibrium')}</button></div><div id="lab-equation"></div><canvas class="scene-canvas" id="reactor" width="1152" height="624" aria-label="${tr('وعاء غازي تفاعلي بمكبس','Gas chamber with a movable piston')}" role="img"></canvas><div class="hud"><span>${tr('النسب داخل نموذج المفاعل','Simulated gas composition')}</span><div class="composition" id="lab-composition"></div></div></section>
  <aside class="stack"><section class="panel experiment-controls"><div><label for="reaction-pick" class="form-label">${tr('المعادلة','Reaction')}</label><select class="form-control" id="reaction-pick">${Reactions.map(r=>`<option value="${r.id}">${reactionTitle(r)}</option>`).join('')}</select></div><div><span class="form-label">${tr('العامل','Factor')}</span><div class="segmented" id="factor-tabs" aria-label="${tr('العوامل المتاحة','Available factors')}"></div></div><div class="lab-options" id="factor-controls"></div>
    <div style="--channel:#c3a7ff"><div class="rate-caption"><label for="strength">${tr('قوة التغيير في النموذج','Size of change in the model')}</label><output id="strength-out" for="strength" dir="ltr"></output></div><input id="strength" type="range" min="1" max="5" value="3"></div>
    <div><span class="form-label">${tr('توقّع الاتجاه','Predict the shift')}</span><div class="pick" id="lab-prediction">${directionButtons('lab-pick')}</div></div>
    <button class="button primary" type="button" id="lab-apply">${icon('play')} ${tr('نفّذ التغيير','Apply change')}</button>
    <p class="lab-hint">${tr('كل تجربة بتبدأ من نفس اتزان البداية. ألوان الجسيمات بتميّز المواد في النموذج.','Each trial starts at the same equilibrium. Particle colors distinguish the gases in the model.')}</p>
    <div id="lab-feedback" class="feedback" role="status" hidden></div>
  </section></aside></div>`;
  $('reaction-pick').value=experiment.r.id;
  $('lab-apply').disabled=!!experiment.model&&!experiment.reported;
  if(experiment.reported)showLabFeedback();
  else $('lab-prediction').querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.labPick===experiment.prediction)));
  updateLabControls();updateLabDisplay();
}
function directionButtons(action){
  return Object.keys(chooseDirection).map(d=>`<button class="button soft direction-button" type="button" data-${action}="${d}" aria-pressed="false"><b dir="ltr">${chooseDirection[d]}</b><small>${directionLabel(d)}</small></button>`).join('');
}
function updateLabControls(){
  const s=experiment;
  $('factor-tabs').innerHTML=allowed(s.r).map(f=>`<button class="${s.factor===f?'active':''}" aria-pressed="${s.factor===f}" type="button" data-factor="${f}">${factorLabel(f)}</button>`).join('');
  const inc={concentration:tr('زيادة التركيز','Increase concentration'),pressure:tr('تقليل حجم الوعاء','Decrease volume'),temperature:tr('رفع درجة الحرارة','Raise temperature')}[s.factor];
  const dec={concentration:tr('تقليل التركيز','Decrease concentration'),pressure:tr('زيادة حجم الوعاء','Increase volume'),temperature:tr('خفض درجة الحرارة','Lower temperature')}[s.factor];
  $('factor-controls').innerHTML=(s.factor==='concentration'?`<div><label for="species-pick" class="form-label">${tr('المادة اللي هيتغيّر تركيزها','Gas whose concentration changes')}</label><select class="form-control" id="species-pick" dir="ltr">${termsOf(s.r).map((x,i)=>`<option value="${i}"${i===s.index?' selected':''}>${x.symbol} (g)</option>`).join('')}</select></div>`:'')+
    `<div><label class="form-label" for="lab-change">${tr('التغيير','Change')}</label><select class="form-control" id="lab-change"><option value="1"${s.change>0?' selected':''}>${inc}</option><option value="-1"${s.change<0?' selected':''}>${dec}</option></select></div>`;
  $('strength').value=s.strength;$('strength-out').textContent=`${s.strength} / 5`;
  $('lab-equation').innerHTML=equation(s.r,s.factor==='concentration'?s.index:undefined);
}
function resetLab(){
  const s=experiment;s.model=null;s.started=null;s.reported=false;s.prediction=null;s.shift=null;s.volume=1;s.heat=0;s.counts=labCounts(s.r);$('lab-feedback').hidden=true;$('lab-apply').disabled=false;
  $('lab-prediction').querySelectorAll('button').forEach(el=>{el.setAttribute('aria-pressed','false');el.classList.remove('correct','incorrect');});
  updateLabDisplay();
}
function changeLab(){resetLab();updateLabControls();}
function predict(choice){
  if(experiment.model)resetLab();
  experiment.prediction=choice;
  $('lab-prediction').querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.labPick===choice)));
}
function launchExperiment(){
  const s=experiment;
  s.model=makeExperiment(s.r,s.factor,s.change,s.index,s.strength);s.started=performance.now();s.reported=false;s.shift=null;
  $('lab-feedback').hidden=true;$('lab-apply').disabled=true;
  $('lab-prediction').querySelectorAll('button').forEach(el=>el.classList.remove('correct','incorrect'));
}
function updateLabDisplay(){
  const s=experiment,status=$('lab-status');
  const move=!!s.model&&!s.reported;
  const caption=move?tr('الاتزان بيتغيّر','Equilibrium shifting'):s.reported?tr('اتزان جديد','New equilibrium'):tr('اتزان البداية','Starting equilibrium');
  if(status.textContent!==caption){status.textContent=caption;status.className=`status ${move?'':'balanced'}`;}
  const total=s.counts.reduce((a,b)=>a+b,0);
  $('lab-composition').innerHTML=termsOf(s.r).map((t,i)=>`<span class="comp-cell"><i style="background:${moleculePalette[i]}"></i>${t.symbol} ${(100*s.counts[i]/total).toFixed(0)}%</span>`).join('');
}
function showLabFeedback(){
  const s=experiment,match=s.prediction===s.shift;
  const box=$('lab-feedback');box.className=`feedback ${s.prediction?(match?'good':'bad'):''}`;
  const prefix=s.prediction?(match?tr('توقّعك صح · ','Correct prediction · '):tr('الاتجاه الصحيح · ','Correct direction · ')):'';
  box.innerHTML=`<strong>${prefix}${ltr(chooseDirection[s.shift])}</strong> ${reason(s)}`;box.hidden=false;
  $('lab-prediction').querySelectorAll('button').forEach(el=>{
    el.setAttribute('aria-pressed',String(el.dataset.labPick===s.prediction));
    if(el.dataset.labPick===s.shift)el.classList.add('correct');else if(el.dataset.labPick===s.prediction)el.classList.add('incorrect');
  });
}
function tickLab(dt,now){
  const s=experiment;s.t+=dt;
  if(s.model&&!s.reported){
    const elapsed=(now-s.started)/1000,duration=reducedMotion.matches?.5:2.4;
    const stress=clamp(elapsed/(duration*.22),0,1),motion=clamp((elapsed-duration*.22)/(duration*.78),0,1);
    const easing=1-(1-motion)**2;
    s.volume=1+(s.model.volume-1)*stress;s.heat=s.model.heat*stress;
    s.counts=s.model.initial.map((n,i)=>n+(s.model.adjusted[i]-n)*stress+(s.model.final[i]-s.model.adjusted[i])*easing);
    if(motion>.25)s.shift=expectedDirection(s.r,s.factor,s.change,s.index);
    if(motion===1){
      s.reported=true;showLabFeedback();
      $('lab-apply').disabled=false;if(s.prediction)tone(s.prediction===s.shift);
    }
    updateLabDisplay();
  }
  Scene.draw($('reactor'),'lab',s);
}

function renderQuizIntro(){
  quiz=null;quizResult=null;
  const bank=questions.filter(q=>setup.factor==='all'||q.factor===setup.factor);
  const best=saved.best[setup.factor]||0;
  app.innerHTML=gameHead(challengeTitle(),tr('توقّع الـShift من المعادلة والتغيير اللي حصل.','Use the equation and the change described to predict the shift.'))+`
  <div class="quiz-wrap"><section class="quiz-intro"><h2>${tr('التفاعل هيمشي في أنهي اتجاه؟','Which way will equilibrium shift?')}</h2><p>${tr(`${questions.length} سؤال بالمعادلات على التركيز والضغط والحرارة.`,`${questions.length} equation-based questions on concentration, pressure and temperature.`)}</p><span class="form-label">${tr('اختار نوع الأسئلة','Choose a topic')}</span><div class="segmented quiz-filters" aria-label="${tr('فلتر الأسئلة','Question topic')}">${['all',...Object.keys(factorNames)].map(value=>`<button type="button" data-quiz-factor="${value}" class="${setup.factor===value?'active':''}" aria-pressed="${setup.factor===value}">${value==='all'?tr('مختلط','Mixed'):factorLabel(value)}</button>`).join('')}</div>
  <div class="mode-row" aria-label="${tr('طريقة الإجابة','Question mode')}"><button class="mode-box" type="button" data-quiz-mode="practice" aria-pressed="${setup.mode==='practice'}">${tr('تمرين','Practice')}<span>${tr(`${bank.length} سؤال متاح مع تفسير بعد الإجابة`,`${bank.length} questions with explanations after each answer`)}</span></button><button class="mode-box" type="button" data-quiz-mode="timed" aria-pressed="${setup.mode==='timed'}">${tr('جولة ضد الوقت','Timed round')}<span>${tr(`${Math.min(8,bank.length)} أسئلة · ٣٠ ثانية للسؤال`,`${Math.min(8,bank.length)} questions · 30 seconds each`)}</span></button></div>
  <div class="quiz-stats"><div class="stat">${tr('أسئلة جاوبتها صح','Questions answered correctly')}<b>${Object.keys(saved.correct).length} / ${questions.length}</b></div><div class="stat">${tr('أفضل نتيجة توقيت','Best timed score')}<b>${best?`${best}%`:'—'}</b></div></div>
  <button type="button" class="button primary" id="quiz-start">${icon('play')} ${setup.mode==='timed'?tr('ابدأ الجولة','Start round'):tr('ابدأ التمرين','Start practice')}</button></section></div>`;
}
function beginQuiz(){
  const items=shuffle(questions.filter(q=>setup.factor==='all'||q.factor===setup.factor));
  quiz={items:setup.mode==='timed'?items.slice(0,8):items,mode:setup.mode,factor:setup.factor,index:0,score:0,streak:0,answer:null,log:[],deadline:0};
  renderQuestion();
}
function renderQuestion(reset=true){
  const q=quiz.items[quiz.index];
  if(reset){quiz.answer=null;quiz.deadline=performance.now()+30000;quiz.remaining=30000;}
  const time=quiz.mode==='timed'?`<span>${icon('time')} <bdi dir="ltr" id="question-timer">${Math.ceil(quiz.remaining/1000)}s</bdi></span>`:'';
  const progress=quiz.mode==='timed'?quiz.remaining/300:quiz.index/quiz.items.length*100;
  app.innerHTML=gameHead(challengeTitle(),'',`<nav><button type="button" class="button ghost light" id="quiz-end">${tr('إنهاء الجولة','End round')}</button></nav>`)+`
  <div class="quiz-wrap"><section class="quiz-card"><div class="quiz-meta"><span>${tr('سؤال','Question')} <bdi dir="ltr">${quiz.index+1} / ${quiz.items.length}</bdi></span><span>${tr('صح','Correct')} <bdi dir="ltr" id="quiz-score">${quiz.score}</bdi></span>${time}</div><div class="bar-track quiz-progress" id="quiz-bar" aria-hidden="true"><i style="width:${progress}%"></i></div>
  <div class="quiz-content"><p class="small-text" style="margin-bottom:7px">${factorLabel(q.factor)}${tr(` · <bdi dir="ltr">${factorNames[q.factor]}</bdi>`,'')}</p><h2>${reactionTitle(q.r)}</h2>${equation(q.r)}<p class="question-text">${changePhrase(q)} ${tr('الاتزان هيتحرّك في أنهي اتجاه؟','Which way does the equilibrium shift?')}</p><div class="pick" id="quiz-picks">${directionButtons('quiz-pick')}</div><div class="feedback" id="quiz-feedback" role="status" hidden></div><button class="button primary quiz-next" type="button" id="quiz-next" hidden>${quiz.index+1===quiz.items.length?tr('النتيجة','See results'):tr('السؤال اللي بعده','Next question')}</button></div></section></div>`;
  if(quiz.answer!==null)showQuizFeedback(quiz.log.at(-1));
}
function answerQuestion(choice){
  if(!quiz||quiz.answer!==null)return;
  quiz.answer=choice||'timeout';
  const q=quiz.items[quiz.index],right=expectedDirection(q.r,q.factor,q.change,q.index),correct=choice===right;
  if(correct){quiz.score++;quiz.streak++;saved.correct[q.id]=true;storeProgress();}else quiz.streak=0;
  const entry={q,choice,right,correct};
  quiz.log.push(entry);tone(correct);
  $('quiz-score').textContent=quiz.score;
  showQuizFeedback(entry);
}
function showQuizFeedback({q,choice,right,correct}){
  $('quiz-picks').querySelectorAll('button').forEach(el=>{
    const d=el.dataset.quizPick;el.disabled=true;
    if(d===right)el.classList.add('correct');else if(d===choice)el.classList.add('incorrect');
    el.setAttribute('aria-pressed',String(choice===d));
  });
  const box=$('quiz-feedback');
  const outcome=correct?tr('صح','Correct'):choice?tr('الاتجاه الصحيح','Correct direction'):tr('الوقت خلص','Time is up');
  const streak=quiz.streak>1?tr(` · ${quiz.streak} إجابات صح ورا بعض`,` · ${quiz.streak} in a row`):'';
  box.innerHTML=`<strong>${outcome} · ${ltr(chooseDirection[right])}${streak}</strong>${reason(q)}`;
  box.className=`feedback ${correct?'good':'bad'}`;box.hidden=false;$('quiz-next').hidden=false;
}
function nextQuestion(){
  if(!quiz||quiz.answer===null)return;
  quiz.index++;
  if(quiz.index===quiz.items.length)finishQuiz(true);
  else renderQuestion();
}
function finishQuiz(complete){
  if(!quiz?.log.length){renderQuizIntro();return;}
  const percent=Math.round(quiz.score/quiz.log.length*100);
  if(complete&&quiz.mode==='timed'){
    saved.best[quiz.factor]=Math.max(saved.best[quiz.factor]||0,percent);storeProgress();
  }
  quizResult={score:quiz.score,log:quiz.log};quiz=null;
  renderQuizResult(quizResult);
}
function renderQuizResult({score,log}){
  const wrong=log.filter(a=>!a.correct);
  app.innerHTML=gameHead(tr('نتيجة الجولة','Round Results'),'')+`<div class="quiz-wrap"><section class="quiz-intro"><h2><bdi dir="ltr">${score} / ${log.length}</bdi> ${tr('إجابات صحيحة','correct')}</h2>
  <div class="quiz-stats">${Object.keys(factorNames).map(id=>{const list=log.filter(item=>item.q.factor===id);return `<div class="stat">${factorLabel(id)}<b>${list.length?`${list.filter(x=>x.correct).length} / ${list.length}`:'—'}</b></div>`;}).join('')}</div>
  ${wrong.length?`<h3>${tr('راجع الأسئلة اللي فاتتك','Review missed questions')}</h3><div class="review-list">${wrong.map(a=>`<details><summary>${reactionTitle(a.q.r)} · ${changePhrase(a.q)}</summary>${equation(a.q.r)}<p><strong>${ltr(chooseDirection[a.right])}</strong> · ${reason(a.q)}</p></details>`).join('')}</div>`:`<p>${tr('جاوبت كل أسئلة الجولة صح.','You got every question right in this round.')}</p>`}
  <div class="button-row"><button class="button primary" id="quiz-restart" type="button">${tr('جولة جديدة','New round')}</button><button class="button soft" data-go="lab" type="button">${tr('ارجع للمفاعل','Back to Reactor')}</button></div></section></div>`;
}
function tickQuiz(now){
  if(!quiz||quiz.mode!=='timed'||quiz.answer!==null||!$('question-timer'))return;
  const remaining=Math.max(0,quiz.deadline-now);const timer=$('question-timer');
  quiz.remaining=remaining;
  timer.textContent=`${Math.ceil(remaining/1000)}s`;$('quiz-bar').firstElementChild.style.width=`${remaining/300}%`;
  if(remaining===0)answerQuestion(null);
}

function renderRoute(route){
  resetStudyClock();
  const [screen,id]=route.split('/');
  const world=screen==='play'?Worlds.find(w=>w.id===id):null;
  current={route,screen:world?.id==='study'?'study':world?'play':['lab','quiz'].includes(screen)?screen:'home'};
  arena=null;experiment=null;quiz=null;quizResult=null;
  if(current.screen==='study')renderStudy();else if(world)renderArena(world);else if(current.screen==='lab')renderLab();else if(current.screen==='quiz')renderQuizIntro();else renderHome();
  const nav=['play','study'].includes(current.screen)?'home':current.screen;
  document.querySelectorAll('.nav [data-go]').forEach(el=>{if(el.dataset.go===nav)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
  window.scrollTo(0,0);
}

function onClick(event){
  const button=event.target.closest('button');if(!button)return;
  if(current.screen==='study'&&handleStudyButton(button))return;
  const {go:route,stepRate,by,worldMode,factor,labPick,quizFactor,quizMode,quizPick}=button.dataset;
  if(route){go(route);return;}
  if(stepRate!==undefined&&arena){const i=Number(stepRate);setRate(i,arena.rates[i]+Number(by));return;}
  if(worldMode){arenaMode(worldMode);return;}
  if(factor){experiment.factor=factor;experiment.change=1;changeLab();return;}
  if(labPick){predict(labPick);return;}
  if(quizFactor){setup.factor=quizFactor;renderQuizIntro();return;}
  if(quizMode){setup.mode=quizMode;renderQuizIntro();return;}
  if(quizPick){answerQuestion(quizPick);return;}
  const actions={
    language:toggleLanguage,
    sound:()=>{saved.sound=!saved.sound;storeProgress();setSound();tone(true);},present:()=>setDisplay(true),'exit-present':()=>setDisplay(false),
    'world-pause':togglePlay,'world-reset':arenaReset,'challenge-start':startChallenge,'lab-apply':launchExperiment,'lab-reset':resetLab,
    'quiz-start':beginQuiz,'quiz-next':nextQuestion,'quiz-end':()=>finishQuiz(false),'quiz-restart':renderQuizIntro,
  };
  actions[button.id]?.();
}
function onInput(event){
  const el=event.target;
  if(current.screen==='study'&&el.dataset.studyRate!==undefined)setStudyRate(Number(el.dataset.studyRate),el.value);
  else if(el.dataset.rate!==undefined)setRate(Number(el.dataset.rate),el.value);
  else if(el.id==='level'&&arena){arena.amount=Number(el.value);arena.samples=[];updateArena();}
  else if(el.id==='strength'&&experiment){experiment.strength=Number(el.value);$('strength-out').textContent=`${experiment.strength} / 5`;resetLab();}
}
function onChange(event){
  const {id,value}=event.target;
  if(id==='speed'&&arena)arena.speed=Number(value);
  if(id==='difficulty'&&arena){arena.difficulty=value;arenaReset();}
  if(!experiment)return;
  if(id==='reaction-pick'){experiment.r=Reactions.find(r=>r.id===value);experiment.factor=allowed(experiment.r).includes(experiment.factor)?experiment.factor:'concentration';experiment.index=0;changeLab();}
  if(id==='species-pick'){experiment.index=Number(value);resetLab();$('lab-equation').innerHTML=equation(experiment.r,experiment.index);}
  if(id==='lab-change'){experiment.change=Number(value);resetLab();}
}
function frame(now){
  requestAnimationFrame(frame);
  if(now-lastPaint<1000/73)return;
  const dt=clamp((now-lastFrame)/1000,0,.08);lastFrame=now;lastPaint=now;
  if(current.screen==='play'&&arena)tickArena(dt,now);
  if(current.screen==='lab'&&experiment)tickLab(dt,now);
  if(current.screen==='quiz')tickQuiz(now);
  if(current.screen==='study')tickStudy(now);
}

document.addEventListener('click',onClick);
document.addEventListener('input',onInput);
document.addEventListener('visibilitychange',resetStudyClock);
document.addEventListener('change',onChange);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&displayMode)setDisplay(false);
  if(event.code==='Space'&&arena&&event.target===document.body){event.preventDefault();togglePlay();}
});
document.addEventListener('fullscreenchange',()=>{if(displayMode&&!document.fullscreenElement)setDisplay(false);});
window.addEventListener('hashchange',()=>{const route=routeFromLocation();if(route!==current.route)renderRoute(route);});
$('present').innerHTML=icon('fullscreen');localizeShell();renderRoute(routeFromLocation());requestAnimationFrame(frame);

window.addEventListener('pageshow', () => {
  const language=HeroesLanguage.get(saved.language);
  if(language!==saved.language)toggleLanguage();
});
