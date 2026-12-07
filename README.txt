TIIGSI TECHNOLOGY ACADEMY — STUDENT & EXAM MANAGEMENT
======================================================

CONTENTS
- index.html                 Main website
- styles.css                 Responsive layout and themes
- app.js                     Registration, student records, exams, archive, reports, backup
- config.js                  Optional cloud configuration placeholder
- assets/tiigsi-logo.webp    Academy logo
- supabase.sql               Starter database schema
- README.txt                 This guide

OPEN THE WEBSITE
1. Extract the ZIP file.
2. Keep all files and folders together (do not move index.html away from styles.css, app.js or assets).
3. Open index.html in Chrome, Edge, Firefox or Safari.
4. On Android, extract the ZIP with Files / My Files, then open index.html using Chrome.
5. On a computer, double-click index.html or open it from your browser.

FEATURES
- Responsive layout for Android, iPhone, iPad and desktop.
- TIIGSI logo and Navy Blue / Orange identity.
- Dashboard cards for student totals, gender, exam completion, shifts and instructors.
- Student registration with automatic student number and duplicate checks.
- Registered students search, instructor/shift filters, edit and delete.
- Eight exams, each out of 100; total /800, average and grade.
- Independent exam archive records.
- A4 print report card.
- Light/dark theme.
- JSON backup export and restore.
- Local browser storage.

IMPORTANT ABOUT DATA
This package is ready to use locally. Student records are saved in the browser storage on the device/browser where they are entered. They do NOT automatically synchronize between a phone and a computer yet.

ONLINE DATABASE / SUPABASE
The package includes supabase.sql and config.js as setup materials. To make the same records available on multiple devices, you must:
1. Create a Supabase project.
2. Run supabase.sql in the Supabase SQL Editor.
3. Add your Supabase Project URL and anon/public key to config.js.
4. Complete and test the authenticated cloud-sync integration before entering real student records.

The current website does not claim cloud sync is active. The example SQL policies are permissive demo policies and must be replaced with secure authenticated-user policies before production use. Never put a Supabase service_role key in config.js.

GRADING SCALE USED
A: 90–100
B: 80–89
C: 70–79
D: 60–69
E: 50–59
F: Below 50

NOTES
- The eight exam names follow the supplied planning summary.
- All marks are validated between 0 and 100.
- Always download a backup before restoring or clearing browser data.
