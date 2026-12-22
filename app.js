
/* =========================================================
   BEYAZITÖR 4.0
   Akıllı tahmin + Wikidata + skor + rozet + oyun modları
   ========================================================= */

const $ = id => document.getElementById(id);
const STORE = {
  stats: "beyazitor_stats_v4",
  custom: "beyazitor_custom_v4",
  settings: "beyazitor_settings_v4"
};

let lang = "tr";
let asked = [];
let answers = {};
let candidates = [];
let currentGuess = null;
let mode = "all";
let difficulty = "normal";
let musicOn = false;
let audioCtx = null;
let musicTimer = null;
let noteIndex = 0;
let roundStarted = 0;
let guessLocked = false;

const defaultStats = {
  games: 0,
  correct: 0,
  wrong: 0,
  streak: 0,
  bestStreak: 0,
  bestQuestions: 99,
  points: 0,
  badges: []
};

function readStore(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

let stats = { ...defaultStats, ...readStore(STORE.stats, {}) };
let customCandidates = readStore(STORE.custom, []);
let settings = {
  mode: "all",
  difficulty: "normal",
  ...readStore(STORE.settings, {})
};

mode = settings.mode;
difficulty = settings.difficulty;

function saveStats() {
  localStorage.setItem(STORE.stats, JSON.stringify(stats));
}

function saveSettings() {
  settings = { mode, difficulty };
  localStorage.setItem(STORE.settings, JSON.stringify(settings));
}

/* -------------------- ADAY HAVUZU -------------------- */

const rawPeople = [
  ["Beyazıt Öztürk","sunucu",["turkish","living","man","tv","comedian"]],
  ["Cem Yılmaz","komedyen ve oyuncu",["turkish","living","man","actor","comedian"]],
  ["Tarkan","şarkıcı",["turkish","living","man","singer"]],
  ["Acun Ilıcalı","sunucu ve yapımcı",["turkish","living","man","tv"]],
  ["Hadise","şarkıcı",["turkish","living","woman","singer"]],
  ["Şahan Gökbakar","komedyen",["turkish","living","man","actor","comedian"]],
  ["Demet Özdemir","oyuncu",["turkish","living","woman","actor"]],
  ["Kenan İmirzalıoğlu","oyuncu",["turkish","living","man","actor"]],
  ["Murat Boz","şarkıcı",["turkish","living","man","singer"]],
  ["Ajda Pekkan","şarkıcı",["turkish","living","woman","singer"]],
  ["Barış Manço","müzisyen",["turkish","deceased","man","singer"]],
  ["Kemal Sunal","oyuncu",["turkish","deceased","man","actor","comedian"]],
  ["Müslüm Gürses","şarkıcı",["turkish","deceased","man","singer"]],
  ["Aras Bulut İynemli","oyuncu",["turkish","living","man","actor"]],
  ["Aleyna Tilki","şarkıcı",["turkish","living","woman","singer"]],
  ["Mustafa Kemal Atatürk","devlet adamı",["turkish","deceased","man","politician","history"]],
  ["Recep Tayyip Erdoğan","siyasetçi",["turkish","living","man","politician"]],
  ["Zeki Müren","sanatçı",["turkish","deceased","man","singer"]],
  ["Sezen Aksu","şarkıcı",["turkish","living","woman","singer"]],
  ["Şener Şen","oyuncu",["turkish","living","man","actor"]],
  ["Kıvanç Tatlıtuğ","oyuncu",["turkish","living","man","actor"]],
  ["Beren Saat","oyuncu",["turkish","living","woman","actor"]],
  ["Engin Altan Düzyatan","oyuncu",["turkish","living","man","actor"]],
  ["Demet Akalın","şarkıcı",["turkish","living","woman","singer"]],
  ["Edis","şarkıcı",["turkish","living","man","singer"]],
  ["Ezhel","rapçi",["turkish","living","man","singer"]],
  ["Ceza","rapçi",["turkish","living","man","singer"]],
  ["Mabel Matiz","şarkıcı",["turkish","living","man","singer"]],
  ["İbrahim Tatlıses","şarkıcı",["turkish","living","man","singer"]],
  ["Cem Karaca","müzisyen",["turkish","deceased","man","singer"]],
  ["Albert Einstein","fizikçi",["world","deceased","man","science"]],
  ["William Shakespeare","yazar",["world","deceased","man","writer"]],
  ["Leonardo da Vinci","sanatçı ve mucit",["world","deceased","man","artist","science"]],
  ["Taylor Swift","şarkıcı",["world","living","woman","singer"]],
  ["Rihanna","şarkıcı",["world","living","woman","singer"]],
  ["Ariana Grande","şarkıcı ve oyuncu",["world","living","woman","singer","actor"]],
  ["Beyoncé","şarkıcı",["world","living","woman","singer"]],
  ["Cristiano Ronaldo","futbolcu",["world","living","man","athlete","football"]],
  ["Lionel Messi","futbolcu",["world","living","man","athlete","football"]],
  ["Neymar","futbolcu",["world","living","man","athlete","football"]],
  ["Kylian Mbappé","futbolcu",["world","living","man","athlete","football"]],
  ["Erling Haaland","futbolcu",["world","living","man","athlete","football"]],
  ["LeBron James","basketbolcu",["world","living","man","athlete","basketball"]],
  ["Michael Jordan","basketbolcu",["world","living","man","athlete","basketball"]],
  ["Serena Williams","tenisçi",["world","living","woman","athlete","tennis"]],
  ["Novak Djokovic","tenisçi",["world","living","man","athlete","tennis"]],
  ["MrBeast","içerik üreticisi",["world","living","man","creator"]],
  ["Elon Musk","girişimci",["world","living","man","business"]],
  ["Tom Holland","oyuncu",["world","living","man","actor"]],
  ["Jackie Chan","oyuncu",["world","living","man","actor"]],
  ["Marilyn Monroe","oyuncu",["world","deceased","woman","actor"]],
  ["Keanu Reeves","oyuncu",["world","living","man","actor"]],
  ["Dwayne Johnson","oyuncu",["world","living","man","actor"]],
  ["Zendaya","oyuncu",["world","living","woman","actor"]],
  ["Robert Downey Jr.","oyuncu",["world","living","man","actor"]],
  ["Emma Watson","oyuncu",["world","living","woman","actor"]],
  ["Billie Eilish","şarkıcı",["world","living","woman","singer"]],
  ["Ed Sheeran","şarkıcı",["world","living","man","singer"]],
  ["Adele","şarkıcı",["world","living","woman","singer"]],
  ["Drake","rapçi",["world","living","man","singer"]],
  ["Eminem","rapçi",["world","living","man","singer"]],
  ["Usain Bolt","atlet",["world","living","man","athlete"]],
  ["Stephen Hawking","fizikçi",["world","deceased","man","science"]],
  ["Cleopatra","tarihi hükümdar",["world","deceased","woman","history"]],
  ["Napolyon Bonapart","tarihi lider",["world","deceased","man","history"]]
];

const rawAnimals = [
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
  ["Kaplumbağa","sürüngen",["pet","reptile","water"]],
  ["Zürafa","memeli",["wild","mammal","fourlegs"]],
  ["Panda","memeli",["wild","mammal","fourlegs"]],
  ["Tilki","memeli",["wild","mammal","fourlegs"]],
  ["Kurt","memeli",["wild","mammal","fourlegs"]],
  ["Baykuş","kuş",["wild","bird","fly"]],
  ["Papağan","kuş",["pet","bird","fly"]],
  ["Timsah","sürüngen",["wild","reptile","water"]],
  ["Ahtapot","deniz canlısı",["wild","water"]],
  ["Kurbağa","amfibi",["wild","water"]],
  ["Penguen","kuş",["wild","bird","water"]]
];

const rawOther = [
  ["İstanbul","şehir",["place","city","turkey"]],
  ["Ankara","şehir",["place","city","turkey","capital"]],
  ["İzmir","şehir",["place","city","turkey"]],
  ["Paris","şehir",["place","city"]],
  ["Tokyo","şehir",["place","city"]],
  ["Londra","şehir",["place","city"]],
  ["New York","şehir",["place","city"]],
  ["Türkiye","ülke",["place","country","turkey"]],
  ["Japonya","ülke",["place","country"]],
  ["Fransa","ülke",["place","country"]],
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
  ["Shrek","kurgu karakteri",["fiction","character","movie"]],
  ["SpongeBob","kurgu karakteri",["fiction","character","tv"]],
  ["Mona Lisa","sanat eseri",["arts","painting"]],
  ["Fotosentez","bilimsel süreç",["concept","science"]],
  ["Yerçekimi","bilimsel kavram",["concept","science"]],
  ["Gökkuşağı","doğa olayı",["concept","natural"]],
  ["Satranç","zeka oyunu",["game"]],
  ["Minecraft","video oyunu",["game","digital"]],
  ["Roblox","video oyunu",["game","digital"]],
  ["Futbol","spor",["game","sports"]],
  ["Basketbol","spor",["game","sports"]],
  ["Ramazan","kültürel dönem",["culture","concept"]]
];

function makeCandidates() {
  const people = rawPeople.map(x => ({
    name:x[0], desc:x[1], tags:x[2], type:"person"
  }));
  const animals = rawAnimals.map(x => ({
    name:x[0], desc:x[1], tags:x[2], type:"animal"
  }));
  const other = rawOther.map(x => ({
    name:x[0], desc:x[1], tags:x[2],
    type:x[2].includes("place") ? "place" :
         x[2].includes("fiction") ? "fiction" :
         x[2].includes("object") ? "object" : "other"
  }));
  return [...people,...animals,...other,...customCandidates];
}

let pool = makeCandidates();

/* -------------------- SORU HAVUZU -------------------- */

const questions = [
  ["person","İnsan mı?","Is it a person?","all","person"],
  ["animal","Bir hayvan mı?","Is it an animal?","all","animal"],
  ["place","Bir yer mi?","Is it a place?","all","place"],
  ["object","Fiziksel bir nesne mi?","Is it a physical object?","all","object"],
  ["fiction","Kurgu dünyasından mı?","Is it fictional?","all","fiction"],
  ["food","Yiyecek mi?","Is it food?","all","food"],
  ["plant","Bir bitki mi?","Is it a plant?","all","plant"],
  ["concept","Soyut bir kavram mı?","Is it an abstract concept?","all","concept"],

  ["turkey","Türkiye ile bağlantılı mı?","Is it connected to Türkiye?","all","turkey"],
  ["living","Hâlâ hayatta mı?","Is this person alive?","person","living"],
  ["deceased","Vefat etmiş biri mi?","Is this person deceased?","person","deceased"],
  ["man","Erkek mi?","Is this person a man?","person","man"],
  ["woman","Kadın mı?","Is this person a woman?","person","woman"],
  ["singer","Şarkıcı mı?","Is this person a singer?","person","singer"],
  ["actor","Oyuncu mu?","Is this person an actor?","person","actor"],
  ["comedian","Komedyen mi?","Is this person a komedyen?","person","comedian"],
  ["tv","Televizyonla mı tanınıyor?","Known from television?","person","tv"],
  ["athlete","Sporcu mu?","Is this person an athlete?","person","athlete"],
  ["football","Futbolcu mu?","Is this person a footballer?","person","football"],
  ["basketball","Basketbolcu mu?","Is this person a basketball player?","person","basketball"],
  ["politician","Siyasetçi mi?","Is this person a politician?","person","politician"],
  ["science","Bilimle ilgili mi?","Is it related to science?","all","science"],
  ["creator","İnternette içerik üretiyor mu?","Is this person an online creator?","person","creator"],
  ["writer","Yazar mı?","Is this person a writer?","person","writer"],
  ["artist","Sanatçı mı?","Is this person an artist?","person","artist"],
  ["pet","Evde beslenebilir mi?","Can it be kept as a pet?","animal","pet"],
  ["wild","Vahşi doğada mı yaşar?","Does it live in the wild?","animal","wild"],
  ["mammal","Memeli mi?","Is it a mammal?","animal","mammal"],
  ["bird","Kuş mu?","Is it a bird?","animal","bird"],
  ["fish","Balık mı?","Is it a fish?","animal","fish"],
  ["insect","Böcek mi?","Is it an insect?","animal","insect"],
  ["water","Suda mı yaşar?","Does it live in water?","animal","water"],
  ["fly","Uçabilir mi?","Can it fly?","animal","fly"],
  ["city","Şehir mi?","Is it a city?","place","city"],
  ["country","Ülke mi?","Is it a country?","place","country"],
  ["capital","Bir ülkenin başkenti mi?","Is it a capital?","place","capital"],
  ["technology","Teknolojik bir şey mi?","Is it technology?","object","technology"],
  ["electronic","Elektronik mi?","Is it electronic?","object","electronic"],
  ["vehicle","Taşıt mı?","Is it a vehicle?","object","vehicle"],
  ["portable","Yanında taşıyabilir misin?","Can you carry it?","object","portable"],
  ["home","Evlerde bulunur mu?","Is it found in homes?","object","home"],
  ["game","Oyun mu?","Is it a game?","all","game"],
  ["movie","Filmle ilgili mi?","Related to movies?","fiction","movie"],
  ["book","Kitapla ilgili mi?","Related to books?","fiction","book"],
  ["hero","Bir kahraman mı?","Is it a hero?","fiction","hero"],
  ["music","Müzikle ilgili mi?","Related to music?","all","music"],
  ["flower","Çiçek mi?","Is it a flower?","plant","flower"],
  ["tree","Ağaç mı?","Is it a tree?","plant","tree"],
  ["natural","Doğal mı?","Does it occur naturally?","all","natural"]
];

function hasTag(c,key) {
  if (key === "person") return c.type === "person";
  if (key === "animal") return c.type === "animal";
  if (key === "place") return c.type === "place";
  return c.tags.includes(key);
}

function applies(q,c) {
  const scope = q[3];
  if (scope === "all") return true;
  if (scope === "person") return c.type === "person";
  if (scope === "animal") return c.type === "animal";
  if (scope === "place") return c.type === "place";
  if (scope === "object") return c.tags.includes("object");
  if (scope === "fiction") return c.tags.includes("fiction");
  if (scope === "plant") return c.tags.includes("plant");
  return true;
}

function modeFilter(c) {
  if (mode === "all") return true;
  if (mode === "people") return c.type === "person";
  if (mode === "animals") return c.type === "animal";
  if (mode === "places") return c.type === "place";
  if (mode === "fiction") return c.tags.includes("fiction");
  if (mode === "objects") return c.tags.includes("object") || c.tags.includes("food") || c.tags.includes("plant");
  return true;
}

function scoreCandidate(c) {
  let score = 0;
  let total = 0;

  for (const [key,value] of Object.entries(answers)) {
    if (value === "maybe" || value === "unknown") continue;
    const q = questions.find(x => x[0] === key);
    if (!q || !applies(q,c)) continue;

    const expected = hasTag(c,key);
    total++;

    if ((value === "yes" && expected) || (value === "no" && !expected)) {
      score += 1;
    }
  }

  return total ? score / total : 0.5;
}

function rankedCandidates() {
  return candidates
    .map(c => ({...c, score:scoreCandidate(c)}))
    .sort((a,b) => b.score - a.score);
}

function chooseQuestion() {
  const ranked = rankedCandidates();
  const available = questions.filter(q => !asked.includes(q[0]));

  const options = available.map(q => {
    const group = ranked.filter(c => applies(q,c));
    if (group.length < 2) return null;

    const yes = group.filter(c => hasTag(c,q[4])).length;
    const no = group.length - yes;
    if (!yes || !no) return null;

    const balance = 1 - Math.abs(yes-no)/group.length;
    const coverage = group.length / Math.max(1,ranked.length);
    return {q, value:balance * coverage};
  }).filter(Boolean);

  options.sort((a,b) => b.value-a.value);
  return options[0]?.q || null;
}

/* -------------------- ARAYÜZ EKLENTİLERİ -------------------- */

function addExtraControls() {
  if ($("extraControls")) return;

  const welcome = $("welcome");
  const box = document.createElement("div");
  box.id = "extraControls";
  box.innerHTML = `
    <div class="bt-control-row">
      <label>Oyun kategorisi
        <select id="modeSelect">
          <option value="all">Her şey</option>
          <option value="people">Sadece insanlar</option>
          <option value="animals">Sadece hayvanlar</option>
          <option value="places">Sadece yerler</option>
          <option value="objects">Nesneler ve yiyecekler</option>
          <option value="fiction">Kurgu karakterleri</option>
        </select>
      </label>
      <label>Zorluk
        <select id="difficultySelect">
          <option value="easy">Kolay</option>
          <option value="normal">Normal</option>
          <option value="hard">Zor</option>
        </select>
      </label>
    </div>
    <div class="bt-stats" id="statsPanel"></div>
    <div class="bt-custom">
      <strong>Listede olmayan bir şey mi var?</strong>
      <div class="bt-custom-row">
        <input id="customName" maxlength="60" placeholder="Bir isim yaz...">
        <select id="customType">
          <option value="person">İnsan</option>
          <option value="animal">Hayvan</option>
          <option value="place">Yer</option>
          <option value="object">Nesne</option>
          <option value="fiction">Kurgu</option>
        </select>
        <button type="button" id="customAdd">Ekle</button>
      </div>
      <small>Eklediklerin bu tarayıcıda saklanır.</small>
      <p id="customStatus"></p>
    </div>
  `;
  welcome.insertBefore(box, $("startBtn"));

  $("modeSelect").value = mode;
  $("difficultySelect").value = difficulty;

  $("modeSelect").onchange = e => {
    mode = e.target.value;
    saveSettings();
  };

  $("difficultySelect").onchange = e => {
    difficulty = e.target.value;
    saveSettings();
  };

  $("customAdd").onclick = addCustomCandidate;
  renderStats();
}

function addCustomCandidate() {
  const name = $("customName").value.trim();
  const type = $("customType").value;
  const status = $("customStatus");

  if (name.length < 2) {
    status.textContent = "Lütfen en az iki harfli bir isim yaz.";
    return;
  }

  if (pool.some(c => c.name.toLocaleLowerCase("tr") === name.toLocaleLowerCase("tr"))) {
    status.textContent = "Bu isim zaten listede var.";
    return;
  }

  const tags = [];
  if (type === "person") tags.push("living");
  if (type === "place") tags.push("place");
  if (type === "object") tags.push("object");
  if (type === "fiction") tags.push("fiction","character");

  const item = {
    name,
    desc: "Oyuncu tarafından eklenen içerik",
    type,
    tags,
    custom: true
  };

  customCandidates.push(item);
  localStorage.setItem(STORE.custom, JSON.stringify(customCandidates));
  pool = makeCandidates();

  $("customName").value = "";
  status.textContent = "Eklendi! Artık oyun havuzunda.";
}

function renderStats() {
  const panel = $("statsPanel");
  if (!panel) return;

  const badgeList = [
    ["first","İlk oyun","Bir oyun tamamla."],
    ["winner","Beyazıtör bildi","Bir tahmini doğru yap."],
    ["streak3","Seri yakaladın","3 doğru tahmin üst üste."],
    ["streak5","Durdurulamıyor","5 doğru tahmin üst üste."],
    ["collector","Meraklı oyuncu","10 oyun tamamla."]
  ];

  const earned = badgeList.filter(b => stats.badges.includes(b[0]));

  panel.innerHTML = `
    <div class="bt-stat-grid">
      <div><b>${stats.games}</b><span>Oyun</span></div>
      <div><b>${stats.correct}</b><span>Doğru</span></div>
      <div><b>${stats.points}</b><span>Puan</span></div>
      <div><b>${stats.bestStreak}</b><span>En iyi seri</span></div>
    </div>
    <div class="bt-badges">
      <strong>Rozetler</strong>
      <div>${earned.length ? earned.map(b => `<span title="${b[2]}">🏅 ${b[1]}</span>`).join("") : "<small>İlk rozetini kazanmak için oyna!</small>"}</div>
    </div>
  `;
}

function unlockBadges() {
  const earned = new Set(stats.badges);
  if (stats.games >= 1) earned.add("first");
  if (stats.correct >= 1) earned.add("winner");
  if (stats.streak >= 3) earned.add("streak3");
  if (stats.streak >= 5) earned.add("streak5");
  if (stats.games >= 10) earned.add("collector");
  stats.badges = [...earned];
}

/* -------------------- OYUN AKIŞI -------------------- */

function show(id) {
  ["welcome","question","result"].forEach(x => {
    $(x).classList.toggle("hide",x !== id);
  });
}

function questionLimit() {
  if (difficulty === "easy") return 10;
  if (difficulty === "hard") return 24;
  return 18;
}

function start() {
  pool = makeCandidates();
  candidates = pool.filter(modeFilter);
  asked = [];
  answers = {};
  currentGuess = null;
  guessLocked = false;
  roundStarted = Date.now();

  if (candidates.length < 2) {
    alert("Bu kategoride yeterli aday bulunamadı.");
    return;
  }

  $("feedback").textContent = "";
  $("backBtn").style.display = "none";
  nextQuestion();
}

function nextQuestion() {
  const limit = questionLimit();
  const ranked = rankedCandidates();
  const best = ranked[0];
  const second = ranked[1];

  const confidence = best && second ? best.score - second.score : 1;
  const q = chooseQuestion();

  if (
    asked.length >= limit ||
    !q ||
    (asked.length >= 5 && confidence > (difficulty === "hard" ? 0.28 : 0.42))
  ) {
    showGuess();
    return;
  }

  asked.push(q[0]);
  renderQuestion(q);
}

function renderQuestion(q) {
  $("qtag").textContent = (lang === "tr" ? "SORU " : "QUESTION ") + asked.length;
  $("qText").textContent = lang === "tr" ? q[1] : q[2];
  $("stepLabel").textContent = lang === "tr" ? "CEVAPLARINA GÖRE SORUYORUM" : "ADAPTING TO YOUR ANSWERS";
  $("stepCount").textContent = asked.length + " / " + questionLimit();
  $("meterFill").style.width = (asked.length / questionLimit() * 100) + "%";
  $("backBtn").style.display = asked.length ? "inline-block" : "none";
  show("question");
}

function showGuess() {
  const ranked = rankedCandidates();
  currentGuess = ranked[0] || null;
  guessLocked = false;

  if (!currentGuess) {
    $("guessTitle").textContent = "Bu kez bulamadım!";
    $("guessDesc").textContent = "Başka bir tur deneyebilir misin?";
    show("result");
    return;
  }

  $("resultTag").textContent = lang === "tr" ? "EN GÜÇLÜ TAHMİNİM" : "MY BEST GUESS";
  $("guessTitle").textContent = lang === "tr"
    ? `Aklındaki ${currentGuess.name} mi?`
    : `Are you thinking of ${currentGuess.name}?`;
  $("guessDesc").textContent = currentGuess.desc;
  $("stepLabel").textContent = lang === "tr" ? "TAHMİN" : "GUESS";
  $("stepCount").textContent = asked.length + " / " + questionLimit();
  $("meterFill").style.width = "100%";

  show("result");
  loadGuessImage(currentGuess.name);
}

async function loadGuessImage(name) {
  const old = $("guessImage");
  if (old) old.remove();

  const img = document.createElement("img");
  img.id = "guessImage";
  img.alt = name;
  img.className = "bt-guess-image";
  img.src = "https://www.wikidata.org/wiki/Special:FilePath/No_image_available.svg";
  $("guessDesc").after(img);

  try {
    const item = await findWikidataItem(name);
    if (!item) {
      img.remove();
      return;
    }
    const imageUrl = await getWikidataImage(item.id);
    if (imageUrl) img.src = imageUrl;
    else img.remove();
  } catch {
    img.remove();
  }
}

function finishGuess(correct) {
  if (guessLocked) return;
  guessLocked = true;

  stats.games++;

  if (correct) {
    stats.correct++;
    stats.streak++;
    stats.bestStreak = Math.max(stats.bestStreak,stats.streak);
    stats.bestQuestions = Math.min(stats.bestQuestions,asked.length);
    const base = difficulty === "hard" ? 30 : difficulty === "easy" ? 10 : 20;
    stats.points += Math.max(5,base - Math.max(0,asked.length - 5));
    $("feedback").textContent = lang === "tr"
      ? "Harika! Beyazıtör bildi! Puan kazandın."
      : "Great! Beyazitor guessed it. You earned points.";
  } else {
    stats.wrong++;
    stats.streak = 0;
    $("feedback").textContent = lang === "tr"
      ? "Bu sefer olmadı. Aklındaki şeyi aşağıdan ekleyebilirsin."
      : "Not this time. You can add the answer below.";
  }

  unlockBadges();
  saveStats();
  renderStats();

  $("correctBtn").disabled = true;
  $("wrongBtn").disabled = true;

  setTimeout(() => {
    $("correctBtn").disabled = false;
    $("wrongBtn").disabled = false;
    show("welcome");
  }, 1800);
}

$("startBtn").onclick = start;
$("correctBtn").onclick = () => finishGuess(true);
$("wrongBtn").onclick = () => finishGuess(false);

document.querySelectorAll(".answer").forEach(button => {
  button.onclick = () => {
    const key = asked[asked.length-1];
    if (!key) return;
    answers[key] = button.dataset.answer;
    nextQuestion();
  };
});

$("backBtn").onclick = () => {
  if (!asked.length) return;
  const key = asked.pop();
  delete answers[key];
  if (asked.length) {
    const previous = asked.pop();
    delete answers[previous];
  }
  nextQuestion();
};

/* -------------------- WIKIDATA -------------------- */

async function wikidataSearch(term,limit=8) {
  const language = lang === "tr" ? "tr" : "en";
  const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(term)}&language=${language}&uselang=${language}&format=json&origin=*&limit=${limit}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Wikidata bağlantı hatası");
  const data = await response.json();
  return data.search || [];
}

async function findWikidataItem(name) {
  const results = await wikidataSearch(name,5);
  if (!results.length) return null;
  const exact = results.find(x => (x.label || "").toLocaleLowerCase() === name.toLocaleLowerCase());
  return exact || results[0];
}

async function getWikidataImage(id) {
  const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${encodeURIComponent(id)}&props=claims&format=json&origin=*`;
  const response = await fetch(url);
  if (!response.ok) return null;
  const data = await response.json();
  const file = data.entities?.[id]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  if (!file) return null;
  return "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(file);
}

function addWikiCard(item, imageUrl) {
  const card = document.createElement("article");
  card.className = "wiki-item";

  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = item.label || "Wikidata görseli";
    img.loading = "lazy";
    card.appendChild(img);
  }

  const content = document.createElement("div");
  const title = document.createElement("h3");
  const desc = document.createElement("p");
  const link = document.createElement("a");

  title.textContent = item.label || item.id;
  desc.textContent = item.description || "Açıklama bulunamadı.";
  link.href = `https://www.wikidata.org/wiki/${encodeURIComponent(item.id)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Wikidata maddesini aç ↗";

  content.append(title,desc,link);
  card.appendChild(content);
  $("wikiResults").appendChild(card);
}

async function searchWiki(term) {
  const status = $("wikiStatus");
  const results = $("wikiResults");
  status.textContent = lang === "tr" ? "Wikidata'da aranıyor…" : "Searching Wikidata…";
  results.replaceChildren();

  try {
    const items = await wikidataSearch(term,8);
    if (!items.length) {
      status.textContent = lang === "tr" ? "Sonuç bulunamadı." : "No results found.";
      return;
    }

    status.textContent = lang === "tr" ? "Bulunan sonuçlar:" : "Search results:";
    for (const item of items) {
      let imageUrl = null;
      try {
        imageUrl = await getWikidataImage(item.id);
      } catch {}
      addWikiCard(item,imageUrl);
    }
  } catch {
    status.textContent = lang === "tr"
      ? "Wikidata'ya bağlanılamadı. Daha sonra tekrar dene."
      : "Could not connect to Wikidata. Try again later.";
  }
}

$("wikiForm").addEventListener("submit",e => {
  e.preventDefault();
  const term = $("wikiInput").value.trim();
  if (term) searchWiki(term);
});

/* -------------------- MÜZİK -------------------- */

function startMusic() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  audioCtx = audioCtx || new AC();
  if (audioCtx.state === "suspended") audioCtx.resume();

  const notes = [220,261.63,329.63,392,329.63,293.66,261.63,196];

  const play = () => {
    if (!musicOn || !audioCtx) return;
    const now = audioCtx.currentTime;
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = notes[noteIndex++ % notes.length];
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(.022,now+.2);
    gain.gain.exponentialRampToValueAtTime(.0001,now+1.8);

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);
    oscillator.start(now);
    oscillator.stop(now+1.9);
  };

  play();
  musicTimer = setInterval(play,900);
}

$("musicBtn").onclick = () => {
  musicOn = !musicOn;
  if (musicOn) {
    startMusic();
    $("musicLabel").textContent = lang === "tr" ? "Müziği kapat" : "Turn music off";
  } else {
    clearInterval(musicTimer);
    $("musicLabel").textContent = lang === "tr" ? "Müziği aç" : "Turn music on";
  }
};

/* -------------------- DİL -------------------- */

$("langBtn").onclick = () => {
  lang = lang === "tr" ? "en" : "tr";
  $("langBtn").textContent = lang === "tr" ? "TR / EN" : "EN / TR";

  $("musicLabel").textContent = musicOn
    ? (lang === "tr" ? "Müziği kapat" : "Turn music off")
    : (lang === "tr" ? "Müziği aç" : "Turn music on");

  $("artCaption").textContent = lang === "tr"
    ? "GECE BAŞLADI · SIRRINI TUT"
    : "THE NIGHT BEGINS · KEEP YOUR SECRET";

  $("introText").textContent = lang === "tr"
    ? "Bir şey düşün. Beyazıtör cevaplarına göre sorularını değiştirsin."
    : "Think of something. Beyazitor adapts its questions to your answers.";

  if (!$("question").classList.contains("hide") && asked.length) {
    const q = questions.find(x => x[0] === asked[asked.length-1]);
    if (q) renderQuestion(q);
  }
};

/* -------------------- BAŞLANGIÇ -------------------- */

addExtraControls();
renderStats();

$("musicLabel").textContent = "Müziği aç";
$("stepCount").textContent = "0 / 18";
