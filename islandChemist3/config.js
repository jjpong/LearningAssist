/* ================= 連線設定：換 Firebase 專案時只要改這個檔 ================= */
const CONFIG={
 firebase:{   /* 從 Firebase 控制台複製過來。這組值本來就是公開的，資料由資料庫的安全規則保護 */
  apiKey:'AIzaSyCJKoq9nBgwmHQgERhcHzntjoZn2mMRvIA',authDomain:'island-chemist.firebaseapp.com',
  databaseURL:'https://island-chemist-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'island-chemist',appId:'1:399484342885:web:02ea66bac6ae4af4fcec8c'},
 maxOnline:90,            /* 免費方案同時連線上限是 100，留 10 個緩衝。到了就不讓新的人登入 */
 monthBudgetGB:8,         /* 免費方案每月可下載 10 GB。程式估計用到 8 GB 就先停止多人登入，單機照常 */
 maxMembers:6,            /* 一個世界最多幾位成員（資料庫規則也鎖 6 位，兩邊要一起改） */
 idleMinutes:10,          /* 沒有任何操作超過幾分鐘就先離線，把連線讓給別人 */
 testMode:true            /* 測試工具（可以直接換島）。正式開放前改成 false */
};
