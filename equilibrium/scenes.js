'use strict';

const Scene = (()=>{
  const W=960,H=520;
  const runnerPortrait=new Image();
  runnerPortrait.src='runner-avatar.webp';
  const studyRoom = new Image();
  studyRoom.src = 'study-laptop.webp';
  const artReady = Promise.allSettled([runnerPortrait.decode(), studyRoom.decode()]);
  const palettes={
    runner:['#ff677b','#66b7ff','#122744'],stairs:['#ff677b','#8fc8ff','#152a49'],
    study:['#ff8292','#8ac9ff','#172b47'],water:['#54deee','#87a5ff','#1a3048'],factory:['#fac56e','#ff8b99','#412a3d'],
    bridge:['#8df2a9','#8da7ff','#203b45'],vapor:['#8cc1ff','#8cebdf','#22364f'],
    molecules:['#ec9ef7','#70ddf6','#312643'],battery:['#71f1c4','#c5affa','#1c3b43'],lab:['#c9a8ff','#fcb78a','#2b2547']
  };

  function rounded(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,Math.max(0,Math.min(r,Math.abs(h)/2,Math.abs(w)/2)));}
  function rect(g,x,y,w,h,r,fill,stroke){rounded(g,x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}}
  function grad(g,y0,y1,colors){const p=g.createLinearGradient(0,y0,0,y1);colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));return p;}
  function poly(g,points,fill,stroke){g.beginPath();g.moveTo(...points[0]);points.slice(1).forEach(p=>g.lineTo(...p));g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}}
  function line(g,x,y,x2,y2,color,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke();}
  function dot(g,x,y,r,color){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill();}
  function ellipse(g,x,y,rx,ry,color){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill();}
  function halo(g,x,y,r,color,alpha=.5){const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,color);p.addColorStop(1,color.slice(0,7)+'00');g.save();g.globalAlpha=alpha;g.fillStyle=p;g.fillRect(x-r,y-r,2*r,2*r);g.restore();}
  function rim(g,x,y,w,theme){halo(g,x+w/2,y,Math.max(20,w*.8),theme,.13);line(g,x,y,x+w,y,theme,2);}
  function brake(g,x,y,length,color,right=true){line(g,x,y,x+length,y,color,2);const end=right?x+length:x;line(g,end,y,end+(right?-7:7),y-5,color,2);line(g,end,y,end+(right?-7:7),y+5,color,2);}
  function shadow(g,x,y,w){ellipse(g,x,y,w,13,'#0b071392');}
  function segment(g,a,b,w,c){line(g,a[0],a[1],b[0],b[1],c,w);}
  const fmod=(v,m)=>((v%m)+m)%m;
  const speedTime=(s,i)=>s.travel?s.travel[i]:s.t*s.rates[i];

  function backdrop(g,id){
    const [key,cool,deep]=palettes[id];
    const tracks=id==='runner'||id==='stairs';
    g.fillStyle=grad(g,0,H,tracks?['#090f1c',deep,'#0b1324']:['#110c1e',deep,'#100c18']);g.fillRect(0,0,W,H);
    halo(g,675,184,465,cool,.16);halo(g,208,347,275,key,.10);
    const window=grad(g,38,326,tracks?['#1c3153','#111c32','#263f61']:['#2c2541','#18162d','#443254']);
    rect(g,34,40,892,295,24,'#0a091780','#7f6d9933');
    for(let i=0;i<5;i++){
      const x=48+i*176;
      rect(g,x,54,159,262,11,window,'#9b80c628');
      poly(g,[[x+16,67],[x+54,67],[x+141,256],[x+141,291]],'#c7adff0b');
      for(let r=0;r<6;r++)line(g,x+12,101+r*32,x+147,101+r*32,'#e5d6ff0e',1);
      line(g,x+11,65,x+148,65,'#c0abeb53',1.25);
      if(i!==2){line(g,x+24,292,x+66,292,cool+'53',2);line(g,x+118,79,x+141,79,key+'59',2);}
    }
    halo(g,766,188,200,cool,.2);
    g.strokeStyle=cool+'49';g.lineWidth=1.5;g.beginPath();g.ellipse(750,188,110,106,0,0,2*Math.PI);g.stroke();
    g.strokeStyle=cool+'25';g.beginPath();g.ellipse(750,188,134,128,0,0,2*Math.PI);g.stroke();
    poly(g,[[0,346],[960,346],[960,520],[0,520]],grad(g,346,H,tracks?['#1a2c48','#101a2e','#0d182a']:['#2b1d39','#151020','#171020']));
    for(let i=-7;i<=7;i++)line(g,480+i*32,346,480+i*122,520,'#a58ab439',1);
    [363,385,414,450,494].forEach(y=>line(g,0,y,960,y,'#a58ab42a'));
    line(g,0,345,960,345,key+'43');
    rect(g,0,0,960,12,0,'#0907109f');
    for(let i=0;i<8;i++)line(g,24+i*125,12,75+i*125,12,i%2===0?cool+'49':key+'4a',1.5);
    g.strokeStyle='#a496c743';g.lineWidth=1.5;
    [[21,29,1,1],[939,29,-1,1],[21,494,1,-1],[939,494,-1,-1]].forEach(([x,y,sx,sy])=>{line(g,x,y,x+17*sx,y,'#ad97d870',1.5);line(g,x,y,x,y+17*sy,'#ad97d870',1.5);});
  }

  function runnerFoot(progress, stride, lift, slope) {
    const stance = .55;
    if (progress < stance) {
      const x = stride * (1 - 2 * progress / stance);
      return [x, -x * slope];
    }
    const swing = (progress - stance) / (1 - stance);
    const x = stride * (2 * swing - 1);
    return [x, -x * slope - lift * Math.sin(Math.PI * swing) ** 2];
  }

  function runnerKnee(hip, ankle) {
    const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1];
    const length = Math.max(1, Math.hypot(dx, dy));
    const bend = Math.sqrt(Math.max(0, 45 ** 2 - (length / 2) ** 2));
    return [(hip[0]+ankle[0])/2 + dy/length*bend, (hip[1]+ankle[1])/2 - dx/length*bend];
  }

  function avatar(g,x,y,speed,phase,scale=1,slope=0){
    g.save();g.translate(x,y);g.scale(scale,scale);
    const effort = Math.min(1, speed / 5);
    const cycle = effort ? fmod(phase, 1) : 0;
    const bounce = Math.sin(cycle * Math.PI * 2) ** 2 * 6 * effort;
    const stand = 10 * (1-effort);
    const hip = [0,-83-stand-bounce], shoulder = [5+14*effort,-135-stand-bounce];
    const swing = Math.cos(cycle * Math.PI * 2) * 27 * effort;
    const head = [shoulder[0]+8,shoulder[1]-23];

    shadow(g,0,5,41);
    const drawLeg = (offset, front) => {
      const progress = fmod(cycle + offset, 1);
      const foot = runnerFoot(progress, 39*effort, 42*effort, slope);
      const ankle = [foot[0],foot[1]-8];
      const knee = runnerKnee(hip, ankle);
      segment(g,hip,knee,19,front?'#245db3':'#153661');
      segment(g,knee,ankle,14,front?'#173e83':'#10284d');
      if(front){
        segment(g,[hip[0]+3,hip[1]+4],knee,3.5,'#68c3ff');
        segment(g,knee,[ankle[0]+1,ankle[1]-3],3,'#68c3ff');
      }
      const toe = [foot[0]+16,foot[1]-5];
      line(g,foot[0]-6,foot[1]-4,toe[0],toe[1]+2,front?'#e6f4ff':'#7799bd',7);
      line(g,foot[0]-5,foot[1]-8,toe[0]-1,toe[1]-1,front?'#377cdb':'#254e86',7);
    };
    drawLeg(.5,false);
    const arm = (front) => {
      const offset = front ? swing : -swing;
      const start = [shoulder[0]-(front?0:7),shoulder[1]+3];
      const elbow = [start[0]-12+offset,start[1]+30-Math.abs(offset)*.2];
      const hand = [elbow[0]+25,elbow[1]-12];
      segment(g,start,elbow,front?12:10,front?'#cc805e':'#8b5345');
      segment(g,elbow,hand,front?9:7,front?'#efaa7d':'#b87459');
      dot(g,hand[0],hand[1],front?6:5,front?'#f0a77a':'#b87459');
      const sleeve = start.map((value,i)=>value+(elbow[i]-value)*.39);
      segment(g,start,sleeve,15,front?'#245fb9':'#153b77');
      dot(g,sleeve[0],sleeve[1],4.3,front?'#60bcff':'#3777c6');
    };
    arm(false);
    drawLeg(0,true);
    poly(g,[[-13,hip[1]+6],[12,hip[1]+5],[shoulder[0]+14,shoulder[1]+6],[shoulder[0],shoulder[1]-6],[shoulder[0]-15,shoulder[1]+3]],
      grad(g,shoulder[1],hip[1],['#3a87dd','#224f9f','#173570']),'#6aa7e277');
    poly(g,[[shoulder[0]-13,shoulder[1]+12],[shoulder[0]-7,shoulder[1]+14],[1,hip[1]+4],[-7,hip[1]+3]],'#6bcaff');
    line(g,head[0]-4,head[1]+11,shoulder[0]+3,shoulder[1]-1,'#cf805a',10);
    arm(true);
    if(runnerPortrait.complete&&runnerPortrait.naturalHeight){
      const height=61,width=height*runnerPortrait.naturalWidth/runnerPortrait.naturalHeight;
      g.drawImage(runnerPortrait,head[0]-width*.53,head[1]+24-height,width,height);
    }else{
      dot(g,...head,17,'#e7a089');
      poly(g,[[head[0]-17,head[1]+4],[head[0]-19,head[1]-10],[head[0]-10,head[1]-20],[head[0]+9,head[1]-18],[head[0]+17,head[1]-8],[head[0]+7,head[1]-6],[head[0]-5,head[1]-9]],'#242438');
      line(g,head[0]+9,head[1]-1,head[0]+15,head[1]-2,'#242438',2);
      line(g,head[0]+2,head[1]+11,head[0]+12,head[1]+10,'#34283a',6);
    }
    g.restore();
  }

  function focusGate(g,x,y,color){
    g.save();g.globalAlpha=.8;halo(g,x,y-25,104,color,.2);
    line(g,x-47,y,x-47,y-82,color,1.1);line(g,x+47,y,x+47,y-82,color,1.1);
    line(g,x-47,y-82,x-35,y-82,color,1.1);line(g,x+35,y-82,x+47,y-82,color,1.1);
    line(g,x-37,y,x+37,y,color,2);g.restore();
  }

  function runner(g,s,id){
    const [key,cool]=palettes[id];
    const x=142+648*s.amount/100;
    if(id==='runner'){
      shadow(g,489,446,392);
      poly(g,[[90,383],[814,383],[885,414],[141,414]],grad(g,382,414,['#304967','#172a46']), '#7898bf7c');
      poly(g,[[141,414],[885,414],[871,444],[158,444]],grad(g,414,444,['#213650','#121e32']),'#6884ab75');
      rect(g,131,389,702,15,4,'#101a2b','#45648d');
      g.save();rounded(g,132,389,699,15,4);g.clip();
      for(let i=0;i<21;i++){const dx=131+fmod(i*36-speedTime(s,1)*13,720);line(g,dx,390,dx+14,401,i%3===0?cool+'ab':'#c1dafa60',2);}
      g.restore();
      rim(g,158,416,704,key);rim(g,180,441,67,cool);rim(g,768,441,67,cool);
      poly(g,[[799,384],[827,281],[850,269],[828,386]],'#42658d','#819dbd');
      poly(g,[[822,281],[884,281],[905,258],[841,258]],grad(g,257,283,['#3b5271','#1a2b43']), '#8ca9ca');
      rect(g,851,261,37,9,2,'#8debdf');
      focusGate(g,466,393,s.balanced?'#95ffc1':key+'92');
      avatar(g,x,391,s.rates[0],speedTime(s,0)*.215,1.33);
      if(s.rates[0]>0)brake(g,343,252,61,key,true);
      if(s.rates[1]>0)brake(g,399,463,116,cool,false);
    } else {
      const x0=108,x1=850,y0=432,slope=.307;
      const top=y=>y0-(y-x0)*slope;
      const rail=[ [96,411],[807,193],[877,208],[144,443] ];
      shadow(g,470,448,332);
      poly(g,[[96,433],[850,204],[882,245],[128,480]],grad(g,218,477,['#36557f','#223751','#15233a']),'#617ea7');
      poly(g,rail,'#111e32','#9dc8fe70');
      g.save();poly(g,rail,null);g.clip();
      for(let i=0;i<24;i++){
        const dx=x0+fmod(i*34-speedTime(s,1)*10,807);const y=top(dx)-12;
        poly(g,[[dx,y],[dx+31,y],[dx+56,y+14],[dx+24,y+15]],i%2?'#2a4365':'#385678','#a8d0fa66');
        poly(g,[[dx+24,y+15],[dx+56,y+14],[dx+58,y+23],[dx+25,y+23]],'#203450');
        line(g,dx+2,y+1,dx+29,y+1,key+'aa',1.2);
      }
      g.restore();
      line(g,111,398,812,181,cool,2);line(g,134,444,871,214,key,2.5);
      for(let i=0;i<6;i++){const a=148+i*126;line(g,a,top(a)-56,a,top(a)-9,'#88a7cb8c',2);}
      line(g,149,top(149)-56,802,top(802)-56,'#afcff5ab',5);
      focusGate(g,466,top(466)+3,s.balanced?'#95ffc1':key+'9d');
      avatar(g,x,top(x)+1,s.rates[0],speedTime(s,0)*.21,1.22,slope*1.1);
    }
  }

  function tank(g,s,id){
    const [key,cool]=palettes[id];const vapor=id==='vapor';
    const x=239,y=127,w=482,h=282,level=y+h-(.14+.72*s.amount/100)*h;
    shadow(g,480,438,277);
    rect(g,210,339,540,69,13,'#25233a','#54728b');
    if(!vapor){
      line(g,77,163,280,163,'#4e6580',16);line(g,707,359,881,359,'#51637f',16);
      line(g,83,162,276,162,key+'87',3);line(g,712,358,878,358,cool+'9e',3);
      if(s.rates[0]>0)for(let i=0;i<5;i++)dot(g,96+fmod(i*38+speedTime(s,0)*20,171),162,3,key);
      if(s.rates[1]>0)for(let i=0;i<5;i++)dot(g,719+fmod(i*36+speedTime(s,1)*19,155),358,3,cool);
      [[113,162,key],[841,359,cool]].forEach(([a,b,c])=>{dot(g,a,b,24,'#262438');g.strokeStyle=c;g.lineWidth=1.6;g.beginPath();g.arc(a,b,22,0,6.283);g.stroke();dot(g,a,b,6,c);});
    }
    rect(g,x-10,y-10,w+20,h+20,26,grad(g,y,y+h,['#333d5a','#23344d','#202336']),'#a6cee392');
    rect(g,x+8,y+8,w-16,h-19,18,grad(g,y,y+h,['#161a32','#283659','#172545']),'#9dc4dc9a');
    g.save();rounded(g,x+9,y+9,w-18,h-20,17);g.clip();
    const liquid=grad(g,level,y+h,['#78ddd8bb','#288ab9c8','#263f8d']);
    g.beginPath();g.moveTo(x,level);for(let i=0;i<=w;i+=10)g.lineTo(x+i,level+Math.sin(i*.027+s.t*2.7)*4+Math.sin(i*.049-s.t*1.3)*1.7);
    g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();g.fillStyle=liquid;g.fill();
    g.beginPath();for(let i=0;i<=w;i+=10){const a=x+i,b=level+Math.sin(i*.027+s.t*2.7)*4+Math.sin(i*.049-s.t*1.3)*1.7;i===0?g.moveTo(a,b):g.lineTo(a,b);}g.strokeStyle='#b4fff0b3';g.lineWidth=2;g.stroke();
    for(let i=0;i<27;i++){
      const a=x+24+fmod(i*83.25+Math.sin(i+s.t)*14,w-44);
      const b=level+9+fmod(i*63.4-speedTime(s,0)*3,Math.max(16,y+h-level-17));
      dot(g,a,b,i%6===0?3:1.7,'#a5f8ed7c');
    }
    if(vapor){
      for(let i=0;i<22;i++){
        const group=i%2;const direction=group===0?1:-1;
        const b=y+18+fmod(i*53+speedTime(s,group)*12*direction,Math.max(22,level-y-28));
        const a=x+91+fmod(i*67,302)+Math.cos(s.t*1.5+i)*14;
        dot(g,a,b,4,group?cool:key);dot(g,a+5,b-4,2,'#e7f4ff9a');
      }
      if(s.rates[0]){line(g,557,y+38,557,Math.max(y+53,level-8),key+'99',2);poly(g,[[552,Math.max(y+53,level-8)-5],[562,Math.max(y+53,level-8)-5],[557,Math.max(y+53,level-8)+3]],key);}
      if(s.rates[1]){line(g,429,y+45,429,Math.max(y+57,level-8),cool+'aa',2);poly(g,[[424,y+51],[434,y+51],[429,y+42]],cool);}
    } else if(s.rates[0]){
      for(let i=0;i<7;i++){const b=y+27+fmod(i*22+speedTime(s,0)*18,Math.max(20,level-y-22));dot(g,284+Math.sin(i+s.t*4)*4,b,3.5,key);}
    }
    poly(g,[[x+26,y+18],[x+57,y+18],[x+38,y+h-20],[x+24,y+h-20]],'#ddffff18');
    g.restore();
    const marker=y+h-(.14+.72*.50)*h;
    [marker-16,marker+16].forEach(b=>{line(g,x-38,b,x-14,b,s.balanced?'#9fffbd':key,2);line(g,x+w+13,b,x+w+38,b,s.balanced?'#9fffbd':key,2);});
    for(let i=0;i<10;i++)line(g,x+w-33,y+22+i*25,x+w-17-(i%3)*3,y+22+i*25,'#deeffb81');
    if(vapor){rect(g,341,99,278,23,9,'#4b4b69','#96adcb');rim(g,380,105,201,key);}
    else {rim(g,274,414,410,key);}
  }

  function crate(g,x,y,size,color){
    const d=size*.26;
    poly(g,[[x,y],[x+size,y],[x+size+d,y-d],[x+d,y-d]],color,'#fff2c94a');
    poly(g,[[x+size,y],[x+size+d,y-d],[x+size+d,y+size-d],[x+size,y+size]],'#8a5264','#f6c78d7c');
    rect(g,x,y,size,size,3,'#af675f','#ffd5a191');
    const c=g.createLinearGradient(x,y,x+size,y+size);c.addColorStop(0,color);c.addColorStop(1,'#875068');rect(g,x+2,y+2,size-4,size-4,2,c);
    line(g,x+size*.53,y+5,x+size*.53,y+size-5,'#ffe0a976',4);
  }
  function factory(g,s){
    const [key,cool]=palettes.factory;
    shadow(g,482,445,408);
    rect(g,274,153,416,264,14,'#34223c','#a583ae86');
    for(let r=0;r<3;r++){rect(g,293,171+r*79,378,69,5,grad(g,171+r*79,242+r*79,['#19142a','#47324d']),'#c7a1bf36');rim(g,295,233+r*79,370,key+'88');}
    const n=Math.round(s.amount*.20);
    for(let i=0;i<n;i++){const row=2-Math.floor(i/7),x=311+(i%7)*50,y=194+row*79;crate(g,x,y,29,i%4?'#e8a16f':'#f9cc7a');}
    for(const [x,side] of [[61,0],[687,1]]){
      poly(g,[[x,361],[x+178,361],[x+213,391],[x+20,391]],'#57394c','#c39eae8d');
      rect(g,x+20,390,194,30,4,'#392740','#936978');
      for(let i=0;i<12;i++){const a=x+6+fmod(i*16+speedTime(s,side)*9,181);line(g,a,365,a+19,385,'#e0b5bb70');}
      for(let i=0;i<2;i++)if(s.rates[side]>0)crate(g,x+10+fmod(speedTime(s,side)*11+i*89,148),337,25,side?cool:key);
      rim(g,x+28,398,167,key);
      const px=x+57;rect(g,px-14,273,28,83,9,'#794b67','#daa0b0');dot(g,px,274,18,'#98667e');
      const angle=Math.sin(speedTime(s,side)*.31)*23;const tx=px+(side?-62:73),ty=244+angle;
      line(g,px,274,tx,ty,'#a4748d',14);line(g,px,271,tx,ty-3,'#f3b0aa',3);
      dot(g,tx,ty,9,'#d29198');line(g,tx,ty,tx,ty+21,'#efbec1',4);
      poly(g,[[tx-14,ty+19],[tx+14,ty+19],[tx+13,ty+31],[tx+8,ty+31],[tx+8,ty+24],[tx-8,ty+24],[tx-8,ty+31],[tx-13,ty+31]],key);
    }
  }

  function car(g,x,y,w,color){
    shadow(g,x+w*.54,y+14,w*.48);
    rect(g,x,y,w,19,6,color,'#f4ffff79');rect(g,x+w*.26,y-9,w*.47,15,5,'#384563','#a6b6d0');
    rect(g,x+w*.31,y-6,w*.35,8,3,'#7388a4');dot(g,x+w*.21,y+19,5,'#171424');dot(g,x+w*.81,y+19,5,'#171424');
    line(g,x+w-9,y+6,x+w-4,y+6,'#fbffcf',3);line(g,x+2,y+6,x+6,y+6,'#f18b91',2);
  }
  function bridge(g,s){
    const [key,cool]=palettes.bridge;
    const base=334;
    for(let i=0;i<18;i++){
      const w=25+(i*13)%34,height=41+(i*43)%99,x=18+i*52;
      rect(g,x,base-height,w,height,3,grad(g,base-height,base,['#335264','#243344']),'#7ba5b45a');
      for(let row=0;row<height/14-1;row++)for(let col=0;col<w/12-1;col++)if((i+col+row)%3!==0)rect(g,x+5+col*12,base-height+9+14*row,5,3,1,(i+col)%2?key+'60':cool+'72');
    }
    poly(g,[[76,345],[858,345],[905,438],[41,438]],grad(g,345,439,['#414559','#292740']),'#7e8a9c');
    line(g,50,421,903,421,key+'a0',3);line(g,94,363,862,363,cool+'a0',2);
    for(let i=0;i<22;i++){const x=96+i*35;line(g,x,390,x+16,390,'#e4edda91',2);}
    for(const x of [272,687]){line(g,x,224,x,432,'#8599a7',7);line(g,x+3,224,x+3,432,key+'92',2);rim(g,x-13,223,28,key);}
    for(let i=0;i<18;i++){
      const x=88+i*45;const y=233+Math.abs(Math.sin((x-269)*.007))*83;line(g,x,y,x,354,'#97b7bb69');
    }
    const n=Math.round(s.amount*.15);
    for(let i=0;i<n;i++){const x=345+(i%5)*56,y=271+Math.floor(i/5)*31;car(g,x,y,31,[key,cool,'#e99dac'][i%3]);}
    for(let i=0;i<4;i++){
      if(s.rates[0])car(g,65+fmod(i*97+speedTime(s,0)*9,330),373,43,i%2?key:'#e8b97d');
      if(s.rates[1])car(g,541+fmod(i*99+speedTime(s,1)*9,317),401,43,i%2?cool:'#dd99ce');
    }
  }

  function particle(g,x,y,r,key,pale,angle=0,linked=false){
    g.save();g.translate(x,y);g.rotate(angle);if(linked){dot(g,r*1.02,0,r*.77,pale+'a4');}
    const m=g.createRadialGradient(-r*.35,-r*.41,1,0,0,r);m.addColorStop(0,'#fff6f3');m.addColorStop(.38,pale);m.addColorStop(1,key);dot(g,0,0,r,m);g.restore();
  }
  function particles(g,box,counts,s,palette){
    const [x,y,w,h]=box;g.save();rounded(g,x,y,w,h,18);g.clip();
    let count=0;
    counts.forEach((total,idx)=>{
      for(let j=0;j<Math.round(total);j++,count++){
        const id=j+1+idx*37;
        const direction=(id%2===0?1:-1);
        const px=x+14+fmod(id*97.17+direction*s.t*(14+id%17),w-28);
        const py=y+12+fmod(id*49.4+s.t*(8+id%12)+Math.sin(s.t*.9+id)*19,h-24);
        const r=5.8+id%4;
        if(id%6===0)halo(g,px,py,20,palette[idx],.23);
        particle(g,px,py,r,palette[idx],palette[idx],s.t*.8+id,idx%2===1);
      }
    });g.restore();
  }
  function molecules(g,s){
    const [key,cool]=palettes.molecules;
    shadow(g,480,438,300);
    rect(g,172,112,615,303,49,grad(g,112,413,['#553b64','#334658','#28223f']),'#ad9acb');
    rect(g,193,134,571,260,39,grad(g,134,394,['#1a1831','#262c51','#161327']),'#c5c6ea7e');
    const n=Math.round(s.amount*.37);
    particles(g,[195,136,565,253],[37-n,n],s,[cool,key]);
    for(const x of [153,782]){rect(g,x,220,25,87,6,'#40304e','#8e6ea6');rim(g,x+4,240,16,key);}
    rim(g,262,142,443,cool);line(g,459,133,459,393,'#d5c9ff44',1);line(g,494,133,494,393,'#d5c9ff44',1);
    if(s.rates[0])brake(g,396,452,177,key,true);
    if(s.rates[1])brake(g,397,471,177,cool,false);
  }

  function battery(g,s){
    const [key,cool]=palettes.battery;
    shadow(g,476,420,278);
    rect(g,220,165,515,226,25,grad(g,170,391,['#40465d','#252438']),'#a695ba');
    rect(g,235,181,485,194,16,'#151627','#80cfba6e');
    rect(g,735,231,36,94,9,'#3b4f5f','#79c5bc');
    const fill=s.amount/100;
    for(let i=0;i<12;i++){
      const x=249+i*38,active=i<Math.round(12*fill);
      if(active)halo(g,x+16,278,93,key,.11);
      rect(g,x,193,31,168,9,active?grad(g,193,360,['#bcffe2','#53d7b1','#2f7d90']):'#29263d',active?'#d5fff1':'#4c4662');
      line(g,x+6,207,x+26,207,active?'#f4fff3ae':'#7f6a8e43',1.5);
    }
    [456,502].forEach(i=>line(g,i,152,i,173,s.balanced?'#9affb8':cool,2));
    poly(g,[[478,224],[437,290],[475,286],[460,335],[528,259],[490,263],[509,224]],'#f6ffe6dc');
    for(const [x,idx] of [[50,0],[769,1]]){
      const y=idx?279:236;line(g,x,y,x+155,y,idx?cool+'80':key+'80',12);line(g,x,y,x+155,y,'#d3f8f696',1);
      for(let i=0;i<4;i++)if(s.rates[idx])dot(g,x+fmod(i*41+speedTime(s,idx)*22,154),y,4,idx?cool:key);
      dot(g,idx?895:86,y,21,'#282839');dot(g,idx?895:86,y,9,idx?cool:key);
    }
  }

  function lab(g,s){
    const [key,cool]=palettes.lab;
    const temperature=s.heat;
    const mix=temperature>0?'#f58567':'#7abdf6';
    const inner=235*Math.min(1.32,s.volume),top=409-inner;
    halo(g,477,268,306,mix,Math.abs(temperature)*.26);
    shadow(g,481,459,342);
    rect(g,207,68,546,350,27,grad(g,70,421,['#41445a','#342444','#251c39']),'#c3b6d978');
    rect(g,224,85,513,324,22,'#171329','#bba8d776');
    rect(g,230,top+10,502,397-top,12,grad(g,top,410,[temperature>0?'#462a3d':'#262a49','#1b172e']),'#bfa7cb4d');
    particles(g,[232,top+13,496,391-top],s.counts,s,moleculePalette);
    rect(g,229,top-1,504,17,6,grad(g,top-1,top+16,['#b0a0bd','#65546f','#5c506d']),'#e2d0ea');
    rect(g,459,63,43,Math.max(13,top-58),6,grad(g,69,top,['#bbb0ce','#60506e']),'#ddcaea85');
    rect(g,397,44,165,32,8,'#3a304d','#af91c2');rim(g,414,50,129,cool);
    rect(g,190,413,580,32,7,'#41304d','#8a719f');rim(g,239,431,480,key);
    for(let i=0;i<8;i++)line(g,746,112+i*35,760,112+i*35,'#b89bc775');
    rect(g,77,260,92,89,10,'#282235','#806692');rect(g,87,272,72,53,7,'#130f20','#755c8c');
    for(let i=0;i<3;i++)line(g,95,282+i*13,145,282+i*13,i<1+Math.round(Math.abs(temperature)*2)?mix:'#574163',2);
    rect(g,791,209,85,125,12,'#291f37','#8c719e');
    for(let i=0;i<7;i++){const active=i<Math.round((2-s.volume)*4);rect(g,806,225+i*13,53,6,3,active?key:'#4e3b5d');}
    if(s.shift){const dir=s.shift==='forward';brake(g,dir?561:303,475,97,dir?'#86f1b7':'#ffba8a',dir);}
  }

  function study(g){
    if(studyRoom.complete&&studyRoom.naturalWidth)g.drawImage(studyRoom,0,0,W,H);
  }

  const painters={runner,stairs:runner,water:tank,vapor:tank,factory,bridge,molecules,study,battery,lab};
  const backgrounds=new Map();
  function draw(canvas,id,state){
    if(!canvas||!painters[id])return;
    const g=canvas.getContext('2d');if(!g)return;
    g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);g.clearRect(0,0,W,H);
    let cached=backgrounds.get(id);
    if(!cached){cached=document.createElement('canvas');cached.width=W;cached.height=H;backdrop(cached.getContext('2d'),id);backgrounds.set(id,cached);}
    g.drawImage(cached,0,0);painters[id](g,state,id);
  }

  function scope(canvas,samples,world){
    if(!canvas)return;
    const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    g.clearRect(0,0,w,h);
    for(let i=1;i<4;i++)line(g,0,i*h/4,w,i*h/4,'#9988b635');
    if(samples.length<2){line(g,0,h*.52,w,h*.52,world.theme+'ad',2);return;}
    const offset=w*(1-(samples.length-1)/60);
    g.beginPath();samples.forEach((n,i)=>{const x=offset+(w-offset)*i/(samples.length-1),y=h-7-(h-14)*n/100;i===0?g.moveTo(x,y):g.lineTo(x,y);});
    g.strokeStyle=world.theme;g.lineWidth=2.4;g.stroke();
  }
  return {draw,scope,artReady};
})();
