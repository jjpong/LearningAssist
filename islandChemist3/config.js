/* ================= 連線設定：換 Firebase 專案時只要改這個檔 ================= */
const CONFIG={
 firebase:{   /* 從 Firebase 控制台複製過來。這組值本來就是公開的，資料由資料庫的安全規則保護 */
  apiKey:'AIzaSyCJKoq9nBgwmHQgERhcHzntjoZn2mMRvIA',authDomain:'island-chemist.firebaseapp.com',
  databaseURL:'https://island-chemist-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'island-chemist',appId:'1:399484342885:web:02ea66bac6ae4af4fcec8c'},
 space:'v1',              /* 資料放在資料庫的哪一區。正式版 'v1'，測試版 ''。兩邊的帳號、世界、排行互不相通 */
 maxOnline:85,            /* 免費方案同時連線上限是 100：正式版 85、測試版 8，留一點緩衝。到了就不讓新的人登入 */
 monthBudgetGB:8,         /* 免費方案每月可下載 10 GB。正式版估計用到 8 GB（測試版 1 GB）就先停止多人登入，單機照常 */
 maxMembers:6,            /* 一個世界最多幾位成員（資料庫規則也鎖 6 位，兩邊要一起改） */
 idleMinutes:10,          /* 沒有任何操作超過幾分鐘就先離線，把連線讓給別人 */
 board:'https://script.google.com/macros/s/AKfycbzM813ZMJEySGmNyYFN1O79NBFPen4MwP-242m7JruY3oZ6x5EIvB1ExnfGjKpoeM54/exec',                /* 英雄榜的 Google 試算表（Apps Script 網址）。留空就不記錄、不顯示 */
 testMode:false            /* 測試工具。上線程式會自動設定：正式版 false、測試版 true */
};
/* 室內實驗的新畫面還在測試，先只給測試版看。確定要上線時改成 true */
const LABART=CONFIG.testMode;
