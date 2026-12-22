
"use strict";

/* =====================================================
   BEYAZITÖR - OYUN MOTORU
   ===================================================== */

const $ = id => document.getElementById(id);

const DB = {
  stats: "beyazitor_stats_v5",
  custom: "beyazitor_custom_v5",
  settings: "beyazitor_settings_v5"
};

const DEFAULT_STATS = {
  games: 0,
  correct: 0,
  wrong: 0,
  points: 0,
  streak: 0,
  bestStreak: 0,
  badges: []
};

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

let stats = {
  ...DEFAULT_STATS,
  ...readStorage(DB.stats, {})
};

let customCandidates = readStorage(DB.custom, []);
let settings = readStorage(DB.settings, {
  mode: "all",
  difficulty: "normal"
});

let mode = settings.mode;
let difficulty = settings.difficulty;
let asked = [];
let answers = {};
let candidates = [];
let currentGuess = null;
let musicOn = false;
let audioContext = null;
let musicInterval = null;
let musicIndex = 0;
let roundLocked = false;
let language = "tr";

/* =====================================================
   ADAYLAR
   ===================================================== */

const PEOPLE = [
  ["Beyazıt Öztürk","Sunucu",["tr","living","man","tv","comedian"]],
  ["Cem Yılmaz","Komedyen ve oyuncu",["tr","living","man","actor","comedian"]],
  ["Tarkan","Şarkıcı",["tr","living","man","singer"]],
  ["Acun Ilıcalı","Sunucu ve yapımcı",["tr","living","man","tv"]],
  ["Hadise","Şarkıcı",["tr","living","woman","singer"]],
  ["Şahan Gökbakar","Komedyen",["tr","living","man","actor","comedian"]],
  ["Demet Özdemir","Oyuncu",["tr","living","woman","actor"]],
  ["Kenan İmirzalıoğlu","Oyuncu",["tr","living","man","actor"]],
  ["Murat Boz","Şarkıcı",["tr","living","man","singer"]],
  ["Ajda Pekkan","Şarkıcı",["tr","living","woman","singer"]],
  ["Barış Manço","Müzisyen",["tr","deceased","man","singer"]],
  ["Kemal Sunal","Oyuncu",["tr","deceased","man","actor","comedian"]],
  ["Müslüm Gürses","Şarkıcı",["tr","deceased","man","singer"]],
  ["Aras Bulut İynemli","Oyuncu",["tr","living","man","actor"]],
  ["Aleyna Tilki","Şarkıcı",["tr","living","woman","singer"]],
  ["Mustafa Kemal Atatürk","Tarihi lider",["tr","deceased","man","politician","history"]],
  ["Recep Tayyip Erdoğan","Siyasetçi",["tr","living","man","politician"]],
  ["Zeki Müren","Sanatçı",["tr","deceased","man","singer"]],
  ["Sezen Aksu","Şarkıcı",["tr","living","woman","singer"]],
  ["Şener Şen","Oyuncu",["tr","living","man","actor"]],
  ["Kıvanç Tatlıtuğ","Oyuncu",["tr","living","man","actor"]],
  ["Beren Saat","Oyuncu",["tr","living","woman","actor"]],
  ["Engin Altan Düzyatan","Oyuncu",["tr","living","man","actor"]],
  ["Demet Akalın","Şarkıcı",["tr","living","woman","singer"]],
  ["Edis","Şarkıcı",["tr","living","man","singer"]],
  ["Ezhel","Rapçi",["tr","living","man","singer"]],
  ["Ceza","Rapçi",["tr","living","man","singer"]],
  ["Mabel Matiz","Şarkıcı",["tr","living","man","singer"]],
  ["İbrahim Tatlıses","Şarkıcı",["tr","living","man","singer"]],
  ["Cem Karaca","Müzisyen",["tr","deceased","man","singer"]],
  ["Sertab Erener","Şarkıcı",["tr","living","woman","singer"]],
  ["Murat Dalkılıç","Şarkıcı",["tr","living","man","singer"]],
  ["Gülşen","Şarkıcı",["tr","living","woman","singer"]],
  ["Fahriye Evcen","Oyuncu",["tr","living","woman","actor"]],
  ["Burak Özçivit","Oyuncu",["tr","living","man","actor"]],
  ["Çağatay Ulusoy","Oyuncu",["tr","living","man","actor"]],
  ["Oğuzhan Koç","Şarkıcı ve oyuncu",["tr","living","man","singer","actor"]],
  ["CZN Burak","İçerik üreticisi",["tr","living","man","creator"]],
  ["Enes Batur","İçerik üreticisi",["tr","living","man","creator"]],
  ["Orkun Işıtmak","İçerik üreticisi",["tr","living","man","creator"]],
  ["Danla Bilic","İçerik üreticisi",["tr","living","woman","creator"]],
  ["Cristiano Ronaldo","Futbolcu",["world","living","man","athlete","football"]],
  ["Lionel Messi","Futbolcu",["world","living","man","athlete","football"]],
  ["Neymar","Futbolcu",["world","living","man","athlete","football"]],
  ["Kylian Mbappé","Futbolcu",["world","living","man","athlete","football"]],
  ["Erling Haaland","Futbolcu",["world","living","man","athlete","football"]],
  ["Arda Güler","Futbolcu",["tr","living","man","athlete","football"]],
  ["Kenan Yıldız","Futbolcu",["tr","living","man","athlete","football"]],
  ["Hakan Çalhanoğlu","Futbolcu",["tr","living","man","athlete","football"]],
  ["Victor Osimhen","Futbolcu",["world","living","man","athlete","football"]],
  ["LeBron James","Basketbolcu",["world","living","man","athlete","basketball"]],
  ["Michael Jordan","Basketbolcu",["world","living","man","athlete","basketball"]],
  ["Serena Williams","Tenisçi",["world","living","woman","athlete","tennis"]],
  ["Novak Djokovic","Tenisçi",["world","living","man","athlete","tennis"]],
  ["Taylor Swift","Şarkıcı",["world","living","woman","singer"]],
  ["Rihanna","Şarkıcı",["world","living","woman","singer"]],
  ["Ariana Grande","Şarkıcı ve oyuncu",["world","living","woman","singer","actor"]],
  ["Beyoncé","Şarkıcı",["world","living","woman","singer"]],
  ["MrBeast","İçerik üreticisi",["world","living","man","creator"]],
  ["Elon Musk","Girişimci",["world","living","man","business"]],
  ["Tom Holland","Oyuncu",["world","living","man","actor"]],
  ["Jackie Chan","Oyuncu",["world","living","man","actor"]],
  ["Marilyn Monroe","Oyuncu",["world","deceased","woman","actor"]],
  ["Keanu Reeves","Oyuncu",["world","living","man","actor"]],
  ["Dwayne Johnson","Oyuncu",["world","living","man","actor"]],
  ["Zendaya","Oyuncu",["world","living","woman","actor"]],
  ["Robert Downey Jr.","Oyuncu",["world","living","man","actor"]],
  ["Emma Watson","Oyuncu",["world","living","woman","actor"]],
  ["Billie Eilish","Şarkıcı",["world","living","woman","singer"]],
  ["Ed Sheeran","Şarkıcı",["world","living","man","singer"]],
  ["Adele","Şarkıcı",["world","living","woman","singer"]],
  ["Drake","Rapçi",["world","living","man","singer"]],
  ["Eminem","Rapçi",["world","living","man","singer"]],
  ["Usain Bolt","Atlet",["world","living","man","athlete"]],
  ["Albert Einstein","Fizikçi",["world","deceased","man","science"]],
  ["William Shakespeare","Yazar",["world","deceased","man","writer"]],
  ["Leonardo da Vinci","Sanatçı ve mucit",["world","deceased","man","artist","science"]],
  ["Stephen Hawking","Fizikçi",["world","deceased","man","science"]],
  ["Cleopatra","Tarihi hükümdar",["world","deceased","woman","history"]],
  ["Napolyon Bonapart","Tarihi lider",["world","deceased","man","history"]]
];

const ANIMALS = [
  ["Kedi","Evcil hayvan",["pet","mammal","fourlegs"]],
  ["Köpek","Evcil hayvan",["pet","mammal","fourlegs"]],
  ["Aslan","Vahşi memeli",["wild","mammal","fourlegs"]],
  ["Kaplan","Vahşi memeli",["wild","mammal","fourlegs"]],
  ["Fil","Memeli",["wild","mammal","fourlegs"]],
  ["Yunus","Deniz memelisi",["wild","mammal","water"]],
  ["Köpek balığı","Balık",["wild","fish","water"]],
  ["Penguen","Kuş",["wild","bird","water"]],
  ["Kartal","Kuş",["wild","bird","fly"]],
  ["At","Memeli",["pet","mammal","fourlegs"]],
  ["Tavşan","Memeli",["pet","mammal","fourlegs"]],
  ["Kelebek","Böcek",["wild","insect","fly"]],
  ["Arı","Böcek",["wild","insect","fly"]],
  ["Yılan","Sürüngen",["wild","reptile"]],
  ["Kaplumbağa","Sürüngen",["pet","reptile","water"]],
  ["Zürafa","Memeli",["wild","mammal","fourlegs"]],
  ["Panda","Memeli",["wild","mammal","fourlegs"]],
  ["Tilki","Memeli",["wild","mammal","fourlegs"]],
  ["Kurt","Memeli",["wild","mammal","fourlegs"]],
  ["Baykuş","Kuş",["wild","bird","fly"]],
  ["Papağan","Kuş",["pet","bird","fly"]],
  ["Timsah","Sürüngen",["wild","reptile","water"]],
  ["Ahtapot","Deniz canlısı",["wild","water"]],
  ["Kurbağa","Amfibi",["wild","water"]],
  ["Penguen","Kuş",["wild","bird","water"]],
  ["Flamingo","Kuş",["wild","bird","fly"]],
  ["Koala","Memeli",["wild","mammal","fourlegs"]],
  ["Kanguru","Memeli",["wild","mammal","fourlegs"]],
  ["Kirpi","Memeli",["wild","mammal","fourlegs"]],
  ["Sincap","Memeli",["wild","mammal","fourlegs"]]
];

const OTHER = [
  ["İstanbul","Şehir",["place","city","turkey"]],
  ["Ankara","Şehir",["place","city","turkey","capital"]],
  ["İzmir","Şehir",["place","city","turkey"]],
  ["Paris","Şehir",["place","city"]],
  ["Tokyo","Şehir",["place","city"]],
  ["Londra","Şehir",["place","city"]],
  ["New York","Şehir",["place","city"]],
  ["Türkiye","Ülke",["place","country","turkey"]],
  ["Japonya","Ülke",["place","country"]],
  ["Fransa","Ülke",["place","country"]],
  ["Dünya","Gezegen",["space","planet","natural"]],
  ["Mars","Gezegen",["space","planet","natural"]],
  ["Ay","Gök cismi",["space","natural"]],
  ["Güneş","Yıldız",["space","star","natural"]],
  ["Telefon","Elektronik cihaz",["object","technology","electronic","portable"]],
  ["Bilgisayar","Elektronik cihaz",["object","technology","electronic"]],
  ["Televizyon","Elektronik cihaz",["object","technology","electronic","home"]],
  ["Araba","Taşıt",["object","vehicle"]],
  ["Bisiklet","Taşıt",["object","vehicle"]],
  ["Kitap","Basılı eser",["object","home","arts"]],
  ["Gitar","Müzik aleti",["object","music","arts"]],
  ["Pizza","Yiyecek",["food"]],
  ["Çikolata","Yiyecek",["food"]],
  ["Elma","Meyve",["food","plant","natural"]],
  ["Gül","Çiçek",["plant","flower","natural"]],
  ["Meşe ağacı","Ağaç",["plant","tree","natural"]],
  ["Harry Potter","Kurgu karakteri",["fiction","character","book","movie"]],
  ["Spider-Man","Kurgu karakteri",["fiction","character","comic","hero"]],
  ["Batman","Kurgu karakteri",["fiction","character","comic","hero"]],
  ["Elsa","Kurgu karakteri",["fiction","character","movie"]],
  ["Mario","Oyun karakteri",["fiction","character","game"]],
  ["Pikachu","Kurgu karakteri",["fiction","character","game"]],
  ["Shrek","Kurgu karakteri",["fiction","character","movie"]],
  ["SpongeBob","Kurgu karakteri",["fiction","character","tv"]],
  ["Mona Lisa","Sanat eseri",["arts","painting"]],
  ["Fotosentez","Bilimsel süreç",["concept","science"]],
  ["Yerçekimi","Bilimsel kavram",["concept","science"]],
  ["Gökkuşağı","Doğa olayı",["concept","natural"]],
  ["Satranç","Zeka oyunu",["game"]],
  ["Minecraft","Video oyunu",["game","digital"]],
  ["Roblox","Video oyunu",["game","digital"]],
  ["Futbol","Spor",["game","sports"]],
  ["Basketbol","Spor",["game","sports"]],
  ["Uçak","Taşıt",["object","vehicle","technology"]],
  ["Tren","Taşıt",["object","vehicle"]],
  ["Saat","Nesne",["object","technology"]],
  ["Gözlük","Nesne",["object","portable"]],
  ["Masa","Mobilya",["object","home"]],
  ["Sandalye","Mobilya",["object","home"]],
  ["Kahve","İçecek",["food"]],
  ["Hamburger","Yiyecek",["food"]],
  ["Muz","Meyve",["food","plant"]],
  ["Karpuz","Meyve",["food","plant"]],
  ["Gitar","Müzik aleti",["object","music"]],
  ["Piyano","Müzik aleti",["object","music"]],
  ["Keman","Müzik aleti",["object","music"]]
];

function makeCandidate(item, type) {
  return {
    name: item[0],
    desc: item[1],
    tags: item[2],
    type
  };
}

function buildPool() {
  return [
    ...PEOPLE.map(x => makeCandidate(x,"person")),
    ...ANIMALS.map(x => makeCandidate(x,"animal")),
    ...OTHER.map(x => {
      const type = x[2].includes("place") ? "place" :
        x[2].includes("fiction") ? "fiction" :
        x[2].includes("object") || x[2].includes("food") ? "object" :
        x[2].includes("plant") ? "plant" : "other";
      return makeCandidate(x,type);
    }),
    ...customCandidates
  ];
}

/* =====================================================
   SORULAR
   ===================================================== */

const QUESTIONS = [
  ["person","İnsan mı?","all","person"],
  ["animal","Bir hayvan mı?","all","animal"],
  ["place","Bir yer mi?","all","place"],
  ["object","Fiziksel bir nesne mi?","all","object"],
  ["fiction","Kurgu dünyasından mı?","all","fiction"],
  ["food","Yiyecek mi?","all","food"],
  ["plant","Bir bitki mi?","all","plant"],
  ["concept","Soyut bir kavram mı?","all","concept"],

  ["turkey","Türkiye ile bağlantılı mı?","all","turkey"],
  ["living","Hâlâ hayatta mı?","person","living"],
  ["deceased","Vefat etmiş biri mi?","person","deceased"],
  ["man","Erkek mi?","person","man"],
  ["woman","Kadın mı?","person","woman"],
  ["singer","Şarkıcı mı?","person","singer"],
  ["actor","Oyuncu mu?","person","actor"],
  ["comedian","Komedyen mi?","person","comedian"],
  ["tv","Televizyonla mı tanınıyor?","person","tv"],
  ["athlete","Sporcu mu?","person","athlete"],
  ["football","Futbolcu mu?","person","football"],
  ["basketball","Basketbolcu mu?","person","basketball"],
  ["politician","Siyasetçi mi?","person","politician"],
  ["science","Bilimle ilgili mi?","all","science"],
  ["creator","İnternette içerik üretiyor mu?","person","creator"],
  ["writer","Yazar mı?","person","writer"],
  ["artist","Sanatçı mı?","person","artist"],

  ["pet","Evde beslenebilir mi?","animal","pet"],
  ["wild","Vahşi doğada mı yaşar?","animal","wild"],
  ["mammal","Memeli mi?","animal","mammal"],
  ["bird","Kuş mu?","animal","bird"],
  ["fish","Balık mı?","animal","fish"],
  ["insect","Böcek mi?","animal","insect"],
  ["water","Suda mı yaşar?","animal","water"],
  ["fly","Uçabilir mi?","animal","fly"],
  ["reptile","Sürüngen mi?","animal","reptile"],

  ["city","Şehir mi?","place","city"],
  ["country","Ülke mi?","place","country"],
  ["capital","Bir ülkenin başkenti mi?","place","capital"],

  ["technology","Teknolojik bir şey mi?","object","technology"],
  ["electronic","Elektronik mi?","object","electronic"],
  ["vehicle","Taşıt mı?","object","vehicle"],
  ["portable","Yanında taşıyabilir misin?","object","portable"],
  ["home","Evlerde bulunur mu?","object","home"],

  ["game","Oyun mu?","all","game"],
  ["movie","Filmle ilgili mi?","fiction","movie"],
  ["book","Kitapla ilgili mi?","fiction","book"],
  ["hero","Bir kahraman mı?","fiction","hero"],
  ["music","Müzikle ilgili mi?","all","music"],
  ["flower","Çiçek mi?","plant","flower"],
  ["tree","Ağaç mı?","plant","tree"],
  ["natural","Doğal mı?","all","natural"]
];

const QUESTION_EN = {
  person:"Is it a person?",
  animal:"Is it an animal?",
  place:"Is it a place?",
  object:"Is it a physical object?",
  fiction:"Is it fictional?",
  food:"Is it food?",
  plant:"Is it a plant?",
  concept:"Is it an abstract concept?",
  turkey:"Is it connected to Türkiye?",
  living:"Is this person alive?",
  deceased:"Is this person deceased?",
  man:"Is this person a man?",
  woman:"Is this person a woman?",
  singer:"Is this person a singer?",
  actor:"Is this person an actor?",
  comedian:"Is this person a comedian?",
  tv:"Is this person known from television?",
  athlete:"Is this person an athlete?",
  football:"Is this person a footballer?",
  basketball:"Is this person a basketball player?",
  politician:"Is this person a politician?",
  science:"Is it related to science?",
  creator:"Is this person an online creator?",
  writer:"Is this person a writer?",
  artist:"Is this person an artist?",
  pet:"Can it be kept as a pet?",
  wild:"Does it live in the wild?",
  mammal:"Is it a mammal?",
  bird:"Is it a bird?",
  fish:"Is it a fish?",
  insect:"Is it an insect?",
  water:"Does it live in water?",
  fly:"Can it fly?",
  reptile:"Is it a reptile?",
  city:"Is it a city?",
  country:"Is it a country?",
  capital:"Is it a capital city?",
  technology:"Is it technology?",
  electronic:"Is it electronic?",
  vehicle:"Is it a vehicle?",
  portable:"Can you carry it?",
  home:"Is it found in homes?",
  game:"Is it a game?",
  movie:"Is it related to movies?",
  book:"Is it related to books?",
  hero:"Is it a hero?",
  music:"Is it related to music?",
  flower:"Is it a flower?",
  tree:"Is it a tree?",
  natural:"Does it occur naturally?"
};

let pool = buildPool();

/* =====================================================
   ADAY FİLTRELEME VE TAHMİN
   ===================================================== */

function hasTag(candidate, key) {
  if (key === "person" || key === "animal" || key === "place") {
    return candidate.type === key;
  }
  if (key === "object") return candidate.type === "object";
  if (key === "fiction") return candidate.type === "fiction";
  if (key === "plant") return candidate.type === "plant";
  if (key === "concept") return candidate.type === "other" && candidate.tags.includes("concept");
  return candidate.tags.includes(key);
}

function questionApplies(question, candidate) {
  const scope = question[2];

  if (scope === "all") return true;
  if (scope === "person") return candidate.type === "person";
  if (scope === "animal") return candidate.type === "animal";
  if (scope === "place") return candidate.type === "place";
  if (scope === "object") return candidate.type === "object";
  if (scope === "fiction") return candidate.type === "fiction";
  if (scope === "plant") return candidate.type === "plant";

  return true;
}

function filterMode(candidate) {
  if (mode === "all") return true;
  if (mode === "people") return candidate.type === "person";
  if (mode === "animals") return candidate.type === "animal";
  if (mode === "places") return candidate.type === "place";
  if (mode === "fiction") return candidate.type === "fiction";
  if (mode === "objects") {
    return ["object","plant"].includes(candidate.type) ||
      candidate.tags.includes("food");
  }
  return true;
}

function candidateScore(candidate) {
  let score = 0;
  let total = 0;

  for (const [key, answer] of Object.entries(answers)) {
    if (answer === "maybe" || answer === "unknown") continue;

    const question = QUESTIONS.find(q => q[0] === key);
    if (!question || !questionApplies(question,candidate)) continue;

    const expected = hasTag(candidate,key);
    total++;

    if (answer === "yes" && expected) score++;
    if (answer === "no" && !expected) score++;
  }

  return total === 0 ? 0.5 : score / total;
}

function rankedCandidates() {
  return candidates.map(candidate => ({
    ...candidate,
    score: candidateScore(candidate)
  })).sort((a,b) => b.score-a.score);
}

function chooseQuestion() {
  const ranked = rankedCandidates();
  const bestScore = ranked[0]?.score ?? 0.5;

  const likely = ranked.filter(c => c.score >= bestScore - 0.3);
  const available = QUESTIONS.filter(q => !asked.includes(q[0]));

  const choices = available.map(q => {
    const group = likely.filter(c => questionApplies(q,c));
    if (group.length < 2) return null;

    const yes = group.filter(c => hasTag(c,q[3])).length;
    const no = group.length - yes;

    if (!yes || !no) return null;

    const balance = 1 - Math.abs(yes-no) / group.length;
    const coverage = group.length / Math.max(1,likely.length);

    return {
      question:q,
      value:balance * coverage
    };
  }).filter(Boolean);

  choices.sort((a,b) => b.value-a.value);
  return choices[0]?.question || null;
}

function getQuestionLimit() {
  if (difficulty === "easy") return 10;
  if (difficulty === "hard") return 25;
  return 18;
}

/* =====================================================
   EKRAN VE OYUN AKIŞI
   ===================================================== */

function showScreen(screenId) {
  ["welcome","question","result"].forEach(id => {
    $(id).classList.toggle("hidden",id !== screenId);
  });
}

function startGame() {
  mode = $("modeSelect").value;
  difficulty = $("difficultySelect").value;

  localStorage.setItem(DB.settings,JSON.stringify({
    mode,
    difficulty
  }));

  pool = buildPool();
  candidates = pool.filter(filterMode);

  if (candidates.length < 2) {
    alert("Bu kategoride yeterli aday yok.");
    return;
  }

  asked = [];
  answers = {};
  currentGuess = null;
  roundLocked = false;

  $("feedback").textContent = "";
  $("guessImageWrap").classList.add("hidden");
  $("backBtn").classList.add("hidden");

  nextQuestion();
}

function nextQuestion() {
  const limit = getQuestionLimit();
  const ranked = rankedCandidates();
  const question = chooseQuestion();

  const first = ranked[0];
  const second = ranked[1];

  const confidence = first && second
    ? first.score - second.score
    : 1;

  const confidenceLimit = difficulty === "hard" ? 0.38 : 0.48;

  if (
    asked.length >= limit ||
    !question ||
    (asked.length >= 6 && confidence >= confidenceLimit)
  ) {
    showGuess();
    return;
  }

  asked.push(question[0]);
  renderQuestion(question);
}

function renderQuestion(question) {
  const key = question[0];

  $("qtag").textContent =
    (language === "tr" ? "SORU " : "QUESTION ") + asked.length;

  $("qText").textContent = language === "tr"
    ? question[1]
    : QUESTION_EN[key] || question[1];

  $("stepLabel").textContent = language === "tr"
    ? "CEVAPLARINA GÖRE SORUYORUM"
    : "ADAPTING TO YOUR ANSWERS";

  $("stepCount").textContent =
    `${asked.length} / ${getQuestionLimit()}`;

  $("meterFill").style.width =
    `${Math.min(100,asked.length / getQuestionLimit() * 100)}%`;

  $("backBtn").classList.toggle("hidden",asked.length === 0);

  showScreen("question");
}

function showGuess() {
  const ranked = rankedCandidates();
  currentGuess = ranked[0] || null;
  roundLocked = false;

  if (!currentGuess) {
    $("guessTitle").textContent = "Bu kez bulamadım!";
    $("guessDesc").textContent = "Başka bir tur deneyebilirsin.";
    showScreen("result");
    return;
  }

  $("resultTag").textContent =
    language === "tr" ? "EN GÜÇLÜ TAHMİNİM" : "MY BEST GUESS";

  $("guessTitle").textContent = language === "tr"
    ? `Aklındaki ${currentGuess.name} mi?`
    : `Are you thinking of ${currentGuess.name}?`;

  $("guessDesc").textContent = currentGuess.desc;
  $("meterFill").style.width = "100%";

  $("guessImageWrap").classList.add("hidden");
  $("guessImage").removeAttribute("src");

  showScreen("result");
  loadGuessImage(currentGuess.name);
}

/* =====================================================
   WIKIDATA VE FOTOĞRAFLAR
   ===================================================== */

async function wikidataSearch(term,limit=6) {
  const lang = language === "tr" ? "tr" : "en";
  const url =
    "https://www.wikidata.org/w/api.php?action=wbsearchentities" +
    `&search=${encodeURIComponent(term)}` +
    `&language=${lang}&uselang=${lang}&format=json&origin=*&limit=${limit}`;

  const response = await fetch(url);
  if (!response.ok) throw new Error("Wikidata bağlantı hatası");

  const data = await response.json();
  return data.search || [];
}

async function getWikidataImage(id) {
  const url =
    "https://www.wikidata.org/w/api.php?action=wbgetentities" +
    `&ids=${encodeURIComponent(id)}&props=claims&format=json&origin=*`;

  const response = await fetch(url);
  if (!response.ok) return null;

  const data = await response.json();
  const file = data.entities?.[id]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;

  if (!file) return null;

  return "https://commons.wikimedia.org/wiki/Special:FilePath/" +
    encodeURIComponent(file);
}

async function loadGuessImage(name) {
  try {
    const results = await wikidataSearch(name,5);
    if (!results.length) return;

    const exact = results.find(item =>
      item.label?.toLocaleLowerCase() === name.toLocaleLowerCase()
    );

    const item = exact || results[0];
    const imageUrl = await getWikidataImage(item.id);

    if (imageUrl) {
      $("guessImage").src = imageUrl;
      $("guessImageWrap").classList.remove("hidden");
    }
  } catch (error) {
    console.warn("Tahmin fotoğrafı alınamadı:",error);
  }
}

function makeWikiCard(item,imageUrl) {
  const card = document.createElement("article");
  card.className = "wiki-item";

  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = item.label || "Bilgi görseli";
    img.loading = "lazy";
    card.appendChild(img);
  }

  const content = document.createElement("div");
  const title = document.createElement("h4");
  const description = document.createElement("p");
  const link = document.createElement("a");

  title.textContent = item.label || item.id;
  description.textContent = item.description || "Açıklama bulunamadı.";

  link.href = `https://www.wikidata.org/wiki/${encodeURIComponent(item.id)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Wikidata maddesini aç ↗";

  content.append(title,description,link);
  card.appendChild(content);

  $("wikiResults").appendChild(card);
}

async function searchWiki(term) {
  $("wikiStatus").textContent = "Wikidata'da aranıyor...";
  $("wikiResults").replaceChildren();

  try {
    const items = await wikidataSearch(term,8);

    if (!items.length) {
      $("wikiStatus").textContent = "Sonuç bulunamadı.";
      return;
    }

    $("wikiStatus").textContent = `${items.length} sonuç bulundu.`;

    for (const item of items) {
      let imageUrl = null;

      try {
        imageUrl = await getWikidataImage(item.id);
      } catch {}

      makeWikiCard(item,imageUrl);
    }
  } catch (error) {
    $("wikiStatus").textContent =
      "Wikidata'ya bağlanılamadı. Biraz sonra tekrar dene.";
  }
}

/* =====================================================
   SKOR VE ROZETLER
   ===================================================== */

const BADGES = [
  ["first","🏅 İlk oyun","Bir oyun tamamla."],
  ["winner","🏆 Beyazıtör bildi","Bir doğru tahmin yap."],
  ["streak3","🔥 Üçlü seri","3 doğru tahmin üst üste."],
  ["streak5","⚡ Beşli seri","5 doğru tahmin üst üste."],
  ["collector","🎮 Oyun tutkunu","10 oyun tamamla."],
  ["perfect","✨ Hızlı tahmin","6 veya daha az soruda doğru tahmin."]
];

function unlockBadges() {
  const earned = new Set(stats.badges);

  if (stats.games >= 1) earned.add("first");
  if (stats.correct >= 1) earned.add("winner");
  if (stats.streak >= 3) earned.add("streak3");
  if (stats.streak >= 5) earned.add("streak5");
  if (stats.games >= 10) earned.add("collector");

  stats.badges = [...earned];
}

function saveStats() {
  localStorage.setItem(DB.stats,JSON.stringify(stats));
}

function renderStats() {
  $("statGames").textContent = stats.games;
  $("statCorrect").textContent = stats.correct;
  $("statPoints").textContent = stats.points;
  $("statStreak").textContent = stats.bestStreak;

  const earned = BADGES.filter(b => stats.badges.includes(b[0]));
  const badgeList = $("badgeList");

  badgeList.replaceChildren();

  if (!earned.length) {
    const empty = document.createElement("span");
    empty.className = "empty-badges";
    empty.textContent = "İlk rozetini kazanmak için oyna.";
    badgeList.appendChild(empty);
    return;
  }

  earned.forEach(badge => {
    const span = document.createElement("span");
    span.className = "badge-item";
    span.textContent = badge[1];
    span.title = badge[2];
    badgeList.appendChild(span);
  });
}

function finishGame(correct) {
  if (roundLocked) return;
  roundLocked = true;

  stats.games++;

  if (correct) {
    stats.correct++;
    stats.streak++;
    stats.bestStreak = Math.max(stats.bestStreak,stats.streak);

    const base = difficulty === "hard" ? 30 :
      difficulty === "easy" ? 10 : 20;

    const earnedPoints = Math.max(5,base - Math.max(0,asked.length-5));
    stats.points += earnedPoints;

    $("feedback").textContent =
      `Harika! Bildim. ${earnedPoints} puan kazandın!`;

    if (asked.length <= 6 && !stats.badges.includes("perfect")) {
      stats.badges.push("perfect");
    }
  } else {
    stats.wrong++;
    stats.streak = 0;
    $("feedback").textContent =
      "Bu sefer olmadı! Bir sonraki turda tekrar deneyeceğim.";
  }

  unlockBadges();
  saveStats();
  renderStats();

  $("correctBtn").disabled = true;
  $("wrongBtn").disabled = true;

  $("newGameBtn").classList.remove("hidden");

  setTimeout(() => {
    $("correctBtn").disabled = false;
    $("wrongBtn").disabled = false;
  },500);
}

/* =====================================================
   OYUNCUNUN KENDİ ADAYINI EKLEMESİ
   ===================================================== */

function addCustomCandidate(event) {
  event.preventDefault();

  const name = $("customName").value.trim();
  const type = $("customType").value;

  if (name.length < 2) {
    $("customStatus").textContent = "En az iki harfli bir isim yaz.";
    return;
  }

  const all = buildPool();
  const exists = all.some(c =>
    c.name.toLocaleLowerCase("tr") === name.toLocaleLowerCase("tr")
  );

  if (exists) {
    $("customStatus").textContent = "Bu isim zaten listede var.";
    return;
  }

  const tags = [];

  if (type === "person") tags.push("living");
  if (type === "place") tags.push("place");
  if (type === "object") tags.push("object");
  if (type === "fiction") tags.push("fiction","character");

  const item = {
    name,
    desc: "Oyuncu tarafından eklenen aday",
    type,
    tags,
    custom: true
  };

  customCandidates.push(item);
  localStorage.setItem(DB.custom,JSON.stringify(customCandidates));

  $("customName").value = "";
  $("customStatus").textContent =
    `${name} aday havuzuna eklendi.`;
}

/* =====================================================
   GERİ DÖNME
   ===================================================== */

function goBack() {
  if (asked.length === 0) return;

  const current = asked.pop();
  delete answers[current];

  if (asked.length > 0) {
    const previous = asked.pop();
    delete answers[previous];
  }

  nextQuestion();
}

/* =====================================================
   MÜZİK
   ===================================================== */

function playMusicNote() {
  if (!audioContext || !musicOn) return;

  const notes = [220,261.63,329.63,392,329.63,293.66,261.63,196];
  const now = audioContext.currentTime;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = notes[musicIndex++ % notes.length];

  gain.gain.setValueAtTime(0.0001,now);
  gain.gain.exponentialRampToValueAtTime(0.018,now+0.2);
  gain.gain.exponentialRampToValueAtTime(0.0001,now+1.7);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start(now);
  oscillator.stop(now+1.8);
}

async function toggleMusic() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    $("musicLabel").textContent = "Ses desteklenmiyor";
    return;
  }

  if (!musicOn) {
    audioContext = audioContext || new AudioContextClass();

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    musicOn = true;
    playMusicNote();
    musicInterval = setInterval(playMusicNote,900);
    $("musicLabel").textContent = "♫ Müziği kapat";
  } else {
    musicOn = false;
    clearInterval(musicInterval);
    $("musicLabel").textContent = "♫ Müziği aç";
  }
}

/* =====================================================
   DİL
   ===================================================== */

function toggleLanguage() {
  language = language === "tr" ? "en" : "tr";

  $("langBtn").textContent = language === "tr" ? "TR / EN" : "EN / TR";

  $("introText").textContent = language === "tr"
    ? "Bir insan, hayvan, karakter ya da herhangi bir şey düşün. Sorularımla onu bulmaya çalışacağım."
    : "Think of a person, animal, character or anything else. I'll try to guess it.";

  $("artCaption").textContent = language === "tr"
    ? "GECE BAŞLADI · SIRRINI TUT"
    : "THE NIGHT BEGINS · KEEP YOUR SECRET";

  $("musicLabel").textContent = musicOn
    ? (language === "tr" ? "♫ Müziği kapat" : "♫ Turn music off")
    : (language === "tr" ? "♫ Müziği aç" : "♫ Turn music on");

  if (!$("question").classList.contains("hidden") && asked.length) {
    const question = QUESTIONS.find(q => q[0] === asked[asked.length-1]);
    if (question) renderQuestion(question);
  }

  if (!$("result").classList.contains("hidden") && currentGuess) {
    $("guessTitle").textContent = language === "tr"
      ? `Aklındaki ${currentGuess.name} mi?`
      : `Are you thinking of ${currentGuess.name}?`;
    $("resultTag").textContent =
      language === "tr" ? "EN GÜÇLÜ TAHMİNİM" : "MY BEST GUESS";
  }
}

/* =====================================================
   OLAYLAR
   ===================================================== */

$("startBtn").addEventListener("click",startGame);
$("correctBtn").addEventListener("click",() => finishGame(true));
$("wrongBtn").addEventListener("click",() => finishGame(false));
$("backBtn").addEventListener("click",goBack);
$("newGameBtn").addEventListener("click",() => {
  showScreen("welcome");
  $("feedback").textContent = "";
});
$("musicBtn").addEventListener("click",toggleMusic);
$("langBtn").addEventListener("click",toggleLanguage);
$("customForm").addEventListener("submit",addCustomCandidate);

$("wikiForm").addEventListener("submit",event => {
  event.preventDefault();
  const term = $("wikiInput").value.trim();
  if (term) searchWiki(term);
});

document.querySelectorAll(".answer-button").forEach(button => {
  button.addEventListener("click",() => {
    const key = asked[asked.length-1];
    if (!key) return;

    answers[key] = button.dataset.answer;
    nextQuestion();
  });
});

$("modeSelect").value = mode;
$("difficultySelect").value = difficulty;

$("modeSelect").addEventListener("change",event => {
  mode = event.target.value;
  localStorage.setItem(DB.settings,JSON.stringify({mode,difficulty}));
});

$("difficultySelect").addEventListener("change",event => {
  difficulty = event.target.value;
  localStorage.setItem(DB.settings,JSON.stringify({mode,difficulty}));
});

/* =====================================================
   BAŞLAT
   ===================================================== */

renderStats();
showScreen("welcome");
