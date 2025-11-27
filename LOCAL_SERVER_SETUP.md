# 🖥️ คู่มือตั้งค่า Server บนคอมพิวเตอร์ตัวเอง

## สำหรับ Windows

### 1. ติดตั้ง Dependencies

```powershell
# ติดตั้ง Node.js (ถ้ายังไม่มี)
# Download จาก: https://nodejs.org/

# ติดตั้ง PostgreSQL (ถ้ายังไม่มี)
# Download จาก: https://www.postgresql.org/download/windows/

# หรือใช้ Chocolatey
choco install nodejs postgresql
```

### 2. ตั้งค่า Database

```powershell
# เปิด PostgreSQL Command Line
# หรือใช้ pgAdmin

# สร้าง database
createdb complaints

# หรือใช้ psql
psql -U postgres
CREATE DATABASE complaints;
\q
```

### 3. ตั้งค่า Environment Variables

สร้างไฟล์ `backend/.env`:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/complaints"
JWT_SECRET="dev-secret-key-change-in-production"
FRONTEND_URL="http://localhost:5173"
LOG_LEVEL=debug
```

### 4. Run Backend

```powershell
cd backend
npm install
npx prisma migrate dev
npx prisma generate
npm run dev
```

Backend จะรันที่: `http://localhost:4000`

### 5. Run Frontend

เปิด terminal ใหม่:

```powershell
cd frontend
npm install
npm run dev
```

Frontend จะรันที่: `http://localhost:5173`

---

## 🌐 ให้เครื่องอื่นใน Network เดียวกันเข้าได้

### วิธีที่ 1: ใช้ IP Address ของเครื่อง

1. **หา IP Address ของเครื่อง:**
```powershell
ipconfig
# ดู IPv4 Address (เช่น 192.168.1.100)
```

2. **แก้ไข Firewall:**
```powershell
# เปิด Windows Firewall สำหรับ ports
netsh advfirewall firewall add rule name="Node Backend" dir=in action=allow protocol=TCP localport=4000
netsh advfirewall firewall add rule name="Vite Frontend" dir=in action=allow protocol=TCP localport=5173
```

3. **เครื่องอื่นเข้าผ่าน:**
   - Frontend: `http://192.168.1.100:5173`
   - API: `http://192.168.1.100:4000`

### วิธีที่ 2: ใช้ Domain (kaijiieow.xyz)

#### Option A: ใช้ Dynamic DNS (ถ้า IP เปลี่ยน)

1. **ใช้บริการ Dynamic DNS:**
   - No-IP (https://www.noip.com/)
   - DuckDNS (https://www.duckdns.org/)
   - Cloudflare Dynamic DNS

2. **ตั้งค่า DNS:**
   - ชี้ `kaijiieow.xyz` ไปยัง IP ของคุณ
   - หรือใช้ subdomain จาก Dynamic DNS service

#### Option B: ใช้ Static IP (ถ้ามี)

1. **ตั้งค่า Router Port Forwarding:**
   - Port 80 → เครื่องคุณ:4000 (หรือใช้ reverse proxy)
   - Port 443 → เครื่องคุณ:4000 (สำหรับ HTTPS)

2. **แก้ไข DNS:**
   - ชี้ `kaijiieow.xyz` ไปยัง Public IP ของคุณ

---

## 🔧 Production Mode บนเครื่องตัวเอง

### ใช้ PM2 (แนะนำ)

```powershell
# ติดตั้ง PM2
npm install -g pm2

# Build Backend
cd backend
npm run build

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
```

### ใช้ Nginx (Optional - สำหรับ Production)

ถ้าต้องการใช้ Nginx บน Windows:

1. **ติดตั้ง Nginx for Windows:**
   - Download จาก: http://nginx.org/en/download.html
   - หรือใช้ Chocolatey: `choco install nginx`

2. **แก้ไข nginx.conf:**
```nginx
server {
    listen 80;
    server_name kaijiieow.xyz;

    location / {
        proxy_pass http://localhost:5173;
    }

    location /api {
        proxy_pass http://localhost:4000;
    }
}
```

---

## 🚀 Quick Start Script สำหรับ Windows

สร้างไฟล์ `start-local-server.ps1`:

```powershell
# Start Local Server Script
Write-Host "🚀 Starting Prompt Post Server..." -ForegroundColor Green

# Start Backend
Write-Host "📦 Starting Backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"

# Wait a bit
Start-Sleep -Seconds 3

# Start Frontend
Write-Host "📦 Starting Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "✅ Servers started!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Backend: http://localhost:4000" -ForegroundColor Cyan
```

---

## 📝 Checklist

- [ ] Node.js ติดตั้งแล้ว
- [ ] PostgreSQL ติดตั้งแล้ว
- [ ] Database สร้างแล้ว
- [ ] Environment variables ตั้งค่าแล้ว
- [ ] Backend รันได้
- [ ] Frontend รันได้
- [ ] Firewall เปิด ports แล้ว (ถ้าต้องการให้เครื่องอื่นเข้า)
- [ ] ทดสอบจากเครื่องอื่นได้

---

## 🐛 Troubleshooting

### Port ถูกใช้งานแล้ว
```powershell
# ดู process ที่ใช้ port
netstat -ano | findstr :4000
netstat -ano | findstr :5173

# Kill process (เปลี่ยน PID)
taskkill /PID <pid> /F
```

### Database Connection Error
- ตรวจสอบ PostgreSQL service ทำงานอยู่
- ตรวจสอบ password ใน .env
- ตรวจสอบ DATABASE_URL format

### เครื่องอื่นเข้าไม่ได้
- ตรวจสอบ Firewall settings
- ตรวจสอบ IP address ถูกต้อง
- ตรวจสอบว่าเครื่องอยู่ใน network เดียวกัน

---

## 🔐 Security Notes

⚠️ **สำคัญ**: 
- อย่าใช้ `dev-secret-key` ใน production
- ใช้ strong password สำหรับ database
- ถ้าเปิดให้เข้าจาก internet ควรใช้ HTTPS
- ตั้งค่า firewall ให้เหมาะสม

---

## 📱 สำหรับ Mobile Testing

ถ้าต้องการทดสอบจากมือถือใน network เดียวกัน:

1. เชื่อมต่อมือถือ WiFi เดียวกับคอม
2. เปิด browser ไปที่: `http://<your-ip>:5173`
3. หรือใช้ domain ถ้าตั้งค่าแล้ว

