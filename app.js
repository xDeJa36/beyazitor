const questions = [
  {tr:"Aklındaki şey gerçek dünyada var mı?",en:"Does it exist in the real world?", key:"real"},
  {tr:"Canlı bir varlık mı?",en:"Is it a living thing?",key:"living"},
  {tr:"Bir insan mı?",en:"Is it a person?",key:"person"},
  {tr:"İnsan yapımı mı?",en:"Is it made by humans?",key:"made"},
  {tr:"Bir yerde bulunabilir mi?",en:"Can it be found in a place?",key:"place"},
  {tr:"Genellikle evde bulunur mu?",en:"Is it commonly found at home?",key:"home"},
  {tr:"Yiyecek veya içecek mi?",en:"Is it food or a drink?",key:"food"},
  {tr:"Bir hayvan mı?",en:"Is it an animal?",key:"animal"},
  {tr:"Ünlü veya tanınmış biri mi?",en:"Is it a famous or well-known person?",key:"famous"},
  {tr:"Hayalî bir karakter mi?",en:"Is it a fictional character?",key:"fictional"},
  {tr:"Doğada kendiliğinden bulunur mu?",en:"Does it occur naturally?",key:"nature"},
  {tr:"Teknolojik bir ürün mü?",en:"Is it a technological product?",key:"tech"}
];
const pool = [
  {tr:"Kedi",en:"Cat",type:"animal",a:{real:"yes",living:"yes",person:"no",made:"no",place:"no",home:"yes",food:"no",animal:"yes",famous:"no",fictional:"no",nature:"yes",tech:"no"}},
  {tr:"İstanbul",en:"Istanbul",type:"place",a:{real:"yes",living:"no",person:"no",made:"no",place:"yes",home:"no",food:"no",animal:"no",famous:"yes",fictional:"no",nature:"no",tech:"no"}},
  {tr:"Telefon",en:"Phone",type:"object",a:{real:"yes",living:"no",person:"no",made:"yes",place:"no",home:"yes",food:"no",animal:"no",famous:"no",fictional:"no",nature:"no",tech:"yes"}},
  {tr:"Pizza",en:"Pizza",type:"food",a:{real:"yes",living:"no",person:"no",made:"yes",place:"no",home:"yes",food:"yes",animal:"no",famous:"no",fictional:"no",nature:"no",tech:"no"}},
  {tr:"Albert Einstein",en:"Albert Einstein",type:"person",a:{real:"yes",living:"no",person:"yes",made:"no",place:"no",home:"no",food:"no",animal:"no",famous:"yes",fictional:"no",nature:"no",tech:"no"}},
  {tr:"Harry Potter",en:"Harry Potter",type:"character",a:{real:"no",living:"no",person:"no",made:"no",place:"no",home:"no",food:"no",animal:"no",famous:"yes",fictional:"yes",nature:"no",tech:"no"}},
  {tr:"Ağaç",en:"Tree",type:"nature",a:{real:"yes",living:"yes",person:"no",made:"no",place:"no",home:"no",food:"no",animal:"no",famous:"no",fictional:"no",nature:"yes",tech:"no"}},
  {tr:"Uçak",en:"Airplane",type:"object",a:{real:"yes",living:"no",person:"no",made:"yes",place:"no",home:"no",food:"no",animal:"no",famous:"no",fictional:"no",nature:"no",tech:"yes"}},
  {tr:"Beyazıt Öztürk",en:"Beyazıt Öztürk",type:"person",a:{real:"yes",living:"yes",person:"yes",made:"no",place:"no",home:"no",food:"no",animal:"no",famous:"yes",fictional:"no",nature:"no",tech:"no"}},
  {tr:"Dünya",en:"Earth",type:"nature",a:{real:"yes",living:"no",person:"no",made:"no",place:"yes",home:"no",food:"no",animal:"no",famous:"yes",fictional:"no",nature:"yes",tech:"no"}}
];
let lang="tr", index=0, answers={}, history=[];
const $=id=>document.getElementById(id);
function show(which){["welcome","question","result"].forEach(x=>$(x).classList.toggle("hidden",x!==which));}
function updateProgress(){ $("progressText").textContent=`${index} / ${questions.length}`; $("progressBar").style.width=`${index/questions.length*100}%`; }
function renderQuestion(){let q=questions[index];$("stageLabel").textContent=lang==="tr"?"SORULAR":"QUESTIONS";$("qNumber").textContent=(lang==="tr"?"SORU ":"QUESTION ")+(index+1);$("qText").textContent=q[lang];updateProgress();show("question");$("backBtn").style.visibility=index===0?"hidden":"visible";}
function answer(value){let q=questions[index];history.push({key:q.key,value});answers[q.key]=value;index++;if(index>=questions.length)finish();else renderQuestion();}
function finish(){
  const scored=pool.map(item=>{let score=0,total=0;for(const [k,v] of Object.entries(answers)){const a=item.a[k];if(!a||v==="unknown"||v==="maybe")continue;total++;if(a===v)score+=1;}return {...item,score:total?score/total:0};}).sort((a,b)=>b.score-a.score);
  const best=scored[0];$("stageLabel").textContent=lang==="tr"?"TAHMİN ZAMANI":"TIME TO GUESS";$("progressText").textContent=`${questions.length} / ${questions.length}`;$("progressBar").style.width="100%";
  $("guessTitle").textContent=lang==="tr"?`Aklındaki şey ${best.tr} mi?`:`Is it ${best.en}?`;
  $("guessDescription").textContent=lang==="tr"?"Bu tahmin, verdiğin cevaplara göre örnek havuzumdaki en yakın eşleşme.":"This is the closest match in my starter sample based on your answers.";
  $("feedbackMsg").textContent="";show("result");
}
function reset(){index=0;answers={};history=[];updateProgress();show("welcome");$("stageLabel").textContent=lang==="tr"?"HAZIR MISIN?":"READY?";}
$("startBtn").addEventListener("click",renderQuestion);
document.querySelectorAll(".answer").forEach(b=>b.addEventListener("click",()=>answer(b.dataset.answer)));
$("backBtn").addEventListener("click",()=>{if(index>0){index--;const prev=history.pop();delete answers[prev.key];renderQuestion();}});
$("correctBtn").addEventListener("click",()=>{$("feedbackMsg").textContent=lang==="tr"?"Harika! Bu tur tamamlandı.":"Great! This round is complete.";setTimeout(reset,1100);});
$("wrongBtn").addEventListener("click",()=>{$("feedbackMsg").textContent=lang==="tr"?"Teşekkürler! Bu örnek sürümde düzeltmeler henüz çevrim içi kaydedilmiyor.":"Thanks! This demo does not save corrections online yet.";});
$("langBtn").addEventListener("click",()=>{lang=lang==="tr"?"en":"tr";$("langBtn").textContent=lang==="tr"?"TR / EN":"EN / TR";if(!$("question").classList.contains("hidden"))renderQuestion();else if(!$("result").classList.contains("hidden"))finish();else{$("stageLabel").textContent=lang==="tr"?"HAZIR MISIN?":"READY?";$("startBtn").innerHTML=lang==="tr"?'Oyunu başlat <span>→</span>':'Start game <span>→</span>';$("welcome").querySelector("h2").textContent=lang==="tr"?"Bir şey düşün!":"Think of something!";$("welcome").querySelector("p").textContent=lang==="tr"?"Aklından bir kişi, nesne, hayvan, yer veya karakter tut. Söyleme; sadece soruları cevapla.":"Think of a person, object, animal, place or character. Keep it secret and answer the questions."; }});
