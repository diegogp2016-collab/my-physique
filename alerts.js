let audioCtx,signalBuffer,lastChime,wake;
function prepareBell(){
 if(!('AudioContext' in globalThis||'webkitAudioContext' in globalThis))return Promise.resolve(null);
 try{
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
  if(!signalBuffer)signalBuffer=fetch('./bell.mp3').then(r=>r.arrayBuffer()).then(b=>audioCtx.decodeAudioData(b)).catch(()=>{signalBuffer=null;return null});
  return signalBuffer
 }catch{return Promise.resolve(null)}
}
function alertOptions(){
 return `<details class="alarmOpts"><summary>Sonido y vibración</summary>
 <label><input type="checkbox" ${prefs.sound!==false?'checked':''} onchange="prefs.sound=this.checked;persistRest();if(this.checked)prepareBell()"> Sonido en la app</label>
 <label><input type="checkbox" ${'vibrate' in navigator?(prefs.haptic!==false?'checked':''):'disabled'} onchange="prefs.haptic=this.checked;persistRest()"> ${'vibrate' in navigator?'Vibración':'Este navegador no admite vibración web'}</label>
 <label><input type="checkbox" ${'wakeLock' in navigator?(prefs.screen?'checked':''):'disabled'} onchange="prefs.screen=this.checked;persistRest();updateWake()"> Mantener la pantalla encendida durante el descanso</label>
 <button class="wide" onclick="chime(true)">Probar aviso</button><small id="audioCheck" role="status"></small></details>
 <div id="handoff"><button class="wide" id="sendClock" onclick="sendTimer()">Enviar a Reloj del iPhone ↗</button>
 <small id="sentClock"></small>
 <details class="alarmOpts"><summary>Configurar pantalla bloqueada</summary>
 <p>La web puede pausarse al bloquear el iPhone. Para recibir el aviso del sistema, crea una vez este atajo.</p>
 <ol><li>Abre <b>Atajos</b>, pulsa + y ponle <b>Descanso MP</b>.</li><li>Añade «Obtener números de la entrada» y selecciona <b>Entrada del atajo</b> como origen.</li><li>Añade «Iniciar temporizador». Cambia la unidad a <b>segundos</b> y usa el resultado «Números» como duración.</li><li>En un descanso activo, pulsa «Enviar a Reloj del iPhone» y confirma que el temporizador aparece antes de bloquear.</li></ol>
 <p>Prueba el sonido y los ajustes de vibración del iPhone. Si cambias o cancelas el descanso en la web, ajusta también Reloj. Ambos funcionan por separado.</p>
 <label><input type="checkbox" ${prefs.autoclock?'checked':''} onchange="prefs.autoclock=this.checked;persistRest()"> Abrir mi atajo al guardar una serie con descanso</label>
 <small>Actívalo solo si ya has probado el atajo. iOS puede pedir confirmación o cambiar de app.</small>
 <p><a href="shortcuts://create-shortcut">Abrir Atajos ↗</a></p></details></div>`
}
async function chime(test=false){
 if(prefs.haptic!==false&&navigator.vibrate)try{navigator.vibrate([300,120,300,120,450])}catch{}
 if(prefs.sound===false){if(test)$('audioCheck').textContent='El sonido está desactivado.';return}
 try{
 const b=await prepareBell();if(!b||audioCtx.state!=='running')throw Error();
 if(lastChime)try{lastChime.stop()}catch{}
 const tone=audioCtx.createBufferSource();lastChime=tone;tone.buffer=b;tone.connect(audioCtx.destination);tone.start();
 if(test)$('audioCheck').textContent='Si no lo oyes, revisa el volumen y el modo silencio.'
 }catch{if($('audioCheck'))$('audioCheck').textContent='No se pudo reproducir el aviso. Pulsa Probar aviso con la app abierta.'}
}
async function updateWake(){
 if(!navigator.wakeLock)return;
 const needed=()=>prefs.screen&&timer.phase==='running'&&!document.hidden;
 if(!needed()){if(wake){await wake.release().catch(()=>{});wake=null}return}
 if(!wake)try{const w=await navigator.wakeLock.request('screen');wake=w;w.addEventListener('release',()=>{if(wake===w)wake=null});if(!needed())updateWake()}catch{}
}
function sendTimer(){
 const s=Math.ceil(remain()/1000);
 if(!s||timer.phase!=='running')return;
 if(timer.sent&&!confirm('Puede haber un temporizador en Reloj. ¿Crear otro?'))return;
 timer.sent=s;persistRest();tick();
 location.href='shortcuts://run-shortcut?name=Descanso%20MP&input=text&text='+s
}
document.addEventListener('visibilitychange',updateWake)
