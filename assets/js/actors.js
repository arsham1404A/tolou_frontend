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
  let active=0,filter="همه",query="",renderToken=0,motionTimer=0,imageLoadToken=0;
  root.className="ultimate-squad";
  root.innerHTML=`
    <div class="squad-topline"><span>TOLOU • ULTIMATE SQUAD</span><span class="live-pill"><i></i> CLUB SELECTION</span></div>
    <div class="squad-heading"><div><small>مدیریت هنرمندان و عوامل</small><h2>ترکیب ستارگان طلوع</h2><p>هنرمند را انتخاب کن؛ کارت را بچرخان و جزئیات نقش و سوابقش را ببین.</p></div><div class="squad-count"><b id="squadNumber">00</b><span>هنرمند</span></div></div>
    <div class="squad-toolbar"><div class="squad-filters" id="squadFilters"></div><label class="squad-search"><span>⌕</span><input id="squadSearch" placeholder="نام، نقش یا گروه..." autocomplete="off"></label></div>
    <div class="squad-layout"><div class="squad-stage">
      <div class="stage-grid"></div><div class="stage-orbit orbit-a"></div><div class="stage-orbit orbit-b"></div>
      <div class="stage-label"><span>CHARACTER SELECT</span><span id="stageIndex"></span></div>
      <button class="stage-arrow stage-prev" type="button" aria-label="نفر قبلی">‹</button>
      <div class="character-platform"><i></i><i></i><i></i></div>
      <div class="character-entry" id="characterEntry">
        <div class="character-aura"></div><div class="character-art"><img id="playerImage" alt=""><span id="playerFallback" hidden>؟</span></div>
        <div class="character-nameplate"><small id="playerGroup">TOLOU TEAM</small><h2 id="playerName"></h2><p id="playerRole"></p></div>
      </div>
      <button class="stage-arrow stage-next" type="button" aria-label="نفر بعدی">›</button>
      <div class="stage-hint">CHARACTER LOCKED IN <span id="stageHintRole"></span></div>
    </div><aside class="squad-roster"><div class="roster-head"><div><small>THE CLUB</small><h3>فهرست انتخاب</h3></div><span id="rosterTotal">00</span></div><div class="roster-list" id="rosterList"></div></aside></div>
    <section class="actor-bio-panel"><div class="actor-bio-heading"><small>ARTIST PROFILE</small><h3>بیوگرافی هنرمند</h3></div><p id="playerBio">برای مشاهدهٔ سوابق، یک هنرمند را انتخاب کنید.</p></section>
    <div class="squad-bottom"><span>✦ THE TOLOU FAMILY</span><span>یک گروه، روایت‌های بی‌شمار</span></div>`;
  search.hidden=true;count.hidden=true;
  const $=selector=>root.querySelector(selector.startsWith("#")||selector.startsWith(".")?selector:"#"+selector);
  const filters=["همه",...new Set(players.map(p=>p.group).filter(Boolean))];
  const visible=()=>players.filter(p=>(filter==="همه"||p.group===filter)&&(clean(p.name)+" "+(p.role||"")+" "+(p.group||"")+" "+(p.bio||"")).toLowerCase().includes(query));
  function playEntry(){
    const stage=$(".squad-stage");
    window.clearTimeout(motionTimer);
    stage.classList.remove("actor-motion-active","actor-changing");
    void stage.offsetWidth;
    stage.classList.add("actor-changing");
    motionTimer=window.setTimeout(()=>stage.classList.remove("actor-changing"),360);
  }
  function showFallback(name){
    const img=$("playerImage"),fallback=$("playerFallback");
    img.style.opacity="0";img.style.display="none";
    fallback.textContent=clean(name).slice(0,1)||"؟";fallback.hidden=false;
  }
  function loadPortrait(path,token,name){
    const img=$("playerImage"),fallback=$("playerFallback");
    if(!path){img.onload=null;img.onerror=null;img.removeAttribute("src");showFallback(name);return;}
    fallback.hidden=true;img.style.opacity="0";img.style.display="block";
    const preload=new Image(),localToken=++imageLoadToken;
    preload.onload=()=>{
      if(token!==renderToken||localToken!==imageLoadToken)return;
      img.onload=null;img.onerror=null;img.src=preload.src;img.alt=clean(name);
      requestAnimationFrame(()=>{if(token===renderToken&&localToken===imageLoadToken)img.style.opacity="1";});
    };
    preload.onerror=()=>{if(token===renderToken&&localToken===imageLoadToken)showFallback(name);};
    preload.src=path;
  }
  function render(){
    const rows=visible();active=Math.min(active,Math.max(0,rows.length-1));
    $("squadNumber").textContent=String(rows.length).padStart(2,"0");
    $("rosterTotal").textContent=String(rows.length).padStart(2,"0");
    $("stageIndex").textContent=rows.length?String(active+1).padStart(2,"0")+" / "+String(rows.length).padStart(2,"0"):"00 / 00";
    const fr=$("squadFilters");fr.innerHTML="";
    filters.forEach(name=>{const b=document.createElement("button");b.type="button";b.textContent=name;b.className=name===filter?"active":"";b.onclick=()=>{filter=name;active=0;render()};fr.append(b)});
    const list=$("rosterList");list.innerHTML="";
    rows.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.className="roster-item"+(i===active?" selected":"");const avatar=p.image?'<span class="roster-avatar roster-photo"><img loading="lazy" src="'+esc(p.image)+'" alt=""></span>':'<span class="roster-avatar roster-initial">'+esc(clean(p.name).slice(0,1))+'</span>';b.innerHTML='<span class="roster-number">'+String(i+1).padStart(2,"0")+'</span>'+avatar+'<span class="roster-copy"><b></b><small></small></span><span class="roster-chevron">‹</span>';b.querySelector("b").textContent=clean(p.name);b.querySelector("small").textContent=p.role||p.group||"عضو طلوع";b.onclick=()=>{active=i;render()};list.append(b)});
    const p=rows[active],img=$("playerImage"),fallback=$("playerFallback"),token=++renderToken;
    imageLoadToken++;img.onload=null;img.onerror=null;img.style.opacity="0";img.style.display="none";img.removeAttribute("src");
    if(!p){
      $("playerName").textContent="موردی پیدا نشد";$("playerRole").textContent="فیلتر یا عبارت جست‌وجو را تغییر بده";
      $("playerBio").textContent="برای مشاهدهٔ بیوگرافی، یک هنرمند را انتخاب کنید.";
      img.style.display="none";fallback.hidden=true;return;
    }
    $("playerName").textContent=clean(p.name);$("playerGroup").textContent=p.group||"TOLOU TEAM";
    $("playerRole").textContent=p.role||p.group||"عضو گروه طلوع";
    $("playerBio").textContent=p.bio||"بیوگرافی این هنرمند هنوز ثبت نشده است.";
    $("stageHintRole").textContent=p.group||"";
    loadPortrait(p.image,token,p.name);
    $("squadSearch").setAttribute("aria-label","جست‌وجوی هنرمندان");playEntry();
  }
  $("squadSearch").addEventListener("input",e=>{query=e.target.value.toLowerCase();active=0;render()});
  root.querySelector(".stage-prev").onclick=()=>{const n=visible().length;if(n){active=(active-1+n)%n;render()}};
  root.querySelector(".stage-next").onclick=()=>{const n=visible().length;if(n){active=(active+1)%n;render()}};
  render();
})();