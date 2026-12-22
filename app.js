const $=id=>document.getElementById(id);
let lang="tr",qIndex=0,answers={},history=[],audioCtx=null,musicTimer=null,musicOn=false;
const questions=[
 {key:"real",tr:"Aklındaki şey gerçek dünyada var mı?",en:"Does it exist in the real world?"},
 {key:"living",tr:"Canlı bir varlık mı?",en:"Is it a living thing?"},
 {key:"human",tr:"Bir insan mı?",en:"Is it a person?"},
 {key:"made",tr:"İnsanlar tarafından mı yapıldı?",en:"Was it made by humans?"},
 {key:"animal",tr:"Bir hayvan mı?",en:"Is it an animal?"},
 {key:"plant",tr:"Bir bitki mi?",en:"Is it a plant?"},
 {key:"place",tr:"Bir yer veya coğrafi bölge mi?",en:"Is it a place or geographical area?"},
 {key:"food",tr:"Yiyecek veya içecek mi?",en:"Is it food or a drink?"},
 {key:"fictional",tr:"Hayalî bir karakter veya kurgu eseri mi?",en:"Is it a fictional character or work?"},
 {key:"famous",tr:"Çok tanınan veya ünlü mü?",en:"Is it widely known or famous?"},
 {key:"tech",tr:"Teknolojik bir ürün mü?",en:"Is it a technological product?"},
 {key:"home",tr:"Evlerde sıkça bulunur mu?",en:"Is it commonly found in homes?"},
 {key:"natural",tr:"Doğada kendiliğinden oluşur mu?",en:"Does it occur naturally?"},
 {key:"object",tr:"Dokunabileceğin fiziksel bir nesne mi?",en:"Is it a physical object you can touch?"},
 {key:"art",tr:"Sanat, müzik veya eğlenceyle ilgili mi?",en:"Is it related to art, music or entertainment?"},
 {key:"science",tr:"Bilimsel bir kavram veya keşif mi?",en:"Is it a scientific concept or discovery?"},
 {key:"country",tr:"Bir ülke mi?",en:"Is it a country?"},
 {key:"alive",tr:"Günümüzde yaşıyor mu?",en:"Is it alive today?"}
];
const pool=[
 ["Kedi","Cat",{real:"yes",living:"yes",animal:"yes",natural:"yes",object:"no",home:"yes"}],
 ["Köpek","Dog",{real:"yes",living:"yes",animal:"yes",natural:"yes",object:"no",home:"yes"}],
 ["İstanbul","Istanbul",{real:"yes",place:"yes",country:"no",famous:"yes"}],
 ["Türkiye","Türkiye",{real:"yes",place:"yes",country:"yes",famous:"yes"}],
 ["Telefon","Phone",{real:"yes",made:"yes",tech:"yes",object:"yes",home:"yes"}],
 ["Bilgisayar","Computer",{real:"yes",made:"yes",tech:"yes",object:"yes",home:"yes"}],
 ["Pizza","Pizza",{real:"yes",made:"yes",food:"yes",object:"yes"}],
 ["Elma","Apple",{real:"yes",living:"no",food:"yes",natural:"yes",plant:"no"}],
 ["Ağaç","Tree",{real:"yes",living:"yes",plant:"yes",natural:"yes"}],
 ["Albert Einstein","Albert Einstein",{real:"yes",human:"yes",famous:"yes",alive:"no"}],
 ["Beyazıt Öztürk","Beyazıt Öztürk",{real:"yes",human:"yes",famous:"yes",alive:"yes"}],
 ["Harry Potter","Harry Potter",{real:"no",fictional:"yes",famous:"yes",human:"no"}],
 ["Dünya","Earth",{real:"yes",place:"yes",natural:"yes",science:"yes"}],
 ["Ay","Moon",{real:"yes",place:"yes",natural:"yes",science:"yes"}],
 ["Uçak","Airplane",{real:"yes",made:"yes",tech:"yes",object:"yes"}],
 ["Gitar","Guitar",{real:"yes",made:"yes",object:"yes",art:"yes"}],
 ["Futbol","Football",{real:"yes",art:"yes",object:"no"}],
 ["Mona Lisa","Mona Lisa",{real:"yes",made:"yes",art:"yes",famous:"yes"}],
 ["Fotosentez","Photosynthesis",{real:"yes",science:"yes",natural:"yes",object:"no"}],
 ["Aslan","Lion",{real:"yes",living:"yes",animal:"yes",natural:"yes"}],
 ["Jüpiter","Jupiter",{real:"yes",place:"yes",natural:"yes",science:"yes"}],
 ["Çikolata","Chocolate",{real:"yes",made:"yes",food:"yes",home:"yes"}]
];
function show(which){["welcome","question","result"].forEach(id=>$(id).classList.toggle("hide",id!==which));}
function progress(){ $("stepCount").textContent=`${qIndex} / ${questions.length}`;$("meterFill").style.width=(qIndex/questions.length*100)+"%";}
function renderQ(){const q=questions[qIndex];$("qtag").textContent=(lang==="tr"?"SORU ":"QUESTION ")+(qIndex+1);$("qText").textContent=q[lang];$("stepLabel").textContent=lang==="tr"?"SORULAR":"QUESTIONS";$("backBtn").style.visibility=qIndex?"visible":"hidden";progress();show("question");}
function begin(){qIndex=0;answers={};history=[];renderQ();}
function choose(value){const q=questions[qIndex];history.push({key:q.key,value});answers[q.key]=value;qIndex++;if(qIndex===questions.length)guess();else renderQ();}
function guess(){let ranked=pool.map(([tr,en,a])=>{let score=0,n=0;for(const [k,v] of Object.entries(answers)){if(!a[k]||v==="unknown"||v==="maybe")continue;n++;score+=a[k]===v?1:0;}return {tr,en,score:n?score/n:0};}).sort((a,b)=>b.score-a.score);let best=ranked[0];$("guessTitle").textContent=lang==="tr"?`Aklındaki şey ${best.tr} mi?`:`Is it ${best.en}?`;$("guessDesc").textContent=lang==="tr"?"Bu tahmin, cevaplarına göre örnek havuzumdaki en yakın eşleşme. Henüz kesin bildiğim anlamına gelmez.":"This is the closest match in the starter pool, not a guaranteed answer.";$("stepLabel").textContent=lang==="tr"?"TAHMİN ZAMANI":"MY GUESS";$("stepCount").textContent=`${questions.length} / ${questions.length}`;$("meterFill").style.width="100%";show("result");}
$("startBtn").onclick=begin;
document.querySelectorAll(".answer").forEach(b=>b.onclick=()=>choose(b.dataset.answer));
$("backBtn").onclick=()=>{if(qIndex){qIndex--;let prev=history.pop();delete answers[prev.key];renderQ();}};
$("correctBtn").onclick=()=>{$("feedback").textContent=lang==="tr"?"Harika! Bu tur tamamlandı.":"Great! Round completed.";setTimeout(()=>{show("welcome");qIndex=0;answers={};history=[];progress();},1000);};
$("wrongBtn").onclick=()=>{$("feedback").textContent=lang==="tr"?"Teşekkürler! Bu sürümde düzeltme henüz sunucuya kaydedilmiyor.":"Thanks! Corrections are not saved to a server in this version.";};

// Wikimedia search: public MediaWiki REST endpoints, browser-side requests.
async function searchWiki(term){
 const status=$("wikiStatus"),results=$("wikiResults");status.textContent=lang==="tr"?"Wikipedia'da aranıyor…":"Searching Wikipedia…";results.innerHTML="";
 const langs=lang==="tr"?["tr","en"]:["en","tr"];
 try{
  let found=[];
  for(const l of langs){
   const url=`https://${l}.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(term)}&limit=4`;
   const r=await fetch(url,{headers:{"Accept":"application/json"}});
   if(!r.ok)continue;const data=await r.json();
   for(const page of (data.pages||[])){if(!found.some(x=>x.key===page.key+"-"+l))found.push({...page,wikiLang:l,key:page.key+"-"+l});}
   if(found.length>=4)break;
  }
  if(!found.length){status.textContent=lang==="tr"?"Sonuç bulunamadı. Başka bir kelime deneyebilirsin.":"No results. Try another search term.";return;}
  status.textContent=(lang==="tr"?"Bulunan maddeler: ":"Articles found: ")+found.length;
  for(const p of found){
   const article=`https://${p.wikiLang}.wikipedia.org/wiki/${encodeURIComponent(p.key.replace(/-/g,"_"))}`;
   const card=document.createElement("article");card.className="wiki-item";
   if(p.thumbnail?.url){const im=document.createElement("img");im.src=p.thumbnail.url;im.alt="";im.loading="lazy";card.appendChild(im);}
   const body=document.createElement("div"),h=document.createElement("h3"),desc=document.createElement("p"),a=document.createElement("a");
   h.textContent=p.title;desc.textContent=p.description||p.excerpt||"";a.href=article;a.target="_blank";a.rel="noopener noreferrer";a.textContent=lang==="tr"?"Wikipedia'da oku ↗":"Read on Wikipedia ↗";
   body.append(h,desc,a);card.appendChild(body);results.appendChild(card);
  }
 }catch(e){status.textContent=lang==="tr"?"Wikipedia'ya şu anda bağlanamadım. Biraz sonra tekrar dene.":"Could not connect to Wikipedia right now. Please try again.";}
}
$("wikiForm").addEventListener("submit",e=>{e.preventDefault();const term=$("wikiInput").value.trim();if(term)searchWiki(term);});

// Original soft ambient loop made with Web Audio API. No borrowed song or recording.
function startMusic(){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 audioCtx=audioCtx||new AC();if(audioCtx.state==="suspended")audioCtx.resume();
 const notes=[220,261.63,329.63,392,329.63,293.66,261.63,196];
 let i=0;
 const play=()=>{if(!musicOn||!audioCtx)return;const now=audioCtx.currentTime;const freq=notes[i%notes.length];
  const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();
  osc.type="sine";osc.frequency.value=freq;filter.type="lowpass";filter.frequency.value=950;
  gain.gain.setValueAtTime(0.0001,now);gain.gain.exponentialRampToValueAtTime(0.045,now+.16);gain.gain.exponentialRampToValueAtTime(0.0001,now+1.8);
  osc.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);osc.start(now);osc.stop(now+1.9);i++;
 };
 play();musicTimer=setInterval(play,850);
}
$("musicBtn").onclick=()=>{musicOn=!musicOn;if(musicOn){startMusic();$("musicIcon").textContent="♫";$("musicLabel").textContent=lang==="tr"?"Müziği kapat":"Turn music off";}else{clearInterval(musicTimer);musicTimer=null;$("musicLabel").textContent=lang==="tr"?"Müziği aç":"Turn music on";$("musicIcon").textContent="♪";}};
$("langBtn").onclick=()=>{
 lang=lang==="tr"?"en":"tr";
 const tr=lang==="tr";
 $("langBtn").textContent=tr?"TR / EN":"EN / TR";
 $("musicLabel").textContent=musicOn?(tr?"Müziği kapat":"Turn music off"):(tr?"Müziği aç":"Turn music on");
 $("artCaption").textContent=tr?"GECE BAŞLADI · SIRRINI TUT":"THE NIGHT BEGINS · KEEP YOUR SECRET";
 $("introText").textContent=tr?"Bir şey düşün. İnsan, hayvan, nesne, yer, yemek ya da hayalî karakter… Beyazıtör sorularıyla izini sürsün.":"Think of something: a person, animal, object, place, food or fictional character. Let Beyazitor follow the clues.";
 $("eyebrow").textContent=tr?"ZİHİN OKUMA OYUNU":"MIND READING GAME";
 $("panelTitle").textContent=tr?"Aklından ne geçiyor?":"What's on your mind?";
 $("stepLabel").textContent=tr?"HAZIR MISIN?":"READY?";
 $("welcomeText").textContent=tr?"Aklından bir şey tut ve söyleme. Ben de doğru soruları sorarak ne olduğunu bulmaya çalışayım.":"Think of something and keep it secret. I'll ask questions and try to figure it out.";
 $("startBtn").innerHTML=tr?'Oyuna başla <b>→</b>':'Start game <b>→</b>';
 $("demoNote").textContent=tr?"İlk sürüm: örnek tahmin havuzu + canlı Wikimedia bilgi araması. Henüz sınırsız Akinator değildir.":"First version: a sample guessing pool plus live Wikimedia search. It is not yet an unlimited Akinator.";
 $("yesText").textContent=tr?"Evet":"Yes";$("noText").textContent=tr?"Hayır":"No";$("maybeText").textContent=tr?"Belki":"Maybe";$("unknownText").textContent=tr?"Bilmiyorum":"I don't know";
 $("backBtn").textContent=tr?"← Önceki soru":"← Previous question";
 $("resultTag").textContent=tr?"TAHMİNİM":"MY GUESS";
 $("correctBtn").textContent=tr?"Bildin!":"You got it!";
 $("wrongBtn").textContent=tr?"Yanlış tahmin":"Wrong guess";
 $("wikiTitle").textContent=tr?"Beyazıtör'e bir şey sor":"Ask Beyazitor something";
 $("wikiIntro").textContent=tr?"Wikipedia ve Wikidata'da Türkçe veya İngilizce arama yap. Bulunan maddelerin kısa açıklamalarını ve kaynak bağlantılarını gösterelim.":"Search Wikipedia in Turkish or English and explore short descriptions with source links.";
 $("wikiInput").placeholder=tr?"Örn. İstanbul, fotosentez, kediler...":"E.g. Istanbul, photosynthesis, cats...";
 $("searchBtn").textContent=tr?"Ara ↗":"Search ↗";
 $("wikiStatus").textContent=tr?"Arama yapmak için bir konu yaz.":"Enter a topic to search.";
 $("source-note");
 if(!$("question").classList.contains("hide"))renderQ();
 if(!$("result").classList.contains("hide"))guess();
};
