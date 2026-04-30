const $ = (id) => document.getElementById(id);
const storageKey = "fishingLogRecordsV1";
let photoData = "";

function todayString() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function timeString() {
  const d = new Date();
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

$("date").value = todayString();
$("time").value = timeString();

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(storageKey, JSON.stringify(records));
}

$("photo").addEventListener("change", () => {
  const file = $("photo").files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    photoData = reader.result;
    $("preview").src = photoData;
    $("preview").classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

$("useLocation").addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("這台裝置不支援定位。");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      $("lat").value = pos.coords.latitude.toFixed(6);
      $("lng").value = pos.coords.longitude.toFixed(6);
    },
    () => alert("無法取得位置，請確認 Safari 定位權限。"),
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

$("save").addEventListener("click", () => {
  const date = $("date").value;
  if (!date) {
    alert("請填日期");
    return;
  }

  const record = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    photoData,
    date,
    time: $("time").value,
    year: Number(date.slice(0, 4)),
    month: Number(date.slice(5, 7)),
    day: Number(date.slice(8, 10)),
    spotName: $("spotName").value.trim(),
    lat: $("lat").value.trim(),
    lng: $("lng").value.trim(),
    catchName: $("catchName").value.trim(),
    tide: $("tide").value,
    note: $("note").value.trim(),
    createdAt: new Date().toISOString()
  };

  const records = loadRecords();
  records.unshift(record);
  saveRecords(records);
  resetForm();
  renderRecords();
});

function resetForm() {
  $("photo").value = "";
  photoData = "";
  $("preview").src = "";
  $("preview").classList.add("hidden");
  $("date").value = todayString();
  $("time").value = timeString();
  $("spotName").value = "";
  $("lat").value = "";
  $("lng").value = "";
  $("catchName").value = "";
  $("tide").value = "";
  $("note").value = "";
}

function mapUrl(record) {
  if (record.lat && record.lng) {
    return `https://www.google.com/maps/search/?api=1&query=${record.lat},${record.lng}`;
  }
  if (record.spotName) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(record.spotName)}`;
  }
  return "";
}

function filteredRecords() {
  let records = loadRecords();
  const y = $("searchYear").value;
  const m = $("searchMonth").value;
  const d = $("searchDate").value;

  if (d) records = records.filter(r => r.date === d);
  if (y) records = records.filter(r => String(r.year) === String(y));
  if (m) records = records.filter(r => String(r.month) === String(Number(m)));

  return records;
}

function renderRecords() {
  const container = $("records");
  const records = filteredRecords();

  if (!records.length) {
    container.innerHTML = `<div class="empty">目前沒有符合的紀錄</div>`;
    return;
  }

  container.innerHTML = records.map(r => {
    const url = mapUrl(r);
    return `
      <article class="record">
        ${r.photoData ? `<img src="${r.photoData}" alt="漁獲照片">` : ""}
        <div class="record-body">
          <h3>${r.date} ${r.time || ""}</h3>
          <p class="meta">漁獲：${escapeHtml(r.catchName || "未填寫")}</p>
          <p class="meta">釣點：${escapeHtml(r.spotName || "未填寫")}</p>
          <p class="meta">潮汐：${escapeHtml(r.tide || "未填寫")}</p>
          ${r.note ? `<p>${escapeHtml(r.note)}</p>` : ""}
          ${url ? `<a class="map-link" href="${url}" target="_blank" rel="noopener">查看 Google Map 位置</a>` : ""}
          <button class="delete" onclick="deleteRecord('${r.id}')">刪除此紀錄</button>
        </div>
      </article>
    `;
  }).join("");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

window.deleteRecord = function(id) {
  if (!confirm("確定刪除這筆紀錄？")) return;
  const records = loadRecords().filter(r => r.id !== id);
  saveRecords(records);
  renderRecords();
};

["searchYear", "searchMonth", "searchDate"].forEach(id => {
  $(id).addEventListener("input", renderRecords);
});

$("clearSearch").addEventListener("click", () => {
  $("searchYear").value = "";
  $("searchMonth").value = "";
  $("searchDate").value = "";
  renderRecords();
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

renderRecords();
