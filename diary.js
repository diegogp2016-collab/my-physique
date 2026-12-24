let scanKind='fresh',lastWorkerType='',reading=0,proposed=null;
const foodOf=p=>p.item||foodTable[p.index];
const presets={109:[120,160,220],108:[80,120,150],112:[50,100,150],123:[5,10,15],142:[100,150,200],167:[55,110,165]};
const aliases={'pollo':101,'pechuga de pollo':101,'pollo a la plancha':101,'arroz':102,'arroz blanco':102,'pan':106,'leche':107,'platano':108,'banana':108,'huevo':112,'huevo duro':112,'huevo cocido':112,'pasta':114,'macarrones':114,'atun':118,'avena':104,'yogur':121,'yogurt':121,'yogur griego':120,'aceite':123,'aceite de oliva':123,'salmon':50,'cafe':174,'proteina':136,'pan de molde':199,'tortilla':67,'pavo':103,'patata':115,'ensalada':117,'agua':206,'sandwich':181};
function parseLine(text){
 const answer=[],unknown=[];
 const clean=normal(text).replace(/(\d),(\d)/g,'$1.$2').replace(/\b(un|una)\b/g,'1').replace(/\bdos\b/g,'2').replace(/\btres\b/g,'3').replace(/\bcuatro\b/g,'4');
 for(let line of clean.split(/[,;+\n]|\s+(?:y|con)\s+/).map(s=>s.trim()).filter(Boolean)){
  const nums=line.match(/(\d+(?:\.\d+)?)\s*(kg|gramos?|grs?|g|ml|litros?|l|uds?|unidades?)?\b/);
  const words=line.replace(nums?.[0]||/^\s+/,'').trim().replace(/^de\s+/,'').replace(/\s+/g,' ');
  const stem=s=>s.split(' ').map(w=>w.replace(/s$/,'')).join(' ');
  const key=stem(words);
  let index=Object.keys(aliases).find(k=>stem(k)===key);
  let n=index!==undefined?aliases[index]:foodTable.findIndex(f=>stem(normal(f.name))===key);
  if(n<0&&key.length>=3){
    const hits=foodTable.map((f,i)=>stem(normal(f.name)).startsWith(key+' ')?i:-1).filter(i=>i>=0);
    if(hits.length===1)n=hits[0]
  }
  if(n<0||!words){unknown.push(line);continue}
  const quantity=nums?Number(nums[1]):1,unit=nums?.[2]||'';
  const g=quantity*(/^(kg|l|litro|litros)$/.test(unit)?1000:/^(g|ml)/.test(unit)?1:foodTable[n].grams);
  if(g<=0||g>10000){unknown.push(line);continue}
  answer.push(choice(n,one(g)))
 }
 return {answer,unknown}
}
function typedMeal(){
 const {answer,unknown}=parseLine($('mealWords').value);
 if(!answer.length){$('mealHint').textContent='Prueba «1 manzana, 2 huevos, 80 g de avena». Separa los alimentos con comas.';return}
 mealDialog(-1,'manual');parts=answer;drawParts();
 $('missing').textContent=unknown.length?'Falta añadir a mano: '+unknown.join(', '):'Revisa los gramos. Sin peso explícito usamos una ración por unidad.'
}
function gramButtons(p,j){
 const food=foodOf(p),g=food.grams;
 return (presets[p.index]||[g/2,g,1.5*g]).map(n=>`<button onclick="parts[${j}].grams=${one(n)};drawParts()">${fmt(n)}${food.unit||'g'}</button>`).join('')
}
function mealTools(){
 return `<div class="toggle actions"><button onclick="mealDialog()">＋ Alimentos</button><button onclick="showBarcode()">▥ Código</button><button onclick="mealDialog(-1,'manual')">Manual</button></div>
 <section class="writeMeal"><div class="eyebrow">Registro rápido</div><h3>Escribe o dicta tu comida</h3>
 <textarea id="mealWords" rows="2" placeholder="2 huevos, 1 manzana y 80 g de avena" aria-label="Describe la comida"></textarea>
 <div class="quick">${[109,108,112,101,102,123].map((n,i)=>`<button onclick="mealDialog(-1,'manual');parts=[choice(${n})];drawParts()">${['Manzana','Plátano','Huevo','Pollo','Arroz','Aceite'][i]} ＋</button>`).join('')}</div>
 <button class="wide" onclick="typedMeal()">Calcular raciones →</button><small id="mealHint">Puedes usar el micrófono del teclado. Separa los alimentos con comas.</small></section>`
}
function mealGroups(log){
 if(log.length===0)return '<section class="muted">Todavía no hay comidas para este día.</section>';
 const slots=['Desayuno','Comida','Merienda','Cena','Extra'];
 return slots.map(slot=>{
  let arr=log.filter(f=>(slots.includes(f.slot)?f.slot:'Comida')===slot);
  if(!arr.length)return '';
  const t=rollup(arr);
  return `<div class="mealGroup"><div class="flex"><b>${slot}</b><small>${fmt(t.kcal)} kcal · ${fmt(t.protein)} g prot.</small></div>
  ${arr.map(f=>`<button class="foodItem" onclick="mealDialog(${f.i},'edit')"><span>${esc(f.name)}<small>${fmt(+f.protein)} g proteína</small></span><strong>${fmt(+f.kcal)} <small>kcal ›</small></strong></button>`).join('')}</div>`
 }).join('')
}
function showBarcode(){
 const dlg=$('codeSheet');proposed=null;reading++;
 dlg.innerHTML=`<div class="flex sheetTop"><h3>Código de barras</h3><button onclick="$('codeSheet').close()">×</button></div><p>Fotografía el código horizontal, enfocado y con margen a ambos lados. También puedes escribir los dígitos.</p>
 <button class="wide" onclick="$('barcodeImage').click()">Fotografiar o elegir imagen</button><input id="barcodeImage" hidden type="file" accept="image/*" onchange="readCode(this.files[0]);this.value=''">
 <form onsubmit="event.preventDefault();lookupCode()"><label>EAN / UPC<input id="barcode" inputmode="numeric" placeholder="8, 12, 13 o 14 dígitos" required></label>
 <button class="primary wide">Consultar producto</button></form>
 <small>Solo se envía el código a <a href="https://world.openfoodfacts.org/" target="_blank" rel="noreferrer">Open Food Facts</a> (ODbL). Contrasta los datos con el envase.</small>
 <p id="codeState" role="status"></p><div id="codeResult"></div>`;dlg.showModal()
}
async function readCode(file){
 if(!file)return;const ticket=++reading;let src=URL.createObjectURL(file);
 $('codeState').textContent='Leyendo las barras…';$('codeResult').innerHTML='';$('barcode').value='';
 try{
  const im=new Image();im.src=src;await im.decode();
  let code;
  if('BarcodeDetector' in window)try{const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});code=(await detector.detect(im))[0]?.rawValue}catch{}
  if(!code){
   const {BrowserMultiFormatReader}=await import('https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/+esm');
   const c=document.createElement('canvas'),s=Math.min(1,1800/Math.max(im.width,im.height));
   c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
   code=new BrowserMultiFormatReader().decodeFromCanvas(c).getText()
  }
  if(ticket!==reading||!$('codeSheet').open)return;
  if(!code)throw Error();$('barcode').value=code;lookupCode()
 }catch{if(ticket===reading)$('codeState').textContent='No he podido leer el código. Introduce los dígitos del envase.'}
 finally{URL.revokeObjectURL(src)}
}
function productData(p){
 const n=p?.nutriments||{},read=k=>n[k]!=null&&n[k]!==''&&Number.isFinite(+n[k])&&+n[k]>=0?+n[k]:null;
 const kJ=read('energy-kj_100g')??read('energy_100g');
 const kcal=read('energy-kcal_100g')??(kJ===null?null:one(kJ/4.184));
 const protein=read('proteins_100g'),carbs=read('carbohydrates_100g'),fat=read('fat_100g');
 if([kcal,protein,carbs,fat].some(v=>v==null)||kcal>1000||Math.max(protein,fat,carbs)>100)return null;
 const name=[p.product_name_es||p.product_name,p.brands].filter(Boolean).join(' · ').slice(0,200);
 if(!name)return null;
 return {name,kcal,protein,carbs,fat,grams:100,unit:/ml|litre|litro/i.test(p.quantity||'')?'ml':'g'}
}
async function lookupCode(){
 const ticket=++reading,code=$('barcode').value.replace(/[\s-]/g,''),state=$('codeState');
 $('codeResult').innerHTML='';proposed=null;
 if(!/^(?:\d{8}|\d{12,14})$/.test(code)){state.textContent='Revisa el número del código de barras.';return}
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),14000);
 try{
 state.textContent='Consultando producto…';
 const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,product_name_es,brands,nutriments,quantity',{signal:abort.signal,credentials:'omit'});
 if(!r.ok)throw Error();
 const item=productData((await r.json()).product);
 if(ticket!==reading)return;
 if(!item)throw Error();
 proposed=item;state.textContent=item.name;
 $('codeResult').innerHTML=`<p>Por 100 ${item.unit} · ${fmt(item.kcal)} kcal · ${fmt(item.protein)} g de proteína</p><button class="primary wide" onclick="addProduct()">Ajustar cantidad →</button>`
 }catch{if(ticket===reading)state.textContent='Sin ficha completa o sin conexión. Puedes introducir los datos manualmente.'}finally{clearTimeout(timeout)}
}
function addProduct(){
 if(!proposed)return;
 $('codeSheet').close();mealDialog(-1,'manual');parts=[{index:-1,item:proposed,grams:100}];drawParts();
 $('missing').textContent='Fuente: Open Food Facts. Confirma los datos por 100 '+proposed.unit+' en la etiqueta.'
}
function validProduct(f){
 return f&&typeof f.name==='string'&&['g','ml'].includes(f.unit)&&f.grams===100&&keys.every(k=>Number.isFinite(f[k])&&f[k]>=0&&f[k]<=1000)
}
function scanMessage(r){
 if(r.multi)return 'Alimentos detectados. Toca cada uno para añadirlo. El peso es orientativo.';
 return (r.low?'No hay una coincidencia clara. Elige una opción o busca el alimento.':'Revisa la sugerencia y cambia la porción si hace falta.')+' La foto no mide los gramos.'
}
function photoChoice(j,multi){
 if(!multi)return showSuggestion(j);
 const n=suggestions[j];if(!parts.some(p=>p.index===n))addPart(n);
 $('suggestions').querySelectorAll('button')[j].classList.add('picked')
}
function perPart(p){const v=calc([p]);return fmt(v.kcal)+' kcal · '+fmt(v.protein)+' g proteína'}
function favoriteCards(){
 if(!data.favorites?.length)return '';
 return '<h3>Favoritas</h3>'+data.favorites.map((f,i)=>'<div class="flex"><button class="foodItem" onclick="mealDialog('+i+',\'favorite\')"><span>★ '+esc(f.name)+'<small>'+fmt(f.kcal)+' kcal</small></span><b>＋</b></button><button aria-label="Quitar de favoritas" onclick="dropFavorite('+i+')">×</button></div>').join('')
}
function dropFavorite(i){
 if(!confirm('¿Quitar de favoritas? El diario se conserva.'))return;
 const [f]=data.favorites.splice(i,1);if(!save())data.favorites.splice(i,0,f);render()
}
function macroBars(t){
 return '<div class="macroRow">'+['carbs','fat'].map((k,i)=>{
  const goal=Number(data[k])||0;
  return '<span>'+(i?'Grasas':'Hidratos')+' <b>'+fmt(t[k])+(goal?' / '+fmt(goal):'')+' g</b>'+(goal?meter(t[k],goal):'')+'</span>'
 }).join('')+'</div>'
}
