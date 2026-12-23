(() => {
  const root=document.getElementById("actors");
  const search=document.getElementById("search");
  const count=document.getElementById("count");
  if(!root||!search||!count)return;
  let data;
  try {
    const node=document.getElementById("tolou-actors-data");
    data=JSON.parse(node ? node.textContent : "{}");
  } catch(error) {
    root.textContent="خطا در خواندن فهرست هنرمندان.";
    return;
  }
  const players=Array.isArray(data.actors)?data.actors:[];
  if(!players.length){root.textContent="فهرست هنرمندان خالی است.";return;}
  const clean=s=>String(s||"").replace(/^(جناب آقای|سرکار خانم|آقای|خانم)\s*/,"").trim();
  const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let active=0,filter="همه",query="";
  root.className="ultimate-squad";
  root.innerHTML=`
    <div class="squad-topline"><span>TOLOU • ULTIMATE SQUAD</span><span class="live-pill"><i></i> CLUB SELECTION</span></div>
    <div class="squad-heading"><div><small>مدیریت هنرمندان و عوامل</small><h2>ترکیب ستارگان طلوع</h2><p>هنرمند را انتخاب کن؛ کارت را بچرخان و جزئیات نقش و سوابقش را ببین.</p></div><div class="squad-count"><b id="squadNumber">00</b><span>هنرمند</span></div></div>
    <div class="squad-toolbar"><div class="squad-filters" id="squadFilters"></div><label class="squad-search"><span>⌕</span><input id="squadSearch" placeholder="نام، نقش یا گروه..." autocomplete="off"></label></div>
    <div class="squad-layout"><div class="squad-stage">
      <div class="stage-grid"></div><div class="stage-orbit orbit-a"></div><div class="stage-orbit orbit-b"></div>
      <div class="stage-label"><span>PLAYER CARD</span><span id="stageIndex"></span></div>
      <button class="stage-arrow stage-prev" type="button" aria-label="نفر قبلی">‹</button>
      <div class="fifa-card-wrap"><article class="fifa-card" id="fifaCard" tabindex="0" role="button" aria-label="چرخاندن کارت هنرمند">
        <div class="fifa-card-front"><div class="card-glare"></div><div class="card-top"><span class="rating">TL</span><span class="card-position">CLUB</span><span class="club-mark">✦</span></div>
          <div class="player-image"><img id="playerImage" alt=""><span id="playerFallback">T</span></div>
          <div class="player-data"><small id="playerGroup">TOLOU TEAM</small><h3 id="playerName"></h3><div class="card-role" id="playerRole"></div>
            <div class="card-stats"><span><b id="statOne">00</b><small>سوابق</small></span><span><b id="statTwo">00</b><small>واژه در نقش</small></span><span><b id="statThree">00</b><small>هم‌گروهی</small></span></div>
          </div><div class="card-bottom"><span>TOLOU THEATRE</span><span>EST. ۱۴۰۴</span></div>
        </div><div class="fifa-card-back"><span>PLAYER PROFILE</span><h3 id="backName"></h3><p id="playerBio"></p><div class="back-seal">✦ TOLOU ✦</div><small>FAMILY • ART • STAGE</small></div>
      </article></div>
      <button class="stage-arrow stage-next" type="button" aria-label="نفر بعدی">›</button>
      <div class="stage-hint">برای دیدن پشت کارت، کارت را لمس کن</div>
    </div><aside class="squad-roster"><div class="roster-head"><div><small>THE CLUB</small><h3>فهرست انتخاب</h3></div><span id="rosterTotal">00</span></div><div class="roster-list" id="rosterList"></div></aside></div>
    <div class="squad-bottom"><span>✦ THE TOLOU FAMILY</span><span>یک گروه، روایت‌های بی‌شمار</span></div>`;
  search.hidden=true;count.hidden=true;
  const $=selector=>root.querySelector(selector.startsWith("#")||selector.startsWith(".")?selector:"#"+selector);
  const filters=["همه",...new Set(players.map(p=>p.group).filter(Boolean))];
  const visible=()=>players.filter(p=>(filter==="همه"||p.group===filter)&&(clean(p.name)+" "+(p.role||"")+" "+(p.group||"")+" "+(p.bio||"")).toLowerCase().includes(query));
  function render(){
    const rows=visible();active=Math.min(active,Math.max(0,rows.length-1));
    $("squadNumber").textContent=String(rows.length).padStart(2,"0");
    $("rosterTotal").textContent=String(rows.length).padStart(2,"0");
    $("stageIndex").textContent=rows.length?String(active+1).padStart(2,"0")+" / "+String(rows.length).padStart(2,"0"):"00 / 00";
    const fr=$("squadFilters");fr.innerHTML="";
    filters.forEach(name=>{const b=document.createElement("button");b.type="button";b.textContent=name;b.className=name===filter?"active":"";b.onclick=()=>{filter=name;active=0;render()};fr.append(b)});
    const list=$("rosterList");list.innerHTML="";
    rows.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.className="roster-item"+(i===active?" selected":"");b.innerHTML='<span class="roster-number">'+String(i+1).padStart(2,"0")+'</span><span class="roster-avatar">'+(p.image?'<img src="'+esc(p.image)+'" alt="" loading="lazy">':esc(clean(p.name).slice(0,1)))+'</span><span class="roster-copy"><b></b><small></small></span><span class="roster-chevron">‹</span>';b.querySelector("b").textContent=clean(p.name);b.querySelector("small").textContent=p.role||p.group||"عضو طلوع";b.onclick=()=>{active=i;render()};list.append(b)});
    const p=rows[active];const card=$("fifaCard");card.classList.remove("flipped");card.style.transform="";
    if(!p){$("playerName").textContent="موردی پیدا نشد";$("playerRole").textContent="فیلتر یا عبارت جست‌وجو را تغییر بده";$("playerBio").textContent="";$("playerImage").style.display="none";$("playerFallback").textContent="؟";$("backName").textContent="";return}
    $("playerName").textContent=clean(p.name);$("backName").textContent=clean(p.name);$("playerGroup").textContent=p.group||"TOLOU TEAM";$("playerRole").textContent=p.role||p.group||"عضو گروه طلوع";$("playerBio").textContent=p.bio||"از همراهان گروه فرهنگی هنری مذهبی طلوع.";
    const img=$("playerImage");img.style.display=p.image?"block":"none";img.src=p.image||"";img.onerror=()=>{img.style.display="none"};$("playerFallback").textContent=clean(p.name).slice(0,1);
    $("statOne").textContent=String((p.bio||"").length).padStart(2,"0");$("statTwo").textContent=String((p.role||"").split(/[،؛ ]+/).filter(Boolean).length).padStart(2,"0");$("statThree").textContent=String(players.filter(x=>x.group===p.group).length).padStart(2,"0");
  }
  $("squadSearch").addEventListener("input",e=>{query=e.target.value.toLowerCase();active=0;render()});
  root.querySelector(".stage-prev").onclick=()=>{const n=visible().length;if(n){active=(active-1+n)%n;render()}};
  root.querySelector(".stage-next").onclick=()=>{const n=visible().length;if(n){active=(active+1)%n;render()}};
  $("fifaCard").onclick=()=>$("fifaCard").classList.toggle("flipped");
  $("fifaCard").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("fifaCard").classList.toggle("flipped")}};
  render();
})();