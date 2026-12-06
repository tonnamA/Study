# ClassroomSync Workspace & Exam Prep Hub

เว็บแอปพลิเคชันจัดการงานจาก **Google Classroom API** แยกตามสถานะการส่งงานจริง (`studentSubmissions`) พร้อมระบบจัดระเบียบสื่อการสอนเพื่อเตรียมสอบ (**Exam Prep Hub**) และเชื่อมต่อกับ **Google Calendar API (`primary`)** โดยฝัง `extendedProperties.private` เพื่อเช็กสถานะซิงก์และอัปเดตวันส่งเมื่ออาจารย์เลื่อนเดดไลน์

## โครงสร้างโปรเจกต์ (Directory Structure)

```text
classroom-sync-app/
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.example
├── index.html
└── src/
    ├── main.js                        # จุดเริ่มต้นของแอปและการผูก Event Listeners
    ├── style.css                      # Tailwind CSS & Custom Scrollbar
    ├── config/
    │   └── constants.js               # OAuth Scopes, Storage Keys & สี Google Calendar
    ├── data/
    │   └── demoData.js                # ข้อมูลจำลองเสมือนจริงสำหรับโหมด Demo
    ├── state/
    │   └── store.js                   # State Management & ตัวคำนวณสถานะวันส่ง
    ├── services/
    │   ├── storageService.js          # Wrapper จัดการ localStorage แบบปลอดภัย
    │   ├── googleAuthService.js       # จัดการ Google Identity Services (OAuth 2.0 Token)
    │   ├── classroomApiService.js     # ดึง Courses, CourseWork, Submissions, Topics, Materials
    │   └── calendarApiService.js      # สร้าง/อัปเดต (POST/PATCH) Calendar Event พร้อม extendedProperties
    └── components/
        ├── TasksWorkspaceView.js      # หน้ากระดานงานและตัวกรองสถานะ
        ├── WorkspaceInspector.js      # แผงตั้งค่าด้านขวาสำหรับส่งงานเข้า Google Calendar
        ├── ExamPrepHubView.js         # หน้าเตรียมสอบ แยกตามบทเรียน (Topics) + โน้ตย่อ + Progress Bar
        └── Modals.js                  # หน้าต่างตั้งค่า API, นัดเวลาอ่านสอบ และ Toast Notification
```

## วิธีรันโปรเจกต์บนเครื่อง (Local Development)

1. ติดตั้ง Dependencies:
   ```bash
   npm install
   ```
2. รันเซิร์ฟเวอร์พัฒนา (พอร์ต `http://localhost:3000`):
   ```bash
   npm run dev
   ```
3. ใน Google Cloud Console ให้เพิ่ม `http://localhost:3000` ลงในช่อง **Authorized JavaScript origins** ของ OAuth 2.0 Client ID แล้วนำ Client ID มาใส่ในไฟล์ `.env` หรือกดปุ่ม **ตั้งค่า API** บนหน้าเว็บ
