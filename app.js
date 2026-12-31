const pages = [...document.querySelectorAll(".page")];
const navItems = [...document.querySelectorAll(".nav-item")];
let currentPage = "home";
const toast = document.getElementById("toast");
let toastTimer;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}
function goToPage(name) {
  if (!pages.some(p => p.dataset.page === name)) return;
  if (document.getElementById("detailDrawer")?.classList.contains("open")) closeDrawer();
  currentPage = name;
  pages.forEach(page => {
    page.classList.toggle("active", page.dataset.page === name);
  });
  navItems.forEach(item => item.classList.toggle("active", item.dataset.page === name));
  window.scrollTo({top:0, behavior: document.body.classList.contains("no-motion") ? "auto" : "smooth"});
}
document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => goToPage(button.dataset.go)));
navItems.forEach(item => item.addEventListener("click", () => goToPage(item.dataset.page)));

const teams = [
  {name:"NAVI", tag:"NAVI", tier:"Tier 1", wins:28, points:1840, mark:"N"},
  {name:"VORTEX", tag:"VTX", tier:"Tier 1", wins:24, points:1725, mark:"V"},
  {name:"QUANTUM", tag:"QTM", tier:"Tier 2", wins:19, points:1480, mark:"Q"},
  {name:"RAVEN", tag:"RVN", tier:"Tier 2", wins:17, points:1320, mark:"R"},
  {name:"PHANTOM", tag:"PH", tier:"Tier 3", wins:11, points:980, mark:"P"},
  {name:"NORTH", tag:"NR", tier:"Tier 3", wins:8, points:760, mark:"N"}
];
const rankingList = document.getElementById("rankingList");
function renderRanking(query="") {
  rankingList.innerHTML = "";
  teams.filter(t => t.name.toLowerCase().includes(query.toLowerCase()) || t.tag.toLowerCase().includes(query.toLowerCase()))
    .sort((a,b)=>b.points-a.points).forEach((team,index)=>{
      const row = document.createElement("article");
      row.className = "rank-row";
      row.dataset.tier = team.tier.toLowerCase();
      row.innerHTML = `<div class="rank-team"><span class="rank-num">#${String(index+1).padStart(2,"0")}</span><span class="rank-badge">${escapeHtml(team.mark)}</span><div><div class="rank-name">${escapeHtml(team.name)}</div><div class="rank-tier">${escapeHtml(team.tier)} · ${escapeHtml(team.tag)}</div></div></div><div class="rank-wins">${team.wins} W</div><div class="rank-points">${team.points.toLocaleString("ru-RU")}</div>`;
      rankingList.appendChild(row);
    });
}
const teamCards = document.getElementById("teamCards");
function renderTeamCards(query="") {
  teamCards.innerHTML = "";
  teams.filter(t => t.name.toLowerCase().includes(query.toLowerCase()) || t.tag.toLowerCase().includes(query.toLowerCase()))
    .forEach(team=>{
      const card=document.createElement("article");
      card.className="team-card";
      card.dataset.tier = team.tier.toLowerCase();
      card.innerHTML=`<div class="team-card-top"><div class="team-card-logo">${escapeHtml(team.mark)}</div><span class="tier-badge">${escapeHtml(team.tier)}</span></div><h3>${escapeHtml(team.name)}</h3><p>Тег [${escapeHtml(team.tag)}] · Команда сообщества</p><div class="team-card-foot"><span>Победы <b>${team.wins}</b></span><span>Elo <b>${team.points}</b></span></div>`;
      card.addEventListener("click",()=>{openDrawer(team.name, `${team.tag} · КАРТОЧКА КОМАНДЫ`, `
        <div class="drawer-hero"><strong>${escapeHtml(team.name)}</strong></div>
        <div class="drawer-stats">
          <div class="drawer-stat"><small>ПОБЕДЫ</small><b>${team.wins}</b></div>
          <div class="drawer-stat"><small>RATING Elo</small><b>${team.points}</b></div>
          <div class="drawer-stat"><small>УРОВЕНЬ</small><b>${escapeHtml(team.tier)}</b></div>
        </div>
        <button class="primary-btn drawer-action" id="followTeam">В избранное</button>
      `);
      document.getElementById("followTeam")?.addEventListener("click", () => showToast(`Команда ${team.name} добавлена в избранное`));});
      teamCards.appendChild(card);
    });
}
renderRanking(); renderTeamCards();
document.getElementById("teamSearch").addEventListener("input",e=>renderRanking(e.target.value));
document.getElementById("clanSearch").addEventListener("input",e=>renderTeamCards(e.target.value));
document.querySelectorAll(".filter-row").forEach(row => {
  row.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
    if (button.hasAttribute("data-player-filter")) return;
    row.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const page = button.closest(".page");
    if (!page) return;
    if (page.dataset.page === "matches") {
      const status = { "Все":"all", "Live":"live", "Завершённые":"finished", "Будущие":"upcoming" }[button.textContent] || "all";
      renderMatches(status);
    } else if (page.dataset.page === "ranking" || page.dataset.page === "teams") {
      const tier = button.textContent === "Все" ? "all" : button.textContent.toLowerCase();
      page.querySelectorAll("[data-tier]").forEach(item => item.hidden = tier !== "all" && item.dataset.tier !== tier);
    } else if (page.dataset.page === "demos") {
      demoMapFilter = button.dataset.demoMap || "all";
      renderDemos();
    }
  }));
});
document.getElementById("refreshBtn").addEventListener("click",()=>{
  const btn=document.getElementById("refreshBtn");
  btn.style.transform="rotate(360deg)";
  setTimeout(()=>btn.style.transform="",350);
  renderRanking(document.getElementById("teamSearch").value);
  renderTeamCards(document.getElementById("clanSearch").value);
  showToast("Интерфейс обновлён");
});
document.getElementById("motionToggle").addEventListener("change",e=>document.body.classList.toggle("no-motion",!e.target.checked));
document.getElementById("compactToggle").addEventListener("change",e=>document.body.classList.toggle("compact",e.target.checked));

let matchCards = [...document.querySelectorAll('[data-match-status]')];
const matchList = document.getElementById("allMatchList");
const homeMatchList = document.getElementById("homeMatchList");
function makeMatchCard(match) {
  const status = ["upcoming","live","finished"].includes(match.status) ? match.status : "upcoming";
  const map = (Array.isArray(match.maps) ? match.maps[0] : "") || "";
  const date = String(match.match_date || "").slice(0,10);
  const card = document.createElement("article");
  card.className = `match-card${status === "live" ? " live-match" : ""}`;
  card.dataset.matchStatus = status;
  card.dataset.teamA = match.team_a || "";
  card.dataset.teamB = match.team_b || "";
  card.dataset.date = date;
  card.dataset.map = map;
  if (match.demo_url) card.dataset.demoUrl = match.demo_url;

  const meta = document.createElement("div");
  meta.className = "match-meta";
  const competition = document.createElement("span");
  competition.textContent = match.tournament_name || "Матч сообщества";
  const state = document.createElement("span");
  state.className = status === "upcoming" ? "upcoming" : "";
  state.textContent = status === "live" ? "● LIVE" : status === "finished" ? "Завершён" : (match.match_date || "Предстоящий матч");
  meta.append(competition,state);

  const teamsRow = document.createElement("div");
  teamsRow.className = "teams";
  const makeTeam = (name,right=false) => {
    const team = document.createElement("div");
    team.className = `team${right ? " right" : ""}`;
    const logo = document.createElement("div");
    logo.className = `team-logo${right ? " muted-logo" : ""}`;
    logo.textContent = name?.slice(0,1) || "?";
    const label = document.createElement("b");
    label.textContent = name || "TBD";
    team.append(logo,label);
    return team;
  };
  const score = document.createElement("div");
  score.className = `score${status === "upcoming" ? " pending" : ""}`;
  const scoreA = document.createElement("strong");
  scoreA.textContent = status === "upcoming" ? "—" : String(match.score_a ?? 0);
  const separator = document.createElement("i");
  separator.textContent = ":";
  const scoreB = document.createElement("strong");
  scoreB.textContent = status === "upcoming" ? "—" : String(match.score_b ?? 0);
  score.append(scoreA,separator,scoreB);
  teamsRow.append(makeTeam(match.team_a),score,makeTeam(match.team_b,true));
  card.append(meta,teamsRow);
  if (map) {
    const mapPreview = document.createElement("div");
    mapPreview.className = `match-map-preview ${mapClass(map)}`;
    const mapLabel = document.createElement("span");
    mapLabel.textContent = map;
    mapPreview.append(mapLabel);
    card.append(mapPreview);
  }
  return card;
}
function renderApiMatches(matches) {
  const all = matches.map(match => {
    let maps = [];
    try { maps = JSON.parse(match.maps_json || "[]"); }
    catch (error) { console.warn("Не удалось разобрать карты матча",error); }
    return {...match,maps:Array.isArray(maps) ? maps : []};
  });
  matchList.replaceChildren(...all.map(makeMatchCard));
  homeMatchList.replaceChildren(...all.slice(0,2).map(makeMatchCard));
  matchCards = [...matchList.querySelectorAll("[data-match-status]")];
  const activeFilter = document.querySelector('[data-page="matches"] .filter.active')?.textContent || "Все";
  renderMatches(({ "Все":"all", "Live":"live", "Завершённые":"finished", "Будущие":"upcoming" })[activeFilter] || "all");
}
function renderMatches(status="all") {
  if (!matchList) return;
  let visible = 0;
  matchCards.forEach(card => {
    const show = status === "all" || card.dataset.matchStatus === status;
    card.hidden = !show;
    if (show) visible += 1;
  });
  let empty = matchList.querySelector(".match-empty");
  if (!visible) {
    if (!empty) {
      empty = document.createElement("div");
      empty.className = "empty-state match-empty";
      matchList.appendChild(empty);
    }
    empty.innerHTML = `<div class="empty-icon">⌁</div><b>${status === "live" ? "Сейчас нет live-матчей" : "Матчи не найдены"}</b><p>Список обновится после публикации новых результатов.</p>`;
  } else if (empty) {
    empty.remove();
  }
}
renderMatches();

const demoList = document.getElementById("demoList");
let demoMapFilter = "all";
let availableDemos = [];
function renderDemos() {
  if (!demoList) return;
  const teamQuery = document.getElementById("demoTeamSearch").value.trim().toLowerCase();
  const dateQuery = document.getElementById("demoDateSearch").value;
  const records = availableDemos.filter(demo => {
    const teams = `${demo.team_a || ""} ${demo.team_b || ""}`.toLowerCase();
    const date = String(demo.match_date || "").slice(0,10);
    const maps = Array.isArray(demo.maps) ? demo.maps : [];
    return teams.includes(teamQuery) && (!dateQuery || date === dateQuery) &&
      (demoMapFilter === "all" || maps.includes(demoMapFilter));
  });
  if (!records.length) {
    demoList.innerHTML = `<div class="empty-state"><div class="empty-icon">▣</div><b>${teamQuery || dateQuery || demoMapFilter !== "all" ? "Демо по этому запросу не найдены" : "Записей пока нет"}</b><p>Когда администратор добавит файлы записей матчей, здесь можно будет найти их по команде и дате.</p></div>`;
    return;
  }
  demoList.replaceChildren();
  records.forEach(demo => {
    const maps = Array.isArray(demo.maps) ? demo.maps : [];
    const map = maps[0] || "CS2";
    const card = document.createElement("article");
    card.className = "demo-card";
    const thumb = document.createElement("div");
    thumb.className = `demo-map-thumb ${mapClass(map)}`;
    const mapName = document.createElement("span");
    mapName.textContent = map;
    thumb.append(mapName);
    const details = document.createElement("div");
    details.className = "demo-details";
    const teams = document.createElement("b");
    teams.textContent = `${demo.team_a} vs ${demo.team_b}`;
    const info = document.createElement("small");
    info.textContent = `${String(demo.match_date || "Дата не указана").slice(0,10)} · ${map}`;
    details.append(teams,info);
    const link = document.createElement("a");
    link.className = "secondary-btn";
    link.href = demo.demo_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Открыть демо";
    card.append(thumb,details,link);
    demoList.append(card);
  });
}
function mapClass(map) {
  return ({ "Dust II":"dust2-map", Mirage:"mirage-map", Vertigo:"vertigo-map" })[map] || "";
}
document.getElementById("demoTeamSearch")?.addEventListener("input", renderDemos);
document.getElementById("demoDateSearch")?.addEventListener("input", renderDemos);
renderDemos();
document.querySelectorAll("[data-map]").forEach(card => card.addEventListener("click", () => {
  document.getElementById("demoMapSearch")?.focus();
  goToPage("demos");
  const filter = document.querySelector(`[data-demo-map="${card.dataset.map}"]`);
  if (filter) filter.click();
}));

const splashScreen = document.getElementById("splashScreen");
window.setTimeout(() => splashScreen?.classList.add("splash-hidden"), 1100);

let players = [
  { name:"miracle", team:"NAVI", role:"AWPER", rating:1.24, kd:1.31, adr:78.4, kast:74, country:"Ukraine", hot:true },
  { name:"s1mple", team:"NAVI", role:"RIFLER", rating:1.19, kd:1.27, adr:81.2, kast:72, country:"Ukraine", hot:true },
  { name:"Kryzz", team:"VORTEX", role:"IGL", rating:1.14, kd:1.08, adr:76.8, kast:71, country:"Kazakhstan", hot:false },
  { name:"N7", team:"QUANTUM", role:"ENTRY", rating:1.11, kd:1.16, adr:82.1, kast:68, country:"Russia", hot:true },
  { name:"Oner", team:"RAVEN", role:"SUPPORT", rating:1.06, kd:1.03, adr:71.6, kast:76, country:"Georgia", hot:false },
  { name:"F1re", team:"PHANTOM", role:"FLEX", rating:1.02, kd:0.98, adr:69.9, kast:70, country:"Belarus", hot:false }
];

const playerGrid = document.getElementById("playerGrid");
let playerFilter = "all";
let compareMode = false;
const compareSelection = [];

function renderPlayers(query="", filter=playerFilter) {
  if (!playerGrid) return;
  const filtered = players.filter(player =>
    `${player.name} ${player.team} ${player.country}`.toLowerCase().includes(query.toLowerCase()) &&
    (filter === "all" || (filter === "top" && player.rating >= 1.12) || (filter === "hot" && player.hot))
  );
  playerGrid.innerHTML = filtered.map(player => `
    <article class="player-card" data-player="${escapeHtml(player.name)}">
      <div class="player-card-head"><div class="player-avatar">${escapeHtml(player.name.slice(0,1).toUpperCase())}</div><span class="player-rating">${player.rating.toFixed(2)}</span></div>
      <h3>${escapeHtml(player.name)}</h3><p>${escapeHtml(player.team)} · ${escapeHtml(player.role)} · ${escapeHtml(player.country)}</p>
      <div class="player-mini-stats"><div><small>K/D</small><b>${player.kd}</b></div><div><small>ADR</small><b>${player.adr}</b></div><div><small>KAST</small><b>${player.kast}%</b></div></div>
    </article>
  `).join("");
  playerGrid.querySelectorAll(".player-card").forEach(card => card.addEventListener("click", () => {
    if (compareMode) selectPlayerForCompare(card.dataset.player);
    else openPlayerDrawer(card.dataset.player);
  }));
}

function selectPlayerForCompare(name) {
  const existing = compareSelection.indexOf(name);
  if (existing >= 0) compareSelection.splice(existing,1);
  else if (compareSelection.length < 2) compareSelection.push(name);
  if (compareSelection.length < 2) {
    showToast(`Выбрано ${compareSelection.length} из 2 игроков`);
    return;
  }
  const first = players.find(player => player.name === compareSelection[0]);
  const second = players.find(player => player.name === compareSelection[1]);
  if (!first || !second) return;
  const stats = [["Rating",first.rating,second.rating],["K/D",first.kd,second.kd],["ADR",first.adr,second.adr],["KAST",`${first.kast}%`,`${second.kast}%`]];
  openDrawer("Сравнение игроков","СТАТИСТИКА",`
    <div class="compare-players"><div><span class="player-avatar">${escapeHtml(first.name[0])}</span><b>${escapeHtml(first.name)}</b></div><div><span class="player-avatar">${escapeHtml(second.name[0])}</span><b>${escapeHtml(second.name)}</b></div></div>
    <div class="compare-stat-list">${stats.map(row=>`<div class="compare-stat"><span>${row[0]}</span><b>${row[1]}</b><b>${row[2]}</b></div>`).join("")}</div>
  `);
  compareMode = false;
  compareSelection.length = 0;
  document.getElementById("compareBtn").textContent = "Сравнить";
  document.getElementById("compareBtn").classList.remove("active");
}

function openDrawer(title, eyebrow, content) {
  document.getElementById("drawerTitle").textContent = title;
  document.getElementById("drawerEyebrow").textContent = eyebrow;
  document.getElementById("drawerContent").innerHTML = content;
  document.getElementById("detailDrawer").classList.add("open");
  document.getElementById("detailDrawer").setAttribute("aria-hidden","false");
  document.getElementById("modalBackdrop").classList.add("open");
}

function closeDrawer() {
  document.getElementById("detailDrawer").classList.remove("open");
  document.getElementById("detailDrawer").setAttribute("aria-hidden","true");
  document.getElementById("modalBackdrop").classList.remove("open");
}

function openPlayerDrawer(name) {
  const player = players.find(item => item.name === name);
  if (!player) return;
  openDrawer(player.name, `${player.team} · ПРОФИЛЬ ИГРОКА`, `
    <div class="drawer-hero"><strong>${escapeHtml(player.name)}</strong></div>
    <div class="drawer-stats">
      <div class="drawer-stat"><small>RATING 2.0</small><b>${player.rating}</b></div>
      <div class="drawer-stat"><small>K/D</small><b>${player.kd}</b></div>
      <div class="drawer-stat"><small>ADR</small><b>${player.adr}</b></div>
      <div class="drawer-stat"><small>KAST</small><b>${player.kast}%</b></div>
      <div class="drawer-stat"><small>РОЛЬ</small><b>${escapeHtml(player.role)}</b></div>
      <div class="drawer-stat"><small>СТРАНА</small><b>${escapeHtml(player.country)}</b></div>
    </div>
    <button class="primary-btn drawer-action" id="followPlayer">Следить за игроком</button>
  `);
  document.getElementById("followPlayer").addEventListener("click", () => showToast(`Игрок ${player.name} добавлен в избранное`));
}

renderPlayers();
document.getElementById("playerSearch")?.addEventListener("input", event => renderPlayers(event.target.value));
document.querySelectorAll("[data-player-filter]").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll("[data-player-filter]").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  playerFilter = button.dataset.playerFilter;
  renderPlayers(document.getElementById("playerSearch")?.value || "", playerFilter);
}));
document.getElementById("compareBtn")?.addEventListener("click", event => {
  compareMode = !compareMode;
  compareSelection.length = 0;
  event.currentTarget.textContent = compareMode ? "Выбери 2 игроков" : "Сравнить";
  event.currentTarget.classList.toggle("active",compareMode);
  if (compareMode) showToast("Выбери две карточки игроков");
});

document.getElementById("closeDrawer").addEventListener("click", closeDrawer);
document.getElementById("modalBackdrop").addEventListener("click", closeDrawer);

const teamSearch = document.getElementById("clanSearch");
document.querySelectorAll(".team-card").forEach(card => card.addEventListener("dblclick", () => showToast("Открыты подробности команды")));

document.getElementById("registerBtn").addEventListener("click", () => openDrawer("Community Cup #01", "РЕГИСТРАЦИЯ НА ТУРНИР", `
  <div class="drawer-hero"><strong>Community<br>Cup</strong></div>
  <div class="drawer-stats">
    <div class="drawer-stat"><small>ФОРМАТ</small><b>BO3</b></div>
    <div class="drawer-stat"><small>МЕСТ</small><b>16</b></div>
    <div class="drawer-stat"><small>СТАРТ</small><b>18 ЯНВ</b></div>
  </div>
  <label class="setting-row" style="margin-top:12px;border:1px solid var(--stroke);border-radius:12px"><div><b>Подать заявку от команды</b><small>Нужен номер состава и лидер команды</small></div></label>
  <button class="primary-btn drawer-action" id="sendRegistration">Отправить заявку</button>
`));
document.addEventListener("click", event => {
  if (event.target?.id === "sendRegistration") {
    closeDrawer();
    showToast("Заявки на турнир пока не подключены к серверу");
  }
});

const globalSearch = document.getElementById("globalSearch");
const searchResults = document.getElementById("searchResults");
function renderGlobalSearch(query) {
  const value = query.trim().toLowerCase();
  if (!value) {
    searchResults.classList.remove("open");
    searchResults.innerHTML = "";
    return;
  }
  const teamMatches = teams.filter(team => `${team.name} ${team.tag}`.toLowerCase().includes(value)).slice(0,4).map(team => ({ badge:team.mark, title:team.name, meta:`Команда · ${team.tier}`, action:"teams" }));
  const playerMatches = players.filter(player => `${player.name} ${player.team}`.toLowerCase().includes(value)).slice(0,4).map(player => ({ badge:player.name[0].toUpperCase(), title:player.name, meta:`Игрок · ${player.team}`, action:"players" }));
  const results = [...teamMatches, ...playerMatches];
  searchResults.innerHTML = results.length ? results.map((item,index) => `
    <button class="search-result" data-result-index="${index}" data-result-page="${item.action}" data-result-title="${escapeHtml(item.title)}">
      <span class="search-result-badge">${escapeHtml(item.badge)}</span><div><b>${escapeHtml(item.title)}</b><small>${escapeHtml(item.meta)}</small></div>
    </button>
  `).join("") : `<div class="search-result"><div><b>Ничего не найдено</b><small>Попробуйте другой запрос</small></div></div>`;
  searchResults.classList.add("open");
  searchResults.querySelectorAll("[data-result-page]").forEach(button => button.addEventListener("click", () => {
    goToPage(button.dataset.resultPage);
    searchResults.classList.remove("open");
    globalSearch.value = "";
  }));
}
globalSearch?.addEventListener("input", event => renderGlobalSearch(event.target.value));
globalSearch?.addEventListener("keydown", event => {
  if (event.key === "Escape") { searchResults.classList.remove("open"); globalSearch.blur(); }
});
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    globalSearch?.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest(".global-search") && !event.target.closest(".search-results")) searchResults.classList.remove("open");
});

document.getElementById("notificationBtn")?.addEventListener("click", () => showToast("Новых уведомлений нет"));

const GOOGLE_CLIENT_ID = "680775501204-00l29dti12dlcuugmpe7vv0ck9alob8p.apps.googleusercontent.com";
const API_BASE = "https://csmo-backend.onrender.com";
const API_STORAGE_KEY = "csmo.api.url";
let googleIdToken = "";
let currentUser = null;

function getApiBase() {
  return localStorage.getItem(API_STORAGE_KEY) || API_BASE;
}

function readGoogleRedirectResponse() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const credential = params.get("google_credential");
  const error = params.get("google_auth_error");
  if (credential || error) {
    window.history.replaceState(null,"",`${window.location.pathname}${window.location.search}`);
  }
  if (credential) {
    googleIdToken = credential;
    sessionStorage.setItem("csmo.google.id-token",credential);
  } else if (error) {
    googleIdToken = "";
    sessionStorage.removeItem("csmo.google.id-token");
  }
  return error;
}

async function apiRequest(path, options={}) {
  const base = getApiBase();
  if (!base) throw new Error("Адрес backend API не настроен");
  const headers = new Headers(options.headers || {});
  headers.set("Accept","application/json");
  if (options.body) headers.set("Content-Type","application/json");
  if (googleIdToken) headers.set("X-Google-Id-Token",googleIdToken);
  const initData = window.Telegram?.WebApp?.initData;
  if (initData) headers.set("X-Tg-Init-Data",initData);
  const response = await fetch(`${base.replace(/\/+$/,"")}${path}`, {...options,headers});
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.detail || `Ошибка сервера (${response.status})`);
  return payload;
}

function setAuthStatus(message, isError=false) {
  const status = document.getElementById("authStatus");
  status.textContent = message;
  status.classList.toggle("error",isError);
}

function showAuthGate() {
  document.getElementById("authGate").hidden = false;
  document.querySelector(".app-shell").classList.add("app-locked");
}

function enterAuthenticatedApp(user) {
  currentUser = user;
  document.getElementById("authLaunchBtn").hidden = true;
  document.getElementById("authGate").hidden = true;
  document.querySelector(".app-shell").classList.remove("app-locked");
  profile = {
    ...profile,
    name:user.display_name || profile.name,
    bio:user.bio || "",
    gameId:user.game_id || "",
    country:user.country || "",
    avatar:user.avatar_url || "",
    telegram:telegramUser?.username ? `@${telegramUser.username}` : (user.telegram_username ? `@${user.telegram_username}` : ""),
    medals:(user.medals || []).map(medal => ({name:medal.title,image:`${medal.code}.png`}))
  };
  renderProfile();
  document.getElementById("profileAccountStatus").textContent = `Google · ${user.email || "аккаунт подключён"}`;
  document.getElementById("logoutBtn").hidden = false;
  const canModerate = (user.perms || []).includes("console.access") &&
    (user.perms || []).some(permission => ["bans.manage","badges.manage","users.view"].includes(permission));
  const adminNav = document.querySelector(".admin-nav-item");
  adminNav.hidden = !canModerate;
  document.getElementById("demoAdminPanel").hidden = !(user.perms || []).includes("content.write");
  document.getElementById("consoleRole").textContent = `Доступ: ${user.role || "user"} · Проверка разрешений включена`;
  if (canModerate) {
    loadAdminUsers("");
    loadMedalCatalog();
  }
  setAuthStatus("");
}

const googleRedirectError = readGoogleRedirectResponse();

function initializeGoogleSignIn(attempt=0) {
  if (window.google?.accounts?.id) {
    window.google.accounts.id.initialize({
      client_id:GOOGLE_CLIENT_ID,
      ux_mode:"redirect",
      login_uri:`${getApiBase().replace(/\/+$/,"")}/auth/google/callback`,
      auto_select:false
    });
    window.google.accounts.id.renderButton(document.getElementById("googleSignInButton"),{theme:"filled_blue",size:"large",shape:"pill",text:"signin_with",width:260});
    return;
  }
  if (attempt < 20) window.setTimeout(() => initializeGoogleSignIn(attempt+1),250);
  else setAuthStatus("Не удалось загрузить Google Sign-In. Проверь подключение к интернету.",true);
}
initializeGoogleSignIn();

const apiUrlInput = document.getElementById("apiUrlInput");
apiUrlInput.value = getApiBase();
document.getElementById("saveApiUrl").addEventListener("click",() => {
  const raw = apiUrlInput.value.trim();
  try {
    const parsed = new URL(raw);
    if (!["https:","http:"].includes(parsed.protocol) || (parsed.protocol === "http:" && !["localhost","127.0.0.1"].includes(parsed.hostname)) || parsed.username || parsed.password || parsed.search || parsed.hash) {
      throw new Error("Укажи HTTPS-адрес API без логина, пароля и параметров");
    }
    localStorage.setItem(API_STORAGE_KEY,parsed.origin);
    apiUrlInput.value = parsed.origin;
    setAuthStatus("Адрес API сохранён. Теперь войди через Google.");
    showToast("Адрес backend сохранён");
  } catch (error) {
    setAuthStatus(error.message || "Неверный URL API",true);
  }
});
const isLocalPreview = ["localhost","127.0.0.1"].includes(location.hostname);
document.getElementById("previewEntry").hidden = !isLocalPreview;
document.getElementById("previewEntry").addEventListener("click",() => {
  document.getElementById("authGate").hidden = true;
  document.querySelector(".app-shell").classList.remove("app-locked");
});
document.getElementById("authLaunchBtn").addEventListener("click",showAuthGate);
document.getElementById("logoutBtn").addEventListener("click",() => {
  sessionStorage.removeItem("csmo.google.id-token");
  googleIdToken = "";
  currentUser = null;
  document.querySelector(".admin-nav-item").hidden = true;
  document.getElementById("logoutBtn").hidden = true;
  document.getElementById("authLaunchBtn").hidden = false;
  document.getElementById("profileAccountStatus").textContent = "Локальный предпросмотр";
  if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
  if (isLocalPreview) {
    showToast("Вы вышли из Google-аккаунта");
  } else {
    showAuthGate();
    setAuthStatus("Выйди из аккаунта или войди под другим Google-профилем.");
  }
});

googleIdToken = sessionStorage.getItem("csmo.google.id-token") || "";
if (googleIdToken) {
  apiRequest("/me").then(enterAuthenticatedApp).catch(error => {
    sessionStorage.removeItem("csmo.google.id-token");
    googleIdToken = "";
    showAuthGate();
    setAuthStatus(`Сеанс завершён: ${error.message}`,true);
  });
} else if (googleRedirectError) {
  showAuthGate();
  setAuthStatus(googleRedirectError,true);
} else if (!isLocalPreview) {
  showAuthGate();
}

async function syncPublicData() {
  try {
    const base = getApiBase();
    if (!base) return;
    const response = await fetch(`${base.replace(/\/+$/,"")}/public/overview`, { cache:"no-store" });
    if (!response.ok) return;
    const data = await response.json();
    if (Array.isArray(data.teams) && data.teams.length) {
      teams.splice(0, teams.length, ...data.teams.map((team,index) => ({
        name:team.name,
        tag:team.name?.slice(0,3).toUpperCase() || "TM",
        tier:index < 2 ? "Tier 1" : index < 5 ? "Tier 2" : "Tier 3",
        wins:team.wins || 0,
        points:team.world_rank ? Math.max(300, 2000 - team.world_rank * 20) : 300,
        mark:team.name?.[0]?.toUpperCase() || "T"
      })));
      renderRanking(document.getElementById("teamSearch").value);
      renderTeamCards(document.getElementById("clanSearch").value);
    }
    if (Array.isArray(data.players)) {
      players = data.players.map(player => ({
        name:player.nickname,
        team:data.teams.find(team => team.id === player.team_id)?.name || "Без команды",
        role:player.role || "Игрок",
        rating:Number(player.rating_20 || 0),
        kd:Number(player.kd || 0),
        adr:Number(player.adr || 0),
        kast:Number(player.kast || 0),
        country:player.country || "—",
        hot:Number(player.rating_20 || 0) >= 1.1
      }));
      renderPlayers(document.getElementById("playerSearch").value);
    }
    if (Array.isArray(data.matches) && data.matches.length) renderApiMatches(data.matches);
    document.getElementById("overviewTeams").textContent = String(data.teams?.length ?? 0);
    document.getElementById("overviewPlayers").textContent = String(data.players?.length ?? 0);
    document.getElementById("overviewMatches").textContent = String(data.matches?.length ?? 0);
    document.getElementById("overviewTournaments").textContent = String(data.tournaments?.length ?? 0);
    document.getElementById("overviewSource").textContent = "Данные CSMO";
    const demos = await fetch(`${base.replace(/\/+$/,"")}/public/demos`,{cache:"no-store"});
    if (!demos.ok) throw new Error(`API демо вернул ошибку ${demos.status}`);
    const demoData = await demos.json();
    availableDemos = (demoData.demos || []).map(demo => {
      let maps = [];
      try { maps = JSON.parse(demo.maps_json || "[]"); }
      catch (error) { console.warn("Не удалось разобрать список карт матча",error); }
      return {...demo,maps:Array.isArray(maps) ? maps : []};
    });
    renderDemos();
  } catch (error) {
    console.warn("Не удалось загрузить данные backend",error);
  }
}
syncPublicData();

const profileStorageKey = "csmo.profile.v1";
const telegramUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
const defaultProfile = {
  name: telegramUser?.first_name || telegramUser?.username || "Игрок CSMO",
  bio: "",
  gameId: "",
  country: "",
  avatar: "",
  telegram: telegramUser?.username ? `@${telegramUser.username}` : ""
};
let profile = { ...defaultProfile };
try {
  const saved = localStorage.getItem(profileStorageKey);
  if (saved) profile = { ...profile, ...JSON.parse(saved) };
} catch (error) {
  console.error("Не удалось загрузить профиль из локального хранилища", error);
  showToast("Не удалось загрузить сохранённый профиль");
}

function detectedCountry() {
  const region = (navigator.language || "").split("-")[1]?.toUpperCase();
  const countryNames = new Intl.DisplayNames(["ru"], { type:"region" });
  if (!region || region.length !== 2) return "";
  return countryNames.of(region) || "";
}

function renderProfile() {
  document.getElementById("profileDisplayName").textContent = profile.name || "Игрок CSMO";
  document.getElementById("profileBio").textContent = profile.bio || "Добавь короткое описание профиля";
  document.getElementById("profileGameId").textContent = profile.gameId || "Не указан";
  document.getElementById("profileTelegram").textContent = profile.telegram || "@не подключён";
  document.getElementById("profileCountry").textContent = profile.country || detectedCountry() || "Не указана";
  document.getElementById("profileAvatar").src = profile.avatar || "assets/silhouette.png";
  const medals = document.getElementById("profileMedals");
  const awarded = Array.isArray(profile.medals) ? profile.medals : [];
  medals.innerHTML = awarded.length ? awarded.map(medal => `<div class="earned-medal"><img src="medals/${medal.image}" alt=""><b>${medal.name}</b></div>`).join("") :
    `<div class="empty-state"><div class="empty-icon">◇</div><b>Медалей пока нет</b><p>Награды появятся после участия в турнирах сообщества.</p></div>`;
}

async function saveProfile() {
  if (googleIdToken) {
    try {
      const user = await apiRequest("/profile/update", {
        method:"POST",
        body:JSON.stringify({display_name:profile.name,country:profile.country,bio:profile.bio,game_id:profile.gameId})
      });
      currentUser = user;
      profile = {...profile,name:user.display_name,country:user.country,bio:user.bio,gameId:user.game_id || "",avatar:user.avatar_url || profile.avatar};
      renderProfile();
      closeDrawer();
      showToast("Профиль сохранён");
      return;
    } catch (error) {
      console.error("Не удалось сохранить профиль на сервере",error);
      showToast(`Не удалось сохранить профиль: ${error.message}`);
      return;
    }
  }
  try {
    localStorage.setItem(profileStorageKey, JSON.stringify(profile));
    renderProfile();
    closeDrawer();
    showToast("Профиль сохранён на этом устройстве (предпросмотр)");
  } catch (error) {
    console.error("Не удалось сохранить профиль", error);
    showToast("Не удалось сохранить профиль: проверьте свободное место");
  }
}

function openProfileEditor() {
  const safe = value => String(value || "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
  openDrawer("Редактировать профиль", "ПЕРСОНАЛЬНЫЕ ДАННЫЕ", `
    <form id="profileForm" class="profile-form">
      <label>Игровой ник <input id="editProfileName" maxlength="24" value="${safe(profile.name)}" required></label>
      <small class="field-counter"><span id="nameCounter">${profile.name.length}</span>/24</small>
      <label>Игровой ID <input id="editGameId" maxlength="32" value="${safe(profile.gameId)}" placeholder="Твой ID в игре"></label>
      <label>Страна <input id="editCountry" maxlength="40" value="${safe(profile.country || detectedCountry())}" placeholder="Не удалось определить автоматически"></label>
      <label>О себе <textarea id="editProfileBio" maxlength="120" rows="3" placeholder="Расскажи о себе">${safe(profile.bio)}</textarea></label>
      <small class="field-counter"><span id="bioCounter">${profile.bio.length}</span>/120</small>
      <p class="form-note">Страна определяется приблизительно по языку браузера. Проверь и измени её вручную при необходимости.</p>
      <button class="primary-btn drawer-action" type="submit">Сохранить профиль</button>
    </form>
  `);
  const form = document.getElementById("profileForm");
  const nameInput = document.getElementById("editProfileName");
  const bioInput = document.getElementById("editProfileBio");
  nameInput.addEventListener("input", () => document.getElementById("nameCounter").textContent = nameInput.value.length);
  bioInput.addEventListener("input", () => document.getElementById("bioCounter").textContent = bioInput.value.length);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (name.length < 2) {
      showToast("Игровой ник должен быть не короче 2 символов");
      return;
    }
    profile = {
      ...profile,
      name:name.slice(0,24),
      gameId:document.getElementById("editGameId").value.trim().slice(0,32),
      country:document.getElementById("editCountry").value.trim().slice(0,40),
      bio:bioInput.value.trim().slice(0,120)
    };
    saveProfile();
  });
}

renderProfile();
document.getElementById("editProfile").addEventListener("click", openProfileEditor);
document.getElementById("avatarFile").addEventListener("change", event => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showToast("Выберите изображение PNG, JPG или WebP");
    event.target.value = "";
    return;
  }
  if (file.size > 1_000_000) {
    showToast("Размер аватара должен быть не больше 1 МБ");
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    const dataUrl = String(reader.result);
    if (googleIdToken) {
      apiRequest("/profile/avatar",{method:"POST",body:JSON.stringify({data_url:dataUrl})}).then(() => {
        profile.avatar = dataUrl;
        renderProfile();
        showToast("Аватар обновлён");
      }).catch(error => {
        console.error("Не удалось сохранить аватар на сервере",error);
        showToast(`Не удалось сохранить аватар: ${error.message}`);
      });
      return;
    }
    profile.avatar = dataUrl;
    try {
      localStorage.setItem(profileStorageKey, JSON.stringify(profile));
      renderProfile();
      showToast("Аватар обновлён на этом устройстве (предпросмотр)");
    } catch (error) {
      console.error("Не удалось сохранить аватар", error);
      showToast("Не удалось сохранить аватар");
    }
  });
  reader.addEventListener("error", () => showToast("Не удалось прочитать изображение"));
  reader.readAsDataURL(file);
});

document.querySelectorAll("[data-copy-value]").forEach(button => button.addEventListener("click", async () => {
  const value = profile[button.dataset.copyValue];
  if (!value) {
    showToast(button.dataset.copyValue === "gameId" ? "Сначала добавь игровой ID в профиль" : "Telegram не подключён");
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    showToast("Скопировано");
  } catch (error) {
    console.error("Не удалось скопировать значение", error);
    showToast("Не удалось скопировать. Проверь разрешения браузера");
  }
}));

let selectedAdminTarget = null;
let selectedMedalCode = "";
let adminSearchTimer;
const medalCatalog = [
  {code:"silver",title:"Silver Star"},{code:"blue",title:"Blue Star"},
  {code:"green",title:"Green Star"},{code:"indigo",title:"Indigo Star"},
  {code:"purple",title:"Purple Star"},{code:"red",title:"Red Star"}
];

async function loadMedalCatalog() {
  try {
    const result = await apiRequest("/public/medals");
    const available = result.medals?.length ? result.medals : medalCatalog;
    const picker = document.getElementById("adminMedalPicker");
    picker.replaceChildren();
    available.forEach(medal => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "medal-option";
      option.dataset.code = medal.code;
      const image = document.createElement("img");
      image.src = `medals/${medal.code}.png`;
      image.alt = "";
      const title = document.createElement("span");
      title.textContent = medal.title;
      option.append(image,title);
      option.addEventListener("click",() => {
        picker.querySelectorAll(".medal-option").forEach(item => item.classList.remove("active"));
        option.classList.add("active");
        selectedMedalCode = medal.code;
      });
      picker.append(option);
    });
  } catch (error) {
    console.error("Не удалось загрузить каталог медалей",error);
    document.getElementById("adminMedalPicker").textContent = `Не удалось загрузить медали: ${error.message}`;
  }
}

async function loadAdminUsers(query) {
  if (!currentUser?.perms?.includes("users.view")) return;
  const results = document.getElementById("userAdminResults");
  results.textContent = "Поиск…";
  try {
    const data = await apiRequest(`/dev/users?q=${encodeURIComponent(query)}`);
    results.replaceChildren();
    if (!data.users?.length) {
      results.textContent = query ? "Игроки не найдены" : "Введи ник, ID игрока или Telegram ID";
      return;
    }
    data.users.forEach(user => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "admin-user-result";
      const name = document.createElement("b");
      name.textContent = user.display_name || user.username || `Игрок ${user.tg_id}`;
      const detail = document.createElement("small");
      detail.textContent = `Игра ${user.game_id || "—"} · TG ${user.telegram_id || "—"} · ${user.role}${user.is_banned ? " · ЗАБЛОКИРОВАН" : ""}`;
      button.append(name,detail);
      button.addEventListener("click",() => selectAdminUser(user));
      results.append(button);
    });
  } catch (error) {
    results.textContent = `Не удалось выполнить поиск: ${error.message}`;
  }
}

function selectAdminUser(user) {
  selectedAdminTarget = user;
  document.getElementById("selectedAdminUser").hidden = false;
  document.getElementById("adminUserName").textContent = user.display_name || user.username || `Игрок ${user.tg_id}`;
  document.getElementById("adminUserIds").textContent = `Игровой ID: ${user.game_id || "—"} · CSMO ID: ${user.custom_id || "—"} · TG: ${user.telegram_id || "не привязан"} · UID: ${user.tg_id}${user.email ? ` · ${user.email}` : ""}`;
  document.getElementById("adminUserRole").textContent = user.role;
  document.getElementById("adminBanBtn").textContent = user.is_banned ? "Разблокировать игрока" : "Заблокировать игрока";
  document.getElementById("banDuration").disabled = Boolean(user.is_banned);
  document.getElementById("confirmPermanent").closest("label").hidden = Boolean(user.is_banned);
  const roleIssue = document.getElementById("roleIssue");
  roleIssue.hidden = currentUser?.role !== "owner" || user.role === "owner";
  document.getElementById("adminRoleSelect").value = ["user","moderator","admin"].includes(user.role) ? user.role : "user";
}

document.getElementById("userAdminSearch").addEventListener("input",event => {
  clearTimeout(adminSearchTimer);
  adminSearchTimer = setTimeout(() => loadAdminUsers(event.target.value.trim()),250);
});

document.getElementById("adminBanBtn").addEventListener("click",async () => {
  if (!selectedAdminTarget) return;
  const reason = document.getElementById("adminReason").value.trim();
  if (!reason) {
    showToast("Укажи причину действия");
    return;
  }
  try {
    if (selectedAdminTarget.is_banned) {
      await apiRequest(`/dev/unban/${selectedAdminTarget.tg_id}`,{method:"POST"});
      showToast("Игрок разблокирован");
    } else {
      const permanent = document.getElementById("banDuration").value === "permanent";
      const confirm = document.getElementById("confirmPermanent").checked;
      if (permanent && !confirm) {
        showToast("Подтверди бессрочную блокировку");
        return;
      }
      await apiRequest("/dev/ban",{
        method:"POST",
        body:JSON.stringify({
          target_tg_id:selectedAdminTarget.tg_id,
          permanent,
          duration_seconds:permanent ? null : Number(document.getElementById("banDuration").value),
          reason,
          confirm
        })
      });
      showToast("Игрок заблокирован");
    }
    await loadAdminUsers(document.getElementById("userAdminSearch").value.trim());
    document.getElementById("selectedAdminUser").hidden = true;
  } catch (error) {
    console.error("Ошибка модерации аккаунта",error);
    showToast(`Действие отклонено: ${error.message}`);
  }
});

document.getElementById("adminMedalBtn").addEventListener("click",async () => {
  if (!selectedAdminTarget || !selectedMedalCode) {
    showToast("Выбери игрока и медаль");
    return;
  }
  const reason = document.getElementById("adminReason").value.trim();
  if (!reason) {
    showToast("Укажи причину выдачи медали");
    return;
  }
  try {
    await apiRequest("/dev/medals",{
      method:"POST",
      body:JSON.stringify({target_tg_id:selectedAdminTarget.tg_id,badge_code:selectedMedalCode,reason})
    });
    showToast("Медаль выдана");
    await loadAdminUsers(document.getElementById("userAdminSearch").value.trim());
  } catch (error) {
    console.error("Не удалось выдать медаль",error);
    showToast(`Медаль не выдана: ${error.message}`);
  }
});
document.getElementById("adminRoleBtn").addEventListener("click",async () => {
  if (!selectedAdminTarget || currentUser?.role !== "owner") return;
  const role = document.getElementById("adminRoleSelect").value;
  const reason = document.getElementById("adminReason").value.trim() || "role assignment";
  try {
    await apiRequest("/dev/set-role",{
      method:"POST",
      body:JSON.stringify({target_tg_id:selectedAdminTarget.tg_id,role,reason})
    });
    showToast("Роль игрока обновлена");
    await loadAdminUsers(document.getElementById("userAdminSearch").value.trim());
    document.getElementById("selectedAdminUser").hidden = true;
  } catch (error) {
    console.error("Не удалось изменить роль",error);
    showToast(`Роль не изменена: ${error.message}`);
  }
});

document.getElementById("saveDemoLink").addEventListener("click",async () => {
  const matchId = Number(document.getElementById("demoMatchId").value);
  const demoUrl = document.getElementById("demoUrl").value.trim();
  if (!Number.isInteger(matchId) || matchId < 1 || !demoUrl) {
    showToast("Укажи корректный ID матча и ссылку на демо");
    return;
  }
  try {
    await apiRequest(`/admin/matches/${matchId}/demo`,{
      method:"POST",
      body:JSON.stringify({demo_url:demoUrl})
    });
    showToast("Ссылка на демо сохранена");
    document.getElementById("demoUrl").value = "";
    syncPublicData();
  } catch (error) {
    console.error("Не удалось сохранить ссылку на демо",error);
    showToast(`Не удалось сохранить демо: ${error.message}`);
  }
});
