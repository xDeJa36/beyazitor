
// BEYAZITÖR 3.0 — Akıllı soru motoru
const $ = id => document.getElementById(id);

let lang = "tr";
let asked = [];
let answers = {};
let candidates = [];
let currentGuess = null;
let musicOn = false;
let audioCtx = null;
let musicTimer = null;
let noteIndex = 0;

const people = [
["Beyazıt Öztürk","sunucu",["turkish","living","man","entertainment","tv","comedian"]],
["Cem Yılmaz","komedyen ve oyuncu",["turkish","living","man","entertainment","comedian","actor"]],
["Tarkan","şarkıcı",["turkish","living","man","entertainment","singer"]],
["Acun Ilıcalı","sunucu ve yapımcı",["turkish","living","man","entertainment","tv"]],
["Hadise","şarkıcı",["turkish","living","woman","entertainment","singer"]],
["Şahan Gökbakar","komedyen",["turkish","living","man","entertainment","comedian","actor"]],
["Demet Özdemir","oyuncu",["turkish","living","woman","entertainment","actor"]],
["Kenan İmirzalıoğlu","oyuncu",["turkish","living","man","entertainment","actor"]],
["Murat Boz","şarkıcı",["turkish","living","man","entertainment","singer"]],
["Ajda Pekkan","şarkıcı",["turkish","living","woman","entertainment","singer"]],
["Barış Manço","müzisyen",["turkish","deceased","man","entertainment","singer"]],
["Kemal Sunal","oyuncu",["turkish","deceased","man","entertainment","actor","comedian"]],
["Müslüm Gürses","şarkıcı",["turkish","deceased","man","entertainment","singer"]],
["Aras Bulut İynemli","oyuncu",["turkish","living","man","entertainment","actor"]],
["Aleyna Tilki","şarkıcı",["turkish","living","woman","entertainment","singer"]],
["Mustafa Kemal Atatürk","devlet adamı",["turkish","deceased","man","history","politics"]],
["Recep Tayyip Erdoğan","siyasetçi",["turkish","living","man","politics"]],
["Albert Einstein","fizikçi",["world","deceased","man","science"]],
["William Shakespeare","yazar",["world","deceased","man","arts"]],
["Leonardo da Vinci","sanatçı ve mucit",["world","deceased","man","arts","science"]],
["Taylor Swift","şarkıcı",["world","living","woman","entertainment","singer"]],
["Rihanna","şarkıcı",["world","living","woman","entertainment","singer"]],
["Ariana Grande","şarkıcı ve oyuncu",["world","living","woman","entertainment","singer","actor"]],
["Beyoncé","şarkıcı",["world","living","woman","entertainment","singer"]],
["Cristiano Ronaldo","futbolcu",["world","living","man","sports","football"]],
["Lionel Messi","futbolcu",["world","living","man","sports","football"]],
["Neymar","futbolcu",["world","living","man","sports","football"]],
["LeBron James","basketbolcu",["world","living","man","sports","basketball"]],
["Michael Jordan","basketbolcu",["world","living","man","sports","basketball"]],
["MrBeast","içerik üreticisi",["world","living","man","internet"]],
["Elon Musk","girişimci",["world","living","man","business","technology"]],
["Tom Holland","oyuncu",["world","living","man","entertainment","actor"]],
["Jackie Chan","oyuncu",["world","living","man","entertainment","actor"]],
["Marilyn Monroe","oyuncu",["world","deceased","woman","entertainment","actor"]]
];

const animals = [
["Kedi","evcil hayvan",["pet","mammal","fourlegs"]],
["Köpek","evcil hayvan",["pet","mammal","fourlegs"]],
["Aslan","vahşi memeli",["wild","mammal","fourlegs"]],
["Kaplan","vahşi memeli",["wild","mammal","fourlegs"]],
["Fil","memeli",["wild","mammal","fourlegs"]],
["Yunus","deniz memelisi",["wild","mammal","water"]],
["Köpek balığı","balık",["wild","fish","water"]],
["Penguen","kuş",["wild","bird","water"]],
["Kartal","kuş",["wild","bird","fly"]],
["At","memeli",["pet","mammal","fourlegs"]],
["Tavşan","memeli",["pet","mammal","fourlegs"]],
["Kelebek","böcek",["wild","insect","fly"]],
["Arı","böcek",["wild","insect","fly"]],
["Yılan","sürüngen",["wild","reptile"]],
["Kaplumbağa","sürüngen",["pet","reptile","water"]]
];

const other = [
["İstanbul","şehir",["place","city","turkey"]],
["Ankara","şehir",["place","city","turkey","capital"]],
["Paris","şehir",["place","city"]],
["Tokyo","şehir",["place","city"]],
["Türkiye","ülke",["place","country","turkey"]],
["Japonya","ülke",["place","country"]],
["Dünya","gezegen",["space","planet","natural"]],
["Mars","gezegen",["space","planet","natural"]],
["Ay","gök cismi",["space","natural"]],
["Güneş","yıldız",["space","star","natural"]],
["Telefon","elektronik cihaz",["object","technology","electronic","portable"]],
["Bilgisayar","elektronik cihaz",["object","technology","electronic"]],
["Televizyon","elektronik cihaz",["object","technology","electronic","home"]],
["Araba","taşıt",["object","vehicle"]],
["Bisiklet","taşıt",["object","vehicle"]],
["Kitap","basılı eser",["object","home","arts"]],
["Gitar","müzik aleti",["object","music","arts"]],
["Pizza","yiyecek",["food"]],
["Çikolata","yiyecek",["food"]],
["Elma","meyve",["food","plant","natural"]],
["Gül","çiçek",["plant","flower","natural"]],
["Meşe ağacı","ağaç",["plant","tree","natural"]],
["Harry Potter","kurgu karakteri",["fiction","character","book","movie"]],
["Spider-Man","kurgu karakteri",["fiction","character","comic","hero"]],
["Batman","kurgu karakteri",["fiction","character","comic","hero"]],
["Elsa","kurgu karakteri",["fiction","character","movie"]],
["Mario","oyun karakteri",["fiction","character","game"]],
["Pikachu","kurgu karakteri",["fiction","character","game"]],
["Mona Lisa","sanat eseri",["arts","painting"]],
["Fotosentez","bilimsel süreç",["concept","science"]],
["Yerçekimi","bilimsel kavram",["concept","science"]],
["Gökkuşağı","doğa olayı",["concept","natural"]],
["Satranç","zeka oyunu",["game"]],
["Minecraft","video oyunu",["game","digital"]],
["Futbol","spor",["game","sports"]],
["Ramazan","kültürel dönem",["culture","concept"]]
];

const pool = [
 ...people.map(x=>({name:x[0],desc:x[1],tags:x[2],type:"person"})),
 ...animals.map(x=>({name:x[0],desc:x[1],tags:x[2],type:"animal"})),
 ...other.map(x=>({name:x[0],desc:x[1],tags:x[2],type:x[2].includes("place")?"place":x[2].includes("fiction")?"fiction":x[2].includes("object")?"object":"other"}))
];

const questions = [
 ["person","İnsan mı?","Is it a person?","person"],
 ["animal","Bir hayvan mı?","Is it an animal?","animal"],
 ["place","Bir yer mi?","Is it a place?","place"],
 ["object","Fiziksel bir nesne mi?","Is it a physical object?","object"],
 ["fiction","Kurgu dünyasından mı?","Is it fictional?","fiction"],
 ["food","Yiyecek mi?","Is it food?","food"],
 ["plant","Bir bitki mi?","Is it a plant?","plant"],
 ["concept","Soyut bir kavram mı?","Is it an abstract concept?","concept"],
 ["turkey","Türkiye ile bağlantılı mı?","Is it connected to Türkiye?","all"],
 ["living","Hâlâ hayatta mı?","Is this person alive?","person"],
 ["deceased","Vefat etmiş biri mi?","Is this person deceased?","person"],
 ["man","Erkek mi?","Is this person a man?","person"],
 ["woman","Kadın mı?","Is this person a woman?","person"],
 ["entertainment","Eğlence dünyasından mı tanınıyor?","Known from entertainment?","person"],
 ["singer","Şarkıcı mı?","Is this person a singer?","person"],
 ["actor","Oyuncu mu?","Is this person an actor?","person"],
 ["comedian","Komedyen mi?","Is this person a comedian?","person"],
 ["tv","Televizyon programlarıyla mı tanınıyor?","Known from television?","person"],
 ["sports","Sporcu mu?","Is this person an athlete?","person"],
 ["football","Futbolcu mu?","Is this person a footballer?","person"],
 ["basketball","Basketbolcu mu?","Is this person a basketball player?","person"],
 ["politics","Siyasetçi mi?","Is this person a politician?","person"],
 ["science","Bilimle ilgili mi?","Is it related to science?","all"],
 ["internet","İnternette içerik üretiyor mu?","Is this person an online creator?","person"],
 ["pet","Evde beslenebilir mi?","Can it be kept as a pet?","animal"],
 ["wild","Vahşi doğada mı yaşar?","Does it live in the wild?","animal"],
 ["mammal","Memeli mi?","Is it a mammal?","animal"],
 ["bird","Kuş mu?","Is it a bird?","animal"],
 ["fish","Balık mı?","Is it a fish?","animal"],
 ["insect","Böcek mi?","Is it an insect?","animal"],
 ["water","Suda mı yaşar?","Does it live in water?","animal"],
 ["fly","Uçabilir mi?","Can it fly?","animal"],
 ["city","Şehir mi?","Is it a city?","place"],
 ["country","Ülke mi?","Is it a country?","place"],
 ["capital","Bir ülkenin başkenti mi?","Is it a capital?","place"],
 ["technology","Teknolojik bir şey mi?","Is it technology?","object"],
 ["electronic","Elektronik mi?","Is it electronic?","object"],
 ["vehicle","Taşıt mı?","Is it a vehicle?","object"],
 ["portable","Yanında taşıyabilir misin?","Can you carry it?","object"],
 ["home","Evlerde bulunur mu?","Is it found in homes?","object"],
 ["game","Oyun mu?","Is it a game?","all"],
 ["movie","Filmle ilgili mi?","Related to movies?","fiction"],
 ["book","Kitapla ilgili mi?","Related to books?","fiction"],
 ["hero","Bir kahraman mı?","Is it a hero?","fiction"],
 ["music","Müzikle ilgili mi?","Related to music?","all"],
 ["flower","Çiçek mi?","Is it a flower?","plant"],
 ["tree","Ağaç mı?","Is it a tree?","plant"],
 ["natural","Doğal mı?","Does it occur naturally?","all"]
];

function hasTag(c,key) {
 if(key==="person") return c.type==="person";
 if(key==="animal") return c.type==="animal";
 if(key==="place") return c.type==="place";
 if(key==="object") return c.tags.includes("object");
 if(key==="fiction") return c.tags.includes("fiction");
 if(key==="food") return c.tags.includes("food");
 if(key==="plant") return c.tags.includes("plant");
 if(key==="concept") return c.tags.includes("concept");
 if(key==="turkey") return c.tags.includes("turkey");
 return c.tags.includes(key);
}

function relevant(q,c) {
 if(q[3]==="all") return true;
 if(q[3]==="person_or_concept") return c.type==="person"||c.tags.includes("concept");
 return c.type===q[3] || (q[3]==="fiction" && c.tags.includes("fiction"));
}

function scoreCandidate(c) {
 let score=0,total=0;
 for(const [key,value] of Object.entries(answers)) {
  if(value==="maybe"||value==="unknown") continue;
  const q=questions.find(x=>x[0]===key);
  if(!q || !relevant(q,c)) continue;
  const yes=hasTag(c,key);
  total++;
  if((value==="yes"&&yes)||(value==="no"&&!yes)) score++;
 }
 return total ? score/total : 0.5;
}

function chooseQuestion() {
 const options=questions.filter(q=>!asked.includes(q[0])).map(q=>{
  const group=candidates.filter(c=>relevant(q,c));
  if(group.length<2) return null;
  const yes=group.filter(c=>hasTag(c,q[0])).length;
  const no=group.length-yes;
  if(!yes||!no) return null;
  return {q,score:1-Math.abs(yes-no)/group.length};
 }).filter(Boolean).sort((a,b)=>b.score-a.score);
 return options[0]?.q;
}

function nextQuestion() {
 candidates=pool.map(c=>({...c,score:scoreCandidate(c)})).sort((a,b)=>b.score-a.score);
 if(asked.length>=18 || !chooseQuestion()) return showGuess();
 const q=chooseQuestion();
 asked.push(q[0]);
 renderQuestion(q);
}

function renderQuestion(q) {
 $("qtag").textContent=(lang==="tr"?"SORU ":"QUESTION ")+asked.length;
 $("qText").textContent=lang==="tr"?q[1]:q[2];
 $("stepLabel").textContent=lang==="tr"?"CEVAPLARINA GÖRE SORUYORUM":"ADAPTING TO YOUR ANSWERS";
 $("stepCount").textContent=asked.length+" / 18";
 $("meterFill").style.width=(asked.length/18*100)+"%";
 $("backBtn").style.display=asked.length>1?"inline-block":"none";
 show("question");
}

function showGuess() {
 candidates=pool.map(c=>({...c,score:scoreCandidate(c)})).sort((a,b)=>b.score-a.score);
 currentGuess=candidates[0];
 $("resultTag").textContent=lang==="tr"?"EN GÜÇLÜ TAHMİNİM":"MY BEST GUESS";
 $("guessTitle").textContent=currentGuess ? (lang==="tr"?`Aklındaki ${currentGuess.name} mi?`:`Are you thinking of ${currentGuess.name}?`) : "Bulamadım";
 $("guessDesc").textContent=currentGuess ? currentGuess.desc : "";
 $("stepLabel").textContent=lang==="tr"?"TAHMİN":"GUESS";
 $("stepCount").textContent=asked.length+" / 18";
 $("meterFill").style.width="100%";
 show("result");
}

function show(id) {
 ["welcome","question","result"].forEach(x=>$(x).classList.toggle("hide",x!==id));
}

function start() {
 asked=[]; answers={}; candidates=[...pool]; currentGuess=null;
 nextQuestion();
}

$("startBtn").onclick=start;

document.querySelectorAll(".answer").forEach(button=>{
 button.onclick=()=>{
  const key=asked[asked.length-1];
  answers[key]=button.dataset.answer;
  nextQuestion();
 };
});

$("backBtn").onclick=()=>{
 const key=asked.pop();
 delete answers[key];
 const previous=asked.pop();
 if(previous) delete answers[previous];
 nextQuestion();
};

$("correctBtn").onclick=()=>{
 $("feedback").textContent="Harika! Beyazıtör bildi!";
 setTimeout(()=>show("welcome"),1200);
};

$("wrongBtn").onclick=()=>{
 $("feedback").textContent="Bu sefer bulamadım. Aşağıdan aklındaki şeyi aratabilirsin.";
 $("wikiInput").focus();
};

async function searchWiki(term) {
 const status=$("wikiStatus"),results=$("wikiResults");
 status.textContent="Wikidata'da aranıyor…";
 results.innerHTML="";
 try {
  const language=lang==="tr"?"tr":"en";
  const url=`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(term)}&language=${language}&uselang=${language}&format=json&origin=*&limit=8`;
  const response=await fetch(url);
  if(!response.ok) throw new Error("API");
  const data=await response.json();
  if(!data.search?.length) {
   status.textContent="Sonuç bulunamadı.";
   return;
  }
  status.textContent="Wikidata sonuçları:";
  data.search.forEach(item=>{
   const card=document.createElement("article");
   card.className="wiki-item";
   const h=document.createElement("h3");
   const p=document.createElement("p");
   const a=document.createElement("a");
   h.textContent=item.label||item.id;
   p.textContent=item.description||"";
   a.href=`https://www.wikidata.org/wiki/${encodeURIComponent(item.id)}`;
   a.target="_blank";
   a.rel="noopener noreferrer";
   a.textContent="Wikidata maddesini aç ↗";
   card.append(h,p,a);
   results.appendChild(card);
  });
 } catch(error) {
  status.textContent="Wikidata'ya bağlanılamadı. Daha sonra tekrar dene.";
 }
}

$("wikiForm").addEventListener("submit",e=>{
 e.preventDefault();
 const term=$("wikiInput").value.trim();
 if(term) searchWiki(term);
});

// Özgün, sözsüz, yumuşak fon melodisi.
function startMusic() {
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC) return;
 audioCtx=audioCtx||new AC();
 if(audioCtx.state==="suspended") audioCtx.resume();
 const notes=[220,261.63,329.63,392,329.63,293.66,261.63,196];
 const play=()=>{
  if(!musicOn) return;
  const now=audioCtx.currentTime;
  const oscillator=audioCtx.createOscillator();
  const gain=audioCtx.createGain();
  oscillator.type="sine";
  oscillator.frequency.value=notes[noteIndex++%notes.length];
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.exponentialRampToValueAtTime(.025,now+.2);
  gain.gain.exponentialRampToValueAtTime(.0001,now+1.8);
  oscillator.connect(gain);
  gain.connect(audioCtx.destination);
  oscillator.start(now);
  oscillator.stop(now+1.9);
 };
 play();
 musicTimer=setInterval(play,900);
}

$("musicBtn").onclick=()=>{
 musicOn=!musicOn;
 if(musicOn) {
  startMusic();
  $("musicLabel").textContent="Müziği kapat";
 } else {
  clearInterval(musicTimer);
  $("musicLabel").textContent="Müziği aç";
 }
};

$("langBtn").onclick=()=>{
 lang=lang==="tr"?"en":"tr";
 $("langBtn").textContent=lang==="tr"?"TR / EN":"EN / TR";
 $("musicLabel").textContent=musicOn?(lang==="tr"?"Müziği kapat":"Turn music off"):(lang==="tr"?"Müziği aç":"Turn music on");
 $("artCaption").textContent=lang==="tr"?"GECE BAŞLADI · SIRRINI TUT":"THE NIGHT BEGINS · KEEP YOUR SECRET";
 $("introText").textContent=lang==="tr"?"Bir şey düşün. Beyazıtör cevaplarına göre sorularını değiştirsin.":"Think of something. Beyazitor adapts questions to your answers.";
 if(!$("question").classList.contains("hide")&&asked.length) {
  const q=questions.find(x=>x[0]===asked[asked.length-1]);
  if(q) renderQuestion(q);
 }
};
