const restKey='mp-rest-v1';
let timer={end:0,left:0,total:0,tag:'',phase:'idle'},prefs={};
try{
 const saved=JSON.parse(localStorage.getItem(restKey)||'{}');
 if(saved.prefs)prefs=saved.prefs;
 if(saved.timer?.total>0&&(saved.timer.phase==='paused'||saved.timer.end>Date.now()-3600000))timer=saved.timer
}catch{}
function persistRest(){try{localStorage.setItem(restKey,JSON.stringify({timer,prefs}))}catch{}}
function activeRest(){return timer.phase==='running'||timer.phase==='paused'}
function restPref(){return prefs[idx(list()[exercise])]??90}
function changePref(s){
 prefs[idx(list()[exercise])]=s;persistRest();
 $('beginRest').textContent=activeRest()?'Ver reloj':timer.phase==='ready'?'Descanso terminado':'Iniciar '+timeString(s||90)
}
function timeString(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function restPanel(){
 const val=restPref();
 return `<div class="restPref"><label>Descanso tras cada serie<select aria-label="Descanso automático" onchange="changePref(+this.value)">${[0,30,45,60,75,90,120,150,180,240,300].map(n=>`<option value="${n}" ${val===n?'selected':''}>${n?timeString(n):'Desactivado'}</option>`).join('')}</select></label>
 <button id="beginRest" class="wide" onclick="openClock()">${activeRest()?'Ver reloj':timer.phase==='ready'?'Descanso terminado':'Iniciar '+timeString(val||90)}</button></div>`
}
function restLabel(){
 if(tab!==1||!detail)return 'Descanso';
 const e=list()[exercise];
 return title(e)+' · '+sets(e).length+'/'+goal(e)+' series'
}
function startRest(n,expand=true){
 if(!n){stopRest();return}
 if(prefs.sound!==false)prepareBell();timer={phase:'running',total:n*1000,end:Date.now()+n*1000,left:0,tag:restLabel()};persistRest();tick();updateWake();
 if(expand&&!$('restSheet').open)$('restSheet').showModal()
}
function openClock(){
 if(!activeRest()&&timer.phase!=='ready')return startRest(restPref()||90);
 tick();$('restSheet').showModal()
}
function stopRest(){timer={phase:'idle',total:0,left:0,end:0,tag:''};persistRest();if($('restSheet').open)$('restSheet').close();tick();updateWake()}
function remain(){return timer.phase==='paused'?timer.left:Math.max(0,timer.end-Date.now())}
function toggleRest(){
 if(timer.phase==='ready'){startRest(Math.ceil(timer.total/1000));return}
 if(!activeRest()||!remain())return tick();
 if(timer.phase==='paused'){timer.end=Date.now()+timer.left;timer.phase='running'}
 else{timer.left=remain();timer.phase='paused'}
 persistRest();tick();updateWake()
}
function adjustRest(s){
 if(timer.phase==='ready'&&s>0)return startRest(s);
 if(!activeRest())return;
 const delta=Math.min(s*1000,3600000-timer.total),next=Math.max(0,remain()+delta);
 timer.total=Math.max(1000,timer.total+delta);
 timer.end=Date.now()+next;timer.left=next;
 if(next===0)timer.phase='running';
 persistRest();tick();updateWake()
}
function ringMarkup(){
 return `<div class="flex sheetTop"><div class="eyebrow">Descanso</div><button onclick="$('restSheet').close()" aria-label="Minimizar">⌄</button></div>
 <p id="restTag"></p><div id="bigDial" class="dial"><div><small id="restState" role="status"></small><b id="clock">00:00</b><small id="restTotal"></small></div></div>
 <div class="flex controls"><button id="lessRest" onclick="adjustRest(-15)">−15 s</button><button class="primary" id="pauseRest" onclick="toggleRest()">Pausa</button><button onclick="adjustRest(15)">+15 s</button></div>
 <div class="toggle durations">${[60,90,120,180].map(n=>`<button onclick="startRest(${n})">${timeString(n)}</button>`).join('')}</div>
 <button id="skipRest" class="wide" onclick="stopRest()">Saltar descanso</button>${alertOptions()}`
}
function tick(){
 const chip=$('restChip');
 if(!chip)return;
 chip.hidden=timer.phase==='idle';
 if($('beginRest')&&tab===1&&detail)$('beginRest').textContent=activeRest()?'Ver reloj':timer.phase==='ready'?'Descanso terminado':'Iniciar '+timeString(restPref()||90);
 if(chip.hidden)return;
 const ms=remain(),seconds=Math.ceil(ms/1000);
 if(!ms&&activeRest()){
  timer.phase='ready';persistRest();updateWake();
  if(Date.now()-timer.end<6000)chime()
 }
 $('sendClock').disabled=timer.phase!=='running';
 const status=timer.sent?'Envío solicitado. Comprueba Reloj. Los cambios aquí no se aplican allí.':'Requiere el atajo «Descanso MP».';
 if($('sentClock').textContent!==status)$('sentClock').textContent=status;
 const ready=timer.phase==='ready',paused=timer.phase==='paused',txt=timeString(seconds);
 const color=ready?'#caff54':paused?'#bbc2ca':seconds<=10?'#ffbb6c':'#caff54';
 for(const el of [chip,$('bigDial')]){
   el.style.setProperty('--arc',(ready?100:Math.min(100,ms*100/timer.total))+'%');
   el.style.setProperty('--tone',color)
 }
 $('chipText').textContent=ready?'¡Tiempo!':(paused?'Pausa ':'')+txt;
 $('clock').textContent=txt;
 $('restState').textContent=ready?'¡Tiempo!':paused?'En pausa':seconds<=10?'Prepárate':'Recuperación';
 $('restTag').textContent=timer.tag;
 $('restTotal').textContent='de '+timeString(Math.ceil(timer.total/1000));
 $('pauseRest').textContent=ready?'Repetir':paused?'Seguir':'Pausa';$('lessRest').disabled=ready;
 $('skipRest').textContent=ready?'Continuar sesión':'Saltar descanso'
}

