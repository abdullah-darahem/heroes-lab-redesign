'use strict';

const studyChallenges = [
  {
    title: ['ظبّط التفاعل الطردي', 'Balance the Forward Reaction'],
    goal: ['ساوي الطردي بالعكسي. العكسي ثابت على ٦.', 'Match the forward rate to the fixed reverse rate of 6.'],
    rates:[2,6], amount:42, fixed:1
  },
  {
    title: ['ظبّط التفاعل العكسي', 'Balance the Reverse Reaction'],
    goal: ['التحدّي اتعكس. الطردي ثابت على ٧، ظبّط العكسي عليه.', 'This time the forward rate is fixed at 7. Adjust the reverse rate to match.'],
    rates:[7,3], amount:58, fixed:0
  },
  {
    title: ['كوّن كمية أكبر من B', 'Build Up B'],
    goal: ['خلّي B بين ٥٥٪ و٦٥٪، وبعدها ساوي المعدّلين عشان تثبّتها.', 'Bring B to 55–65%, then match the rates to hold it there.'],
    rates:[5,5], amount:29, target:[55,65]
  },
  {
    title: ['قلّل كمية B وارجع للاتزان', 'Lower B and Restore Equilibrium'],
    goal: ['خلّي B بين ٣٠٪ و٤٠٪، وبعدها ساوي المعدّلين من جديد.', 'Bring B down to 30–40%, then match the rates again.'],
    rates:[5,5], amount:73, target:[30,40]
  },
  {
    title: ['اتزان مع تفاعل أسرع', 'Equilibrium at Higher Rates'],
    goal: ['خلّي الاتجاهين شغّالين عند معدّل ٨. هتشوف حركة أسرع والتركيز ثابت.', 'Set both directions to 8. The reactions run faster while the composition stays constant.'],
    rates:[3,3], amount:44, required:8
  },
  {
    title: ['اتزان مع تفاعل أبطأ', 'Equilibrium at Lower Rates'],
    goal: ['بطّأ الاتجاهين لحد ما كل واحد يبقى ٣، وحافظ على الاتزان.', 'Slow both directions to 3 while keeping the reaction balanced.'],
    rates:[8,8], amount:62, required:3
  }
];

const studyHoldSeconds = 2;
function startStudyChallenge(index) {
  const spec=studyChallenges[index];
  return {index, rates:[...spec.rates], amount:spec.amount, hold:0, transition:0, solved:false};
}
let studyProgress=startStudyChallenge(0);
let lastStudyFrame=null;
function resetStudyClock(){lastStudyFrame=null;}

function studyIsBalanced(state,spec) {
  return balanced(state.rates)
    && (spec.required===undefined||state.rates[0]===spec.required)
    && (!spec.target||(state.amount>=spec.target[0]&&state.amount<=spec.target[1]));
}

function studyStep(state,spec,dt) {
  if(state.solved){
    state.transition+=dt;
    return state.transition>=1.05;
  }
  const net=state.rates[0]-state.rates[1];
  state.amount=clamp(state.amount+net*dt*2.25,5,95);
  state.hold=studyIsBalanced(state,spec)?state.hold+dt:0;
  if(state.hold>=studyHoldSeconds)state.solved=true;
  return false;
}

function studyRateControl(index,spec) {
  const fixed=spec.fixed===index;
  const label=index===0?tr('المعدّل الطردي','Forward rate'):tr('المعدّل العكسي','Reverse rate');
  const value=studyProgress.rates[index];
  return `<div class="study-rate-control" data-direction="${index}">
    <div class="study-rate-heading"><label for="study-rate-${index}">${label}</label><output id="study-rate-value-${index}" for="study-rate-${index}" dir="ltr">${value}</output></div>
    ${fixed?`<p class="study-rate-fixed">${tr('ثابت في التحدّي ده','Fixed for this challenge')}</p>`:`
      <div class="study-rate-adjust" dir="ltr">
        <button type="button" class="button soft" data-study-step="${index}" data-by="-1" aria-label="${tr('قلّل','Decrease')} ${label}">−</button>
        <input id="study-rate-${index}" aria-label="${label}" type="range" min="0" max="10" step="1" value="${value}" data-study-rate="${index}">
        <button type="button" class="button soft" data-study-step="${index}" data-by="1" aria-label="${tr('زوّد','Increase')} ${label}">+</button>
      </div>`}
  </div>`;
}

function renderStudy(focus=false) {
  const state=studyProgress;
  const complete=state.index===studyChallenges.length;
  const spec=studyChallenges[state.index];
  const homework=state.index%2===1;
  const phase=homework?tr('الواجب','Homework'):tr('الحصة','Lesson');
  app.innerHTML=gameHead(tr('مكتب المذاكرة','Study Desk'))+`<section class="panel study-challenge" aria-labelledby="study-challenge-title">
    ${complete?`<h2 id="study-challenge-title" tabindex="-1">${tr('خلصت كل تحدّيات المذاكرة','Study challenges complete')}</h2>
    <button type="button" class="button primary" data-study-restart>${tr('ابدأ التحدّيات من جديد','Restart challenges')}</button>`:`
      <header class="study-challenge-head">
        <span class="study-phase">${phase} <bdi>${Math.floor(state.index/2)+1}</bdi></span>
        <span class="study-round"><bdi>${state.index+1} / ${studyChallenges.length}</bdi></span>
      </header>
      <h2 id="study-challenge-title" tabindex="-1">${tr(...spec.title)}</h2>
      <p class="study-goal">${tr(...spec.goal)}</p>
      <div class="study-reaction" dir="ltr">
        <div class="study-species species-a"><b>A</b><span id="study-amount-a"></span></div>
        <div class="study-streams" aria-hidden="true"><span class="study-stream forward"><i></i><i></i><i></i></span><span class="study-stream reverse"><i></i><i></i><i></i></span></div>
        <div class="study-species species-b"><b>B</b><span id="study-amount-b"></span></div>
      </div>
      <div class="study-composition" role="img" aria-label="${tr('نِسَب A وB في نموذج التفاعل','Proportions of A and B in the reaction model')}">
        <i id="study-composition-fill"></i>
        ${spec.target?`<span class="study-target" style="--target-start:${spec.target[0]}%;--target-width:${spec.target[1]-spec.target[0]}%"></span>`:''}
      </div>
      <div class="study-rates">${studyRateControl(0,spec)}${studyRateControl(1,spec)}</div>
      <p class="study-state" id="study-reaction-state" role="status"></p>
      <progress class="study-hold" id="study-hold" max="${studyHoldSeconds}" value="0" aria-label="${tr('مدّة ثبات الاتزان','Time held at equilibrium')}"></progress>
    `}
  </section>`;
  if(!complete)paintStudy();
  if(focus)$('study-challenge-title')?.focus({preventScroll:true});
}

function setStudyRate(index,value){
  const state=studyProgress;
  const spec=studyChallenges[state.index];
  if(!spec||state.solved||spec.fixed===index)return;
  const rate=clamp(Math.round(Number(value)),0,10);
  if(!Number.isFinite(rate)||rate===state.rates[index])return;
  state.rates[index]=rate;
  state.hold=0;
  lastStudyFrame=performance.now();
  const input=$(`study-rate-${index}`);
  if(input)input.value=rate;
  paintStudy();
}

function handleStudyButton(button){
  if(button.hasAttribute('data-study-restart')){
    studyProgress=startStudyChallenge(0);
    resetStudyClock();
    renderStudy(true);
    return true;
  }
  if(button.dataset.studyStep===undefined)return false;
  const index=Number(button.dataset.studyStep);
  setStudyRate(index,studyProgress.rates[index]+Number(button.dataset.by));
  return true;
}

function paintStudy() {
  const state=studyProgress;
  const spec=studyChallenges[state.index];
  const status=$('study-reaction-state');
  if(!spec||!status)return;
  const [forward,reverse]=state.rates;
  const holding=studyIsBalanced(state,spec);
  const amount=state.amount.toFixed(1);
  const stage=$('study-composition-fill').closest('.study-challenge');
  const a=$('study-amount-a'),b=$('study-amount-b');
  if(b.textContent!==`${amount}%`){
    a.textContent=`${(100-state.amount).toFixed(1)}%`;
    b.textContent=`${amount}%`;
    stage.style.setProperty('--study-b',`${amount}%`);
  }
  const rateKey=state.rates.join(':');
  if(stage.dataset.rates!==rateKey){
    stage.dataset.rates=rateKey;
    stage.style.setProperty('--forward-time',`${forward?3.25/forward:1}s`);
    stage.style.setProperty('--reverse-time',`${reverse?3.25/reverse:1}s`);
    stage.classList.toggle('study-forward-still',!forward);
    stage.classList.toggle('study-reverse-still',!reverse);
    $('study-rate-value-0').value=forward;
    $('study-rate-value-1').value=reverse;
  }
  stage.classList.toggle('study-stable',holding||state.solved);
  $('study-hold').value=Math.min(state.hold,studyHoldSeconds);
  const message=state.solved
    ? state.index%2===0?tr('الحصة خلصت. الواجب بيفتح…','Lesson complete. Opening homework…'):tr('الواجب خلص. التحدّي اللي بعده بيفتح…','Homework complete. Opening the next challenge…')
    : holding?tr('المعدّلان متساويان. ثبّت الاتزان لحظتين.','The rates match. Hold equilibrium for two seconds.')
    : forward>reverse?tr('الطردي أسرع. نسبة B بتزيد.','Forward is faster. The share of B is rising.')
    : forward<reverse?tr('العكسي أسرع. نسبة B بتقل.','Reverse is faster. The share of B is falling.')
    : tr('النسبة ثابتة. كمّل لحدّ هدف التحدّي اللي فوق.','The composition is steady. Adjust the controls to meet the goal above.');
  if(status.textContent!==message)status.textContent=message;
}

function tickStudy(now){
  if(document.hidden){resetStudyClock();return;}
  const dt=lastStudyFrame===null?0:Math.max(0,(now-lastStudyFrame)/1000);
  lastStudyFrame=now;
  const state=studyProgress;
  const spec=studyChallenges[state.index];
  if(!spec)return;
  const solved=state.solved;
  const advance=studyStep(state,spec,dt);
  if(state.solved&&!solved)tone(true);
  if(advance){
    const index=state.index+1;
    if(index===studyChallenges.length){
      studyProgress={index};
      saved.wins.study=true;
      storeProgress();
    }else studyProgress=startStudyChallenge(index);
    renderStudy(true);
  }else paintStudy();
}
