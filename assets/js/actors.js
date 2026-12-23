(async () => {
  const root=document.getElementById("actors"),search=document.getElementById("search"),count=document.getElementById("count");
  if(!root||!search||!count)return;
  let rosterData;
  try { const response=await fetch("assets/data/actors.json",{cache:"no-store"}); if(!response.ok) throw new Error("actors data"); rosterData=await response.json(); } catch(error) { root.innerHTML="<p>دریافت فهرست هنرمندان ناموفق بود.</p>"; return; }
  const players=rosterData.actors||[];
  const clean=s=>String(s||"").replace(/^(جناب آقای|سرکار خانم|آقای|خانم)\s*/,"").trim();
  const initials=s=>clean(s).split(/\s+/).slice(0,2).map(x=>x[0]||"").join("")||"T";
  const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let visible=players.slice(),active=0,filter="همه",query="";
  const filters=["همه",...new Set(players.map(p=>p.group).filter(Boolean))];
  const shell=document.createElement("section");shell.className="ultimate-squad";
  shell.innerHTML=`
    <div class="squad-topline"><span>TOLOU • ULTIMATE SQUAD</span><span class="live-pill"><i></i> CLUB SELECTION</span></div>
    <div class="squad-heading"><div><small>مدیریت هنرمندان و عوامل</small><h2>ترکیب ستارگان طلوع</h2><p>هنرمند را انتخاب کن؛ کارت را بچرخان و جزئیات نقش و سوابقش را ببین.</p></div><div class="squad-count"><b id="squadNumber">00</b><span>هنرمند</span></div></div>
    <div class="squad-toolbar"><div class="squad-filters" id="squadFilters"></div><label class="squad-search"><span>⌕</span><input id="squadSearch" placeholder="نام، نقش یا گروه..." autocomplete="off"></label></div>
    <div class="squad-layout"><div class="squad-stage">
      <div class="stage-grid"></div><div class="stage-orbit orbit-a"></div><div class="stage-orbit orbit-b"></div>
      <div class="stage-label"><span>PLAYER CARD</span><span id="stageIndex">01 / 01</span></div>
      <button class="stage-arrow stage-prev" type="button" aria-label="نفر قبلی">‹</button>
      <div class="fifa-card-wrap"><article class="fifa-card" id="fifaCard" tabindex="0" role="button" aria-label="چرخاندن کارت هنرمند">
        <div class="fifa-card-front"><div class="card-glare"></div><div class="card-top"><span class="rating">TL</span><span class="card-position">CLUB</span><span class="club-mark">✦</span></div>
          <div class="player-image"><img id="playerImage" alt=""><span id="playerFallback">T</span></div>
          <div class="player-data"><small id="playerGroup">TOLOU TEAM</small><h3 id="playerName">Loading...</h3><div class="card-role" id="playerRole"></div>
            <div class="card-stats"><span><b id="statOne">01</b><small>نوشته</small></span><span><b id="statTwo">01</b><small>واژه در نقش</small></span><span><b id="statThree">01</b><small>هم‌گروهی</small></span></div>
          </div><div class="card-bottom"><span>TOLOU THEATRE</span><span>EST. ۱۴۰۴</span></div>
        </div><div class="fifa-card-back"><span>PLAYER PROFILE</span><h3 id="backName"></h3><p id="playerBio"></p><div class="back-seal">✦ TOLOU ✦</div><small>FAMILY • ART • STAGE</small></div>
      </article></div>
      <button class="stage-arrow stage-next" type="button" aria-label="نفر بعدی">›</button>
      <button class="flip-trigger" id="flipTrigger" type="button" aria-label="چرخاندن کارت هنرمند">⟳ چرخاندن کارت</button><div class="stage-hint">برای دیدن پشت کارت، کارت را لمس کن</div>
    </div><aside class="squad-roster"><div class="roster-head"><div><small>THE CLUB</small><h3>فهرست انتخاب</h3></div><span id="rosterTotal">00</span></div><div class="roster-list" id="rosterList"></div></aside></div>
    <div class="squad-bottom"><span>✦ THE TOLOU FAMILY</span><span>یک گروه، روایت‌های بی‌شمار</span></div>`;
  root.replaceWith(shell);
  shell.classList.add("actors-page");
  const $=id=>shell.querySelector("#"+id),card=$("fifaCard"),roster=$("rosterList"),filtersRoot=$("squadFilters"),searchBox=$("squadSearch");
  function player(){return visible[active]||null}
  function renderFilters(){filtersRoot.innerHTML="";filters.forEach(group=>{const b=document.createElement("button");b.type="button";b.textContent=group;b.className=group===filter?"active":"";b.addEventListener("click",()=>{filter=group;render()});filtersRoot.append(b)})}
  function updateCard(){
    const p=player();$("squadNumber").textContent=String(visible.length).padStart(2,"0");$("rosterTotal").textContent=String(visible.length).padStart(2,"0");$("stageIndex").textContent=visible.length?String(active+1).padStart(2,"0")+" / "+String(visible.length).padStart(2,"0"):"00 / 00";
    if(!p){$("playerName").textContent="موردی پیدا نشد";$("playerRole").textContent="فیلتر یا عبارت جست‌وجو را تغییر بده";$("playerBio").textContent="";$("playerImage").style.display="none";$("playerFallback").textContent="؟";$("backName").textContent="";return}
    $("playerName").textContent=clean(p.name);$("backName").textContent=clean(p.name);$("playerGroup").textContent=p.group||"TOLOU";$("playerRole").textContent=p.role||p.group||"عضو گروه طلوع";$("playerBio").textContent=p.bio||"از همراهان گروه فرهنگی هنری مذهبی طلوع.";
    const img=$("playerImage");img.style.display=p.image?"block":"none";img.src=p.image||"";img.onerror=()=>{img.style.display="none"};$("playerFallback").textContent=initials(p.name);
    $("statOne").textContent=String((p.bio||"").length).padStart(2,"0");$("statTwo").textContent=String((p.role||"").split(/[،؛ ]+/).filter(Boolean).length).padStart(2,"0");$("statThree").textContent=String(players.filter(x=>x.group===p.group).length).padStart(2,"0");card.classList.remove("flipped");
  }
  function renderRoster(){roster.innerHTML="";visible.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.className="roster-item"+(i===active?" selected":"");const image=p.image?'<img src="'+esc(p.image)+'" alt="" loading="lazy">':'<span class="roster-fallback">'+esc(initials(p.name))+'</span>';b.innerHTML='<span class="roster-number">'+String(i+1).padStart(2,"0")+'</span><span class="roster-avatar">'+image+'</span><span class="roster-copy"><b></b><small></small></span><span class="roster-chevron">‹</span>';b.querySelector("b").textContent=clean(p.name);b.querySelector("small").textContent=p.role||p.group||"عضو طلوع";b.addEventListener("click",()=>select(i));roster.append(b)})}
  function select(index){if(!visible.length)return;active=(index+visible.length)%visible.length;renderRoster();updateCard();const stage=$(".squad-stage");stage.classList.remove("switching");void stage.offsetWidth;stage.classList.add("switching")}
  function render(){const q=query.toLocaleLowerCase();visible=players.filter(p=>(filter==="همه"||p.group===filter)&&(clean(p.name)+" "+(p.role||"")+" "+(p.group||"")+" "+(p.bio||"")).toLocaleLowerCase().includes(q));active=0;renderFilters();renderRoster();updateCard()}
  searchBox.addEventListener("input",()=>{query=searchBox.value;render()});
  $(".stage-prev").addEventListener("click",()=>select(active-1));$(".stage-next").addEventListener("click",()=>select(active+1));
  const flipCard=()=>{card.classList.toggle("flipped");card.setAttribute("aria-pressed",String(card.classList.contains("flipped")));};
  card.addEventListener("click",flipCard);
  $("flipTrigger").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();flipCard();});card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();card.classList.toggle("flipped")}});
  $(".squad-stage").addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||innerWidth<700)return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform="rotateY("+(x*13)+"deg) rotateX("+(-y*10)+"deg)"+(card.classList.contains("flipped")?" rotateY(180deg)":"")});
  $(".squad-stage").addEventListener("pointerleave",()=>{card.style.transform=card.classList.contains("flipped")?"rotateY(180deg)":"rotateY(0deg)"});
  document.addEventListener("keydown",e=>{if(!shell.isConnected||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;if(e.key==="ArrowLeft")select(active+1);if(e.key==="ArrowRight")select(active-1)});
  render();
})();