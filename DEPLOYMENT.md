# Keifei QR Verification - Deployment Guide

## GitHub Codespaces (Recommended for Development)

### Step 1: Create Codespace
1. Navigate to https://github.com/yourusername/keifei-qr-verification
2. Click "Code" button → "Codespaces" → "Create codespace on main"
3. Wait for environment to initialize (2-3 minutes)

### Step 2: Environment is Automatically Configured
- Node.js 18 installed
- Dependencies installed (`npm install`)
- Database initialized (`npm run db:init`)
- Port 3000 forwarded automatically

### Step 3: Start Application
```bash
npm start
```

### Step 4: Access Application
- VS Code will show notification "Port 3000 is available"
- Click "Open in Browser" or access via forwarded port
- Admin Console: http://localhost:3000/admin
- Health Check: http://localhost:3000/api/health

## Local Development

### Setup
```bash
# Clone repository
git clone https://github.com/yourusername/keifei-qr-verification.git
cd keifei-qr-verification

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Initialize database
npm run db:init

# Start server
npm start
```

### Access Points
- Admin Console: http://localhost:3000/admin
- Installation: http://localhost:3000/install
- Health Check: http://localhost:3000/api/health
- Verification API: http://localhost:3000/api/verify

## Docker Deployment

### Using Docker Compose (Recommended)
```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Using Docker
```bash
# Build
docker build -t keifei-qr:latest .

# Run
docker run -d \
  --name keifei-qr \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -v $(pwd)/data:/app/data \
  keifei-qr:latest

# View logs
docker logs -f keifei-qr

# Stop
docker stop keifei-qr
```

## Production Deployment

### Environment Setup
```bash
# Set environment variables
export NODE_ENV=production
export PORT=3000
export ADMIN_USERNAME=admin
export ADMIN_PASSWORD_HASH=$(node -e "console.log(require(''bcryptjs'').hashSync(''your-password'', 10))")
export DB_PATH=/var/lib/keifei/db.json
export CORS_ORIGIN=https://keifeipharma.com
```

### Nginx Reverse Proxy
```nginx
upstream keifei_api {
  server 127.0.0.1:3000;
}

server {
  listen 443 ssl http2;
  server_name api.keifeipharma.com;

  ssl_certificate /etc/ssl/keifei.crt;
  ssl_certificate_key /etc/ssl/keifei.key;

  location / {
    proxy_pass http://keifei_api;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

### Systemd Service (Linux)
Create `/etc/systemd/system/keifei-qr.service`:
```ini
[Unit]
Description=Keifei QR Verification System
After=network.target

[Service]
Type=simple
User=keifei
WorkingDirectory=/opt/keifei-qr-verification
EnvironmentFile=/etc/keifei/keifei.env
ExecStart=/usr/bin/node src/index.js
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable keifei-qr
sudo systemctl start keifei-qr
```

## Database Management

### Backup
```bash
# Local backup
cp data/db.json data/backups/db-$(date +%Y%m%d-%H%M%S).json

# Automated daily backup (cron)
0 2 * * * cp /app/data/db.json /backups/db-$(date +\%Y\%m\%d).json
```

### Restore
```bash
# Stop application
npm stop

# Restore backup
cp data/backups/db-YYYYMMDD.json data/db.json

# Restart
npm start
```

## Monitoring

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Logs
```bash
# Real-time logs
tail -f logs/keifei.log

# With filtering
tail -f logs/keifei.log | grep ERROR
```

### Metrics
Monitor in application logs:
- Verification requests
- API response times
- Error rates
- Database operations

## Troubleshooting

### Port Already in Use
```bash
# Linux/Mac
lsof -i :3000

# Windows
netstat -ano | findstr :3000

# Kill process
kill -9 <PID>
```

### Database Issues
```bash
# Backup current database
cp data/db.json data/db.json.backup

# Reinitialize
npm run db:init

# Restore if needed
cp data/db.json.backup data/db.json
```

### Docker Issues
```bash
# Clear dangling images
docker image prune -a

# View running containers
docker ps -a

# Inspect logs
docker logs keifei-qr
```

## CI/CD with GitHub Actions

Automatic testing and deployment on push to main:
1. Code is tested on Node.js 16.x and 18.x
2. ESLint validates code style
3. Tests are executed
4. On success, deployment triggers (configure in workflow)

View workflow: `.github/workflows/ci.yml`

## Security Checklist

Before production deployment:
- [ ] Change default admin password
- [ ] Configure HTTPS/SSL certificates
- [ ] Set proper CORS_ORIGIN
- [ ] Enable security headers (Helmet)
- [ ] Setup rate limiting
- [ ] Configure firewall rules
- [ ] Enable logging and monitoring
- [ ] Setup database backups
- [ ] Configure environment variables
- [ ] Review .env for secrets
- [ ] Test verification flow end-to-end
- [ ] Load test with 1000+ concurrent requests

## Support

For deployment issues:
1. Check logs: `tail -f logs/keifei.log`
2. Health check: `curl http://localhost:3000/api/health`
3. Database integrity: Verify `data/db.json` exists
4. Environment: Confirm all required env vars are set

---

**Happy Deploying!** 🚀
