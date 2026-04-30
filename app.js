const $=id=>document.getElementById(id);const storageKey="fishingLogRecordsV3";let photoData="",map,marker;const pickerData={method:{title:"選擇釣法",empty:"請選擇",options:["磯釣","前打","灘釣","路亞","船釣","沉底"]},tide:{title:"選擇潮汐",empty:"尚未填寫",options:["滿潮前","滿潮後","退潮","乾潮底","漲潮","轉流"]},searchMethod:{title:"搜尋釣法",empty:"全部釣法",options:["磯釣","前打","灘釣","路亞","船釣","沉底"]}};let activePicker=null,tempValue="";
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
  }

};
function todayString(){return new Date().toISOString().slice(0,10)}function timeString(){const d=new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}$("date").value=todayString();$("time").value=timeString();
function setPickerValue(id,val){$(id).value=val||"";const btn=document.querySelector(`[data-picker="${id}"]`);if(btn){btn.textContent=val||pickerData[id].empty}if(id==="searchMethod")renderAll()}
document.querySelectorAll(".picker-button").forEach(btn=>btn.addEventListener("click",()=>openPicker(btn.dataset.picker)));
function openPicker(id){activePicker=id;const data=pickerData[id];$("pickerTitle").textContent=data.title;const current=$(id).value;const opts=["",...data.options];$("wheel").innerHTML=opts.map(v=>`<div class="wheel-item ${v===current?"selected":""}" data-value="${v}">${v||data.empty}</div>`).join("");$("pickerOverlay").classList.remove("hidden");tempValue=current;setTimeout(()=>{const selected=[...document.querySelectorAll(".wheel-item")].find(x=>x.dataset.value===current)||document.querySelector(".wheel-item");selected?.scrollIntoView({block:"center"})},30)}
$("wheel").addEventListener("scroll",()=>{clearTimeout(window.__wheelTimer);window.__wheelTimer=setTimeout(()=>{const items=[...document.querySelectorAll(".wheel-item")];const rect=$("wheel").getBoundingClientRect();const center=rect.top+rect.height/2;let best=items[0],dist=9999;items.forEach(it=>{const r=it.getBoundingClientRect();const d=Math.abs((r.top+r.height/2)-center);if(d<dist){dist=d;best=it}});items.forEach(i=>i.classList.remove("selected"));best.classList.add("selected");tempValue=best.dataset.value},80)});
$("pickerCancel").addEventListener("click",()=>$("pickerOverlay").classList.add("hidden"));$("pickerDone").addEventListener("click",()=>{if(activePicker)setPickerValue(activePicker,tempValue);$("pickerOverlay").classList.add("hidden")});
function setDateTimeFromDate(d){if(!d||isNaN(d.getTime()))return;$("date").value=d.toISOString().slice(0,10);$("time").value=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
function initMap(){const a=22.9949,b=120.1467;map=L.map("map").setView([a,b],13);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap"}).addTo(map);marker=L.marker([a,b],{draggable:true}).addTo(map);marker.on("dragend",()=>{const p=marker.getLatLng();setLatLng(p.lat,p.lng,false)});map.on("click",e=>setLatLng(e.latlng.lat,e.latlng.lng,true));$("lat").addEventListener("input",updateMarkerFromInputs);$("lng").addEventListener("input",updateMarkerFromInputs)}
function setLatLng(lat,lng,move=true){$("lat").value=Number(lat).toFixed(6);$("lng").value=Number(lng).toFixed(6);marker.setLatLng([lat,lng]);if(move)map.setView([lat,lng],Math.max(map.getZoom(),15))}
function updateMarkerFromInputs(){const lat=parseFloat($("lat").value),lng=parseFloat($("lng").value);if(!Number.isFinite(lat)||!Number.isFinite(lng))return;marker.setLatLng([lat,lng]);map.setView([lat,lng],map.getZoom())}
function autoUseCurrentLocation(){if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(p=>setLatLng(p.coords.latitude,p.coords.longitude,true),()=>{},{enableHighAccuracy:true,timeout:10000})}
function loadRecords(){try{return JSON.parse(localStorage.getItem(storageKey))||[]}catch{return[]}}function saveRecords(r){localStorage.setItem(storageKey,JSON.stringify(r))}
$("photo").addEventListener("change",async()=>{const file=$("photo").files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{photoData=reader.result;$("preview").src=photoData;$("preview").classList.remove("hidden")};reader.readAsDataURL(file);try{const exif=await exifr.parse(file,{gps:true,pick:["DateTimeOriginal","CreateDate","latitude","longitude"]});if(exif?.DateTimeOriginal)setDateTimeFromDate(new Date(exif.DateTimeOriginal));else if(exif?.CreateDate)setDateTimeFromDate(new Date(exif.CreateDate));if(Number.isFinite(exif?.latitude)&&Number.isFinite(exif?.longitude))setLatLng(exif.latitude,exif.longitude,true);else autoUseCurrentLocation()}catch{autoUseCurrentLocation()}});
$("useLocation").addEventListener("click",()=>{if(!navigator.geolocation){alert("這台裝置不支援定位。");return}navigator.geolocation.getCurrentPosition(p=>setLatLng(p.coords.latitude,p.coords.longitude,true),()=>alert("無法取得位置，請確認 Safari 定位權限。"),{enableHighAccuracy:true,timeout:10000})});
$("save").addEventListener("click",()=>{const date=$("date").value;if(!date){alert("請填日期");return}const r={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),photoData,date,time:$("time").value,year:Number(date.slice(0,4)),month:Number(date.slice(5,7)),day:Number(date.slice(8,10)),method:$("method").value,spotName:$("spotName").value.trim(),lat:$("lat").value.trim(),lng:$("lng").value.trim(),catchName:$("catchName").value.trim(),weight:$("weight").value.trim(),rig:$("rig").value.trim(),tide:$("tide").value,note:$("note").value.trim(),createdAt:new Date().toISOString()};const records=loadRecords();records.unshift(r);saveRecords(records);resetForm();renderAll()});
function resetForm(){$("photo").value="";photoData="";$("preview").src="";$("preview").classList.add("hidden");$("date").value=todayString();$("time").value=timeString();setPickerValue("method","");setPickerValue("tide","");["spotName","lat","lng","catchName","weight","rig","note"].forEach(id=>$(id).value="");autoUseCurrentLocation()}
function mapUrl(r){if(r.lat&&r.lng)return `https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lng}`;if(r.spotName)return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.spotName)}`;return""}
function filteredRecords(){let records=loadRecords();const y=$("searchYear").value,m=$("searchMonth").value,d=$("searchDate").value,method=$("searchMethod").value,fish=$("searchFish").value.trim();if(d)records=records.filter(r=>r.date===d);if(y)records=records.filter(r=>String(r.year)===String(y));if(m)records=records.filter(r=>String(r.month)===String(Number(m)));if(method)records=records.filter(r=>r.method===method);if(fish)records=records.filter(r=>(r.catchName||"").includes(fish));return records}
function renderRecords(){const c=$("records"),records=filteredRecords();if(!records.length){c.innerHTML='<div class="empty">目前沒有符合的紀錄</div>';return}c.innerHTML=records.map(r=>{const url=mapUrl(r);return `<article class="record">${r.photoData?`<img src="${r.photoData}" alt="漁獲照片">`:""}<div class="record-body"><h3>${r.date} ${r.time||""}</h3><p class="meta">釣法：${esc(r.method||"未填寫")}</p><p class="meta">漁獲：${esc(r.catchName||"未填寫")}</p><p class="meta">重量：${esc(r.weight||"未填寫")}</p><p class="meta">釣點：${esc(r.spotName||"未填寫")}</p><p class="meta">潮汐：${esc(r.tide||"未填寫")}</p>${r.rig?`<p class="meta">釣竿／釣組：${esc(r.rig)}</p>`:""}${r.note?`<p>${esc(r.note)}</p>`:""}${url?`<a class="map-link" href="${url}" target="_blank" rel="noopener">查看 Google Map 位置</a>`:""}<button class="delete" onclick="deleteRecord('${r.id}')">刪除此紀錄</button></div></article>`}).join("")}
function renderStats(){const records=loadRecords(),methodCounts=countBy(records,"method"),fishCounts={};records.forEach(r=>(r.catchName||"").split(/[、,，\s]+/).map(x=>x.trim()).filter(Boolean).forEach(n=>fishCounts[n]=(fishCounts[n]||0)+1));$("stats").innerHTML=`<div class="stat-item"><div class="stat-title">總紀錄數</div><div class="stat-line">${records.length} 筆</div></div><div class="stat-item"><div class="stat-title">釣法統計</div><div class="stat-line">${toTopLines(methodCounts)||"尚無資料"}</div></div><div class="stat-item"><div class="stat-title">魚種分類</div><div class="stat-line">${toTopLines(fishCounts)||"尚無資料"}</div></div>`}
function countBy(records,key){return records.reduce((a,r)=>{const v=r[key]||"未填寫";a[v]=(a[v]||0)+1;return a},{})}
function toTopLines(obj){return Object.entries(obj).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n,c])=>`${esc(n)}：${c} 筆`).join("<br>")}
function esc(s){return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}
window.deleteRecord=function(id){if(!confirm("確定刪除這筆紀錄？"))return;saveRecords(loadRecords().filter(r=>r.id!==id));renderAll()}
function renderAll(){renderRecords();renderStats()}["searchYear","searchMonth","searchDate","searchFish"].forEach(id=>$(id).addEventListener("input",renderAll));$("clearSearch").addEventListener("click",()=>{["searchYear","searchMonth","searchDate","searchFish"].forEach(id=>$(id).value="");setPickerValue("searchMethod","");renderAll()});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});initMap();autoUseCurrentLocation();renderAll();
