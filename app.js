const BLOG = "https://moviesviila.blogspot.com";
const grid = document.getElementById("grid");
const statusEl = document.getElementById("status");
const search = document.getElementById("search");
const loadMore = document.getElementById("loadMore");
const sectionTitle = document.getElementById("sectionTitle");
let allPosts = [], visible = [], activeLabel = "", shown = 0, deferredPrompt = null;
const PAGE = 20;

function jsonp(url) {
  return new Promise((resolve, reject) => {
    const cb = "bloggerCallback_" + Math.random().toString(36).slice(2);
    const script = document.createElement("script");
    const timer = setTimeout(() => { cleanup(); reject(new Error("Blogger feed timed out")); }, 15000);
    function cleanup(){ clearTimeout(timer); delete window[cb]; script.remove(); }
    window[cb] = data => { cleanup(); resolve(data); };
    script.onerror = () => { cleanup(); reject(new Error("Could not load Blogger feed")); };
    script.src = url + (url.includes("?") ? "&" : "?") + "callback=" + cb;
    document.body.appendChild(script);
  });
}
function textFromHtml(html) {
  const d = document.createElement("div"); d.innerHTML = html || "";
  return (d.textContent || "").replace(/\s+/g," ").trim();
}
function getPost(entry) {
  const links = entry.link || [];
  const postUrl = (links.find(x => x.rel === "alternate") || {}).href || BLOG;
  const content = (entry.content || entry.summary || {}).$t || "";
  const imgMatch = content.match(/<img[^>]+src=["']([^"']+)/i);
  const media = entry.media$thumbnail && entry.media$thumbnail.url;
  const labels = (entry.category || []).map(x => x.term);
  return {title:entry.title ? entry.title.$t : "Untitled", url:postUrl, content, excerpt:textFromHtml(content).slice(0,150), image:media ? media.replace(/\/s72-c\//,"/s600/") : (imgMatch ? imgMatch[1] : ""), labels, date:entry.published ? new Date(entry.published.$t).toLocaleDateString() : ""};
}
function render(reset=true) {
  const q = search.value.trim().toLowerCase();
  visible = allPosts.filter(p => (!activeLabel || p.labels.some(l => l.toLowerCase() === activeLabel.toLowerCase())) &&
    (!q || (p.title+" "+p.labels.join(" ")).toLowerCase().includes(q)));
  if(reset){shown=0;grid.innerHTML="";}
  const next = visible.slice(shown, shown+PAGE);
  if(!next.length && shown===0){grid.innerHTML='<div class="empty">No posts found. Try another search or category.</div>';loadMore.classList.add("hidden");return;}
  next.forEach(p => {
    const a=document.createElement("a"); a.className="movie"; a.href=p.url; a.target="_blank"; a.rel="noopener";
    if(p.image){const img=document.createElement("img");img.className="poster";img.loading="lazy";img.src=p.image;img.alt=p.title;img.onerror=()=>img.replaceWith(makeNoImage());a.appendChild(img);}
    else a.appendChild(makeNoImage());
    const info=document.createElement("div");info.className="movieinfo";
    const h=document.createElement("h3");h.textContent=p.title;
    const meta=document.createElement("div");meta.className="meta";meta.textContent=(p.labels.slice(0,2).join(" · ") || "Movie")+(p.date?" · "+p.date:"");
    info.append(h,meta);a.appendChild(info);grid.appendChild(a);
  });
  shown += next.length;
  loadMore.classList.toggle("hidden",shown>=visible.length);
  statusEl.textContent = visible.length + " posts";
}
function makeNoImage(){const d=document.createElement("div");d.className="noimg";d.textContent="RABI";return d;}
async function loadPosts(){
  try{
    const data=await jsonp(BLOG+"/feeds/posts/default?alt=json-in-script&max-results=150");
    allPosts=((data.feed && data.feed.entry)||[]).map(getPost);
    statusEl.textContent=allPosts.length+" posts loaded";
    render();
  }catch(e){statusEl.textContent="Feed unavailable";grid.innerHTML='<div class="empty">Blogger posts could not be loaded. Check that the blog is public and try again.</div>';}
}
document.querySelectorAll(".navitem").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".navitem").forEach(x=>x.classList.remove("active"));
  btn.classList.add("active");activeLabel=btn.dataset.label;sectionTitle.textContent=activeLabel||"Latest Movies";render();
}));
search.addEventListener("input",()=>render());
loadMore.addEventListener("click",()=>render(false));
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;document.getElementById("installBtn").classList.remove("hidden");});
document.getElementById("installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;});
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
loadPosts();
