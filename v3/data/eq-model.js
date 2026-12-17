'use strict';

const Worlds = [
  {id:'runner', name:'التريدميل', en:'TREADMILL', theme:'#66b7ff', icon:'run', labels:['سرعة الجري يمين', 'سرعة الحزام شمال'], units:'م/ث', start:[3,7], type:'position', quantity:'موقع اللاعب بالنسبة للقاعة', boundary:['طرف الحزام الشمال','طرف الحزام اليمين'], story:'ظبّط سرعة الجري والحزام وخلي اللاعب ثابت داخل العلامة المضيئة.', insight:'اللاعب بيجري والحزام بيتحرك عكسه. لما السرعتين يتساووا، موقع اللاعب بالنسبة للقاعة يثبت.'},
  {id:'stairs', name:'السلم العكسي', en:'REVERSE ESCALATOR', theme:'#8fc8ff', icon:'stairs', labels:['سرعة الطلوع', 'سرعة نزول السلم'], units:'درجة/ث', start:[7,4], type:'position', quantity:'الموقع على السلم', boundary:['أول السلم','آخر السلم'], story:'اطلع على سُلّم نازل وخلي اللاعب ثابت قدّام نفس العلامة.', insight:'لو سرعة الطلوع ساوت سرعة نزول درجات السلم، اللاعب يفضل عند نفس الارتفاع وهو مكمل خطواته.'},
  {id:'water', name:'محطة المياه', en:'WATER STATION', theme:'#53deec', icon:'drop', labels:['معدل دخول الميه','معدل خروج الميه'], units:'لتر/ث', start:[6,3], type:'amount', quantity:'مستوى الميه', boundary:['الخزان فضي','الخزان اتملى'], story:'شغّل المضختين واضبط التدفق عشان تحافظ على مستوى الميه داخل العلامة.', insight:'مستوى الميه ثابت لما اللي بيدخل في كل ثانية يساوي اللي بيخرج في نفس الثانية.'},
  {id:'factory', name:'خط الإنتاج', en:'ASSEMBLY LINE', theme:'#f6c866', icon:'box', labels:['معدل وصول الطرود','معدل شحن الطرود'], units:'طرد/ث', start:[2,5], type:'amount', quantity:'مخزون الطرود', boundary:['الرصيف فاضي','الرصيف اتملى'], story:'خلّي الروبوتات تجمع وتشحن الطرود من غير ما المخزون يزيد أو يقل عن المنطقة المحددة.', insight:'الطرود بتوصل وبتتمشي في الوقت نفسه. العدد على الرصيف يثبت لما المعدّلين يتساووا.'},
  {id:'bridge', name:'جسر المدينة', en:'CITY CROSSING', theme:'#84ecad', icon:'bridge', labels:['عربيات بتدخل الحي','عربيات بتخرج من الحي'], units:'عربية/ث', start:[7,5], type:'amount', quantity:'عربيات داخل الحي', boundary:['الحي فاضي','الحي مزدحم'], story:'تحكّم في البوابتين وخلي عدد العربيات داخل الحي ثابت مع استمرار المرور.', insight:'عدد العربيات داخل الحي ممكن يفضل ثابت مع إن العربيات نفسها بتدخل وتخرج كل ثانية.'},
  {id:'vapor', name:'حجرة البخار', en:'VAPOR CHAMBER', theme:'#79b8ff', icon:'flask', labels:['معدل التكثّف','معدل التبخّر'], units:'وحدة/ث', start:[3,7], type:'amount', quantity:'كمية الميه السائلة', boundary:['السائل نفد','السائل عند الحد'], story:'في الوعاء المقفول، اضبط التبخّر والتكثّف عشان كمية الميه السائلة تفضل ثابتة.', insight:'عند الاتزان الفيزيائي التبخّر والتكثّف مستمرين، وبنفس المعدّل. كمية الميه السائلة ثابتة.'},
  {id:'molecules', name:'مفاعل الجزيئات', en:'MOLECULE EXCHANGE', theme:'#f3a5ff', icon:'atom', labels:['معدل A يتحوّل إلى B','معدل B يتحوّل إلى A'], units:'جزيء/ث', start:[7,3], type:'amount', quantity:'نسبة جسيمات B', boundary:['أغلب الجسيمات A','أغلب الجسيمات B'], story:'وازِن التحوّلين وخلي A وB في المفاعل بكميات ثابتة.', insight:'الاتزان هنا معناه معدّلا A ⇌ B متساويين. نسبة A ونسبة B ممكن يكونوا مختلفين ويفضلوا ثابتين.'},
  {id:'study', name:'مكتب المذاكرة', en:'STUDY DESK', theme:'#ff8292', icon:'book', story:'وازن التفاعل في الحصة والواجب عشان تفتح التحدّي اللي بعده.'},
  {id:'battery', name:'محطة الطاقة', en:'ENERGY CORE', theme:'#6af5c8', icon:'bolt', labels:['معدل شحن البطارية','معدل استهلاك الشحنة'], units:'وحدة/ث', start:[5,2], type:'amount', quantity:'شحنة البطارية', boundary:['البطارية فضيت','البطارية اتمِلت'], story:'غذّي المدينة وخلي مستوى الشحنة في المنطقة المحددة أثناء الشحن والاستهلاك.', insight:'لما الشحن يساوي الاستهلاك، الشحنة مع الوقت تفضل ثابتة مع استمرار العمليتين.'},
];

const worldEnglish = {
  runner: {
    name: 'Treadmill',
    labels: ['Running speed to the right', 'Belt speed to the left'],
    units: 'm/s',
    quantity: 'Runner position in the room',
    boundary: ['Left end of the belt', 'Right end of the belt'],
    story: 'Adjust the running and belt speeds to keep the runner inside the glowing marker.',
    insight: 'The runner and the belt move in opposite directions. When their speeds match, the runner stays in the same spot relative to the room.',
  },
  stairs: {
    name: 'Reverse Escalator',
    labels: ['Climbing speed', 'Downward escalator speed'],
    units: 'steps/s',
    quantity: 'Position on the escalator',
    boundary: ['Bottom of the escalator', 'Top of the escalator'],
    story: 'Walk up a down escalator and keep the player level with the same marker.',
    insight: 'When the player climbs as fast as the steps move down, the player stays at the same height while still taking steps.',
  },
  water: {
    name: 'Water Station',
    labels: ['Water inflow rate', 'Water outflow rate'],
    units: 'L/s',
    quantity: 'Water level',
    boundary: ['Tank is empty', 'Tank is full'],
    story: 'Run both pumps and adjust the flow to keep the water level in the marked zone.',
    insight: 'The water level stays constant when as much water flows in each second as flows out.',
  },
  factory: {
    name: 'Assembly Line',
    labels: ['Parcel arrival rate', 'Parcel shipping rate'],
    units: 'parcels/s',
    quantity: 'Parcels in stock',
    boundary: ['Loading dock is empty', 'Loading dock is full'],
    story: 'Set the robots to receive and ship parcels while keeping the number in stock within the marked range.',
    insight: 'Parcels arrive and leave at the same time. The number on the dock stays constant when the two rates match.',
  },
  bridge: {
    name: 'City Crossing',
    labels: ['Cars entering the district', 'Cars leaving the district'],
    units: 'cars/s',
    quantity: 'Cars in the district',
    boundary: ['District is empty', 'District is congested'],
    story: 'Control the two gates to keep the number of cars in the district steady while traffic keeps moving.',
    insight: 'The number of cars in the district can stay constant even though cars enter and leave every second.',
  },
  vapor: {
    name: 'Vapor Chamber',
    labels: ['Condensation rate', 'Evaporation rate'],
    units: 'units/s',
    quantity: 'Amount of liquid water',
    boundary: ['No liquid left', 'Liquid at the upper limit'],
    story: 'Adjust evaporation and condensation in the closed container to keep the amount of liquid water steady.',
    insight: 'At physical equilibrium, evaporation and condensation continue at the same rate. The amount of liquid water stays constant.',
  },
  molecules: {
    name: 'Molecule Exchange',
    labels: ['Rate of A turning into B', 'Rate of B turning into A'],
    units: 'molecules/s',
    quantity: 'Proportion of B particles',
    boundary: ['Most particles are A', 'Most particles are B'],
    story: 'Balance the two changes to keep the amounts of A and B in the reactor steady.',
    insight: 'At equilibrium, A turns into B as fast as B turns into A. The proportions of A and B can differ while both stay constant.',
  },
  study: {name:'Study Desk', story:'Balance each reaction to unlock homework and the next lesson.'},
  battery: {
    name: 'Energy Core',
    labels: ['Battery charging rate', 'Battery usage rate'],
    units: 'units/s',
    quantity: 'Battery charge',
    boundary: ['Battery is empty', 'Battery is full'],
    story: 'Power the city and keep the battery charge in the marked zone while the battery charges and supplies energy.',
    insight: 'When charging and usage rates match, the battery charge stays constant while both processes continue.',
  },
};

function worldCopy(world) {
  const en = worldEnglish[world.id];
  const copy = {
    ...world,
    name: tr(world.name, en.name),
    story: tr(world.story, en.story),
  };
  if (!world.labels) return copy;
  return {
    ...copy,
    labels: world.labels.map((label, index) => tr(label, en.labels[index])),
    units: tr(world.units, en.units),
    quantity: tr(world.quantity, en.quantity),
    boundary: world.boundary.map((label, index) => tr(label, en.boundary[index])),
    insight: tr(world.insight, en.insight),
  };
}

const species = (symbol, coefficient=1) => ({symbol, coefficient});
const Reactions = [
  {id:'haber', title:'تكوين الأمونيا', titleEn:'Formation of ammonia', left:[species('N₂'),species('H₂',3)],right:[species('NH₃',2)], sign:-1},
  {id:'sulfur', title:'تكوين ثالث أكسيد الكبريت', titleEn:'Formation of sulfur trioxide', left:[species('SO₂',2),species('O₂')],right:[species('SO₃',2)], sign:-1},
  {id:'dimer', title:'اتزان أكاسيد النيتروجين', titleEn:'Nitrogen dioxide and dinitrogen tetroxide', left:[species('NO₂',2)],right:[species('N₂O₄')], sign:-1},
  {id:'pcl', title:'تفكك خماسي كلوريد الفوسفور', titleEn:'Decomposition of phosphorus pentachloride', left:[species('PCl₅')],right:[species('PCl₃'),species('Cl₂')], sign:1},
  {id:'water', title:'تكوين بخار الماء', titleEn:'Formation of water vapor', left:[species('H₂',2),species('O₂')],right:[species('H₂O',2)], sign:-1},
  {id:'hydrogen', title:'تفكك يوديد الهيدروجين', titleEn:'Decomposition of hydrogen iodide', left:[species('HI',2)],right:[species('H₂'),species('I₂')], sign:1, factors:['concentration']},
  {id:'nitric', title:'تكوين أول أكسيد النيتروجين', titleEn:'Formation of nitrogen monoxide', left:[species('N₂'),species('O₂')],right:[species('NO',2)], sign:1, factors:['concentration','temperature']},
];

const factorNames = {concentration:'Concentration', pressure:'Pressure', temperature:'Temperature'};
const factorArabic = {concentration:'التركيز', pressure:'الضغط', temperature:'درجة الحرارة'};
const chooseDirection = {forward:'Forward', backward:'Backward'};
const directionArabic = {forward:'ناحية النواتج', backward:'ناحية المتفاعلات'};
const directionEnglish = {forward:'Toward the products', backward:'Toward the reactants'};
const moleculePalette = ['#fca677','#80ddf4','#ab9cfd','#88ebb9'];

function reactionTitle(r) {
  return tr(r.title, r.titleEn);
}

function factorLabel(id) {
  return tr(factorArabic[id], factorNames[id]);
}

function directionLabel(id) {
  return tr(directionArabic[id], directionEnglish[id]);
}

const allowed = r => r.factors || ['concentration','pressure','temperature'];
const clamp = (n,min,max) => Math.min(Math.max(n,min),max);
const sumCoefficients = terms => terms.reduce((sum, t) => sum+t.coefficient,0);
const termsOf = r => [...r.left,...r.right];
const ltr = text => `<bdi dir="ltr">${text}</bdi>`;
const equation = (r, mark) => {
  const render = (terms, offset) => terms.map((s,i)=>`<span class="species${i+offset===mark?' marked':''}">${s.coefficient>1?s.coefficient:''}${s.symbol}<small>(g)</small></span>`).join('<span class="plus"> + </span>');
  return `<div class="equation" dir="ltr" aria-label="${reactionTitle(r)}">${render(r.left,0)} <span class="equilibrium-arrow">⇌</span> ${render(r.right,r.left.length)}${allowed(r).includes('temperature')?`<span class="enthalpy">ΔH ${r.sign<0?'&lt;':'&gt;'} 0</span>`:''}</div>`;
};

function expectedDirection(r, factor, change, index=0) {
  let forward;
  if (factor==='concentration') forward = (index<r.left.length)===(change>0);
  else if (factor==='pressure') forward = (sumCoefficients(r.right)<sumCoefficients(r.left))===(change>0);
  else forward = (r.sign>0)===(change>0);
  return forward?'forward':'backward';
}

function changePhrase(q) {
  if (q.factor==='concentration') {
    const symbol = ltr(termsOf(q.r)[q.index].symbol);
    return q.change>0
      ? tr(`زودنا تركيز ${symbol}.`, `We increased the concentration of ${symbol}.`)
      : tr(`قلّلنا تركيز ${symbol}.`, `We decreased the concentration of ${symbol}.`);
  }
  if (q.factor==='pressure') {
    return q.change>0
      ? tr('قلّلنا حجم الوعاء عند ثبات درجة الحرارة.', 'We decreased the container volume at constant temperature.')
      : tr('زوّدنا حجم الوعاء عند ثبات درجة الحرارة.', 'We increased the container volume at constant temperature.');
  }
  return q.change>0
    ? tr('رفعنا درجة الحرارة.', 'We raised the temperature.')
    : tr('خفضنا درجة الحرارة.', 'We lowered the temperature.');
}

function reason(q) {
  const {r,factor,change,index} = q;
  const answer = expectedDirection(r,factor,change,index);
  const sideArabic = directionArabic[answer];
  const sideEnglish = directionEnglish[answer].toLowerCase();
  if (factor==='concentration') {
    const symbol = ltr(termsOf(r)[index].symbol);
    return tr(
      `الاتزان بيتحرك ${sideArabic} عشان ${change>0?'يستهلك جزء من':'يعوّض جزء من'} ${symbol}.`,
      `The equilibrium shifts ${sideEnglish} to ${change>0?'use up some of the added':'replace some of the removed'} ${symbol}.`,
    );
  }
  if (factor==='pressure') {
    const left=sumCoefficients(r.left), right=sumCoefficients(r.right);
    const causeArabic = change>0
      ? 'الحجم قلّ فالضغط زاد. الاتزان بيميل للجانب اللي فيه مولات غاز أقل.'
      : 'الحجم زاد فالضغط قلّ. الاتزان بيميل للجانب اللي فيه مولات غاز أكتر.';
    const causeEnglish = change>0
      ? 'Decreasing the volume raises the pressure. Equilibrium favors the side with fewer moles of gas.'
      : 'Increasing the volume lowers the pressure. Equilibrium favors the side with more moles of gas.';
    return tr(
      `${causeArabic} المعادلة فيها ${ltr(left)} ناحية المتفاعلات و${ltr(right)} ناحية النواتج، فالاتجاه ${sideArabic}.`,
      `${causeEnglish} The balanced equation shows ${ltr(left)} on the reactant side and ${ltr(right)} on the product side, so the equilibrium shifts ${sideEnglish}.`,
    );
  }
  return tr(
    `${change>0?'رفع':'خفض'} درجة الحرارة بيفضّل الاتجاه ${change>0?'الماص':'الطارد'} للحرارة. الاتجاه الأمامي هنا ${r.sign>0?'ماص':'طارد'}، فالاتزان بيتحرك ${sideArabic}.`,
    `${change>0?'Raising':'Lowering'} the temperature favors the ${change>0?'endothermic':'exothermic'} direction. The forward reaction is ${r.sign>0?'endothermic':'exothermic'}, so the equilibrium shifts ${sideEnglish}.`,
  );
}

function createQuestions() {
  return Reactions.flatMap(r=>allowed(r).flatMap(factor=> {
    const indexes = factor==='concentration'?[0,r.left.length]:[0];
    return indexes.flatMap(index=>[-1,1].map(change=>({id:`${r.id}-${factor}-${index}-${change}`,r,factor,change,index})));
  }));
}

function shuffle(items) {
  const out=[...items];
  for(let i=out.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}

function makeExperiment(r,factor,change,index,strength) {
  const terms=termsOf(r);
  const coefficients=terms.map((s,i)=>s.coefficient*(i<r.left.length?-1:1));
  const initial=terms.map((_,i)=>[13,11,17,10][i]);
  const adjusted=[...initial];
  let volume=1;
  const quotient=(n,v)=>coefficients.reduce((log,coef,i)=>log+coef*Math.log(Math.max(n[i]/v,1e-10)),0);
  let logK=quotient(initial,1);
  if(factor==='concentration') adjusted[index]+=change*strength*1.45;
  else if(factor==='pressure') volume=1-change*strength*.108;
  else logK+=r.sign*change*strength*.23;
  let lo=-Infinity,hi=Infinity;
  coefficients.forEach((c,i)=>{if(c>0) lo=Math.max(lo,-adjusted[i]/c);else hi=Math.min(hi,-adjusted[i]/c);});
  for(let n=0;n<70;n++) {
    const mid=(lo+hi)/2;
    if(quotient(adjusted.map((value,i)=>value+coefficients[i]*mid),volume)>logK) hi=mid;
    else lo=mid;
  }
  const extent=(lo+hi)/2;
  return {initial,adjusted,final:adjusted.map((n,i)=>n+coefficients[i]*extent),volume,extent,heat:factor==='temperature'?change*strength/5:0};
}
