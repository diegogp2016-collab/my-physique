// Food-101 in torchvision class order. Approximate recipe profiles, not measured nutrition.
// Columns: suggested portion (g), then kcal, protein, carbohydrate, fat per 100 g.
const foodTable=`Tarta de manzana|125 237 2 34 11
Costillas de cerdo|180 310 23 5 22
Baklava|60 430 6 48 24
Carpaccio de ternera|120 160 21 1 8
Tartar de ternera|160 190 20 2 11
Ensalada de remolacha|180 95 3 10 5
Buñuelos|80 360 6 45 17
Bibimbap|400 145 6 20 4.5
Pudin de pan|140 190 5 29 6
Burrito de desayuno|250 220 10 22 10
Bruschetta|100 195 5 27 7
Ensalada César|240 160 9 8 10
Cannoli|90 340 7 37 18
Ensalada caprese|200 148 8 4 11
Tarta de zanahoria|110 400 5 51 20
Ceviche|200 95 14 5 2
Tabla de quesos|90 360 23 2 29
Tarta de queso|125 320 6 26 22
Pollo al curry|250 155 13 6 9
Quesadilla de pollo|180 260 14 23 12
Alitas de pollo|180 255 24 4 16
Tarta de chocolate|110 370 5 51 16
Mousse de chocolate|120 225 4 23 13
Churros|100 380 6 44 20
Sopa de almejas|300 85 4 9 4
Sándwich club|250 240 13 22 11
Croquetas de cangrejo|140 215 15 13 11
Crème brûlée|120 260 5 24 16
Croque madame|240 245 13 19 13
Cupcake|80 385 4 54 17
Huevos rellenos|100 200 11 2 16
Dónut|75 410 6 47 22
Empanadillas al vapor|180 185 8 25 6
Edamame pelado|100 121 12 9 5
Huevos benedictinos|230 235 12 14 15
Caracoles con mantequilla|100 205 14 3 15
Falafel|120 333 13 32 18
Solomillo de ternera|180 220 27 0 12
Pescado rebozado con patatas|350 235 11 23 11
Foie gras|60 460 11 4 45
Patatas fritas|150 312 3.4 41 15
Sopa de cebolla|280 90 4 8 5
Tostadas francesas|160 230 8 25 11
Calamares fritos|160 220 15 16 11
Arroz frito|250 170 5 25 5.5
Yogur helado|150 130 4 23 2.5
Pan de ajo|80 350 8 44 16
Gnocchi|220 160 4 32 2
Ensalada griega|230 105 4 5 8
Sándwich de queso|160 300 12 29 15
Salmón a la plancha|170 206 22 0 12
Guacamole|80 155 2 8 13
Gyozas|150 195 8 24 7
Hamburguesa con pan|230 255 13 24 12
Sopa agripicante|300 43 3 4 1.5
Perrito caliente|150 285 10 23 17
Huevos rancheros|250 170 8 16 8
Hummus|70 170 8 14 10
Helado|120 207 3.5 24 11
Lasaña|300 160 10 15 7
Bisque de langosta|250 100 5 7 6
Bocadillo de langosta|190 210 12 18 10
Macarrones con queso|250 175 7 21 7
Macarons|40 420 7 60 17
Sopa de miso|220 35 3 4 1
Mejillones sin concha|130 172 24 7 4.5
Nachos con queso|180 300 8 32 16
Tortilla francesa|120 155 11 1 12
Aros de cebolla|120 330 4 40 17
Ostras sin concha|100 80 9 5 3
Pad thai|320 185 8 24 6
Paella|300 155 7 20 5
Tortitas|160 225 6 29 10
Panna cotta|120 245 4 19 17
Pato pekinés|160 300 19 3 24
Sopa pho|450 75 5 9 2
Pizza|220 265 11 33 10
Chuleta de cerdo|180 230 27 0 13
Poutine|280 230 7 24 12
Costillar de ternera asado|180 290 24 0 21
Bocadillo de cerdo desmenuzado|230 235 14 20 11
Ramen|450 100 5 12 3.5
Raviolis|240 175 8 24 5
Tarta red velvet|110 370 4 49 17
Risotto|250 160 5 23 5.5
Samosa|100 260 5 32 12
Sashimi|150 150 22 0 7
Vieiras|150 111 21 5 1
Ensalada de algas wakame|100 95 2 12 4.5
Gambas con sémola|250 135 9 12 6
Espaguetis boloñesa|300 155 8 20 5
Espaguetis carbonara|300 205 9 23 9
Rollitos primavera|120 225 5 28 10
Filete de ternera|180 240 27 0 15
Tarta de fresa|120 275 4 36 13
Sushi|200 150 6 25 3
Tacos|200 210 10 21 10
Takoyaki|160 175 7 22 6
Tiramisú|120 295 5 28 18
Tartar de atún|150 150 20 4 6
Gofres|120 290 8 33 14
Pollo a la plancha|160 165 31 0 3.6
Arroz blanco cocido|180 130 2.7 28 0.3
Pechuga de pavo cocinada|150 135 29 0 1.6
Avena en copos secos|60 379 13 68 6.5
Pan integral|60 250 12 43 4
Pan blanco|60 265 9 49 3.2
Leche semidesnatada|250 46 3.3 4.8 1.6
Plátano pelado|120 89 1.1 23 0.3
Manzana|160 52 0.3 14 0.2
Fresas|150 32 0.7 8 0.3
Aguacate|80 160 2 8.5 15
Huevo cocido sin cáscara|50 155 13 1.1 11
Claras de huevo|150 52 11 0.7 0.2
Pasta cocida|200 158 5.8 31 0.9
Patata cocida|250 87 1.9 20 0.1
Brócoli cocido|150 35 2.4 7 0.4
Ensalada de verduras sin aliño|150 22 1 4 0.2
Atún al natural escurrido|80 116 26 0 1
Merluza cocida|180 95 20 0 1.7
Yogur griego natural 0 %|170 59 10 3.6 0.4
Yogur natural entero|125 61 3.5 4.7 3.3
Queso fresco batido 0 %|200 48 8 4 0
Aceite de oliva|10 884 0 0 100
Almendras|30 579 21 22 50
Nueces|30 654 15 14 65
Crema de cacahuete|20 588 25 20 50
Lentejas cocidas|180 116 9 20 0.4
Garbanzos cocidos|180 164 9 27 2.6
Tofu firme|150 144 17 3 9
Quinoa cocida|160 120 4.4 21 1.9
Arroz integral cocido|180 123 2.7 26 1
Tomate|120 18 0.9 4 0.2
Mayonesa|15 680 1 0.6 75
Salsa de tomate|60 60 1.5 8 2.5
Miel|15 304 0.3 82 0
Proteína de suero en polvo|30 400 77 9 6
Tortilla de patatas|180 180 6 16 10
Boniato asado|200 90 2 21 0.2
Pechuga de pollo cruda|150 120 22.5 0 2.6
Arroz blanco seco|80 365 7 80 0.7
Pasta seca|90 370 13 75 1.5`.split('\n').map(line=>{const [name,n]=line.split('|');const [grams,kcal,protein,carbs,fat]=n.split(' ').map(Number);return {name,grams,kcal,protein,carbs,fat}})
// Append only. Saved recipes use stable indices.
for(const row of `Naranja pelada|150 47 0.9 12 0.1
Pera|170 57 0.4 15 0.1
Kiwi pelado|80 61 1.1 15 0.5
Uvas|100 69 0.7 18 0.2
Arándanos|100 57 0.7 14 0.3
Frambuesas|100 52 1.2 12 0.7
Sandía|200 30 0.6 8 0.2
Melón|200 34 0.8 8 0.2
Melocotón|150 39 0.9 10 0.3
Piña|150 50 0.5 13 0.1
Mango|165 60 0.8 15 0.4
Mandarina|90 53 0.8 13 0.3
Cerezas|100 63 1.1 16 0.2
Limón|60 29 1.1 9 0.3
Zanahoria|80 41 0.9 10 0.2
Pepino|150 15 0.7 3.6 0.1
Pimiento rojo|100 31 1 6 0.3
Espinacas|100 23 2.9 3.6 0.4
Lechuga|80 15 1.4 2.9 0.2
Champiñones|120 22 3.1 3.3 0.3
Calabacín|180 17 1.2 3.1 0.3
Cebolla|80 40 1.1 9 0.1
Maíz dulce|90 96 3.4 21 1.5
Guisantes cocidos|120 84 5.4 16 0.2
Huevos revueltos|120 149 10 1.6 11
Huevo frito|55 196 14 0.8 15
Jamón serrano|40 241 31 0.5 13
Jamón cocido|50 110 18 2 3
Queso curado|35 410 25 1 34
Mozzarella|60 280 22 3 21
Leche entera|250 61 3.2 4.8 3.3
Bebida de soja sin azúcar|250 33 3.3 0.7 1.8
Café solo|60 2 0.1 0 0
Café con leche sin azúcar|180 32 1.9 3.1 1.3
Zumo de naranja|200 45 0.7 10 0.2
Granola|45 450 10 64 17
Cereales de maíz|35 357 7 84 0.4
Tostada de pan|35 280 9 53 4
Tortitas de arroz|8 387 8 82 3
Sándwich de jamón y queso|150 245 13 25 10
Chocolate negro|20 600 8 46 43
Galletas|30 470 7 69 19
Croissant|65 406 8 46 21
Pistachos pelados|30 562 20 28 45
Dátiles|20 282 2.5 75 0.4
Semillas de chía|15 486 17 42 31
Mantequilla|10 717 0.9 0.1 81
Azúcar|5 400 0 100 0
Gambas cocidas|120 99 24 0.2 0.3
Tortilla de trigo|60 310 8 52 8
Ternera picada cocinada|150 250 26 0 16
Pechuga de pollo asada|160 165 31 0 3.6
Porridge de avena con agua|250 71 2.5 12 1.5
Gazpacho|250 45 1 4 2.8
Yogur skyr natural|150 63 11 4 0.2
Queso cottage|150 98 11 3.4 4.3
Tostada de aguacate|120 210 6 24 10
Pan de molde|30 265 9 49 3
Pavo en lonchas|60 100 18 3 2
Pasta con tomate|250 145 5 26 2.5
Sardinas en aceite escurridas|90 208 25 0 11
Leche desnatada|250 34 3.4 5 0.1
Cuscús cocido|180 112 3.8 23 0.2
Tortitas de avena|150 190 9 25 6
Agua|250 0 0 0 0`.split('\n')){
 const [name,n]=row.split('|'),[grams,kcal,protein,carbs,fat]=n.split(' ').map(Number);
 foodTable.push({name,grams,kcal,protein,carbs,fat})
}
