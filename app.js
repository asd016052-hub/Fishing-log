const $ = id => document.getElementById(id);
const storageKey = "fishingLogRecordsV4";

let map, marker;
let photoData = "";

// ===== 滑動選單資料 =====
const pickerData = {
  method: {
    title: "選擇釣法",
    empty: "請選擇",
    options: ["磯釣","前打","灘釣","路亞","船釣","沉底"]
  },
  spotType: {
    title: "釣場",
    empty: "請選擇",
    options: ["防波堤","消波塊","海蝕平臺","沙灘","蚵棚","潟湖","礁島","近海","遠海","出海口"]
  },
  rod: {
    title: "釣竿",
    empty: "請選擇",
    options: [
      "Shimano FireBlood Gure SURVEYOR 1.7",
      "上興 岸道二 BG MAJOR POWER",
      "Gamakatsu 海上釣堀 Corespec II 真鯛 青物",
      "前打竿","手竿","筏竿","磯投竿","無"
    ]
  },
  reel: {
    title: "卷線器",
    empty: "請選擇",
    options: [
      "Shimano 19 BB-X TECHNIUM FIRE BLOOD 3000DXG",
      "DIAWA BG MQ 8000H",
      "Shimano BB-X DESPINA C3000DXG",
      "牛車輪","前打輪","手線"
    ]
  },
  floatType: {
    title: "浮標",
    empty: "請選擇",
    options: ["長標","短標","阿波","目印","無"]
  },
  floatSize: {
    title: "浮標號數",
    empty: "請選擇",
    options: ["000","00","1.0","1.5","2.0","3.0","無"]
  },
  foot: {
    title: "絲腳",
    empty: "請選擇",
    options: ["單","雙"]
  },
  mainLine: {
    title: "母線",
    empty: "請選擇",
    options: ["PE","尼龍"]
  },
  leader: {
    title: "子線號數",
    empty: "請選擇",
    options: ["0.8","1.0","1.5","2.0","2.5","3.0","4.0"]
  },
  hook: {
    title: "鈎子",
    empty: "請選擇",
    options: ["千又","小磯","伊勢尼"]
  },
  hookSize: {
    title: "鈎子號數",
    empty: "請選擇",
    options: ["1","2","3","4","5","6","7","8"]
  },
  lure: {
    title: "路亞",
    empty: "請選擇",
    options: ["波趴","鉛筆","鐵板","軟蟲","無"]
  },
  bait: {
    title: "釣餌",
    empty: "請選擇",
    options: ["南極蝦","青蟲","沙蟲","白蝦","小卷","魚肉"]
  }
};

// ===== 建立滑動選單 =====
document.querySelectorAll(".picker-button").forEach(btn => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.picker;
    const data = pickerData[key];

    const choice = prompt(
      data.title + "\n\n" + data.options.join(" / ")
    );

    if (choice && data.options.includes(choice)) {
      btn.innerText = choice;
      $(key).value = choice;
    } else if (choice) {
      alert("請輸入正確選項");
    }
  });
});

// ===== 地圖 =====
function initMap() {
  map = L.map('map').setView([23.5, 121], 7);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

  marker = L.marker([23.5,121]).addTo(map);

  map.on("click", e => {
    marker.setLatLng(e.latlng);
    $("lat").value = e.latlng.lat.toFixed(6);
    $("lng").value = e.latlng.lng.toFixed(6);
  });
}

// ===== 定位 =====
$("useLocation").addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition(pos => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    marker.setLatLng([lat,lng]);
    map.setView([lat,lng], 15);
    $("lat").value = lat.toFixed(6);
    $("lng").value = lng.toFixed(6);
  });
});

// ===== 照片 =====
$("photo").addEventListener("change", e => {
  const file = e.target.files[0];
  const reader = new FileReader();
  reader.onload = () => {
    photoData = reader.result;
    $("preview").src = photoData;
    $("preview").classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

// ===== 儲存 =====
$("save").addEventListener("click", () => {
  const record = {
    id: Date.now(),
    date: $("date").value,
    time: $("time").value,
    lat: $("lat").value,
    lng: $("lng").value,
    catchName: $("catchName").value,
    weight: $("weight").value,
    note: $("note").value,
    photoData
  };

  Object.keys(pickerData).forEach(k => {
    record[k] = $(k).value;
  });

  const records = JSON.parse(localStorage.getItem(storageKey) || "[]");
  records.unshift(record);
  localStorage.setItem(storageKey, JSON.stringify(records));

  alert("已儲存！");
});
