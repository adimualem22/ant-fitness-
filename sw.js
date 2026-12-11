/* Ant Fitness – service worker מינימלי: מאפשר התראות מערכת בטלפון. ללא מטמון, כדי שעדכוני גרסה יגיעו מיד. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});

/* תזכורות גם כשהאפליקציה סגורה: GitHub שולח "דחיפה" 4 פעמים ביום, וכאן בוחרים הודעה לפי מה שעודכן היום באפליקציה (נשמר ב-IndexedDB). */
function antState(){return new Promise(r=>{try{const q=indexedDB.open('antfit',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>{const db=q.result;try{const g=db.transaction('kv').objectStore('kv').get('st');g.onsuccess=()=>{db.close();r(g.result||null)};g.onerror=()=>{db.close();r(null)}}catch(e){db.close();r(null)}};q.onerror=()=>r(null)}catch(e){r(null)}})}
function antMsg(slot,s){
  const n=new Date(),m=n.getHours()*60+n.getMinutes(),f=!!s&&s.d===n.toLocaleDateString('sv'),on=k=>!s||!s.nf||s.nf[k]!==0,nm=s&&s.name?s.name+', ':'';
  if(slot==='t')return['התראת ניסיון','אם אתה רואה את זה, התזכורות ברקע עובדות ✔'];
  if(!slot)slot=m<750?'a':m<975?'b':m<1185?'c':'d';
  const water=f&&on('water')&&s.w<s.tg?['זמן לשתות 💧','שתית '+s.w+' מתוך '+s.tg+' כוסות היום. כוס מים עכשיו ואתה מתקרב ליעד!']:null;
  if(slot==='a'){if(!f)return['בוקר טוב',nm+'עדכן מה אכלת ומה שתית היום כדי לשמור על הרצף'];if(on('meal')&&!s.b)return['ארוחת בוקר?','לא עדכנת ארוחת בוקר. אכלת? עדכן באפליקציה. חלבון בבוקר = פחות רעב כל היום'];return water||['בוקר טוב','התחלה מצוינת, תמשיך ככה']}
  if(slot==='b'){if(!f)return['איך עובר היום?',nm+'עוד לא עדכנת היום ארוחות או מים. דקה באפליקציה ואתה מסודר'];if(on('meal')&&!s.l)return['ארוחת צהריים?','לא עדכנת ארוחת צהריים. אל תדלג – רעב בערב מוביל לג׳אנק. עדכן עכשיו'];return water||['כל הכבוד','היום מתקדם יפה. אל תשכח לשתות']}
  if(slot==='c'){if(!f)return['עוד לא עדכנת היום',nm+'בוא נעדכן ארוחות, מים וצעדים לפני הערב'];if(on('meal')&&!s.ex)return['עוד לא התאמנת היום','5 דקות של תרגילי רגליים ובטן בסלון – קום עכשיו וקבל גרגרים!'];return water||['ערב טוב','יום טוב! זכור לסיים לאכול 3 שעות לפני השינה']}
  if(!f||(on('miss')&&(!(s.n>0)||s.w<s.tg*.5)))return['חצות מתקרבת','⏳ עוד מעט חצות: בלי צעדים ייגרע -30 🌾, ומים מתחת ל-50% מהיעד ייגרעו -20 🌾. עדכן עכשיו!'];
  return['כל הכבוד 🎉','סגרת יום מלא. לילה טוב!']}
self.addEventListener('push',e=>{let p={};try{p=e.data?e.data.json():{}}catch(_){}
  e.waitUntil(antState().then(s=>{if(s&&s.nm==='off')return;const t=antMsg(p.slot,s),q=!!s&&s.nm==='silent',o={body:t[1],tag:'antfit-push',renotify:true,lang:'he',dir:'rtl',silent:q};if(!q)o.vibrate=[200,100,200];return self.registration.showNotification('🐜 '+t[0],o)}))});
