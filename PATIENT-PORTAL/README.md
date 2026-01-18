# 🏥 Patient Portal - Complete Healthcare Management Platform

A production-ready healthcare platform for international patients featuring medical record management, provider search, treatment tracking, and secure messaging with blockchain integration.

## 🌟 Features

### For Patients
- 📱 **Health Wallet**: Upload, store, and share medical records securely
- 🔍 **Find Care**: Search for verified doctors and hospitals globally
- 📋 **Treatments**: Track treatment proposals and progress
- 💬 **Secure Messaging**: Chat with healthcare providers
- 💰 **Billing & Insurance**: Manage invoices and insurance claims
- 📅 **Follow-up Care**: Schedule appointments and medication reminders
- 🔐 **Security**: 2FA, blockchain verification, complete audit trails

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8+
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd carebrew/PATIENT-PORTAL
```

2. **Start the application (Windows)**
```bash
start-patient-portal.bat
```

Or manually:

3. **Start Backend**
```bash
cd server
npm install
npm run start:dev
```

4. **Start Frontend**
```bash
cd client
npm install
npm run dev
```

### Access
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api/docs

## 📖 Documentation

- [Complete Setup Guide](START_HERE.md)
- [Integration Guide](INTEGRATION_COMPLETE.md)
- [Backend README](server/README.md)
- [Quick Start Guide](server/QUICK_START.md)

## 🏗️ Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- React Query
- Axios
- React Router

### Backend
- NestJS 10
- TypeORM
- MySQL
- JWT Authentication
- Swagger/OpenAPI
- Bcrypt

### Integration
- Blockchain (Hyperledger Fabric/Quorum)
- AWS S3 (file storage)
- WebSocket (real-time messaging)
- FHIR R4 (healthcare standards)

## 📂 Project Structure

```
PATIENT-PORTAL/
├── client/              # React Frontend
├── server/              # NestJS Backend
├── START_HERE.md        # Setup guide
└── start-patient-portal.bat  # Windows startup
```

## 🔐 Security

- JWT authentication with refresh tokens
- Two-factor authentication (2FA)
- Password hashing with bcrypt
- Blockchain record verification
- Complete audit logging
- HIPAA & GDPR compliant

## 🧪 Testing

Register a test account:
1. Go to http://localhost:5173/register
2. Create account with email and password
3. Login at http://localhost:5173/login
4. Explore the dashboard

## 📊 Database

15 tables automatically created:
- Users & authentication
- Medical records
- Providers
- Treatments
- Messages
- Billing
- Appointments
- Medications
- Notifications

## 🤝 Contributing

This is a production codebase. For changes:
1. Fork the repository
2. Create feature branch
3. Make changes
4. Submit pull request

## 📝 License

Proprietary - CareBrew © 2024

## 📞 Support

For issues or questions:
- Check [START_HERE.md](START_HERE.md)
- Review API docs at http://localhost:3000/api/docs
- Contact development team

---

**Built with ❤️ for better healthcare**
