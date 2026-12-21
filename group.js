"use strict";
/* ============ Топтун жөндөөлөрү: тиркеме да, отчёт да ушуну колдонот ============ */
var OUT="Сырттан"; // үйдө жашабагандар
var HOUSES=["ХБК","Анар","Айтиев","Мэрия","Таатан","Салкын тор 1","Салкын тор 2","Исанов 47"];
// Таблицада азырынча жообу жок болсо да тизмеде көрүнсүн (аты, үйү)
var ROSTER=[["Нуржигит","Салкын тор 2"],["Абубакр","Сырттан"],["Бек","Таатан"]];
// Бир эле адамдын ар башка жазылган аттары → бир ат (сол жак — ката жазылганы)
var ALIAS={
  "Асылбеу|Анар":"Асылбек|Анар",
  "Зиядинов Усог|Мэрия":"Зиядинов Усон|Мэрия",
  "Кошмурат|ХБК":"Кошмурат Турдубеков|ХБК",
  "Бекболсун|Мэрия":"Бекболсун|Анар", // Мэриядан Анарга көчтү
};
var houseOrder=hs=>[...hs.filter(h=>h!==OUT),OUT];
var houseBtn=h=>h===OUT?"🚶 Үйдө жашабайм":h;
var canon=id=>ALIAS[id]||id;
// Топтон чыккандар: таблицадагы жооптору сакталат, бирок тизмеде/отчётто көрүнбөйт
var HIDE={"Абдумомун|Таатан":1,"Искак|Таатан":1};
var hidden=id=>!!HIDE[canon(id)];

/* ---- Никнейм менен кирүү (тизме көрүнбөйт) ---- */
var TR={"а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"yo","ж":"j","з":"z","и":"i","й":"y","к":"k","л":"l","м":"m","н":"n","ң":"ng","о":"o","ө":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ү":"u","ф":"f","х":"h","ц":"c","ч":"ch","ш":"sh","щ":"sch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya"};
var slug=function(s){return String(s||"").toLocaleLowerCase("ru").replace(/[а-яёөүң]/g,function(c){return TR[c]!==undefined?TR[c]:c}).replace(/[^a-z0-9]+/g,"")};
// ат боюнча никнейм; бирдей ат бир нече кишиде болсо — үйдүн биринчи сөзү кошулат
var nickOf=function(p,all){
  var b=slug(p.name),vis=(all||[]).filter(function(x){return !hidden(x.id)});
  var dup=vis.filter(function(x){return x.id!==p.id&&slug(x.name)===b}).length>0;
  return dup?b+"-"+slug(String(p.house||"").split(/\s+/)[0]):b;
};
// киргизилген сапка дал келген адам(дар): алгач никнейм, анан жөн эле аты
var findByNick=function(q,all){
  var s=slug(q);if(!s)return [];
  var vis=(all||[]).filter(function(x){return !hidden(x.id)});
  var hit=vis.filter(function(p){return slug(nickOf(p,vis))===s});
  if(!hit.length)hit=vis.filter(function(p){return slug(p.name)===s});
  if(!hit.length)hit=vis.filter(function(p){return slug(p.name).indexOf(s)===0});
  return hit;
};
