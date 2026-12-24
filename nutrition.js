let diaryDate='',currentMeal=-1,parts=[],scanId=0,recognizer,scanTimer,releaseTimer,mealPhoto='',suggestions=[],editing=false;
const keys=['kcal','protein','carbs','fat'];
const one=n=>Math.round(n*10)/10;
const fmt=n=>one(n).toLocaleString('es-ES');
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const choice=(index,grams=foodTable[index].grams)=>({index,grams});
function calc(items){
 const total={};
 for(let k of keys){
  const n=items.reduce((sum,p)=>sum+foodTable[p.index][k]*p.grams/100,0);
  total[k]=k==='kcal'?Math.round(n):one(n)
 }
 return total
}
function rollup(items){
 const result={};
 for(let k of keys)result[k]=one(items.reduce((sum,x)=>sum+(Number(x[k])||0),0));
 return result
}
function changeDate(delta){
 let d=new Date((diaryDate||today())+'T12:00:00'); d.setDate(d.getDate()+delta);
 diaryDate=d.toLocaleDateString('sv-SE'); if(diaryDate>=today())diaryDate='';
 render()
}
function nutrition(){
 const date=diaryDate||today(),log=data.food.map((f,i)=>({...f,i})).filter(f=>f.date===date);
 const t=rollup(log), kcal=Number(data.kcal)||0, prot=Number(data.protein)||0;
 const partial=log.some(f=>f.carbs==null||f.fat==null);
 const recent=data.food.map((f,i)=>({...f,i})).reverse().filter((f,i,a)=>a.findIndex(z=>z.name===f.name)===i).slice(0,5);
 return `<div class="heading"><h2>Nutrición</h2><button onclick="go(5)">Objetivos ↗</button></div>
 <div class="daypicker flex"><button aria-label="Día anterior" onclick="changeDate(-1)">‹</button><button onclick="diaryDate='';render()">${date===today()?'Hoy · ':''}${new Date(date+'T12:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'})}</button><button aria-label="Día siguiente" onclick="changeDate(1)" ${date>=today()?'disabled':''}>›</button></div>
 <div class="split eat"><div>
 <section class="summary"><div class="flex">
 <div class="energy" style="--pct:${kcal?Math.min(100,t.kcal*100/kcal):0}%"><div><strong>${fmt(t.kcal)}</strong><small>kcal</small></div></div>
 <div class="nutGoals"><small>${kcal?'Objetivo · '+fmt(kcal)+' kcal':'Energía registrada'}</small><h3>${kcal?(t.kcal<=kcal?fmt(kcal-t.kcal)+' kcal restantes':fmt(t.kcal-kcal)+' kcal sobre la meta'):'Sin objetivo'}</h3>
 <small>Proteína</small><br><b>${fmt(t.protein)}${prot?' / '+fmt(prot):''} g</b>${meter(t.protein,prot||Infinity)}</div></div>
 <div class="macroRow"><span>Hidratos <b>${fmt(t.carbs)} g</b></span><span>Grasas <b>${fmt(t.fat)} g</b></span></div>
 ${partial?'<small>Hidratos y grasas parciales. Hay entradas sin estos datos.</small>':''}</section>
 <div class="photoAction"><b>¿Qué vas a comer?</b><p>Centra un solo plato. Revisa la sugerencia y ajusta la cantidad.</p>
 <div class="flex"><button class="primary" onclick="$('takeMeal').click()">${ico(4)} Hacer foto</button><button onclick="$('loadMeal').click()">Galería</button></div>
 <input hidden type="file" id="takeMeal" accept="image/*" capture="environment" onchange="pickMeal(this)">
 <input hidden type="file" id="loadMeal" accept="image/*" onchange="pickMeal(this)">
 <small>La foto se analiza aquí y no se guarda. La primera vez se descargan el modelo y su motor por internet. Mejor con wifi.</small></div>
 <div class="toggle actions"><button onclick="mealDialog()">＋ Alimentos</button><button onclick="mealDialog(-1,'manual')">Entrada manual</button></div>
 </div><div><h3>Diario · ${log.length}</h3>
 ${log.map(f=>`<button class="foodItem" onclick="mealDialog(${f.i},'edit')"><span><b>${esc(f.name)}</b><small>${esc(f.slot||'Comida')} · ${fmt(+f.protein)} g proteína</small></span><strong>${fmt(+f.kcal)} <small>kcal ›</small></strong></button>`).join('')||'<section class="muted">Todavía no hay comidas para este día.</section>'}
 ${recent.length?'<h3>Repetir una comida</h3>'+recent.map(f=>`<button class="foodItem" onclick="mealDialog(${f.i},'copy')"><span>${esc(f.name)}</span><b class="accent">＋</b></button>`).join(''):''}
 <details><summary>Cómo se calcula</summary><p>El modelo Food-101 propone un plato entre 101 categorías. No pesa la comida, no detecta cada ingrediente y puede equivocarse incluso si la imagen no es comida.</p><p>Los valores son aproximaciones por 100 g de porción comestible. Multiplicamos cada uno por los gramos indicados y dividimos entre 100. El peso sugerido es un ejemplo. Revisa salsas y aceite sin contarlos dos veces. Para mayor precisión, usa una báscula y la etiqueta.</p><a href="https://huggingface.co/AlexKoff88/mobilenet_v2_food101" target="_blank" rel="noopener noreferrer">Modelo de reconocimiento ↗</a></details></div></div>`
}
function pickMeal(input){
 let file=input.files[0];input.value='';if(!file)return;
 mealDialog(-1,'photo');scanMeal(file)
}
function mealDialog(i=-1,mode='search'){
 const f=data.food[i],dlg=$('mealSheet'),withPic=mode==='photo';
 currentMeal=mode==='edit'?i:-1;editing=false;suggestions=[];
 parts=Array.isArray(f?.parts)?f.parts.filter(p=>Number.isInteger(p?.index)&&foodTable[p.index]&&Number.isFinite(p.grams)&&p.grams>0).map(p=>choice(p.index,p.grams)):[];
 const slots=['Desayuno','Comida','Merienda','Cena','Extra'],h=new Date().getHours();
 const slot=f?.slot||slots[h<11?0:h<16?1:h<20?2:3];
 dlg.innerHTML=`<div class="flex sheetTop"><h3>${currentMeal>=0?'Editar comida':withPic?'Revisar plato':'Añadir comida'}</h3><button aria-label="Cerrar" onclick="closeMeal()">×</button></div>
 <div id="previewZone" ${withPic?'':'hidden'}><img id="mealImg" alt="Vista previa del plato" hidden><p id="scanStatus" role="status">Abriendo imagen…</p><div id="suggestions"></div></div>
 <div id="ingredients"></div><details id="picker" ${mode==='search'?'open':''}><summary>＋ Buscar alimentos</summary>
 <input type="search" aria-label="Buscar alimentos" placeholder="Pollo, arroz, aceite…" id="filterFood" oninput="matchesFood(this.value)"><div id="searchResults"></div></details>
 <form id="mealForm" onsubmit="event.preventDefault();saveMeal()">
 <label>Momento del día<select id="slot">${slots.map(s=>`<option ${s===slot?'selected':''}>${s}</option>`).join('')}</select></label>
 <label>Nombre<input required id="mealName" maxlength="400" value="${esc(f?.name||'')}" placeholder="Nombre del plato" oninput="this.dataset.custom='1'"></label>
 <p class="muted" id="estimate"></p><div class="mealGrid">
 ${keys.map((k,j)=>`<label>${['Energía · kcal','Proteína · g','Hidratos · g','Grasas · g'][j]}<input id="mac_${k}" inputmode="decimal" type="number" step="any" min="0" max="50000" ${j<2?'required':''} value="${esc(f?.[k]??'')}" oninput="markCustom()"></label>`).join('')}</div>
 <button class="primary wide">${currentMeal>=0?'Guardar cambios':'Guardar comida'}</button>
 </form>${currentMeal>=0?'<button class="danger wide" onclick="removeMeal()">Eliminar comida</button>':''}`;
 matchesFood('');drawParts(false);dlg.showModal();dlg.scrollTop=0
}
function removeMeal(){
 if(!confirm('¿Eliminar esta comida?'))return;
 const [f]=data.food.splice(currentMeal,1);
 if(save()){closeMeal();render()}else data.food.splice(currentMeal,0,f)
}
function closeMeal(){if($('mealSheet').open)$('mealSheet').close();cleanMeal()}
function cleanMeal(){
 scanId++;clearTimeout(scanTimer);if(recognizer){clearTimeout(releaseTimer);releaseTimer=setTimeout(stopEngine,45000)}if(mealPhoto)URL.revokeObjectURL(mealPhoto);mealPhoto='';
 $('mealSheet').innerHTML='';parts=[];suggestions=[]
}
function matchesFood(q){
 const words=normal(q.trim()).split(/\s+/),ids=foodTable.map((_,i)=>i);
 const results=q.trim()?ids.filter(i=>words.every(w=>normal(foodTable[i].name).includes(w))):ids.slice(101).concat(ids.slice(0,101));
 $('searchResults').innerHTML=results.map(i=>`<button class="foodItem" onclick="addPart(${i})"><span>${foodTable[i].name}<small>${fmt(foodTable[i].kcal)} kcal / 100 g</small></span><b>＋</b></button>`).join('')||'<p>Sin resultados. Puedes introducir los valores a mano.</p>';
 $('searchResults').scrollTop=0
}
function addPart(i){
 if((editing||(!parts.length&&$('mac_kcal').value))&&!confirm('¿Sustituir los valores manuales por el cálculo de alimentos?'))return;
 parts.push(choice(i));$('picker').open=false;$('filterFood').value='';matchesFood('');drawParts();
 $('ingredients').lastElementChild?.scrollIntoView({block:'nearest'})
}
function drawParts(update=true){
 $('ingredients').innerHTML=parts.map((p,j)=>`<div class="portion"><div class="flex"><b>${foodTable[p.index].name}</b><button aria-label="Quitar alimento" onclick="parts.splice(${j},1);drawParts()">×</button></div>
 <div class="flex"><label>Gramos<input form="mealForm" required min="0.1" max="10000" step="any" inputmode="decimal" type="number" id="gram${j}" value="${p.grams}" oninput="parts[${j}].grams=+this.value;recalc()"></label>
 ${[.5,1,1.5].map(m=>`<button onclick="parts[${j}].grams=${foodTable[p.index].grams*m};drawParts()">${fmt(m)}×</button>`).join('')}</div></div>`).join('');
 if(update)recalc();
 else if(parts.length)$('estimate').textContent='Al cambiar los gramos se recalcularán los cuatro valores.'
}
function markCustom(){
 editing=true;$('estimate').textContent=parts.length?'Valores editados. Si cambias la ración se volverán a calcular.':'Valores manuales.'
}
function recalc(){
 editing=false;
 if(!$('mealName').dataset.custom)$('mealName').value=parts.map(p=>foodTable[p.index].name).join(' + ').slice(0,400);
 let totals=calc(parts);for(let k of keys)$('mac_'+k).value=parts.length?totals[k]:'';
 $('estimate').textContent=parts.length?'Estimación para '+fmt(parts.reduce((a,p)=>a+p.grams,0))+' g. Revisa el peso y los valores.':''
}
function saveMeal(){
 const f={name:$('mealName').value.trim(),date:diaryDate||today(),slot:$('slot').value,parts:parts.map(p=>({...p}))};
 if(!f.name)return alert('Escribe un nombre para la comida.');
 for(let k of keys)f[k]=$('mac_'+k).value===''?null:one(num('mac_'+k));
 if(f.kcal==null||f.protein==null)return;
 let prev=data.food[currentMeal];if(prev)data.food[currentMeal]=f;else data.food.push(f);
 if(!save()){if(prev)data.food[currentMeal]=prev;else data.food.pop();return}
 closeMeal();render()
}
function showSuggestion(j){
 if(!suggestions[j]&&suggestions[j]!==0)return;
 if((editing||parts.length>1)&&!confirm('¿Reemplazar la combinación actual por esta propuesta?'))return;
 parts=[choice(suggestions[j])];delete $('mealName').dataset.custom;drawParts();
 $('suggestions').querySelectorAll('button').forEach((el,k)=>el.classList.toggle('picked',j===k))
}
function stopEngine(){recognizer?.terminate();recognizer=null}
function failedScan(id){
 if(scanId!==id)return;
 clearTimeout(scanTimer);stopEngine();scanId++;
 $('scanStatus').textContent='No se pudo analizar la foto. Comprueba la conexión o busca los alimentos abajo.';$('picker').open=true
}
async function scanMeal(file){
 const id=++scanId;
 clearTimeout(releaseTimer);
 try{
 const img=$('mealImg');mealPhoto=URL.createObjectURL(file);img.src=mealPhoto;await img.decode();if(id!==scanId)return;img.hidden=false;
 const c=document.createElement('canvas');c.width=c.height=224;
 const ctx=c.getContext('2d'),w=img.naturalWidth,h=img.naturalHeight,side=Math.min(w,h)*224/256;
 ctx.drawImage(img,(w-side)/2,(h-side)/2,side,side,0,0,224,224);
 const pixels=ctx.getImageData(0,0,224,224).data;
 $('scanStatus').textContent='Cargando el modelo local. La primera vez puede tardar…';
 recognizer??=new Worker('./recognize.js',{type:'module'});
 scanTimer=setTimeout(()=>failedScan(id),90000);
 recognizer.onerror=()=>failedScan(id);
 recognizer.onmessage=({data:r})=>{
   if(id!==scanId||r.id!==id)return;
   if(r.msg){$('scanStatus').textContent=r.msg;return}
   if(r.failed)return failedScan(id);
   clearTimeout(scanTimer);releaseTimer=setTimeout(stopEngine,90000);
   suggestions=r.best;
   $('scanStatus').textContent=(r.low?'No hay una coincidencia clara. Elige un plato o búscalo.':'¿Es este tu plato? Puedes cambiar la sugerencia.')+' El peso es orientativo.';
   $('suggestions').innerHTML=suggestions.map((k,j)=>`<button onclick="showSuggestion(${j})">${foodTable[k].name}</button>`).join('');
   if(!r.low&&!editing&&!parts.length&&!$('mealName').value&&!$('picker').open)showSuggestion(0)
 };
 recognizer.postMessage({id,pixels},[pixels.buffer])
 }catch(e){failedScan(id)}
}

