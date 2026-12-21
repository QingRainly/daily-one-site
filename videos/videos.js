const state = { videos: [], cloudName: "", filter: "全部", query: "", currentId: null };

const $ = (id) => document.getElementById(id);

function videoUrl(video) {
  if (video.videoUrl) return video.videoUrl;
  if (!state.cloudName || !video.publicId) return "";
  return `https://res.cloudinary.com/${state.cloudName}/video/upload/q_auto,w_1280,c_limit,f_mp4/${video.publicId}.mp4`;
}

function posterUrl(video) {
  if (video.posterUrl) return video.posterUrl;
  if (!state.cloudName || !video.publicId) return "";
  return `https://res.cloudinary.com/${state.cloudName}/video/upload/so_2,w_960,h_540,c_fill,q_auto,f_jpg/${video.publicId}.jpg`;
}

function visibleVideos() {
  const q = state.query.trim().toLowerCase();
  return state.videos.filter((v) => {
    const inFilter = state.filter === "全部" || v.category === state.filter;
    const inQuery = !q || `${v.title} ${v.description} ${v.category} ${v.date}`.toLowerCase().includes(q);
    return inFilter && inQuery;
  });
}

function renderGrid() {
  const grid = $("video-grid");
  const list = visibleVideos();
  grid.innerHTML = "";
  $("empty").hidden = list.length > 0;
  $("result-text").textContent = list.length ? `共 ${list.length} 条` : "";

  for (const video of list) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "video-card";
    card.setAttribute("aria-current", video.id === state.currentId ? "true" : "false");
    card.setAttribute("aria-label", `播放：${video.title}`);

    const thumb = document.createElement("div");
    thumb.className = "thumb";
    const poster = posterUrl(video);
    if (poster) {
      const img = document.createElement("img");
      img.src = poster;
      img.alt = "";
      img.loading = "lazy";
      thumb.appendChild(img);
    }
    const play = document.createElement("span");
    play.className = "card-play";
    play.textContent = "▶";
    play.setAttribute("aria-hidden", "true");
    const duration = document.createElement("span");
    duration.className = "duration";
    duration.textContent = `0:${String(video.duration || 10).padStart(2, "0")}`;
    thumb.append(play, duration);

    const body = document.createElement("div");
    body.className = "card-body";
    const meta = document.createElement("p");
    meta.className = "card-meta";
    const badge = document.createElement("span");
    badge.className = "badge" + (video.category === "自然灾害" ? " disaster" : "");
    badge.textContent = video.category;
    const date = document.createElement("span");
    date.textContent = video.date;
    meta.append(badge, date);
    const title = document.createElement("h3");
    title.textContent = video.title;
    const desc = document.createElement("p");
    desc.textContent = video.description;
    body.append(meta, title, desc);

    card.append(thumb, body);
    card.addEventListener("click", () => selectVideo(video, true));
    grid.appendChild(card);
  }
}

function selectVideo(video, autoplay) {
  state.currentId = video.id;
  const player = $("player");
  const url = videoUrl(video);
  const poster = posterUrl(video);
  $("now-date").textContent = video.date;
  $("now-category").textContent = video.category;
  $("now-title").textContent = video.title;
  $("now-desc").textContent = video.description;
  document.title = `${video.title} — 每日视频 · 一日一站`;
  if (poster) player.poster = poster;
  if (url) {
    if (player.dataset.currentId !== video.id) {
      player.src = url;
      player.dataset.currentId = video.id;
    }
    $("player-placeholder").hidden = true;
    if (autoplay) player.play().catch(() => {});
  } else {
    player.removeAttribute("src");
    delete player.dataset.currentId;
    $("player-placeholder").hidden = false;
  }
  renderGrid();
}

function step(delta) {
  const list = state.videos;
  if (!list.length) return;
  const index = Math.max(0, list.findIndex((v) => v.id === state.currentId));
  const next = list[(index + delta + list.length) % list.length];
  selectVideo(next, true);
  document.querySelector(".player-card").scrollIntoView({ behavior: "smooth", block: "center" });
}

async function loadIndex() {
  // The live index lives in Cloudinary so daily publishing needs no GitHub
  // write. The copy in this repository is only a fallback.
  const sources = [
    `https://res.cloudinary.com/vygsa5vd/raw/upload/daily-videos/videos-index.json?t=${Date.now()}`,
    "../data/videos.json",
  ];
  for (const source of sources) {
    try {
      const response = await fetch(source, { cache: "no-store" });
      if (!response.ok) continue;
      const data = await response.json();
      if (Array.isArray(data.videos) && data.videos.length) return data;
    } catch (error) {
      // Try the next source.
    }
  }
  throw new Error("video index unavailable");
}

async function init() {
  $("year").textContent = new Date().getFullYear();
  try {
    const data = await loadIndex();
    state.cloudName = data.cloudName || "";
    state.videos = Array.isArray(data.videos) ? data.videos : [];
  } catch (error) {
    state.videos = [];
    $("now-title").textContent = "视频列表加载失败";
    $("now-desc").textContent = "请稍后刷新页面重试。";
  }
  $("video-count").textContent = state.videos.length;
  if (state.videos.length) selectVideo(state.videos[0], false);
  else renderGrid();

  const params = new URLSearchParams(location.search);
  const requested = state.videos.find((v) => v.id === params.get("v"));
  if (requested) selectVideo(requested, false);
}

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach((b) =>
      b.setAttribute("aria-pressed", b === button ? "true" : "false"));
    renderGrid();
  });
});
$("search").addEventListener("input", (event) => {
  state.query = event.target.value;
  renderGrid();
});
$("prev-btn").addEventListener("click", () => step(-1));
$("next-btn").addEventListener("click", () => step(1));
$("player").addEventListener("ended", () => step(1));

init();
