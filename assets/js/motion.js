(()=>{if(window.__TOLOU_MOTION__)return;window.__TOLOU_MOTION__=true;
const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduce||!("IntersectionObserver"in window))return;
const nodes=document.querySelectorAll("main section,main article,.heading,.container,.panel-card,.show-card,.play-card,.gallery-item,.actor,.quick-card,.social-card,.actors-feature,.poster-image");
if(!nodes.length)return;
const io=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add("motion-visible");io.unobserve(entry.target)}}},{threshold:.04,rootMargin:"0px 0px 40px 0px"});
nodes.forEach(node=>{if(!node.classList.contains("ultimate-squad")){node.dataset.motionReveal="";io.observe(node)}});
})();