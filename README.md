# 釣魚日誌 iOS PWA 第一版

## 功能
- 上傳漁獲照片
- 紀錄日期、時間
- 紀錄釣點名稱、經緯度
- 使用 iPhone 目前位置
- 產生 Google Map 位置連結
- 紀錄魚種、潮汐、備註
- 依年／月／日搜尋
- 資料暫存在手機瀏覽器 localStorage

## iPhone 使用方式
1. 將整個資料夾部署到 HTTPS 網站，例如 Vercel、Netlify、GitHub Pages。
2. 用 iPhone Safari 開啟網址。
3. 按分享按鈕。
4. 選「加入主畫面」。
5. 之後就可以像 App 一樣開啟。

## 注意
這是第一版原型。資料目前存在本機瀏覽器，換手機或清除 Safari 資料會消失。
下一版建議加入 Supabase / Firebase 雲端資料庫，以及中央氣象署潮汐 API。
