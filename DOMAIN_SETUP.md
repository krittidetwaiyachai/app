# 🌐 การตั้งค่าโดเมน: post.kaijiieow.xyz

## โดเมนที่ใช้งาน
- **หลัก**: `post.kaijiieow.xyz`
- **WWW**: `www.post.kaijiieow.xyz`

## ✅ การตั้งค่าที่เสร็จสมบูรณ์แล้ว

### 1. Nginx Configuration
- ไฟล์: `/etc/nginx/sites-available/promtpost` (อ้างอิงจาก `nginx-kaijiieow.conf`)
- รองรับทั้ง HTTP (redirect to HTTPS) และ HTTPS
- SSL Certificate: `/etc/letsencrypt/live/post.kaijiieow.xyz/`
- Frontend: `/var/www/promtpost/frontend/dist`
- API Proxy: `/api` → `http://localhost:4000`
- Uploads: `/uploads` → `/var/www/promtpost/backend/uploads`

### 2. Backend CORS
- ไฟล์: `backend/src/index.ts`
- รองรับโดเมน:
  - `https://post.kaijiieow.xyz`
  - `https://www.post.kaijiieow.xyz`
  - `http://localhost:5173` (development)

### 3. Frontend Configuration
- ไฟล์: `frontend/vite.config.ts`
- Base URL: `/` (relative paths)
- API Proxy: `/api` → `http://localhost:4000` (development)
- Production: ใช้ `/api` ผ่าน nginx proxy

### 4. SEO & Meta Tags
- ไฟล์: `frontend/index.html`
- เพิ่ม Open Graph tags
- เพิ่ม Twitter Card tags
- เพิ่ม SEO meta tags

## 📋 ขั้นตอนการ Deploy

### 1. Build Frontend
```bash
cd /var/www/promtpost/frontend
npm run build
```

### 2. ตรวจสอบ Nginx Config
```bash
sudo nginx -t
```

### 3. Reload Nginx
```bash
sudo systemctl reload nginx
```

### 4. ตรวจสอบ Backend Running
```bash
# ตรวจสอบว่า backend รันอยู่ที่ port 4000
sudo netstat -tlnp | grep 4000
# หรือ
sudo ss -tlnp | grep 4000
```

### 5. ตรวจสอบ SSL Certificate
```bash
sudo certbot certificates
```

## 🔍 การตรวจสอบ

### ตรวจสอบ Frontend
```bash
curl -I https://post.kaijiieow.xyz
curl -I https://www.post.kaijiieow.xyz
```

### ตรวจสอบ API
```bash
curl https://post.kaijiieow.xyz/api/health
```

### ตรวจสอบ SSL
```bash
openssl s_client -connect post.kaijiieow.xyz:443 -servername post.kaijiieow.xyz
```

## 🛠️ Troubleshooting

### ถ้า Frontend ไม่แสดงผล
1. ตรวจสอบว่า build แล้ว: `ls -la /var/www/promtpost/frontend/dist`
2. ตรวจสอบ nginx config: `sudo nginx -t`
3. ตรวจสอบ nginx error log: `sudo tail -f /var/log/nginx/error.log`

### ถ้า API ไม่ทำงาน
1. ตรวจสอบว่า backend รันอยู่: `ps aux | grep node`
2. ตรวจสอบ backend logs: `pm2 logs` หรือ `journalctl -u your-backend-service`
3. ตรวจสอบ CORS settings ใน backend

### ถ้า SSL ไม่ทำงาน
1. ตรวจสอบ certificate: `sudo certbot certificates`
2. Renew certificate: `sudo certbot renew`
3. ตรวจสอบ nginx SSL config

## 📝 Environment Variables

### Backend (.env)
```env
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
FRONTEND_URL=https://post.kaijiieow.xyz
LOG_LEVEL=info
```

### Frontend (ไม่จำเป็นต้อง .env สำหรับ production)
- ใช้ `/api` เป็น default (จะถูก proxy ผ่าน nginx)

## 🔐 Security Headers
Nginx config รวม security headers:
- X-Frame-Options: SAMEORIGIN
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Referrer-Policy: no-referrer-when-downgrade

## 📊 Monitoring
- Frontend: ตรวจสอบ access logs ที่ `/var/log/nginx/access.log`
- Backend: ตรวจสอบ logs ตามที่ตั้งค่าไว้ (PM2, systemd, etc.)

