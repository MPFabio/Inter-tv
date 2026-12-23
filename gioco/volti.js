'use strict';
/** Les têtes des joueurs. pelle 0 à 3 (claire à foncée), tinta des cheveux, stile : 0 long en pointes, 1 pointes, 2 frange, 3 long, 4 court, 5 rasé, 6 boucles, 7 houppe, 8 chauve, 9 court ébouriffé. */
const VOLTI={
 'A.Bastoni':{pelle:0,tinta:'castano',stile:9},'Y.Bisseck':{pelle:3,tinta:'nero',stile:5},'N.Barella':{pelle:0,tinta:'castano',stile:4,barba:1},'P.Sucic':{pelle:0,tinta:'chiaro',stile:9},'L.Martínez':{pelle:1,tinta:'nero',stile:4,barba:1},'P.Esposito':{pelle:0,tinta:'moro',stile:7},Inter:{pelle:0,tinta:'moro',stile:4,barba:1},
 'O.Provstgaard':{pelle:0,tinta:'biondo',stile:9},'D.Doekhi':{pelle:2,tinta:'nero',stile:6,barba:1},'K.Taylor':{pelle:1,tinta:'castano',stile:9},'D.Frattesi':{pelle:0,tinta:'moro',stile:4,barba:1},'G.Isaksen':{pelle:0,tinta:'biondo',stile:2},'A.Pinamonti':{pelle:0,tinta:'castano',stile:7},Lazio:{pelle:1,tinta:'nero',stile:9,barba:1},
 'S.Pavlovic':{pelle:0,tinta:'castano',stile:4},'M.Gila':{pelle:1,tinta:'moro',stile:9},'A.Cissè':{pelle:3,tinta:'nero',stile:6},'C.Pulisic':{pelle:0,tinta:'castano',stile:9},'D.Moreira':{pelle:2,tinta:'nero',stile:6},'G.Ramos':{pelle:1,tinta:'moro',stile:7},Milan:{pelle:3,tinta:'nero',stile:8,barba:1}};
/** Une tête au hasard pour les adversaires. */
const volto=()=>{const q=l=>l[Math.floor(Math.random()*l.length)],pelle=q([0,0,0,1,1,2,3,3]);return{pelle,tinta:pelle>1?'nero':q(['nero','moro','moro','castano','castano','chiaro','biondo','rosso']),stile:pelle>1?q([5,5,6,6,4,8]):q([1,2,3,4,4,5,7,9,9]),barba:Math.random()<.3?1:0}};
