/* Ant Fitness – service worker מינימלי: מאפשר התראות מערכת בטלפון. ללא מטמון, כדי שעדכוני גרסה יגיעו מיד. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});

/* תזכורות גם כשהאפליקציה סגורה: GitHub שולח "דחיפה" 4 פעמים ביום, וכאן בוחרים הודעה לפי מה שעודכן היום באפליקציה (נשמר ב-IndexedDB). */
function antState(){return new Promise(r=>{try{const q=indexedDB.open('antfit',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>{const db=q.result;try{const g=db.transaction('kv').objectStore('kv').get('st');g.onsuccess=()=>{db.close();r(g.result||null)};g.onerror=()=>{db.close();r(null)}}catch(e){db.close();r(null)}};q.onerror=()=>r(null)}catch(e){r(null)}})}
function antMsg(slot,s){
  const n=new Date(),m=n.getHours()*60+n.getMinutes(),f=!!s&&s.d===n.toLocaleDateString('sv'),on=k=>!s||!s.nf||s.nf[k]!==0,nm=s&&s.name?s.name+', ':'';
  if(slot&&slot[0]==='h'){const h=+slot.slice(1);if(s&&s.nm==='off'||!on('rem'))return null;
    const lk=[];if(!f){lk.push('ארוחות','מים')}else{if(h>=10&&!s.b)lk.push('ארוחת בוקר');if(h>=14&&!s.l)lk.push('ארוחת צהריים');if(h>=20&&!s.dn)lk.push('ארוחת ערב');if(h>=16&&s.w<Math.round(s.tg*(h-8)/14))lk.push('מים ('+s.w+'/'+s.tg+')');if(h>=18&&!(s.n>0))lk.push('צעדים');if(h>=16&&!s.ex)lk.push('אימון')}
    const P=['💪 חלבון בכל ארוחה: 20–30 גרם שומרים על השריר ומשאירים אותך שבע לאורך זמן.','💧 כוס מים לפני כל ארוחה עוזרת לאכול פחות בלי להרגיש.','🥦 ירקות נותנים נפח ושובע בשביל מעט מאוד קלוריות. חצי צלחת ירקות = בטן רגועה.','🍎 סיבים תזונתיים מאטים ספיגת סוכר ומשאירים אותך שבע שעות.','😴 שינה של 7–8 שעות מורידה את החשק למתוק למחרת.','🥚 ארוחת בוקר עם חלבון מפחיתה נשנושים בערב.','🚶 הצעדים הקטנים של היום שורפים יותר מאימון אחד. זוז בכל הזדמנות.','🍔 המבורגר וצ׳יפס בארוחה אחת יכולים להגיע ל-1,000 קלוריות ויותר.'],
      tip=P[(Math.floor(n.getTime()/864e5)+h)%P.length];
    return['עדכון נתונים ('+(h<10?'0':'')+h+':00)',(lk.length?(nm||'')+'חסר לעדכן: '+lk.join(' · ')+'.\n':'הכול מעודכן עד עכשיו – כל הכבוד! 👏\n')+tip]}
  if(slot==='t')return['התראת ניסיון','אם אתה רואה את זה, התזכורות ברקע עובדות ✔'];
  if(!slot)slot=m<750?'a':m<975?'b':m<1185?'c':'d';
  const water=f&&on('water')&&s.w<s.tg?['זמן לשתות 💧','שתית '+s.w+' מתוך '+s.tg+' כוסות היום. כוס מים עכשיו ואתה מתקרב ליעד!']:null;
  if(slot==='a'){if(!f)return['בוקר טוב',nm+'עדכן מה אכלת ומה שתית היום כדי לשמור על הרצף'];if(on('meal')&&!s.b)return['ארוחת בוקר?','לא עדכנת ארוחת בוקר. אכלת? עדכן באפליקציה. חלבון בבוקר = פחות רעב כל היום'];return water||['בוקר טוב','התחלה מצוינת, תמשיך ככה']}
  if(slot==='b'){if(!f)return['איך עובר היום?',nm+'עוד לא עדכנת היום ארוחות או מים. דקה באפליקציה ואתה מסודר'];if(on('meal')&&!s.l)return['ארוחת צהריים?','לא עדכנת ארוחת צהריים. אל תדלג – רעב בערב מוביל לג׳אנק. עדכן עכשיו'];return water||['כל הכבוד','היום מתקדם יפה. אל תשכח לשתות']}
  if(slot==='c'){if(!f)return['עוד לא עדכנת היום',nm+'בוא נעדכן ארוחות, מים וצעדים לפני הערב'];if(on('meal')&&!s.ex)return['עוד לא התאמנת היום','5 דקות של תרגילי רגליים ובטן בסלון – קום עכשיו וקבל גרגרים!'];return water||['ערב טוב','יום טוב! זכור לסיים לאכול 3 שעות לפני השינה']}
  if(!f||(on('miss')&&(!(s.n>0)||s.w<s.tg*.5)))return['חצות מתקרבת','⏳ עוד מעט חצות: בלי צעדים ייגרע -30 🌾, ומים מתחת ל-50% מהיעד ייגרעו -20 🌾. עדכן עכשיו!'];
  return['כל הכבוד 🎉','סגרת יום מלא. לילה טוב!']}
self.addEventListener('push',e=>{let p={};try{p=e.data?e.data.json():{}}catch(_){}
  e.waitUntil(antState().then(s=>{if(s&&s.nm==='off')return;const t=antMsg(p.slot,s);if(!t)return;const q=!!s&&s.nm==='silent',o={body:t[1],tag:'antfit-push',renotify:true,lang:'he',dir:'rtl',silent:q,icon:'icon-192.png',badge:'img/badge-96.png'};if(!q)o.vibrate=[200,100,200];return self.registration.showNotification('🐜 '+t[0],o)}))});
