(() => {
  const root = document.getElementById("actors");
  const search = document.getElementById("search");
  const count = document.getElementById("count");
  if (!root || !search || !count || !window.TOLU_ACTORS) return;

  const players = TOLU_ACTORS.actors || [];
  const positions = ["GK","CB","LB","RB","CM","CAM","LW","RW","ST","CF"];
  let active = 0;
  let filter = "همه";
  let query = "";
  let raf = 0;

  const clean = (s) => String(s || "").replace(/^(جناب آقای|سرکار خانم|آقای|خانم)\s*/, "").trim();
  const initials = (s) => clean(s).split(/\s+/).slice(0,2).map(x=>x[0]||"").join("") || "T";
  const groups = ["همه", ...new Set(players.map(p => p.group).filter(Boolean))];

  const shell = document.createElement("section");
  shell.className = "ultimate-squad";
  shell.innerHTML = `
    <div class="squad-topline"><span>TOLOU • ULTIMATE SQUAD</span><span class="live-pill"><i></i> CLUB SELECTION</span></div>
    <div class="squad-heading"><div><small>مدیریت هنرمندان و عوامل</small><h2>ترکیب طلوع</h2><p>بازیکن را انتخاب کن؛ کارت او را بچرخان و جزئیاتش را ببین.</p></div><div class="squad-count"><b id="squadNumber">00</b><span>هنرمند</span></div></div>
    <div class="squad-toolbar"><div class="squad-filters" id="squadFilters"></div><label class="squad-search"><span>⌕</span><input id="squadSearch" placeholder="نام، نقش یا گروه..." autocomplete="off"></label></div>
    <div class="squad-layout">
      <div class="squad-stage">
        <div class="stage-grid"></div><div class="stage-orbit orbit-a"></div><div class="stage-orbit orbit-b"></div>
        <div class="stage-label"><span>PLAYER CARD</span><span id="stageIndex">01 / 01</span></div>
        <button class="stage-arrow stage-prev" type="button" aria-label="نفر قبلی">‹</button>
        <div class="fifa-card-wrap" id="fifaCardWrap"><article class="fifa-card" id="fifaCard" tabindex="0">
          <div class="fifa-card-front"><div class="card-glare"></div><div class="card-top"><span class="rating">TO</span><span class="card-position">CLUB</span><span class="club-mark">✦</span></div><div class="player-image"><img id="playerImage" alt=""><span id="playerFallback">T</span></div><div class="player-data"><small id="playerGroup">TOLOU TEAM</small><h3 id="playerName">Loading...</h3><div class="card-role" id="playerRole"></div><div class="card-stats"><span><b id="statOne">01</b><small>حضور</small></span><span><b id="statTwo">01</b><small>نقش</small></span><span><b id="statThree">01</b><small>گروه</small></span></div></div><div class="card-bottom"><span>TOLOU THEATRE</span><span>EST. ۱۴۰۴</span></div></div>
          <div class="fifa-card-back"><span>PLAYER PROFILE</span><h3 id="backName"></h3><p id="playerBio"></p><div class="back-seal">✦ TOLOU ✦</div><small>FAMILY • ART • STAGE</small></div>
        </article></div>
        <button class="stage-arrow stage-next" type="button" aria-label="نفر بعدی">›</button>
        <div class="stage-hint">برای دیدن پشت کارت، لمس یا کلیک کن</div>
      </div>
      <aside class="squad-roster"><div class="roster-head"><div><small>THE CLUB</small><h3>فهرست انتخاب</h3></div><span id="rosterTotal">00</span></div><div class="roster-list" id="rosterList"></div></aside>
    </div>
    <div class="squad-bottom"><span>✦ THE TOLOU FAMILY</span><span>یک گروه، روایت‌های بی‌شمار</span></div>
  `;
  root.replaceWith(shell);

  const $ = id => shell.querySelector("#"+id);
  const card = $("fifaCard");
  const filters = $("squadFilters");
  const roster = $("rosterList");
  const searchBox = $("squadSearch");
  let visible = players.slice();

  function renderFilters() {
    filters.innerHTML = "";
    groups.forEach(group => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = group;
      button.className = group === filter ? "active" : "";
      button.addEventListener("click", () => { filter=group; render(); });
      filters.append(button);
    });
  }

  function current() { return visible[Math.min(active, Math.max(0, visible.length-1))]; }

  function updateCard() {
    const p = current();
    if (!p) return;
    $("stageIndex").textContent = String(active+1).padStart(2,"0")+" / "+String(visible.length).padStart(2,"0");
    $("squadNumber").textContent = String(visible.length).padStart(2,"0");
    $("rosterTotal").textContent = String(visible.length).padStart(2,"0");
    $("playerName").textContent = clean(p.name);
    $("backName").textContent = clean(p.name);
    $("playerGroup").textContent = (p.group || "TOLOU").toUpperCase();
    $("playerRole").textContent = p.role || p.group || "عضو گروه طلوع";
    $("playerBio").textContent = p.bio || "از همراهان گروه فرهنگی هنری مذهبی طلوع.";
    $("playerFallback").textContent = initials(p.name);
    const img = $("playerImage");
    img.style.display = p.image ? "block" : "none";
    img.src = p.image || "";
    img.onerror = () => { img.style.display = "none"; };
    $("statOne").textContent = String((p.bio || "").length).padStart(2,"0");
    $("statTwo").textContent = String((p.role || "").split(/[،؛ ]+/).filter(Boolean).length).padStart(2,"0");
    $("statThree").textContent = String(players.filter(x=>x.group===p.group).length).padStart(2,"0");
    card.classList.remove("flipped");
    card.style.setProperty("--card-hue", (active*29+132)%360);
  }

  function renderRoster() {
    roster.innerHTML = "";
    visible.forEach((p,i) => {
      const button = document.createElement("button");
      button.type="button";
      button.className="roster-item"+(i===active?" selected":"");
      const image = p.image ? `<img src="${p.image}" alt="" loading="lazy">` : `<span class="roster-fallback">${initials(p.name)}</span>`;
      button.innerHTML = `<span class="roster-number">${String(i+1).padStart(2,"0")}</span><span class="roster-avatar">${image}</span><span class="roster-copy"><b></b><small></small></span><span class="roster-chevron">‹</span>`;
      button.querySelector("b").textContent=clean(p.name);
      button.querySelector("small").textContent=p.role||p.group||"عضو طلوع";
      button.addEventListener("click",()=>select(i));
      roster.append(button);
    });
  }

  function select(index) {
    if (!visible.length) return;
    active=(index+visible.length)%visible.length;
    renderRoster(); updateCard();
    shell.querySelector(".squad-stage").classList.remove("switching");
    void shell.querySelector(".squad-stage").offsetWidth;
    shell.querySelector(".squad-stage").classList.add("switching");
  }

  function render() {
    const q=query.toLocaleLowerCase();
    visible=players.filter(p=>(filter==="همه"||p.group===filter) &&
      (clean(p.name)+" "+(p.role||"")+" "+(p.group||"")+" "+(p.bio||"")).toLocaleLowerCase().includes(q));
    active=0; renderFilters(); renderRoster(); updateCard();
    if(!visible.length){$("playerName").textContent="موردی پیدا نشد";$("playerRole").textContent="فیلتر یا عبارت جست‌وجو را تغییر بده";$("playerBio").textContent="";$("playerImage").style.display="none";$("playerFallback").textContent="؟";$("stageIndex").textContent="00 / 00";}
  }

  searchBox.addEventListener("input",()=>{query=searchBox.value;render();});
  $("stagePrev").addEventListener?.("click",()=>select(active-1));
  shell.querySelector(".stage-prev").addEventListener("click",()=>select(active-1));
  shell.querySelector(".stage-next").addEventListener("click",()=>select(active+1));
  card.addEventListener("click",()=>card.classList.toggle("flipped"));
  card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();card.classList.toggle("flipped")}});
  shell.querySelector(".squad-stage").addEventListener("pointermove",e=>{
    if(matchMedia("(prefers-reduced-motion: reduce)").matches||e.pointerType!=="mouse")return;
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.transform="rotateY("+(x*13)+"deg) rotateX("+(-y*10)+"deg)"+(card.classList.contains("flipped")?" rotateY(180deg)":"");
  });
  shell.querySelector(".squad-stage").addEventListener("pointerleave",()=>{
    card.style.transform=card.classList.contains("flipped")?"rotateY(180deg)":"rotateY(0deg)";
  });
  document.addEventListener("keydown",e=>{
    if(!shell.isConnected)return;
    if(e.key==="ArrowLeft")select(active+1);
    if(e.key==="ArrowRight")select(active-1);
  });

  render();
})();