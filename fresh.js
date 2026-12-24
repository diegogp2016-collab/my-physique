// Pixels stay inside this worker. Pretrained weights and code load only on demand.
let lib,detect,clip;
const mapping={apple:109,banana:108,orange:142,broccoli:116,carrot:156,sandwich:181,'hot dog':55,pizza:76,donut:31,cake:21};
const prompts={
 109:'an apple fruit',108:'a banana',110:'strawberries',111:'avocado',132:'a tomato',116:'broccoli',142:'an orange fruit',143:'a pear',144:'kiwi fruit',145:'grapes',146:'blueberries',147:'raspberries',148:'watermelon',149:'melon',150:'a peach',151:'pineapple',152:'mango fruit',153:'mandarin oranges',154:'cherries',155:'lemon',156:'carrots',157:'a cucumber',158:'red bell pepper',159:'spinach leaves',160:'lettuce',161:'mushrooms',162:'zucchini',163:'onions',164:'corn',165:'peas',166:'scrambled eggs',167:'a fried egg',112:'hard boiled eggs',114:'plain pasta noodles',68:'onion rings',115:'boiled potatoes',117:'a green salad',50:'grilled salmon',53:'a hamburger',76:'pizza',93:'a beef steak',95:'sushi',101:'grilled chicken breast',102:'white rice',104:'rolled oats',105:'slices of brown bread',120:'plain yogurt',124:'almonds',125:'walnuts',127:'lentils',128:'chickpeas',168:'sliced cured ham',170:'cheese',174:'black coffee',175:'coffee with milk',176:'orange juice',177:'granola',179:'toast',181:'a sandwich',182:'a chocolate bar',183:'cookies',184:'croissant',190:'cooked shrimp',194:'a bowl of oatmeal',198:'avocado toast',201:'pasta with tomato sauce',137:'spanish potato omelette','-1':'a cooked meal or mixed dish','-2':'an object that is not food'
};
async function init(){
 if(!lib){
  lib=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js');
  lib.env.allowLocalModels=false;lib.env.backends.onnx.wasm.numThreads=1;
 }
}
function selectObjects(boxes){
 const found=new Map();
 for(const x of boxes){
  const k=mapping[x.label];
  if(!Number.isInteger(k)||x.score<.36)continue;
  if((found.get(k)||0)<x.score)found.set(k,x.score)
 }
 return [...found].sort((a,b)=>b[1]-a[1])
}
self.onmessage=async({data:{pixels,id,w,h}})=>{
 try{
  self.postMessage({id,msg:'Buscando alimentos en la foto… La primera descarga puede tardar.'});
  await init();
  const im=new lib.RawImage(pixels,w,h,4).rgb();
  let hits=[];
  try{
   detect??=await lib.pipeline('object-detection','Xenova/yolos-tiny',{dtype:'q8',device:'wasm'});
   const boxes=await detect(im,{threshold:.35,percentage:true});
   hits=selectObjects(boxes);
  }catch{}
  if(hits.length&&hits[0][1]>.6){
   self.postMessage({id,best:hits.map(r=>r[0]),multi:true,low:false});return
  }
  self.postMessage({id,msg:'Contrastando frutas, ingredientes y platos…'});
  clip??=await lib.pipeline('zero-shot-image-classification','onnx-community/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M-ONNX',{dtype:'q8',device:'wasm'});
  const labels=Object.values(prompts),ids=Object.keys(prompts).map(Number);
  const guesses=await clip(im,labels,{hypothesis_template:'a photo of {}'});
  const ranked=guesses.map(g=>ids[labels.indexOf(g.label)]);
  const best=[...new Set([...hits.map(r=>r[0]),...ranked.filter(i=>i>=0)])].slice(0,4);
  self.postMessage({id,best,low:ranked[0]<0||guesses[0].score<.45||(hits.length>0&&best[0]!==ranked[0])})
 }catch{self.postMessage({id,failed:true})}
}
