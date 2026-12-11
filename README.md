# ant-fitness-

AntFit – אפליקציית כושר ותזונה (קובץ HTML יחיד, GitHub Pages).

## תזכורות גם כשהאפליקציה סגורה
GitHub Actions (`.github/workflows/reminders.yml`) שולח 4 תזכורות ביום: 10:30, 14:30, 18:00, 21:30 שעון ישראל.

חיבור טלפון (פעם אחת):
1. באייפון: מוסיפים את AntFit למסך הבית ופותחים משם.
2. באפליקציה: הגדרות ← "חבר תזכורות ברקע" ← "העתק קוד".
3. ב-GitHub: Settings ← Secrets and variables ← Actions ← New repository secret. Name: `PUSH_SUB_1`, Secret: הקוד. טלפון נוסף: `PUSH_SUB_2` (עד 5).
4. בדיקה: Actions ← AntFit reminders ← Run workflow שולח מיד התראת ניסיון.
