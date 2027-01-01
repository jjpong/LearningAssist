/* ================= 連線設定：換 Firebase 專案時只要改這個檔 ================= */
const CONFIG={
 firebase:{   /* 從 Firebase 控制台複製過來。這組值本來就是公開的，資料由資料庫的安全規則保護 */
  apiKey:'',authDomain:'',
  databaseURL:'',projectId:'',appId:''},
 maxOnline:90,            /* 免費方案同時連線上限是 100，留 10 個緩衝。到了就不讓新的人登入 */
 monthBudgetGB:8,         /* 免費方案每月可下載 10 GB。程式估計用到 8 GB 就先停止多人登入，單機照常 */
 maxMembers:6,            /* 一個世界最多幾位成員（資料庫規則也鎖 6 位，兩邊要一起改） */
 idleMinutes:10,          /* 沒有任何操作超過幾分鐘就先離線，把連線讓給別人 */
 testMode:true            /* 測試工具。上線程式會自動設定：正式版 false、測試版 true */
};
