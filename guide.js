const names=[...new Set(plan.flatMap(p=>p[1]).map(e=>e.split(/ \d/)[0]))]
const hints=[
'Apoya todo el pie y coloca la barra en la espalda alta.|Flexiona cadera y rodillas siguiendo la dirección de los pies.',
'Mantén la pelvis apoyada en el respaldo.|Empuja la plataforma sin bloquear las rodillas.',
'Alinea la rodilla con el eje de la máquina.|Extiende la pierna sin despegar la cadera.',
'Separa los pies como si caminaras sobre dos raíles.|Baja la rodilla trasera y empuja con el pie delantero.',
'Apoya el antepié y baja el talón con control.|Sube de puntillas y mantén un segundo.',
'Apoya la espalda en el banco inclinado.|Eleva las mancuernas sobre el pecho sin chocar.',
'Apoya los pies y baja la barra al pecho con control.|Empuja hacia arriba y ligeramente hacia los hombros.',
'Abre los brazos con los codos algo flexionados.|Junta las manos delante del pecho en arco.',
'Sujeta las mancuernas a los lados.|Eleva los brazos hasta la altura de los hombros sin encogerlos.',
'Sostén la barra delante de los hombros.|Empuja sobre la cabeza sin arquear la espalda.',
'Sujeta la barra con los brazos largos.|Dirige los codos hacia abajo y acerca la barra al pecho.',
'Apoya el pecho en un banco inclinado.|Lleva los codos hacia atrás sin levantar el torso.',
'Siéntate erguido y extiende los brazos.|Acerca el agarre al abdomen sin balancearte.',
'Inclina el torso y deja los brazos colgando.|Abre en cruz con los codos suaves. Vista desde atrás.',
'Palmas hacia delante y codos junto al cuerpo.|Flexiona los codos sin adelantar los hombros.',
'Mantén los pulgares hacia arriba.|Sube con agarre neutro sin impulso.',
'Apoya el antebrazo con la palma hacia arriba.|Flexiona solo la muñeca. Vista de detalle.',
'Apoya el antebrazo con la palma hacia abajo.|Eleva el dorso de la mano sin mover el codo.',
'Empieza de pie con las rodillas ligeramente flexionadas.|Lleva la cadera atrás y desliza la barra cerca de las piernas.',
'Ajusta el rodillo por encima de los talones.|Acerca los talones a los glúteos sin levantar la pelvis.',
'Apoya la espalda alta en el banco y planta los pies.|Eleva la pelvis hasta alinear hombros, cadera y rodillas.',
'Apoya el empeine trasero en un banco estable.|Desciende con el peso sobre el pie delantero.',
'Coloca la almohadilla sobre los muslos.|Empuja con el antepié y eleva los talones.',
'Coloca las asas a la altura del pecho.|Empuja al frente manteniendo la espalda apoyada.',
'Fija los codos junto al torso.|Extiende los codos y controla el retorno.',
'Sujeta la barra con las palmas hacia abajo.|Eleva la barra sin doblar las muñecas.',
'De rodillas, sujeta la cuerda junto a la cabeza.|Acerca las costillas a la pelvis sin tirar con los brazos.',
'Cuélgate con los hombros activos.|Eleva las piernas sin impulso. Flexiona las rodillas si lo necesitas.',
'Mira al frente y mantén un paso cómodo.|Alterna los brazos y las piernas sin agarrarte a la cinta.'
]
function diagram(i,b){
let out='',lime='#caff54',ink='#e7e9e9',grey='#697075',dark='#34393b'
function line(p,c=grey,w=4){out+='<polyline points="'+p+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'}
function dot(x,y,r,c=ink){out+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
function load(x,y,r=6){dot(x,y,r,lime);dot(x,y,r*.4,dark)}
function man(p,weight=0,back=[],other=[]){
let [x,y,a,d,h,k,j,l,f,g,e,t,u,v]=p
if(back.length)line([h,k,...back],grey,9)
if(other.length)line([a,d,...other],grey,8)
line([h,k,j,l,f,g],ink,11);line([f,g,f+11,g+3],ink,6)
line([h,k,a,d],ink,18);line([a,d,x,y],ink,7);dot(x,y,10)
line([a,d,e,t,u,v],dark,12);line([a,d,e,t,u,v],lime,8);dot(e,t,3,dark)
if(weight)load(u,v,weight)
}
let stand=[99,41,98,61,97,109,99,145,98,180],sit=[75,55,75,76,75,119,114,119,115,157]
function bench(){line([57,130,103,130,103,165,57,165,57,130],grey,7)}
line([18,188,182,188],dark,2)
if([7,8,10,13].includes(i)){
line([100,63,100,112],ink,26);dot(100,38,12)
for(let m of [-1,1]){
let X=x=>100+m*x
line([X(7),112,X(14),148,X(19),181],ink,12)
let [e,t,u,v]=i===10?(b?[40,78,50,56]:[31,38,47,14]):i===7?(b?[24,78,4,70]:[47,72,76,59]):b?[48,62,76,66]:[24,90,32,118]
line([100,62,X(18),62],ink,14);line([X(18),62,X(e),t,X(u),v],lime,8)
if(i===7)line([X(92),40,X(u),v],grey,2)
if(i===10){line([42,v,158,v],lime);line([100,0,100,v],grey,2)}
else load(X(u),v)
}
}else switch(i){
case 0:man(b?[106,80,95,98,66,133,109,136,97,180,90,119,107,99]:[...stand,84,86,109,63]);load(b?95:98,b?98:61,15);break
case 1:line([26,78,69,143,98,143],grey,9);line([67,162,183,46]);man([29,72,42,90,72,132,...(b?[107,99,141,66]:[73,85,109,101]),43,118,62,134]);line(b?[121,39,166,84]:[89,74,134,119],lime,9);break
case 2:case 22:bench();man([...sit.slice(0,8),...(i===2&&b?[155,119]:[115,b?148:157]),65,101,64,126]);if(i===2)load(b?150:115,b?119:151,9);else{line([93,109,119,109],lime,10);line([110,167,140,167],grey,7);line([115,b?148:157,129,161],lime,6)}break
case 3:case 21:man(b?[97,76,91,96,83,137,123,141,122,180,97,123,98,151]:[98,50,93,70,89,113,113,144,122,180,98,99,98,126],8,b?[59,170,26,i===21?140:180]:[54,137,26,i===21?140:180]);if(i===21)line([15,150,43,150,43,180],grey,7);break
case 4:man(stand.map((x,j)=>x-(b&&j%2?10:0)).concat([88,b?75:85,108,b?51:61]));line([98,b?170:180,111,182],lime,6);line([108,187,145,187]);break
case 5:case 6:{let y=i===5?91:126;line([21,y-4,109,137,136,137],grey,9);man([23,y-8,43,y,106,126,150,129,148,180,...(b?[45,y-31,46,y-62]:[72,y+14,72,y-17])],i===6?15:9);break}
case 9:man([...stand,...(b?[101,35,102,9]:[122,83,119,53])],9);break
case 11:line([39,161,131,84],grey,10);man([135,51,119,71,77,107,59,142,36,178,...(b?[86,71,104,97]:[119,103,119,135])],9);break
case 12:line([184,110,b?102:135,b?115:99]);man([74,51,74,73,74,126,119,135,163,151,...(b?[58,102,102,115]:[104,87,135,99])]);break
case 14:case 15:case 25:man([...stand,102,91,...(b?[122,67]:[111,122])],i===25?12:8);if(i===15)line(b?[122,56,122,78]:[111,111,111,133],dark,4);break
case 16:case 17:line([20,123,117,123],grey,12);line([32,54,46,105,117,105],ink,19);line([117,105,152,b?83:125],lime,14);load(152,b?83:125,12);break
case 18:man(b?[148,82,128,88,67,108,102,142,96,180,124,119,120,150]:[...stand,111,89,116,118],15);break
case 19:line([24,127,137,127],grey,10);man([19,92,39,107,92,114,133,114,...(b?[144,72]:[175,114]),31,136,49,149]);load(b?144:168,b?77:114,10);break
case 20:line([15,144,59,144,59,181],grey,9);man([25,114,45,129,94,b?129:158,142,130,143,180,63,146,94,b?129:158],15);break
case 23:bench();line([61,65,61,130],grey,9);man([...sit,...(b?[106,76,137,76]:[69,105,101,82])],6);break
case 24:line([157,10,b?121:136,b?121:84]);man([...stand,107,91,...(b?[121,121]:[136,84])]);break
case 26:line([165,10,b?139:110,b?117:69]);man(b?[134,117,114,110,79,128,99,177,49,178,129,145,139,117]:[106,67,94,83,79,128,99,177,49,178,124,94,110,69]);break
case 27:line([49,9,147,9]);man([102,39,93,57,92,101,...(b?[132,101,174,101]:[92,140,92,180]),83,32,94,9]);break
case 28:line([19,187,177,187,167,73,144,73]);man([...stand.slice(0,6),...(b?[123,139,139,176,77,85,61,110]:[87,146,61,176,116,84,141,76])],0,b?[87,146,61,176]:[123,139,139,176]);break
}
return '<svg viewBox="0 0 200 200" aria-hidden="true">'+out+'</svg>'
}
