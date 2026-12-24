# ant-fitness-

AntFit – אפליקציית כושר ותזונה (קובץ HTML יחיד, GitHub Pages).

## תזכורות גם כשהאפליקציה סגורה
GitHub Actions (`.github/workflows/reminders.yml`) שולח תזכורת כל שעתיים מ-08:00 עד 22:00 שעון ישראל (8 ביום), עם מה שחסר לעדכן וטיפ תזונה.

חיבור טלפון (פעם אחת):
1. באייפון: מוסיפים את AntFit למסך הבית ופותחים משם.
2. באפליקציה: הגדרות ← "חבר תזכורות ברקע" ← "העתק קוד".
3. ב-GitHub: Settings ← Secrets and variables ← Actions ← New repository secret. Name: `PUSH_SUB_1`, Secret: הקוד. טלפון נוסף: `PUSH_SUB_2` (עד 5).
4. בדיקה: Actions ← AntFit reminders ← Run workflow שולח מיד התראת ניסיון.
