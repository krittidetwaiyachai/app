# 🌐 คู่มือตั้งค่าให้เข้าถึงจาก Internet

## วิธีที่ 1: ใช้ Ngrok (ง่ายที่สุด - สำหรับ Testing)

### ติดตั้ง Ngrok

```powershell
# Download จาก: https://ngrok.com/download
# หรือใช้ Chocolatey
choco install ngrok

# หรือใช้ npm
npm install -g ngrok
```

### เริ่ม Ngrok

```powershell
# Start backend
cd backend
npm run dev

# เปิด terminal ใหม่ - Start ngrok
ngrok http 4000

# หรือสำหรับ frontend
ngrok http 5173
```

Ngrok จะให้ URL เช่น: `https://abc123.ngrok.io`

**ข้อดี**: ง่าย, ไม่ต้องตั้งค่า router  
**ข้อเสีย**: URL เปลี่ยนทุกครั้ง, มี rate limit (free tier)

---

## วิธีที่ 2: Port Forwarding + Dynamic DNS (สำหรับ Production)

### ขั้นตอนที่ 1: หา Public IP

```powershell
# ดู Public IP ของคุณ
curl ifconfig.me
# หรือเปิด browser ไปที่: https://whatismyipaddress.com/
```

### ขั้นตอนที่ 2: ตั้งค่า Dynamic DNS

#### Option A: ใช้ No-IP (ฟรี)

1. สมัครที่: https://www.noip.com/
2. สร้าง hostname เช่น: `kaijiieow.ddns.net`
3. Download No-IP DUC (Dynamic Update Client)
4. ตั้งค่าให้อัปเดต IP อัตโนมัติ

#### Option B: ใช้ DuckDNS (ฟรี)

1. ไปที่: https://www.duckdns.org/
2. Login ด้วย Google/GitHub
3. สร้าง subdomain เช่น: `kaijiieow`
4. จะได้: `kaijiieow.duckdns.org`
5. ตั้งค่า auto-update script

#### Option C: ใช้ Cloudflare (ถ้ามี domain)

1. ใช้ Cloudflare API
2. ตั้งค่า dynamic DNS update script

### ขั้นตอนที่ 3: ตั้งค่า Router Port Forwarding

1. **เข้าหน้า Router:**
   - เปิด browser ไปที่: `192.168.1.1` หรือ `192.168.0.1`
   - Login (ดูที่ router หรือ manual)

2. **หา Port Forwarding Settings:**
   - อาจอยู่ที่: Advanced → Port Forwarding
   - หรือ: NAT → Port Forwarding
   - หรือ: Firewall → Port Forwarding

3. **เพิ่ม Rules:**

   **Rule 1: Backend API**
   - Service Name: `Prompt Post API`
   - External Port: `4000` (หรือ `80` ถ้าต้องการใช้ HTTP)
   - Internal IP: `192.168.x.x` (IP ของคอมคุณ - ดูจาก `ipconfig`)
   - Internal Port: `4000`
   - Protocol: `TCP`

   **Rule 2: Frontend**
   - Service Name: `Prompt Post Frontend`
   - External Port: `5173` (หรือ `443` ถ้าต้องการใช้ HTTPS)
   - Internal IP: `192.168.x.x` (IP ของคอมคุณ)
   - Internal Port: `5173`
   - Protocol: `TCP`

   **Rule 3: HTTP (ถ้าต้องการใช้ port 80)**
   - External Port: `80`
   - Internal IP: `192.168.x.x`
   - Internal Port: `4000` หรือ `5173`
   - Protocol: `TCP`

4. **Save และ Apply**

### ขั้นตอนที่ 4: ตั้งค่า DNS

#### ถ้าใช้ Dynamic DNS Service:
- DNS จะอัปเดตอัตโนมัติ

#### ถ้าใช้ Domain จริง (kaijiieow.xyz):
1. เข้า DNS management ของ domain registrar
2. เพิ่ม A Record:
   - Name: `@` หรือ `kaijiieow.xyz`
   - Type: `A`
   - Value: `<your-public-ip>`
   - TTL: `300` หรือ `Auto`

3. เพิ่ม A Record สำหรับ www:
   - Name: `www`
   - Type: `A`
   - Value: `<your-public-ip>`
   - TTL: `300`

### ขั้นตอนที่ 5: ตั้งค่า Static IP ใน Router (แนะนำ)

เพื่อให้ IP ของคอมคุณไม่เปลี่ยน:

1. เข้าหน้า Router
2. หา DHCP Reservation หรือ Static IP Assignment
3. ตั้งค่าให้คอมคุณมี IP แบบ static (เช่น `192.168.1.100`)
4. ใช้ IP นี้ใน Port Forwarding

---

## วิธีที่ 3: ใช้ Reverse Proxy (Nginx) - แนะนำสำหรับ Production

### ติดตั้ง Nginx บน Windows

```powershell
# Download จาก: http://nginx.org/en/download.html
# หรือใช้ Chocolatey
choco install nginx
```

### ตั้งค่า Nginx

สร้างไฟล์ `nginx-internet.conf`:

```nginx
upstream api_backend {
    server localhost:4000;
}

upstream frontend_backend {
    server localhost:5173;
}

server {
    listen 80;
    server_name kaijiieow.xyz www.kaijiieow.xyz;

    # Frontend
    location / {
        proxy_pass http://frontend_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### Port Forwarding สำหรับ Nginx

ตั้งค่า Router:
- External Port: `80` → Internal IP: `คอมคุณ` → Internal Port: `80`
- External Port: `443` → Internal IP: `คอมคุณ` → Internal Port: `443` (ถ้าใช้ SSL)

---

## 🔒 Security สำหรับ Internet Access

### 1. ใช้ HTTPS (แนะนำ)

```powershell
# ติดตั้ง Certbot
choco install certbot

# ขอ SSL Certificate
certbot certonly --standalone -d kaijiieow.xyz -d www.kaijiieow.xyz
```

### 2. ตั้งค่า Firewall

```powershell
# เปิดเฉพาะ ports ที่จำเป็น
netsh advfirewall firewall add rule name="HTTP" dir=in action=allow protocol=TCP localport=80
netsh advfirewall firewall add rule name="HTTPS" dir=in action=allow protocol=TCP localport=443
```

### 3. เปลี่ยน Default Passwords

- Router admin password
- Database password
- JWT_SECRET (ใช้ strong random string)

### 4. ใช้ Strong Authentication

- ใช้ strong passwords
- เปิด 2FA ถ้าเป็นไปได้

---

## 🧪 ทดสอบ

### 1. ทดสอบจากเครื่องอื่น

```powershell
# ทดสอบ API
curl http://kaijiieow.xyz/api/health

# หรือเปิด browser
http://kaijiieow.xyz
```

### 2. ตรวจสอบ Port Forwarding

ใช้ online tool:
- https://www.yougetsignal.com/tools/open-ports/
- ใส่ IP และ port ที่ตั้งค่า

### 3. ตรวจสอบ DNS

```powershell
# ตรวจสอบ DNS resolution
nslookup kaijiieow.xyz

# หรือ
ping kaijiieow.xyz
```

---

## 🐛 Troubleshooting

### ไม่สามารถเข้าถึงได้

1. **ตรวจสอบ Port Forwarding:**
   - ตรวจสอบว่า router ตั้งค่าถูกต้อง
   - ตรวจสอบว่า internal IP ถูกต้อง

2. **ตรวจสอบ Firewall:**
   ```powershell
   netsh advfirewall firewall show rule name="HTTP"
   ```

3. **ตรวจสอบ Server:**
   ```powershell
   # ตรวจสอบว่า server รันอยู่
   netstat -ano | findstr :4000
   netstat -ano | findstr :5173
   ```

4. **ตรวจสอบ Router:**
   - ตรวจสอบว่า router รองรับ port forwarding
   - บาง router อาจต้องเปิด "DMZ" หรือ "Exposed Host"

### DNS ไม่ทำงาน

1. รอ DNS propagation (อาจใช้เวลา 24-48 ชั่วโมง)
2. ตรวจสอบ DNS records ถูกต้อง
3. ลองใช้ DNS checker: https://dnschecker.org/

### IP เปลี่ยนบ่อย

- ใช้ Dynamic DNS service
- หรือติดต่อ ISP ขอ static IP (อาจมีค่าใช้จ่าย)

---

## 📝 Checklist

- [ ] Public IP หาได้แล้ว
- [ ] Dynamic DNS ตั้งค่าแล้ว (ถ้าใช้)
- [ ] Router Port Forwarding ตั้งค่าแล้ว
- [ ] DNS records ตั้งค่าแล้ว (ถ้าใช้ domain)
- [ ] Firewall เปิด ports แล้ว
- [ ] Server รันอยู่
- [ ] ทดสอบจาก internet ได้

---

## ⚠️ Security Warnings

1. **อย่าเปิด ports โดยไม่จำเป็น**
2. **ใช้ strong passwords**
3. **ใช้ HTTPS ถ้าเป็นไปได้**
4. **Backup ข้อมูลเป็นประจำ**
5. **Monitor logs สำหรับ suspicious activity**
6. **Update software เป็นประจำ**

---

## 🎯 สรุป

**สำหรับ Testing:**
- ใช้ Ngrok (ง่าย, เร็ว)

**สำหรับ Production:**
- ใช้ Port Forwarding + Dynamic DNS
- หรือใช้ Nginx Reverse Proxy
- ตั้งค่า SSL/HTTPS
- ใช้ strong security practices

