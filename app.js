const BLOG = "https://moviesviila.blogspot.com";
const grid = document.getElementById("grid");
const statusEl = document.getElementById("status");
const search = document.getElementById("search");
const loadMore = document.getElementById("loadMore");
const sectionTitle = document.getElementById("sectionTitle");

let posts = [];
let shown = 0;
let activeLabel = "";
let deferredInstall = null;

function cleanText(html) {
  const d = document.createElement("div");
  d.innerHTML = html || "";
  return (d.textContent || "").trim();
}

function getImage(html) {
  const d = document.createElement("div");
  d.innerHTML = html || "";
  const img = d.querySelector("img");
  return img ? img.src : "";
}

function getVioo(html) {
  const d = document.createElement("div");
  d.innerHTML = html || "";
  const frames = [...d.querySelectorAll("iframe")];

  for (const frame of frames) {
    try {
      const u = new URL(frame.src);
      if (u.hostname === "vioo.cc" || u.hostname === "www.vioo.cc") {
        return u.href;
      }
    } catch (e) {}
  }
  return "";
}

function showPlayer(post) {
  grid.innerHTML = "";
  loadMore.classList.add("hidden");
  sectionTitle.textContent = post.title;

  const player = document.createElement("div");
  player.className = "notice";

  const video = getVioo(post.content);

  if (video) {
    const frame = document.createElement("iframe");
    frame.src = video;
    frame.allow = "autoplay; fullscreen; picture-in-picture";
    frame.allowFullscreen = true;
    frame.style.cssText =
      "width:100%;aspect-ratio:16/9;border:0;background:#000";
    player.appendChild(frame);
  } else {
    player.textContent =
      "Is post mein supported Vioo player nahi mila. Original post kholne ke liye neeche click karein.";
  }

  const back = document.createElement("button");
  back.textContent = "← Back to Movies";
  back.className = "loadmore";
  back.onclick = renderPosts;
  player.appendChild(back);

  const original = document.createElement("a");
  original.href = post.url;
  original.target = "_blank";
  original.rel = "noopener";
  original.textContent = "Open original Blogger post";
  original.style.cssText = "display:block;margin-top:15px;color:#e33";
  player.appendChild(original);

  grid.appendChild(player);
}

function renderPosts() {
  grid.innerHTML = "";
  sectionTitle.textContent = "Latest Movies";

  const term = (search.value || "").toLowerCase();
  const filtered = posts.filter(p => {
    const matchesLabel =
      !activeLabel || p.labels.includes(activeLabel);
    const matchesSearch =
      p.title.toLowerCase().includes(term);
    return matchesLabel && matchesSearch;
  });

  const batch = filtered.slice(0, shown || 12);

  batch.forEach(post => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const button = document.createElement("button");
    button.style.cssText =
      "display:block;width:100%;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer";

    if (post.image) {
      const img = document.createElement("img");
      img.src = post.image;
      img.alt = post.title;
      img.loading = "lazy";
      img.style.cssText = "width:100%;height:auto;object-fit:cover";
      button.appendChild(img);
    }

    const title = document.createElement("h3");
    title.textContent = post.title;
    button.appendChild(title);

    button.onclick = () => showPlayer(post);
    card.appendChild(button);
    grid.appendChild(card);
  });

  loadMore.classList.toggle("hidden", batch.length >= filtered.length);
  statusEl.textContent = filtered.length + " movies found";
}

function loadPosts() {
  statusEl.textContent = "Connecting to Blogger…";

  window.bloggerCallback = data => {
    const entries = data.feed.entry || [];

    posts = entries.map(entry => {
      const link = (entry.link || []).find(x => x.rel === "alternate");
      const content = entry.content ? entry.content.$t : "";

      return {
        title: cleanText(entry.title.$t),
        url: link ? link.href : BLOG,
        content,
        image: getImage(content),
        labels: (entry.category || []).map(x => x.term)
      };
    });

    shown = 12;
    renderPosts();
  };

  const script = document.createElement("script");
  script.src =
    BLOG + "/feeds/posts/default?alt=json-in-script&max-results=100&callback=bloggerCallback";
  script.onerror = () => {
    statusEl.textContent = "Blogger se connection nahi ho saka.";
  };
  document.body.appendChild(script);
}

document.querySelectorAll(".navitem").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".navitem").forEach(b =>
      b.classList.remove("active")
    );
    btn.classList.add("active");
    activeLabel = btn.dataset.label || "";
    shown = 12;
    renderPosts();
  });
});

if (search) {
  search.addEventListener("input", () => {
    shown = 12;
    renderPosts();
  });
}

if (loadMore) {
  loadMore.addEventListener("click", () => {
    shown += 12;
    renderPosts();
  });
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstall = event;
  const btn = document.getElementById("installBtn");
  if (btn) btn.classList.remove("hidden");
});

const installBtn = document.getElementById("installBtn");
if (installBtn) {
  installBtn.addEventListener("click", async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
  });
}

loadPosts();
