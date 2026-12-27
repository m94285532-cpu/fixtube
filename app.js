const BUILTIN_VIDEOS = [
    {
        id: "aqz-KE-bpKQ",
        title: "Big Buck Bunny 60fps 4K - Blender Open Movie",
        channel: "Blender Foundation",
        thumb: ""
    },
    {
        id: "LXb3EKWsInQ",
        title: "COSTA RICA IN 4K 60fps HDR",
        channel: "Jacob + Katie Schwarz",
        thumb: ""
    },
    {
        id: "jfKfPfyJRdk",
        title: "lofi hip hop radio - beats to relax/study to",
        channel: "Lofi Girl",
        thumb: ""
    },
    {
        id: "YE7VzlLtp-4",
        title: "Big Buck Bunny - Official Short Film",
        channel: "Blender",
        thumb: ""
    },
    {
        id: "eRsGyueVLvQ",
        title: "Sintel - Open Movie by Blender Foundation",
        channel: "Blender",
        thumb: ""
    },
    {
        id: "R6MlUcmOul8",
        title: "Tears of Steel - Blender Open Sci-Fi Project",
        channel: "Blender",
        thumb: ""
    }
];

let currentTab = "catalog";
let currentVideo = null;
let loadedCatalog = [];
let useStandardDomain = true;

const videoGrid = document.getElementById("videoGrid");
const sectionTitle = document.getElementById("sectionTitle");
const statusBadge = document.getElementById("statusBadge");
const playerSection = document.getElementById("playerSection");
const ytPlayer = document.getElementById("ytPlayer");
const playerTitle = document.getElementById("playerTitle");
const playerChannel = document.getElementById("playerChannel");
const favToggleBtn = document.getElementById("favToggleBtn");
const addVideoPanel = document.getElementById("addVideoPanel");

function getServerUrl() {
    return (localStorage.getItem("fixtube_backend_url") || "").replace(/\/$/, "");
}

function getStorageList(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
        return [];
    }
}

function saveStorageList(key, list) {
    localStorage.setItem(key, JSON.stringify(list));
}

function updateBadge() {
    const srv = getServerUrl();
    if (srv) {
        statusBadge.textContent = "Сервер подключен";
        statusBadge.style.color = "#4ade80";
    } else {
        statusBadge.textContent = "Встроенный каталог";
        statusBadge.style.color = "#9aa3b2";
    }
}

function extractVideoId(input) {
    if (!input) return null;
    const trimmed = String(input).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/(?:v=|\/embed\/|youtu\.be\/|\/shorts\/|\/live\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
}

function buildEmbedUrl(videoId) {
    const host = useStandardDomain ? "https://www.youtube.com" : "https://www.youtube-nocookie.com";
    return `${host}/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&playsinline=1`;
}

function playVideo(video) {
    if (!video || !video.id) return;
    currentVideo = video;
    ytPlayer.src = buildEmbedUrl(video.id);
    playerTitle.textContent = video.title || `Видео (${video.id})`;
    playerChannel.textContent = video.channel || "FIXTUBE Player";
    playerSection.classList.remove("hidden");
    updateFavButton();
    addToHistory(video);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("switchDomainBtn").addEventListener("click", () => {
    if (!currentVideo) return;
    useStandardDomain = !useStandardDomain;
    ytPlayer.src = buildEmbedUrl(currentVideo.id);
});

window.openExternalLink = function(url) {
    const id = extractVideoId(url);
    if (id) {
        playVideo({
            id: id,
            title: `Видео из ссылки (${id})`,
            channel: "FIXTUBE Player",
            thumb: ""
        });
    }
};

function addToHistory(video) {
    let history = getStorageList("fixtube_history").filter(item => item.id !== video.id);
    history.unshift(video);
    if (history.length > 50) history = history.slice(0, 50);
    saveStorageList("fixtube_history", history);
}

function updateFavButton() {
    if (!currentVideo) return;
    const exists = getStorageList("fixtube_favorites").some(item => item.id === currentVideo.id);
    favToggleBtn.textContent = exists ? "★ В избранном" : "☆ В избранное";
}

function renderVideos(videos) {
    videoGrid.innerHTML = "";
    if (!videos.length) {
        videoGrid.innerHTML = "<p style='color:#9aa3b2'>Список пуст.</p>";
        return;
    }
    videos.forEach(video => {
        const card = document.createElement("div");
        card.className = "video-card";
        const thumbContent = video.thumb
            ? `<img src="${video.thumb}" alt="${video.title}">`
            : `<div class="thumb-placeholder">▶ FIXTUBE PLAYER<br><small>${video.id}</small></div>`;

        card.innerHTML = `
            <div class="thumb-box">${thumbContent}</div>
            <div class="card-body">
                <div class="card-title">${video.title}</div>
                <div class="card-channel">${video.channel}</div>
            </div>
        `;
        card.addEventListener("click", () => playVideo(video));
        videoGrid.appendChild(card);
    });
}

async function loadCatalog() {
    const userSaved = getStorageList("fixtube_user_videos");
    const srv = getServerUrl();

    if (!srv) {
        loadedCatalog = [...userSaved, ...BUILTIN_VIDEOS];
        renderVideos(loadedCatalog);
        return;
    }

    try {
        const res = await fetch(`${srv}/api/videos`);
        const data = await res.json();
        const remoteItems = Array.isArray(data.items) ? data.items : [];
        loadedCatalog = [...userSaved, ...remoteItems, ...BUILTIN_VIDEOS];
        renderVideos(loadedCatalog);
    } catch {
        loadedCatalog = [...userSaved, ...BUILTIN_VIDEOS];
        renderVideos(loadedCatalog);
    }
}

async function handleSearchOrLink(query) {
    const directId = extractVideoId(query);
    if (directId) {
        playVideo({
            id: directId,
            title: `Ролик (${directId})`,
            channel: "FIXTUBE Player",
            thumb: ""
        });
        return;
    }

    sectionTitle.textContent = `Поиск: ${query}`;
    addVideoPanel.classList.add("hidden");

    const srv = getServerUrl();
    if (srv) {
        try {
            const res = await fetch(`${srv}/api/search?q=${encodeURIComponent(query)}`);
            const data = await res.json();
            if (Array.isArray(data.items) && data.items.length) {
                renderVideos(data.items);
                return;
            }
        } catch {}
    }

    const qLower = query.toLowerCase();
    const filtered = loadedCatalog.filter(v =>
        v.title.toLowerCase().includes(qLower) ||
        v.channel.toLowerCase().includes(qLower)
    );
    renderVideos(filtered);
}

document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentTab = btn.dataset.tab;
        addVideoPanel.classList.add("hidden");

        if (currentTab === "catalog") {
            sectionTitle.textContent = "Каталог видео";
            loadCatalog();
        } else if (currentTab === "favorites") {
            sectionTitle.textContent = "Избранное";
            renderVideos(getStorageList("fixtube_favorites"));
        } else if (currentTab === "history") {
            sectionTitle.textContent = "История просмотров";
            renderVideos(getStorageList("fixtube_history"));
        } else if (currentTab === "add") {
            sectionTitle.textContent = "Добавить или открыть видео";
            addVideoPanel.classList.remove("hidden");
            videoGrid.innerHTML = "";
        }
    });
});

document.getElementById("searchBtn").addEventListener("click", () => {
    const q = document.getElementById("searchInput").value.trim();
    if (q) handleSearchOrLink(q);
});

document.getElementById("searchInput").addEventListener("keydown", e => {
    if (e.key === "Enter") {
        const q = e.target.value.trim();
        if (q) handleSearchOrLink(q);
    }
});

document.getElementById("playNowBtn").addEventListener("click", () => {
    const urlVal = document.getElementById("newVideoUrl").value;
    const id = extractVideoId(urlVal);
    if (!id) {
        alert("Укажите корректную ссылку или 11-символьный ID видео.");
        return;
    }
    const title = document.getElementById("newVideoTitle").value.trim() || `Видео (${id})`;
    const channel = document.getElementById("newVideoChannel").value.trim() || "FIXTUBE Player";
    playVideo({ id, title, channel, thumb: "" });
});

document.getElementById("saveToCatalogBtn").addEventListener("click", () => {
    const urlVal = document.getElementById("newVideoUrl").value;
    const id = extractVideoId(urlVal);
    if (!id) {
        alert("Укажите корректную ссылку или 11-символьный ID видео.");
        return;
    }
    const title = document.getElementById("newVideoTitle").value.trim() || `Видео (${id})`;
    const channel = document.getElementById("newVideoChannel").value.trim() || "Моя коллекция";

    const list = getStorageList("fixtube_user_videos").filter(v => v.id !== id);
    list.unshift({ id, title, channel, thumb: "" });
    saveStorageList("fixtube_user_videos", list);

    document.getElementById("newVideoUrl").value = "";
    document.getElementById("newVideoTitle").value = "";
    document.getElementById("newVideoChannel").value = "";
    alert("Видео сохранено в ваш каталог!");
});

favToggleBtn.addEventListener("click", () => {
    if (!currentVideo) return;
    let favs = getStorageList("fixtube_favorites");
    if (favs.some(item => item.id === currentVideo.id)) {
        favs = favs.filter(item => item.id !== currentVideo.id);
    } else {
        favs.push(currentVideo);
    }
    saveStorageList("fixtube_favorites", favs);
    updateFavButton();
    if (currentTab === "favorites") renderVideos(favs);
});

document.getElementById("closePlayerBtn").addEventListener("click", () => {
    ytPlayer.src = "about:blank";
    playerSection.classList.add("hidden");
});

const serverModal = document.getElementById("serverModal");
document.getElementById("serverModalBtn").addEventListener("click", () => {
    document.getElementById("serverUrlInput").value = getServerUrl();
    serverModal.classList.remove("hidden");
});
document.getElementById("closeModalBtn").addEventListener("click", () => serverModal.classList.add("hidden"));
document.getElementById("saveServerBtn").addEventListener("click", () => {
    const val = document.getElementById("serverUrlInput").value.trim();
    if (val) {
        localStorage.setItem("fixtube_backend_url", val);
    }
    serverModal.classList.add("hidden");
    updateBadge();
    loadCatalog();
});
document.getElementById("clearServerBtn").addEventListener("click", () => {
    localStorage.removeItem("fixtube_backend_url");
    document.getElementById("serverUrlInput").value = "";
    serverModal.classList.add("hidden");
    updateBadge();
    loadCatalog();
});

updateBadge();
loadCatalog();
