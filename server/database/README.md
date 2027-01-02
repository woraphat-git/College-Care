# College Care Database (MySQL 8.0+)

โครงสร้างฐานข้อมูลสำหรับระบบแจ้งซ่อมและแจ้งปัญหาภายในวิทยาลัย **College Care** ออกแบบให้เชื่อมต่อกับ backend ที่ `server/lib/db.js` และรองรับทุกฟีเจอร์ของ frontend ปัจจุบัน

## ไฟล์ในโฟลเดอร์นี้
- `schema.sql` — สร้างฐานข้อมูล `college_care` และตารางทั้งหมด 10 ตาราง (รองรับ UTF-8 ภาษาไทย `utf8mb4_unicode_ci`)
- `seed.sql` — ข้อมูลเริ่มต้นสำหรับหมวดหมู่ปัญหา (`categories`), อาคาร (`buildings`), และห้อง (`rooms`) (ไม่มีรหัสผ่านหรือผู้ใช้จำลอง)

## แผนภาพความสัมพันธ์ (ER Diagram)

```mermaid
erDiagram
    users ||--o{ tickets : reports
    users ||--o{ tickets : assigned_to
    users ||--o{ ticket_images : uploads
    users ||--o{ ticket_timeline : acts
    users ||--o{ notifications : receives
    users ||--o{ ratings : submits
    users ||--o{ login_history : logs

    categories ||--o{ tickets : classifies
    buildings ||--o{ rooms : contains
    buildings ||--o{ tickets : locates
    rooms ||--o{ tickets : locates

    tickets ||--o{ ticket_images : has
    tickets ||--o{ ticket_timeline : tracks
    tickets ||--o{ notifications : triggers
    tickets ||--o| ratings : rated_by
```

## วิธีติดตั้งและเชื่อมต่อกับ Backend

### 1. ตั้งค่าไฟล์ `.env`
คัดลอก `server/.env.example` เป็น `server/.env` แล้วใส่ค่าของ MySQL ในเครื่องคุณ:

```bash
cp server/.env.example server/.env
```

```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=college_care
JWT_SECRET=your_strong_secret
```

### 2. Import ฐานข้อมูลเข้า MySQL

ผ่าน CLI:
```bash
mysql -u root -p < server/database/schema.sql
mysql -u root -p < server/database/seed.sql
```

หรือผ่าน **phpMyAdmin / MySQL Workbench**:
1. เปิดเมนู Import / Run SQL Script
2. รันไฟล์ `server/database/schema.sql`
3. (ตัวเลือก) รันไฟล์ `server/database/seed.sql` เพื่อเพิ่มหมวดหมู่ อาคาร และห้องเริ่มต้น

### 3. ทดสอบการเชื่อมต่อจาก Backend
```bash
cd server
npm install
npm start
```

จากนั้นเปิด `http://localhost:3000/health` เพื่อตรวจสอบสถานะการเชื่อมต่อฐานข้อมูล (ควรได้ HTTP `200` พร้อม `{ "status": "ok", "database": "connected" }`)
