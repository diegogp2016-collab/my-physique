let focusTab=0,daysShown=84,bodyMetric=0,performance=0,movement='';
const labelsBody=['Peso','Cintura','Pecho','Brazo','Muslo','Antebrazo'];
const strengthLabels=['Carga máxima','Volumen','Repeticiones','1RM estimado'];
const spanDays=(left,right)=>Math.round((Date.parse(right)-Date.parse(left))/86400000);
const minusDays=(date,n)=>new Date(Date.parse(date)-n*86400000).toISOString().slice(0,10);
const shortDate=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});
const within=d=>d<=today()&&(!daysShown||spanDays(d,today())<daysShown);
const pctSign=n=>n>0?'＋':'';
const avg=ns=>ns.length?ns.reduce((a,b)=>a+b,0)/ns.length:null;
const groupDate=rows=>{
 const grouped=new Map();
 for(const x of rows){if(!/^\d{4}-\d\d-\d\d$/.test(x.date)||!Number.isFinite(Date.parse(x.date)))continue;
 if(!grouped.has(x.date))grouped.set(x.date,[]);grouped.get(x.date).push(x)}
 return [...grouped].sort((a,b)=>a[0].localeCompare(b[0]))
}
function bodyPoints(metric){
 return groupDate(data.weights).map(([date,records])=>{
 const values=records.map(r=>Number(metric?r.measures?.[metric-1]:r.kg)).filter(n=>Number.isFinite(n)&&n>0);
 return {date,v:values.at(-1)}
 }).filter(p=>p.v>0)
}
function meanWindow(points,end){
 const xs=points.filter(p=>p.date<=end&&spanDays(p.date,end)<7);
 return avg(xs.map(p=>p.v))
}
function aggregateLift(rows,metric){
 const sets=rows.filter(s=>Number.isFinite(s.kg)&&Number.isFinite(s.reps)&&s.reps>0);
 if(!sets.length)return null;
 if(metric===0)return Math.max(...sets.map(s=>s.kg));
 if(metric===1)return sets.reduce((a,s)=>a+s.reps*s.kg,0);
 if(metric===2)return sets.reduce((a,s)=>a+s.reps,0);
 const estimates=sets.filter(s=>s.kg>0&&s.reps<=10).map(s=>s.reps===1?s.kg:s.kg*(1+s.reps/30));
 return estimates.length?Math.max(...estimates):null
}
function dailyPerformance(ex,metric){
 return groupDate(data.sets.filter(s=>title(s.name)===ex)).map(([date,rows])=>({date,v:aggregateLift(rows,metric)})).filter(p=>p.v!==null)
}
function tileStat(label,v){return `<div class="tileStat"><small>${label}</small><strong>${v}</strong></div>`}
let drawn=[],unitNow='';
function pointAt(i){
 const p=drawn[i];if(!p)return;
 $('cursorMark').setAttribute('cx',p.x);$('cursorMark').setAttribute('cy',p.y);
 $('pointValue').textContent=fmt(p.v)+' '+unitNow;
 $('pointDate').textContent=shortDate(p.date)+(p.mean==null?'':' · Media 7 d: '+fmt(p.mean)+' kg')
}
function plot(points,unit,label){
 drawn=[];unitNow=unit;
 if(!points.length)return `<section class="emptyPlot"><h3>${esc(label)}</h3>Sin datos para esta selección. Amplía el período o añade un registro.</section>`;
 const a=points[0],z=points.at(-1),delta=one(z.v-a.v),vals=points.flatMap(p=>p.mean==null?[p.v]:[p.v,p.mean]);
 const min=Math.min(...vals),max=Math.max(...vals),spread=max-min||1;
 const posX=d=>points.length===1?173:10+315*spanDays(a.date,d)/Math.max(spanDays(a.date,z.date),1);
 const posY=v=>max===min?80:136-(v-min)*112/spread;
 drawn=points.map(p=>({...p,x:posX(p.date),y:posY(p.v)}));const last=drawn.at(-1);
 const path=drawn.map(p=>p.x+','+p.y).join(' ');
 return `<section class="graph"><div class="eyebrow">${esc(label)}</div>
 <div class="flex"><strong id="pointValue">${fmt(z.v)} ${unit}</strong><b class="change">${points.length===1?'Inicio':pctSign(delta)+fmt(delta)+' '+unit}</b></div>
 <small id="pointDate">${shortDate(z.date)}${z.mean==null?'':' · Media 7 d: '+fmt(z.mean)+' kg'}</small>
 <svg viewBox="0 0 335 159" aria-label="Evolución de ${esc(label)}" role="img">
 <defs><linearGradient id="tint" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#caff54" stop-opacity=".35"/><stop offset="1" stop-color="#caff54" stop-opacity="0"/></linearGradient></defs>
 ${[24,80,136].map(y=>`<path d="M10 ${y}H325" stroke="#424648" stroke-dasharray="3 5"/>`).join('')}
 <polygon points="${drawn[0].x},149 ${path} ${last.x},149" fill="url(#tint)"/>
 <polyline points="${path}" stroke="#caff54" stroke-width="2.6" stroke-linejoin="round" fill="none"/>
 ${z.mean!=null?`<polyline points="${drawn.map(p=>p.x+','+posY(p.mean)).join(' ')}" fill="none" stroke="#8acffa" stroke-width="2" stroke-dasharray="5 3"/>`:''}
 ${drawn.length<=30?drawn.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="2.8" fill="#caff54"/>`).join(''):''}
 <circle id="cursorMark" cx="${last.x}" cy="${last.y}" r="5.5" stroke="#121418" stroke-width="2" fill="white"/></svg>
 ${points.length>1?`<input type="range" min="0" max="${points.length-1}" value="${points.length-1}" aria-label="Explorar registros" oninput="pointAt(+this.value)"><div class="flex"><small>${shortDate(a.date)}</small><small>${shortDate(z.date)}</small></div>
 <p class="fine">Desliza para ver cada registro. Cambio total entre el primero y el último.${z.mean==null?'':' La línea azul muestra la media de los últimos 7 días con los datos disponibles.'}</p>`:'<p class="fine">Se verá la tendencia al registrar otro día.</p>'}</section>`
}
function bodyView(){
 const raw=bodyPoints(bodyMetric),pts=raw.filter(p=>within(p.date)).map(p=>bodyMetric?p:{...p,mean:meanWindow(raw,p.date)});
 const weights=bodyPoints(0),now=meanWindow(weights,today()),prev=meanWindow(weights,minusDays(today(),7));
 const unit=bodyMetric?'cm':'kg',last=weights.filter(p=>p.date<=today()).at(-1);
 
 return `<div class="split"><div><div class="quick">${labelsBody.map((n,i)=>`<button class="${i===bodyMetric?'on':''}" onclick="bodyMetric=${i};render()">${n}</button>`).join('')}</div>
 ${plot(pts,unit,labelsBody[bodyMetric])}</div>
 <div><div class="tileStats">${tileStat('Media · 7 días',now==null?'—':fmt(now)+' kg')}${tileStat('Vs. 7 días anteriores',now==null||prev==null?'—':pctSign(one(now-prev))+fmt(now-prev)+' kg')}</div>
 <section><div class="flex"><b>Objetivo de peso</b><button onclick="go(5)">${data.target?fmt(+data.target)+' kg':'Configurar'} ↗</button></div>
 ${last&&data.target?`<p>Último registro · ${fmt(last.v)} kg</p>${meter(Math.abs(weights[0].v-data.target)-Math.abs(last.v-data.target),Math.abs(weights[0].v-data.target)||1)}<small>${fmt(Math.abs(last.v-data.target))} kg de diferencia</small>`:''}
 <button class="primary wide" onclick="$('measureForm').showModal()">＋ Registrar medidas</button></section>
 <div class="toggle actions"><button onclick="go(4)">Comparar fotos →</button></div>
 <h3>Registros</h3>${data.weights.map((r,i)=>({...r,i})).filter(r=>within(r.date)).sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<div class="flex record"><span><b>${esc(r.date)} · ${fmt(+r.kg)} kg</b><small>${(r.measures||[]).map((m,i)=>m?labelsBody[i+1]+' '+esc(m)+' cm':'').filter(Boolean).join(' · ')}</small></span><button aria-label="Eliminar medida" onclick="deleteEntry('weights',${r.i})">×</button></div>`).join('')||'<small>Aún no hay registros en este período.</small>'}</div></div>`
}
function saveMeasures(){
 let d=$('date').value,w=num('weight');if(!d||d>today()||!w||w<0)return alert('Indica una fecha válida y un peso positivo.');
 let n=data.weights.length;add('weights',{date:d,kg:w,measures:[0,1,2,3,4].map(i=>$('m'+i).value)});
 if(data.weights.length>n){$('measureForm').close();$('measureEntry').reset()}
}
function measureMarkup(){
 return `<form id="measureEntry" onsubmit="event.preventDefault();saveMeasures()"><div class="sheetTop flex"><h3>Registrar medidas</h3><button type="button" aria-label="Cerrar" onclick="$('measureForm').close()">×</button></div>${field('date','Fecha','date',today())}${field('weight','Peso (kg)')}<div class="mealGrid">${labelsBody.slice(1).map((label,i)=>field('m'+i,label+' (cm)')).join('')}</div><button class="primary wide">Guardar progreso</button></form>`
}
function strengthView(){
 const exercises=[...new Set([...data.sets.map(s=>title(s.name)).reverse(),...names])].filter(s=>!s.includes('Caminata'));
 if(!exercises.includes(movement))movement=exercises[0];
 const all=data.sets.filter(r=>title(r.name)===movement&&r.date<=today());
 const days=groupDate(all.filter(r=>within(r.date)));
 const pts=dailyPerformance(movement,performance).filter(r=>within(r.date));
 const peak=aggregateLift(all,performance),unit=['kg','kg','reps','kg'][performance];
 return `<select aria-label="Ejercicio" onchange="movement=this.value;render()">${exercises.map(n=>`<option ${n===movement?'selected':''}>${esc(n)}</option>`).join('')}</select>
 <div class="split"><div><div class="quick">${strengthLabels.map((s,i)=>`<button class="${performance===i?'on':''}" onclick="performance=${i};render()">${s}</button>`).join('')}</div>
 ${plot(pts,unit,strengthLabels[performance])}
 <small>${['Mayor carga registrada por día.','Suma de kg × repeticiones de cada serie del día. Con mancuernas se usa el peso anotado, sin duplicarlo.','Suma de repeticiones de todas las series del día.','Estimación de Epley para series de 2 a 10 repeticiones con carga. Una repetición usa la carga real. Orientativa, depende del esfuerzo.'][performance]}</small></div>
 <div><div class="tileStats">${tileStat('Mejor marca histórica',peak==null?'—':fmt(peak)+' '+unit)}${tileStat('Días registrados',days.length)}</div><h3>Sesiones</h3>
 ${days.reverse().map(([date,rows])=>`<section><div class="flex"><b>${shortDate(date)}</b><small>${rows.length} series</small></div><div class="quick">${rows.map(r=>`<span>${fmt(r.kg)} kg × ${fmt(r.reps)}${r.rir!==''&&r.rir!=null?' · RIR '+esc(r.rir):''}</span>`).join('')}</div></section>`).join('')||'<p class="muted">Guarda una serie o selecciona otro ejercicio para ver tus marcas.</p>'}</div></div>`
}
function consistency(){
 const series=data.sets.filter(r=>within(r.date)&&!r.name.includes('Caminata')),roll=groupDate(series),counts=new Map(roll);
 const meals=groupDate(data.food.filter(f=>within(f.date)));
 const first=minusDays(today(),(daysShown||Math.max(28,spanDays(roll[0]?.[0]||today(),today())+1))-1);
 let start=minusDays(first,(new Date(first+'T12:00:00').getDay()+6)%7);
 const screen=[];if(spanDays(start,today())>=364)start=minusDays(today(),357+(new Date().getDay()+6)%7);
 for(let i=0;i<spanDays(start,today())+1;i++){
  let d=minusDays(today(),i);if(d>=start)screen.unshift(d)
 }
 const daily=meals.map(([d,items])=>rollup(items));
 return `<div class="tileStats">${tileStat('Días de fuerza',roll.length)}${tileStat('Series registradas',series.length)}</div>
 <div class="split"><section><div class="eyebrow">Constancia semanal</div><h3>Entrenamiento de fuerza</h3>
 <div class="calendar">${Array.from('LMXJVSD',d=>'<small>'+d+'</small>').join('')}${screen.map(d=>`<button aria-label="${d}" class="${counts.has(d)?'trained':''}" ${d<first?'disabled':''} onclick="$('calRead').textContent='${shortDate(d)} · ${counts.get(d)?.length||0} series'">${+d.slice(-2)}</button>`).join('')}</div>
 <p id="calRead">Toca un día para consultar sus series.</p><small>Verde = al menos una serie registrada. Se muestran hasta 52 semanas.</small></section>
 <section><div class="eyebrow">Nutrición</div><h3>${daily.length} días con registros</h3>
 ${daily.length?`<p>Media de energía · <b>${fmt(avg(daily.map(x=>x.kcal)))} kcal</b></p><p>Media de proteína · <b>${fmt(avg(daily.map(x=>x.protein)))} g</b></p>${data.protein?`<p>Objetivo de proteína alcanzado en ${daily.filter(x=>x.protein>=data.protein).length} de ${daily.length} días.</p>`:''}<small>Las medias incluyen días con registros parciales.</small>`:'Añade comidas para ver las medias.'}</section></div>`
}
function dashboard(){
 return `<div class="heading"><h2>Progreso</h2><select aria-label="Período" style="width:auto;margin:0" onchange="daysShown=+this.value;render()">${[[28,'4 semanas'],[84,'12 semanas'],[182,'26 semanas'],[0,'Todo']].map(([n,label])=>`<option value="${n}" ${n===daysShown?'selected':''}>${label}</option>`).join('')}</select></div>
 <div class="toggle viewTabs">${['Cuerpo','Fuerza','Actividad'].map((l,i)=>`<button class="${i===focusTab?'sel':''}" onclick="focusTab=${i};render()">${l}</button>`).join('')}</div>
 ${[bodyView,strengthView,consistency][focusTab]()}`
}
function comparePics(){
 const poses=['Frontal','Lateral','Espalda'].filter(s=>data.photos.filter(r=>r.pose===s).length>1);
 if(!poses.length)return '<p class="fine">Añade dos fotos con la misma postura para compararlas.</p>';
 return `<section><h3>Antes y después</h3><select aria-label="Postura de comparación" onchange="$('duo').innerHTML=pairFor(this.value)">${poses.map(p=>'<option>'+p+'</option>').join('')}</select><div id="duo">${pairFor(poses[0])}</div></section>`
}
function pairFor(pose){
 const photos=data.photos.map((s,i)=>({...s,i})).filter(x=>x.pose===pose).sort((a,b)=>a.date.localeCompare(b.date));
 return `<div class="mealGrid">${[photos[0],photos.at(-1)].map((s,i)=>`<div><img class="photo" id="compare${i}" src="${esc(s.src)}"><select aria-label="Foto ${i+1}" onchange="$('compare${i}').src=data.photos[+this.value].src">${photos.map((p,j)=>`<option value="${p.i}" ${s.i===p.i?'selected':''}>${esc(p.date)} · ${j+1}</option>`).join('')}</select></div>`).join('')}</div>`
}
function previousSummary(e){
 if(title(e).includes('Caminata'))return '';
 const hist=groupDate(data.sets.filter(s=>title(s.name)===title(e)&&s.date<today()));
 if(!hist.length)return '';
 const [date,prev]=hist.at(-1),now=sets(e),record=aggregateLift(hist.flatMap(p=>p[1]),0);
 return '<p class="fine">Sesión anterior · '+shortDate(date)+'</p><div class="quick">'+prev.map(s=>'<span>'+fmt(s.kg)+' kg × '+fmt(s.reps)+'</span>').join('')+'</div>'+(now.some(s=>s.kg>record)?'<b class="accent">Nueva marca de carga</b>':'')
}
