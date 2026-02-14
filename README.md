# 🚀 SKYNITY - Mikrotik Hotspot Management System

A complete WiFi hotspot management system built with Next.js 14, Prisma, PostgreSQL, and MikroTik RouterOS API integration.

## ✨ Features

### 📊 Dashboard
- Real-time statistics (Total Hosts, Online Hosts, Active Sessions)
- Top users by data usage
- Recent activity timeline
- Data usage charts

### 🖥️ Mikrotik Management
- **Hosts Management**: Add, edit, delete MikroTik routers
- **Hotspot Users**: Complete CRUD for WiFi users
- **User Profiles**: Speed limits, session timeouts, data caps
- **Packages**: Create WiFi packages (৫০ টাকা - 1GB, etc.)
- **Active Sessions**: Real-time connected users with disconnect option
- **Activity Logs**: Complete system activity tracking
- **Reports**: Export sales, usage, and user reports (CSV/Excel)
- **Templates**: HTML/CSS voucher templates for printing

### 🔐 Authentication
- NextAuth.js with JWT strategy
- Role-based access control (Admin, Manager, User)
- Secure password hashing with bcrypt

### 🎨 UI/UX
- Vuexy Admin Template (Premium)
- Material-UI (MUI) components
- Responsive design
- Dark/Light mode support

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js
- **UI**: Material-UI (MUI), Tailwind CSS
- **MikroTik API**: node-routeros
- **Deployment**: Docker, Docker Compose

## 📦 Installation

### Prerequisites
- Node.js 20+ (LTS)
- PostgreSQL 14+
- MikroTik Router with API enabled
- Docker & Docker Compose (for production)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/Shamim313/Skynity_Admin_Management.git
   cd Skynity_Admin_Management
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your settings:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/skynity"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"
   ```

4. **Setup database**
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

6. **Open browser**
   ```
   http://localhost:3000
   ```

   Default login:
   - Email: `admin@skynity.com`
   - Password: `admin123`

## 🐳 Docker Deployment

### Quick Start

```bash
# Build and start containers
docker compose up -d

# View logs
docker compose logs -f

# Stop containers
docker compose down
```

### VPS Deployment (Ubuntu 24.04)

1. **SSH to your VPS**
   ```bash
   ssh root@your-vps-ip
   ```

2. **Clone repository**
   ```bash
   cd /opt
   git clone https://github.com/Shamim313/Skynity_Admin_Management.git
   cd Skynity_Admin_Management
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env.production
   nano .env.production
   ```

4. **Setup firewall**
   ```bash
   ufw allow 3000/tcp  # Admin Panel
   ufw allow 8080/tcp  # Portal
   ufw enable
   ```

5. **Deploy**
   ```bash
   docker compose up -d
   ```

6. **Access**
   - Admin: `http://your-vps-ip:3000`
   - Portal: `http://your-vps-ip:8080`

## 🔧 MikroTik Router Configuration

### Enable API Access

```bash
/ip service
set api disabled=no port=8728
```

### Create Admin User

```bash
/user
set admin password=YourStrongPassword
```

### Hotspot Setup

```bash
# IP Pool
/ip pool
add name=hotspot-pool ranges=192.168.1.100-192.168.1.200

# Hotspot Profile
/ip hotspot profile
add name=skynity-hotspot login-by=http-chap,http-pap

# Hotspot Server
/ip hotspot
add name=skynity-hotspot interface=ether2 address-pool=hotspot-pool profile=skynity-hotspot
```

### Walled Garden

```bash
/ip hotspot walled-garden
add dst-host=your-server-ip comment="Portal Server"
```

## 📚 Documentation

- [Complete Setup Guide](./docs/SETUP.md)
- [MikroTik Configuration](./docs/MIKROTIK-SETUP.md)
- [Docker Deployment](./docs/DOCKER-DEPLOYMENT.md)
- [API Documentation](./docs/API.md)

## 🏗️ Project Structure

```
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API Routes
│   │   │   ├── auth/         # Authentication
│   │   │   ├── mikrotik/     # MikroTik Management APIs
│   │   │   └── portal/       # Hotspot Portal APIs
│   │   └── [lang]/(dashboard)/(private)/
│   │       ├── dashboards/   # Dashboard pages
│   │       └── mikrotik/     # Management pages
│   ├── views/                 # React Components
│   │   └── dashboards/mikrotik/
│   ├── libs/                  # Libraries
│   │   └── mikrotik.ts       # MikroTik API integration
│   └── prisma/               # Database
│       ├── schema.prisma     # Database schema
│       └── seed.ts           # Seed data
├── docker-compose.yml        # Docker Compose config
├── Dockerfile               # Docker image
└── package.json            # Dependencies
```

## 🔑 Key Features Explained

### Multi-Router Support
Manage multiple MikroTik routers from a single dashboard. Each router can have its own portal port and configuration.

### Real-time Session Monitoring
View and disconnect active WiFi sessions in real-time. Auto-sync with MikroTik routers every 30 seconds.

### Package-based Billing
Create WiFi packages with price, duration, and data limits. Users purchase packages through the hotspot portal.

### Reports & Analytics
Export detailed reports for sales, data usage, and user activity in CSV or Excel format.

### Voucher Templates
Design custom HTML/CSS templates for printing WiFi vouchers with username, password, and expiry information.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is proprietary software. All rights reserved.

## 👨‍💻 Author

**Shamim**
- GitHub: [@Shamim313](https://github.com/Shamim313)

## 🙏 Acknowledgments

- Vuexy Admin Template
- MikroTik RouterOS
- Next.js Team
- Prisma Team

## 📞 Support

For support, email support@skynity.com or join our Telegram group.

---

Made with ❤️ for WiFi Hotspot Providers
