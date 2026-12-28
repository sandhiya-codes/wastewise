/*
  app.js
  Main application controller for WasteWise.
  Handles navigation, localStorage persistence, Smart Scanner, Disposal Card,
  Waste Library, Dashboard + CSS bar chart, Badges, Sorting Quiz, History, and Eco Tips.
*/

const STORAGE_KEY = "wastewise_app_state_v1";
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

// App state saved in localStorage
let state = loadState();

// Temporary runtime variables
let currentImageReady = false;
let cameraStream = null;
let libraryFilterCat = "All";
let historyFilterCat = "All";

// Quiz state
let quizQuestions = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;

// ---------------------------------------------------------------------------
// 1. Startup
// ---------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", function () {
  setupNavigation();
  setupScanner();
  populateManualPicker();
  setupLibrary();
  setupHistory();
  setupQuiz();
  renderEcoTips();
  refreshAllViews();
});

// ---------------------------------------------------------------------------
// 2. LocalStorage helpers (with safe full-storage handling)
// ---------------------------------------------------------------------------
function loadState() {
  const empty = { history: [], points: 0, quizBest: 0 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      history: Array.isArray(parsed.history) ? parsed.history : [],
      points: typeof parsed.points === "number" ? parsed.points : 0,
      quizBest: typeof parsed.quizBest === "number" ? parsed.quizBest : 0
    };
  } catch (_err) {
    return empty;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    if (err && (err.name === "QuotaExceededError" || err.code === 22)) {
      showGlobalNotice(
        "Browser storage is full. Please delete some old items in History to save new scans.",
        "error"
      );
    } else {
      showGlobalNotice("Could not save data in browser storage.", "error");
    }
    return false;
  }
}

function showGlobalNotice(message, type) {
  const el = document.getElementById("globalNotice");
  el.textContent = message;
  el.className = "notice notice-" + type;
  setTimeout(function () {
    el.className = "notice hidden";
  }, 5000);
}

// ---------------------------------------------------------------------------
// 3. Navigation
// ---------------------------------------------------------------------------
function setupNavigation() {
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");

  menuBtn.addEventListener("click", function () {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  document.querySelectorAll("[data-view]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchView(btn.getAttribute("data-view"));
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  // Home category cards jump straight to filtered Waste Library
  document.querySelectorAll("[data-jump-category]").forEach(function (card) {
    card.addEventListener("click", function () {
      libraryFilterCat = card.getAttribute("data-jump-category");
      setActivePill("#libraryFilters .filter-pill", "data-cat", libraryFilterCat);
      renderLibrary();
      switchView("library");
    });
  });
}

function switchView(viewName) {
  document.querySelectorAll(".view").forEach(function (v) {
    v.classList.remove("active");
  });
  const target = document.getElementById("view-" + viewName);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-links .nav-link").forEach(function (link) {
    link.classList.toggle("active", link.getAttribute("data-view") === viewName);
  });

  if (viewName !== "scanner") {
    stopCamera();
  }
  if (viewName === "dashboard" || viewName === "home") {
    renderDashboard();
    renderHomeStats();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setActivePill(selector, attr, value) {
  document.querySelectorAll(selector).forEach(function (pill) {
    pill.classList.toggle("active", pill.getAttribute(attr) === value);
  });
}

// ---------------------------------------------------------------------------
// 4. Smart Scanner (Upload, Drag-and-Drop, Camera + MobileNet AI)
// ---------------------------------------------------------------------------
function setupScanner() {
  const fileInput = document.getElementById("fileInput");
  const dropZone = document.getElementById("dropZone");
  const uploadTriggerBtn = document.getElementById("uploadTriggerBtn");
  const cameraToggleBtn = document.getElementById("cameraToggleBtn");
  const capturePhotoBtn = document.getElementById("capturePhotoBtn");
  const stopCameraBtn = document.getElementById("stopCameraBtn");
  const analyseBtn = document.getElementById("analyseBtn");
  const clearScanBtn = document.getElementById("clearScanBtn");
  const retryModelBtn = document.getElementById("retryModelBtn");
  const confirmManualBtn = document.getElementById("confirmManualBtn");

  uploadTriggerBtn.addEventListener("click", function () {
    stopCamera();
    fileInput.click();
  });

  dropZone.addEventListener("click", function () {
    fileInput.click();
  });

  fileInput.addEventListener("change", function () {
    const file = fileInput.files && fileInput.files[0];
    handleSelectedFile(file);
  });

  // Drag and drop
  dropZone.addEventListener("dragover", function (e) {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });
  dropZone.addEventListener("dragleave", function () {
    dropZone.classList.remove("drag-over");
  });
  dropZone.addEventListener("drop", function (e) {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    stopCamera();
    const file = e.dataTransfer && e.dataTransfer.files[0];
    if (file) handleSelectedFile(file);
  });

  // Camera capture (falls back nicely to upload if blocked or unavailable)
  cameraToggleBtn.addEventListener("click", startCamera);
  stopCameraBtn.addEventListener("click", stopCamera);
  capturePhotoBtn.addEventListener("click", captureFromCamera);

  analyseBtn.addEventListener("click", runAiIdentification);
  clearScanBtn.addEventListener("click", resetScanner);
  retryModelBtn.addEventListener("click", function () {
    updateModelStatus("⏳ Retrying MobileNet load...", false);
    runAiIdentification();
  });

  confirmManualBtn.addEventListener("click", function () {
    const id = document.getElementById("manualItemSelect").value;
    const item = findWasteItemById(id);
    if (!item) {
      showScannerMsg("Please choose an item from the list first.", "error");
      return;
    }
    confirmWasteItem(item, "Manual selection");
  });
}

function handleSelectedFile(file) {
  hideScannerMsg();

  if (!file) {
    return;
  }
  if (!file.type || !file.type.startsWith("image/")) {
    showScannerMsg("Wrong file type. Please choose an image file (JPG, PNG, WEBP, GIF).", "error");
    return;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    showScannerMsg("Image is too large (max 8 MB). Please select a smaller photo.", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    setPreviewImage(e.target.result, file.name);
  };
  reader.onerror = function () {
    showScannerMsg("Could not read that image file. Please try another photo.", "error");
  };
  reader.readAsDataURL(file);
}

function setPreviewImage(dataUrl, label) {
  const img = document.getElementById("previewImage");
  img.src = dataUrl;
  img.classList.remove("hidden");

  document.getElementById("dropPlaceholder").classList.add("hidden");
  const nameEl = document.getElementById("selectedFileName");
  nameEl.textContent = label;
  nameEl.classList.remove("hidden");

  currentImageReady = true;
  document.getElementById("analyseBtn").disabled = false;
  document.getElementById("predictionsList").classList.add("hidden");
  document.getElementById("aiEmptyText").classList.remove("hidden");
  document.getElementById("disposalCardWrap").classList.add("hidden");
}

async function startCamera() {
  hideScannerMsg();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showScannerMsg("Camera is not supported in this browser. Please use Upload Image instead.", "warning");
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false
    });
    const video = document.getElementById("cameraVideo");
    video.srcObject = cameraStream;
    document.getElementById("cameraBox").classList.remove("hidden");
    document.getElementById("dropZone").classList.add("hidden");
  } catch (_err) {
    showScannerMsg(
      "Camera permission was blocked or no camera was found. You can still upload a photo below.",
      "warning"
    );
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(function (track) { track.stop(); });
    cameraStream = null;
  }
  const box = document.getElementById("cameraBox");
  const zone = document.getElementById("dropZone");
  if (box) box.classList.add("hidden");
  if (zone) zone.classList.remove("hidden");
}

function captureFromCamera() {
  const video = document.getElementById("cameraVideo");
  if (!video || !video.videoWidth) {
    showScannerMsg("Camera is still starting. Wait a second and try again.", "warning");
    return;
  }
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  stopCamera();
  setPreviewImage(dataUrl, "Camera capture");
}

function resetScanner() {
  stopCamera();
  currentImageReady = false;
  document.getElementById("fileInput").value = "";
  const img = document.getElementById("previewImage");
  img.src = "";
  img.classList.add("hidden");
  document.getElementById("selectedFileName").classList.add("hidden");
  document.getElementById("dropPlaceholder").classList.remove("hidden");
  document.getElementById("analyseBtn").disabled = true;
  document.getElementById("predictionsList").innerHTML = "";
  document.getElementById("predictionsList").classList.add("hidden");
  document.getElementById("aiEmptyText").classList.remove("hidden");
  document.getElementById("disposalCardWrap").classList.add("hidden");
  hideScannerMsg();
}

async function runAiIdentification() {
  hideScannerMsg();

  if (!currentImageReady) {
    showScannerMsg("No image selected. Please upload a photo or capture one with the camera.", "error");
    return;
  }

  const analyseBtn = document.getElementById("analyseBtn");
  const loading = document.getElementById("scanLoading");
  const loadingText = document.getElementById("scanLoadingText");

  analyseBtn.disabled = true;
  loading.classList.remove("hidden");
  loadingText.textContent = mobileNetModel
    ? "Identifying waste item..."
    : "Loading MobileNet AI model (first scan takes a few seconds)...";

  try {
    const imgEl = document.getElementById("previewImage");
    const predictions = await classifyWasteImage(imgEl);
    updateModelStatus("✅ MobileNet v2 loaded locally and ready.", false);
    renderPredictions(predictions);
  } catch (err) {
    updateModelStatus("⚠️ Could not load AI model. Check your internet connection.", true);
    showScannerMsg(
      (err && err.message) ||
        "AI model failed to load. You can still pick the waste item manually on the right.",
      "error"
    );
  } finally {
    loading.classList.add("hidden");
    analyseBtn.disabled = !currentImageReady;
  }
}

function updateModelStatus(text, showRetry) {
  document.getElementById("modelStatusText").textContent = text;
  document.getElementById("retryModelBtn").classList.toggle("hidden", !showRetry);
}

function renderPredictions(predictions) {
  const list = document.getElementById("predictionsList");
  const emptyText = document.getElementById("aiEmptyText");
  list.innerHTML = "";
  emptyText.classList.add("hidden");
  list.classList.remove("hidden");

  let anyMatched = false;

  predictions.forEach(function (pred) {
    const card = document.createElement("div");
    card.className = "pred-card";

    const top = document.createElement("div");
    top.className = "pred-top";
    const label = document.createElement("span");
    label.className = "pred-label";
    label.textContent = pred.rawLabel;
    const conf = document.createElement("span");
    conf.className = "pred-conf";
    conf.textContent = pred.confidence + "%";
    top.appendChild(label);
    top.appendChild(conf);

    const barBg = document.createElement("div");
    barBg.className = "conf-bar-bg";
    const barFill = document.createElement("div");
    barFill.className = "conf-bar-fill";
    barFill.style.width = Math.max(pred.confidence, 2) + "%";
    barBg.appendChild(barFill);

    const matchRow = document.createElement("div");
    matchRow.className = "pred-match-row";

    if (pred.matchedItem) {
      anyMatched = true;
      const info = document.createElement("span");
      info.className = "badge " + getBadgeClass(pred.matchedItem.category);
      info.textContent = pred.matchedItem.emoji + " " + pred.matchedItem.name + " (" + pred.matchedItem.category + ")";

      const confirmBtn = document.createElement("button");
      confirmBtn.type = "button";
      confirmBtn.className = "btn btn-primary btn-small";
      confirmBtn.textContent = "Confirm";
      confirmBtn.addEventListener("click", function () {
        confirmWasteItem(pred.matchedItem, pred.rawLabel + " (" + pred.confidence + "%)");
      });

      matchRow.appendChild(info);
      matchRow.appendChild(confirmBtn);
    } else {
      const noMatch = document.createElement("span");
      noMatch.className = "small-label";
      noMatch.textContent = "No direct waste match — choose manually below.";
      matchRow.appendChild(noMatch);
    }

    card.appendChild(top);
    card.appendChild(barBg);
    card.appendChild(matchRow);
    list.appendChild(card);
  });

  if (!anyMatched) {
    showScannerMsg(
      "MobileNet could not confidently map these guesses to a waste category. Please pick the closest item manually below.",
      "warning"
    );
  }
}

function populateManualPicker() {
  const select = document.getElementById("manualItemSelect");
  select.innerHTML = "";
  const sorted = WASTE_ITEMS.slice().sort(function (a, b) {
    return a.name.localeCompare(b.name);
  });
  sorted.forEach(function (item) {
    const opt = document.createElement("option");
    opt.value = item.id;
    opt.textContent = item.emoji + " " + item.name + " – " + item.category;
    select.appendChild(opt);
  });
}

function createThumbnailDataUrl() {
  if (!currentImageReady) return "";
  try {
    const img = document.getElementById("previewImage");
    const canvas = document.createElement("canvas");
    const size = 96;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const ratio = Math.min(size / img.naturalWidth, size / img.naturalHeight);
    const w = img.naturalWidth * ratio;
    const h = img.naturalHeight * ratio;
    ctx.fillStyle = "#f4f8f5";
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    return canvas.toDataURL("image/jpeg", 0.65);
  } catch (_err) {
    return "";
  }
}

function confirmWasteItem(item, sourceNote) {
  const entry = {
    id: String(Date.now()),
    itemId: item.id,
    name: item.name,
    emoji: item.emoji,
    category: item.category,
    source: sourceNote,
    thumbnail: createThumbnailDataUrl(),
    date: formatDate()
  };

  state.history.unshift(entry);
  state.points += 10;
  saveState();

  renderDisposalCard(item, "disposalCardWrap");
  refreshAllViews();
  showGlobalNotice("Confirmed " + item.name + "! +10 Eco Points earned.", "success");
  document.getElementById("disposalCardWrap").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function showScannerMsg(text, type) {
  const el = document.getElementById("scannerMsg");
  el.textContent = text;
  el.className = "alert alert-" + type;
}

function hideScannerMsg() {
  const el = document.getElementById("scannerMsg");
  el.textContent = "";
  el.className = "alert hidden";
}

// ---------------------------------------------------------------------------
// 5. Shared Disposal Card Renderer
// ---------------------------------------------------------------------------
function renderDisposalCard(item, containerId) {
  const wrap = document.getElementById(containerId);
  const meta = CATEGORY_META[item.category] || { emoji: "♻️", bin: "Check Local Bin", binHex: "#1f7a4c" };

  wrap.innerHTML = "";
  wrap.classList.remove("hidden");

  const card = document.createElement("div");
  card.className = "card disposal-card";
  card.style.borderLeftColor = meta.binHex;

  // Header
  const head = document.createElement("div");
  head.className = "disposal-head";

  const titleBox = document.createElement("div");
  const title = document.createElement("h2");
  title.style.margin = "0 0 4px";
  title.textContent = item.emoji + " " + item.name;
  const badge = document.createElement("span");
  badge.className = "badge " + getBadgeClass(item.category);
  badge.textContent = meta.emoji + " " + item.category;
  titleBox.appendChild(title);
  titleBox.appendChild(badge);

  const binPill = document.createElement("div");
  binPill.className = "bin-pill";
  const dot = document.createElement("span");
  dot.className = "bin-dot";
  dot.style.backgroundColor = meta.binHex;
  const binText = document.createElement("span");
  binText.textContent = "Suggested: " + meta.bin;
  binPill.appendChild(dot);
  binPill.appendChild(binText);

  head.appendChild(titleBox);
  head.appendChild(binPill);
  card.appendChild(head);

  // Safety warning (especially prominent for Hazardous & E-waste)
  if (item.safety) {
    const warn = document.createElement("div");
    warn.className = "alert alert-warning";
    warn.style.marginTop = "0";
    warn.style.marginBottom = "14px";
    warn.innerHTML = "<strong>⚠️ Safety Warning:</strong> ";
    warn.appendChild(document.createTextNode(item.safety));
    card.appendChild(warn);
  }

  // Step-by-step disposal + Reuse ideas
  const grid = document.createElement("div");
  grid.className = "disposal-grid";

  const stepsBox = document.createElement("div");
  stepsBox.className = "disposal-box";
  const stepsH3 = document.createElement("h3");
  stepsH3.textContent = "🪜 Step-by-Step Disposal";
  const ol = document.createElement("ol");
  item.steps.forEach(function (step) {
    const li = document.createElement("li");
    li.textContent = step;
    ol.appendChild(li);
  });
  stepsBox.appendChild(stepsH3);
  stepsBox.appendChild(ol);

  const reuseBox = document.createElement("div");
  reuseBox.className = "disposal-box";
  const reuseH3 = document.createElement("h3");
  reuseH3.textContent = "🔁 Reuse Ideas";
  const reuseP = document.createElement("p");
  reuseP.textContent = item.reuse;
  reuseBox.appendChild(reuseH3);
  reuseBox.appendChild(reuseP);

  grid.appendChild(stepsBox);
  grid.appendChild(reuseBox);
  card.appendChild(grid);

  // Eco tip
  const ecoBox = document.createElement("div");
  ecoBox.className = "disposal-box eco-box";
  const ecoH3 = document.createElement("h3");
  ecoH3.textContent = "🌱 Eco Tip";
  const ecoP = document.createElement("p");
  ecoP.textContent = item.tip;
  ecoBox.appendChild(ecoH3);
  ecoBox.appendChild(ecoP);
  card.appendChild(ecoBox);

  // Local rules note
  const note = document.createElement("p");
  note.className = "local-note";
  note.textContent = "Note: Local recycling and waste disposal rules vary by city or municipality. Always follow your local guidelines.";
  card.appendChild(note);

  wrap.appendChild(card);
}

// ---------------------------------------------------------------------------
// 6. Waste Library (36 items, search + category filters)
// ---------------------------------------------------------------------------
function setupLibrary() {
  document.getElementById("libraryCount").textContent = WASTE_ITEMS.length;

  document.getElementById("librarySearch").addEventListener("input", renderLibrary);

  document.querySelectorAll("#libraryFilters .filter-pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      libraryFilterCat = pill.getAttribute("data-cat");
      setActivePill("#libraryFilters .filter-pill", "data-cat", libraryFilterCat);
      renderLibrary();
    });
  });

  renderLibrary();
}

function renderLibrary() {
  const query = document.getElementById("librarySearch").value.trim().toLowerCase();
  const grid = document.getElementById("libraryGrid");
  grid.innerHTML = "";

  const matches = WASTE_ITEMS.filter(function (item) {
    const catOk = libraryFilterCat === "All" || item.category === libraryFilterCat;
    const textOk =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.reuse.toLowerCase().includes(query);
    return catOk && textOk;
  });

  if (matches.length === 0) {
    const empty = document.createElement("div");
    empty.className = "card empty-box";
    empty.style.gridColumn = "1 / -1";
    empty.textContent = "No waste items match your search. Try another word or filter.";
    grid.appendChild(empty);
    return;
  }

  matches.forEach(function (item) {
    const card = document.createElement("article");
    card.className = "card lib-card";

    const top = document.createElement("div");
    const header = document.createElement("div");
    header.className = "lib-top";
    const emoji = document.createElement("span");
    emoji.textContent = item.emoji;
    emoji.style.fontSize = "1.5rem";
    const badge = document.createElement("span");
    badge.className = "badge " + getBadgeClass(item.category);
    badge.textContent = item.category;
    header.appendChild(emoji);
    header.appendChild(badge);

    const title = document.createElement("h3");
    title.textContent = item.name;
    const short = document.createElement("p");
    short.className = "small-label";
    short.textContent = item.steps[0];
    top.appendChild(header);
    top.appendChild(title);
    top.appendChild(short);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-outline btn-small";
    btn.textContent = "View Disposal Card";
    btn.addEventListener("click", function () {
      renderDisposalCard(item, "libraryDisposalPreview");
      document.getElementById("libraryDisposalPreview").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    card.appendChild(top);
    card.appendChild(btn);
    grid.appendChild(card);
  });
}

// ---------------------------------------------------------------------------
// 7. History (thumbnail, filter, delete one, clear all)
// ---------------------------------------------------------------------------
function setupHistory() {
  document.querySelectorAll("#historyFilters .filter-pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      historyFilterCat = pill.getAttribute("data-hcat");
      setActivePill("#historyFilters .filter-pill", "data-hcat", historyFilterCat);
      renderHistory();
    });
  });

  document.getElementById("clearHistoryBtn").addEventListener("click", function () {
    if (state.history.length === 0) return;
    if (!window.confirm("Are you sure you want to delete all saved scan history?")) return;
    state.history = [];
    saveState();
    document.getElementById("historyDisposalPreview").classList.add("hidden");
    refreshAllViews();
    showGlobalNotice("History cleared.", "success");
  });
}

function renderHistory() {
  const listEl = document.getElementById("historyList");
  const emptyEl = document.getElementById("historyEmpty");
  const clearBtn = document.getElementById("clearHistoryBtn");

  listEl.innerHTML = "";
  clearBtn.disabled = state.history.length === 0;

  const filtered = state.history.filter(function (entry) {
    return historyFilterCat === "All" || entry.category === historyFilterCat;
  });

  if (filtered.length === 0) {
    emptyEl.classList.remove("hidden");
    return;
  }
  emptyEl.classList.add("hidden");

  filtered.forEach(function (entry) {
    const row = document.createElement("div");
    row.className = "card history-item";

    if (entry.thumbnail) {
      const thumb = document.createElement("img");
      thumb.src = entry.thumbnail;
      thumb.alt = entry.name;
      thumb.className = "history-thumb";
      row.appendChild(thumb);
    } else {
      const iconBox = document.createElement("div");
      iconBox.className = "history-thumb";
      iconBox.textContent = entry.emoji || "♻️";
      row.appendChild(iconBox);
    }

    const info = document.createElement("div");
    info.className = "history-info";
    const name = document.createElement("h3");
    name.textContent = entry.name;
    const badge = document.createElement("span");
    badge.className = "badge " + getBadgeClass(entry.category);
    badge.textContent = entry.category;
    const date = document.createElement("span");
    date.className = "small-label";
    date.style.marginLeft = "8px";
    date.textContent = entry.date;
    info.appendChild(name);
    info.appendChild(badge);
    info.appendChild(date);

    const actions = document.createElement("div");
    actions.className = "history-actions";

    const viewBtn = document.createElement("button");
    viewBtn.type = "button";
    viewBtn.className = "btn btn-outline btn-small";
    viewBtn.textContent = "View";
    viewBtn.addEventListener("click", function () {
      const fullItem = findWasteItemById(entry.itemId);
      if (fullItem) {
        renderDisposalCard(fullItem, "historyDisposalPreview");
        document.getElementById("historyDisposalPreview").scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger btn-small";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", function () {
      state.history = state.history.filter(function (h) { return h.id !== entry.id; });
      saveState();
      refreshAllViews();
    });

    actions.appendChild(viewBtn);
    actions.appendChild(delBtn);

    row.appendChild(info);
    row.appendChild(actions);
    listEl.appendChild(row);
  });
}

// ---------------------------------------------------------------------------
// 8. Dashboard (Total scans, CSS Bar Chart, Recent Activity, 4 Badges)
// ---------------------------------------------------------------------------
function renderHomeStats() {
  const earned = ECO_BADGES.filter(function (b) { return b.isEarned(state); }).length;
  document.getElementById("homeTotalScans").textContent = state.history.length;
  document.getElementById("homeEcoPoints").textContent = state.points;
  document.getElementById("homeBadgesCount").textContent = earned + "/" + ECO_BADGES.length;
}

function renderDashboard() {
  document.getElementById("dashTotalScans").textContent = state.history.length;
  document.getElementById("dashPoints").textContent = state.points;
  document.getElementById("dashQuizBest").textContent = state.quizBest + " / 10";

  // Count per category
  const counts = {};
  WASTE_CATEGORIES.forEach(function (cat) { counts[cat] = 0; });
  state.history.forEach(function (entry) {
    if (counts[entry.category] !== undefined) counts[entry.category] += 1;
  });

  const maxCount = Math.max.apply(null, Object.values(counts).concat([1]));
  const chart = document.getElementById("categoryChart");
  chart.innerHTML = "";

  WASTE_CATEGORIES.forEach(function (cat) {
    const row = document.createElement("div");
    row.className = "bar-row";

    const label = document.createElement("span");
    label.textContent = cat;

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill fill-" + cat.toLowerCase().replace(" ", "-");
    fill.style.width = Math.round((counts[cat] / maxCount) * 100) + "%";
    track.appendChild(fill);

    const num = document.createElement("strong");
    num.style.textAlign = "right";
    num.textContent = counts[cat];

    row.appendChild(label);
    row.appendChild(track);
    row.appendChild(num);
    chart.appendChild(row);
  });

  // Recent Activity (latest 5)
  const activity = document.getElementById("recentActivity");
  activity.innerHTML = "";
  const recent = state.history.slice(0, 5);
  if (recent.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No confirmed scans yet. Use the Smart Scanner to start tracking!";
    activity.appendChild(empty);
  } else {
    recent.forEach(function (entry) {
      const div = document.createElement("div");
      div.className = "activity-item";
      const left = document.createElement("span");
      left.textContent = (entry.emoji || "♻️") + " " + entry.name;
      const right = document.createElement("span");
      right.className = "badge " + getBadgeClass(entry.category);
      right.textContent = entry.category;
      div.appendChild(left);
      div.appendChild(right);
      activity.appendChild(div);
    });
  }

  // 4 Eco Badges
  const badgesGrid = document.getElementById("badgesGrid");
  badgesGrid.innerHTML = "";
  ECO_BADGES.forEach(function (badge) {
    const earned = badge.isEarned(state);
    const tile = document.createElement("div");
    tile.className = "badge-tile" + (earned ? " earned" : "");

    const emoji = document.createElement("span");
    emoji.className = "big-emoji";
    emoji.textContent = badge.emoji;
    const h3 = document.createElement("h3");
    h3.textContent = badge.name;
    const desc = document.createElement("p");
    desc.textContent = badge.desc;
    const status = document.createElement("p");
    status.style.marginTop = "6px";
    status.style.fontWeight = "700";
    status.textContent = earned ? "✅ Earned" : "🔒 Locked";

    tile.appendChild(emoji);
    tile.appendChild(h3);
    tile.appendChild(desc);
    tile.appendChild(status);
    badgesGrid.appendChild(tile);
  });
}

// ---------------------------------------------------------------------------
// 9. Sorting Quiz (10 random questions, score + explanations)
// ---------------------------------------------------------------------------
function setupQuiz() {
  document.getElementById("restartQuizBtn").addEventListener("click", startNewQuiz);
  document.getElementById("playAgainBtn").addEventListener("click", startNewQuiz);
  document.getElementById("nextQuestionBtn").addEventListener("click", function () {
    quizIndex += 1;
    if (quizIndex >= quizQuestions.length) {
      finishQuiz();
    } else {
      renderQuizQuestion();
    }
  });
  startNewQuiz();
}

function startNewQuiz() {
  quizQuestions = shuffle(WASTE_ITEMS.slice()).slice(0, 10);
  quizIndex = 0;
  quizScore = 0;
  quizAnswered = false;
  document.getElementById("quizBody").classList.remove("hidden");
  document.getElementById("quizSummary").classList.add("hidden");
  renderQuizQuestion();
}

function renderQuizQuestion() {
  quizAnswered = false;
  const q = quizQuestions[quizIndex];

  document.getElementById("quizCounter").textContent = "Question " + (quizIndex + 1) + " of 10";
  document.getElementById("quizScoreLive").textContent = "Score: " + quizScore;
  document.getElementById("quizProgressFill").style.width = ((quizIndex + 1) / 10) * 100 + "%";
  document.getElementById("quizQuestionTitle").textContent = q.emoji + " " + q.name;

  const feedback = document.getElementById("quizFeedback");
  feedback.className = "alert hidden";
  document.getElementById("nextQuestionBtn").classList.add("hidden");

  const optionsWrap = document.getElementById("quizOptions");
  optionsWrap.innerHTML = "";

  WASTE_CATEGORIES.forEach(function (cat) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-option";
    btn.textContent = CATEGORY_META[cat].emoji + " " + cat;
    btn.addEventListener("click", function () {
      handleQuizAnswer(cat, btn);
    });
    optionsWrap.appendChild(btn);
  });
}

function handleQuizAnswer(chosen, clickedBtn) {
  if (quizAnswered) return;
  quizAnswered = true;

  const q = quizQuestions[quizIndex];
  const isCorrect = chosen === q.category;

  document.querySelectorAll("#quizOptions .quiz-option").forEach(function (btn) {
    btn.disabled = true;
    if (btn.textContent.includes(q.category)) {
      btn.classList.add("correct");
    }
  });

  const feedback = document.getElementById("quizFeedback");
  if (isCorrect) {
    quizScore += 1;
    state.points += 5;
    saveState();
    renderHomeStats();
    feedback.className = "alert alert-success";
    feedback.textContent = "Correct! +5 Eco Points. " + q.steps[0];
  } else {
    clickedBtn.classList.add("wrong");
    feedback.className = "alert alert-error";
    feedback.textContent =
      "Not quite — " + q.name + " belongs in " + q.category + ". " + q.steps[0];
  }

  document.getElementById("quizScoreLive").textContent = "Score: " + quizScore;
  document.getElementById("nextQuestionBtn").classList.remove("hidden");
}

function finishQuiz() {
  if (quizScore > state.quizBest) {
    state.quizBest = quizScore;
    saveState();
  }
  refreshAllViews();

  document.getElementById("quizBody").classList.add("hidden");
  document.getElementById("quizSummary").classList.remove("hidden");
  document.getElementById("quizFinalTitle").textContent =
    "You scored " + quizScore + " / 10!";
  document.getElementById("quizFinalText").textContent =
    "You earned " + (quizScore * 5) + " Eco Points this round. Your best score is " + state.quizBest + " / 10.";
}

// ---------------------------------------------------------------------------
// 10. Eco Tips
// ---------------------------------------------------------------------------
function renderEcoTips() {
  const today = new Date();
  const start = new Date(today.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((today - start) / (1000 * 60 * 60 * 24));
  const daily = ECO_TIPS[dayOfYear % ECO_TIPS.length];

  document.getElementById("dailyTipBadge").textContent = "🌟 Tip of the Day • " + daily.group;
  document.getElementById("dailyTipTitle").textContent = daily.icon + " " + daily.title;
  document.getElementById("dailyTipText").textContent = daily.text;

  const grid = document.getElementById("tipsGrid");
  grid.innerHTML = "";
  ECO_TIPS.forEach(function (tip) {
    const card = document.createElement("article");
    card.className = "card tip-card";

    const top = document.createElement("div");
    top.className = "tip-top";
    const icon = document.createElement("span");
    icon.textContent = tip.icon;
    icon.style.fontSize = "1.45rem";
    const pill = document.createElement("span");
    pill.className = "pill";
    pill.style.marginBottom = "0";
    pill.textContent = tip.group;
    top.appendChild(icon);
    top.appendChild(pill);

    const h3 = document.createElement("h3");
    h3.textContent = tip.title;
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = tip.text;

    card.appendChild(top);
    card.appendChild(h3);
    card.appendChild(p);
    grid.appendChild(card);
  });
}

// ---------------------------------------------------------------------------
// 11. Helpers
// ---------------------------------------------------------------------------
function refreshAllViews() {
  renderHomeStats();
  renderHistory();
  renderDashboard();
}

function findWasteItemById(id) {
  return WASTE_ITEMS.find(function (item) { return item.id === id; }) || null;
}

function getBadgeClass(category) {
  return "badge-" + category.toLowerCase().replace(" ", "-");
}

function formatDate() {
  return new Date().toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}
