# Keifei QR Verification System

A complete, secure platform for authenticating pharmaceutical products through QR code verification.

## 🚀 Quick Start

### Local Setup
```bash
# Clone repository
git clone https://github.com/yourusername/keifei-qr-verification.git
cd keifei-qr-verification

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Initialize database
npm run db:init

# Start server
npm start
```

### GitHub Codespaces Setup
```bash
# Open in Codespaces (automatic setup)
# Then run:
npm install
cp .env.example .env
npm run db:init
npm start

# Access at http://localhost:3000
```

## 📋 Components

### 1. Customer QR Verification
- Userscript-based verification (Tampermonkey/Violentmonkey)
- Local QR decoding
- Real-time authentication
- Native page state changes (no overlays)

### 2. Admin Console
- Dashboard with statistics
- Bulk QR batch creation
- Export (ZIP/CSV/PDF/HTML)
- Batch management and revocation

### 3. Installation System
- Temporary access tokens
- Device/browser detection
- Platform-specific guidance
- Connection testing

## 🔧 Technology Stack

- **Backend**: Node.js + Express.js
- **Database**: LowDB (JSON)
- **QR**: qrcode, jsQR
- **Export**: jszip, pdfkit
- **Security**: helmet, express-rate-limit, bcryptjs

## 📁 Project Structure

```
├── src/
│   ├── index.js                      Main server
│   ├── db.js                         Database setup
│   ├── middleware/                   Middleware
│   ├── routes/                       API endpoints
│   └── utils/                        Utilities
├── public/
│   ├── keifei-verification.userscript.js
│   └── install.html
├── admin/
│   └── index.html                    Admin console
├── data/
│   └── db.json                       Database
├── README.md                         This file
├── QUICK_START.md                    Developer guide
├── TEST_PLAN.md                      Testing procedures
└── package.json                      Dependencies
```

## 🔐 Security

- Cryptographically random tokens (32+ char hex)
- Server-authoritative verification
- Rate limiting on all endpoints
- Input validation & sanitization
- XSS & injection protection
- No credentials in QR codes or userscript

## 📖 Documentation

- **README.md** - Full system documentation
- **QUICK_START.md** - Developer quick reference
- **TEST_PLAN.md** - 15-point test plan with sign-off

## 🧪 Testing

Run the complete test plan:
```bash
npm test
```

Manual testing follows TEST_PLAN.md with 15 test cases covering:
- Initial page load
- QR verification
- Invalid QR handling
- Service error handling
- Batch operations
- Installation flow

## 🚀 Deployment

### Docker
```bash
docker build -t keifei-qr:latest .
docker run -p 3000:3000 keifei-qr:latest
```

### GitHub Codespaces
1. Open repository in Codespaces
2. Terminal automatically opens
3. Run `npm install && npm run db:init && npm start`
4. Access at forwarded port

## 📊 API Endpoints

### Verification
- `GET /api/verify/:token` - Verify QR code

### Admin
- `POST /api/admin/login` - Admin login
- `GET /api/admin/dashboard` - Dashboard stats
- `POST /api/admin/batches` - Create batch
- `GET /api/admin/batches` - List batches
- `POST /api/admin/batches/:id/export` - Export batch
- `POST /api/admin/batches/:id/revoke` - Revoke batch

### Temporary Access
- `POST /api/access/request` - Generate token
- `GET /api/access/validate/:token` - Validate token
- `GET /api/access/browser-info` - Detect browser

## 💾 Database

LowDB stores data in `data/db.json`:
- QR Records (token, serial, batch, status, verification history)
- Batches (batch number, quantity, statistics)
- Admin sessions
- Verification history
- Audit logs

## ⚙️ Environment Variables

See `.env.example` for complete configuration:
- `NODE_ENV` - development/production
- `PORT` - Server port (default: 3000)
- `ADMIN_USERNAME` - Admin username
- `ADMIN_PASSWORD_HASH` - bcrypt hashed password
- `DB_PATH` - Database file location
- `QR_TOKEN_LENGTH` - Token entropy (default: 32)

## 🔄 GitHub Codespaces Workflow

### Step 1: Create Codespace
- Go to GitHub repository
- Click "Code" → "Codespaces" → "Create codespace on main"

### Step 2: Setup (automatic with devcontainer)
- Environment configured automatically
- Dependencies installed on startup
- Extensions loaded

### Step 3: Run Application
```bash
npm install
npm start
```

### Step 4: Forward Port
- VS Code automatically forwards port 3000
- Click notification to open in browser

### Step 5: Access Admin Console
- Admin: `http://localhost:3000/admin`
- Installation: `http://localhost:3000/install`
- Health Check: `http://localhost:3000/api/health`

## 📝 Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature

# Make changes
git add .
git commit -m "feat: describe your changes"

# Push to GitHub
git push origin feature/your-feature

# Create Pull Request on GitHub
```

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

PROPRIETARY - Keifei Pharmaceuticals

## 👥 Support

- Email: support@keifei.dev
- Docs: Full documentation in README.md
- Issues: GitHub Issues

## 🎉 Version

Version 2.1.0 (August 2026)

---

**Ready to develop with GitHub Codespaces!** ✨
