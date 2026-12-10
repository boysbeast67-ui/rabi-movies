const BLOG = "https://moviesviila.blogspot.com";
const VIOO_TEST = "https://vioo.cc/embed/QAl2q";

const grid = document.getElementById("grid");
const statusEl = document.getElementById("status");
const search = document.getElementById("search");
const loadMore = document.getElementById("loadMore");
const sectionTitle = document.getElementById("sectionTitle");

let posts = [];
let shown = 12;
let activeLabel = "";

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

  for (const frame of d.querySelectorAll("iframe")) {
    try {
      const url = new URL(frame.src);
      if (
        url.hostname === "vioo.cc" ||
        url.hostname === "www.vioo.cc"
      ) {
        return url.href;
      }
    } catch (e) {}
  }
  return "";
}

function makeButton(label, action) {
  const button = document.createElement("button");
  button.textContent = label;
  button.className = "loadmore";
  button.style.margin = "10px 5px";
  button.onclick = action;
  return button;
}

function showViooPlayer(url, title) {
  grid.innerHTML = "";
  loadMore.classList.add("hidden");
  sectionTitle.textContent = title || "Vioo Player";

  const box = document.createElement("div");
  box.className = "notice";

  const heading = document.createElement("h2");
  heading.textContent = title || "Vioo Player";
  box.appendChild(heading);

  const frame = document.createElement("iframe");
  frame.src = url;
  frame.title = "Video player";
  frame.allow = "autoplay; fullscreen; picture-in-picture";
  frame.allowFullscreen = true;
  frame.style.cssText =
    "width:100%;aspect-ratio:16/9;border:0;background:#000";
  box.appendChild(frame);

  box.appendChild(
    makeButton("← Back to Movies", renderPosts)
  );

  grid.appendChild(box);
}

function showMovie(post) {
  grid.innerHTML = "";
  loadMore.classList.add("hidden");
  sectionTitle.textContent = post.title;

  const box = document.createElement("div");
  box.className = "notice";

  if (post.image) {
    const img = document.createElement("img");
    img.src = post.image;
    img.alt = post.title;
    img.style.cssText = "width:100%;height:auto";
    box.appendChild(img);
  }

  const heading = document.createElement("h2");
  heading.textContent = post.title;
  box.appendChild(heading);

  const video = getVioo(post.content);

  if (video) {
    box.appendChild(
      makeButton("Play Video", () =>
        showViooPlayer(video, post.title)
      )
    );
  } else {
    const message = document.createElement("p");
    message.textContent =
      "Is post mein Vioo player nahi mila. Sirf apni ya authorized video ka player link use karein.";
    box.appendChild(message);
  }

  const original = document.createElement("a");
  original.href = post.url;
  original.target = "_blank";
  original.rel = "noopener";
  original.textContent = "Open Original Blogger Post";
  original.style.cssText =
    "display:block;margin:15px 0;color:#e33";
  box.appendChild(original);

  box.appendChild(
    makeButton("← Back to Movies", renderPosts)
  );

  grid.appendChild(box);
}

function renderPosts() {
  grid.innerHTML = "";
  sectionTitle.textContent = "Latest Movies";

  const term = (search.value || "").toLowerCase();

  const filtered = posts.filter(post => {
    const labelMatch =
      !activeLabel || post.labels.includes(activeLabel);

    const searchMatch =
      post.title.toLowerCase().includes(term);

    return labelMatch && searchMatch;
  });

  const batch = filtered.slice(0, shown);

  batch.forEach(post => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const button = document.createElement("button");
    button.style.cssText =
      "width:100%;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer";

    if (post.image) {
      const img = document.createElement("img");
      img.src = post.image;
      img.alt = post.title;
      img.loading = "lazy";
      img.style.cssText =
        "width:100%;height:auto;object-fit:cover";
      button.appendChild(img);
    }

    const title = document.createElement("h3");
    title.textContent = post.title;
    button.appendChild(title);

    button.onclick = () => showMovie(post);

    card.appendChild(button);
    grid.appendChild(card);
  });

  statusEl.textContent = filtered.length + " movies found";

  loadMore.classList.toggle(
    "hidden",
    batch.length >= filtered.length
  );
}

function loadPosts() {
  statusEl.textContent = "Connecting to Blogger…";

  window.bloggerCallback = data => {
    const entries = data.feed.entry || [];

    posts = entries.map(entry => {
      const link = (entry.link || []).find(
        item => item.rel === "alternate"
      );

      const content = entry.content
        ? entry.content.$t
        : "";

      return {
        title: cleanText(entry.title.$t),
        url: link ? link.href : BLOG,
        content,
        image: getImage(content),
        labels: (entry.category || []).map(
          item => item.term
        )
      };
    });

    shown = 12;
    renderPosts();
  };

  const script = document.createElement("script");
  script.src =
    BLOG +
    "/feeds/posts/default?alt=json-in-script&max-results=100&callback=bloggerCallback";

  script.onerror = () => {
    statusEl.textContent =
      "Blogger se connection nahi ho saka.";
  };

  document.body.appendChild(script);
}

// Vioo test button
const hero = document.querySelector(".hero");

if (hero) {
  const testButton = makeButton(
    "▶ Test Vioo Player",
    () => showViooPlayer(VIOO_TEST, "Vioo Test Video")
  );

  hero.appendChild(testButton);
}

// Category buttons
document.querySelectorAll(".navitem").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".navitem").forEach(item =>
      item.classList.remove("active")
    );

    button.classList.add("active");
    activeLabel = button.dataset.label || "";
    shown = 12;
    renderPosts();
  });
});

// Search
if (search) {
  search.addEventListener("input", () => {
    shown = 12;
    renderPosts();
  });
}

// Load more
if (loadMore) {
  loadMore.addEventListener("click", () => {
    shown += 12;
    renderPosts();
  });
}

// App installation
let deferredInstall = null;

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstall = event;

  const installButton =
    document.getElementById("installBtn");

  if (installButton) {
    installButton.classList.remove("hidden");
  }
});

const installButton =
  document.getElementById("installBtn");

if (installButton) {
  installButton.addEventListener("click", async () => {
    if (!deferredInstall) return;

    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
  });
}

loadPosts();
