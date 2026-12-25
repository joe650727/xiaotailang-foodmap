# GoBuy｜美食景點必買查詢

使用者不是工程師：請用繁體中文白話說明，畫面要直覺，主要在 iPhone 上使用。

- 正式網址：https://xiaotailang-foodmap.vercel.app
- 推送到 main 就會自動上線（Vercel）。
- **每次動手前，先抓 GitHub 上最新的版本。** 這個專案還有其他工具（Claude 聊天、Muse）也會修改，用舊版覆蓋會弄丟別人的更新。

## 檔案
- `index.html`：整個網頁和所有店家資料。
- `api/hours.js`：向 Google 查營業時間。金鑰放在 Vercel 環境變數 `GOOGLE_MAPS_KEY`，沒設時回 503，屬於正常現象。

## 資料
- 分成 `DATA`、`JAPAN_DATA`、`JAPAN_MORE_DATA`、`TAIWAN_BUY_DATA`、`SOCIAL_DATA`、`XIMEN_DATA`、`TAICHUNG_DATA`，載入時合併。
- **每個陣列必須維持一行、標準 JSON 格式**（`var 名稱 = [...];`）。「匝道預警」網站會直接讀這幾行，換行或改寫法會讓它讀不到。
- 不確定的座標、電話、評分就留空（`null`），不要用猜的。
- 台中、西門町後來補的座標來自 OpenStreetMap（2026-12-25），少數是市場或隔壁門牌的位置。不要把 Google 地圖的座標長期存進來，條款不允許。

## 和「匝道預警」的連動
- 匝道預警（https://xiaotailang-ramp.vercel.app）的「附近美食」和「沿途找餐廳」會讀這裡的台灣美食，要有座標才會出現。
- 店家卡片的「匝道預警帶路」會開啟 `?to=緯度,經度&n=店名`。

## 安全
- 這個專案是**公開的**：金鑰、密碼、個人資料一律不可寫進檔案。金鑰由使用者自己貼到 Vercel。
- `api/hours.js` 會擋掉不是從本站來的查詢，不要放寬。來源可以偽造，所以 Google 後台仍要設每日用量上限。

## 待辦
- 使用者在 Vercel 設定 `GOOGLE_MAPS_KEY`（先在 Google 後台設每日上限）。
- 必比登標示目前只有台中 23 家。
- 仍有 47 家台灣美食沒有座標，主要在西門町。
