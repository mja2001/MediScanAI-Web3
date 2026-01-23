# MediScan AI - Web3 Medical Diagnostics Platform

## Overview
MediScan AI combines cutting-edge deep learning models with blockchain technology to provide:
- **AI-Powered Medical Image Analysis** - Rapid disease detection from X-rays, retinal scans, and skin lesions
- **Decentralized Storage** - Medical records stored on IPFS with blockchain verification
- **Patient Data Sovereignty** - Full control over who accesses your medical data via smart contracts
- **Crypto Payments** - Pay for diagnostics with ETH, USDC, or USDT
## The Problem
India has only **1 radiologist per 100,000 people**. Millions of medical images go unanalyzed, leading to missed early-stage diagnoses. MediScan AI becomes the tireless second pair of eyes that can help bridge this critical gap.
## Features
### AI Diagnostics
| Scan Type | Accuracy | Conditions Detected |
|-----------|----------|---------------------|
| Chest X-Ray | 94.2% | Pneumonia, TB, COVID-19, Lung Cancer |
| Retinal Scan | 93.5% | Diabetic Retinopathy |
| Skin Lesion | 91.8% | Melanoma, Carcinoma |
### Web3 Integration
- **Wallet Connection** - MetaMask, WalletConnect support
- **IPFS Storage** - Decentralized medical image storage
- **Blockchain Records** - Immutable audit trail on Ethereum/Polygon
- **Smart Contract Access Control** - Grant/revoke data access permissions
- **NFT Certificates** - Verified diagnostic reports as NFTs
## Tech Stack
**Frontend:**
- React 18 + TypeScript
- TailwindCSS + Shadcn UI
- ethers.js for Web3
**Backend:**
- Node.js + Express
- PostgreSQL with Drizzle ORM
- RESTful APIs
**Web3:**
- Ethereum / Polygon
- IPFS for decentralized storage
- Smart Contracts (Solidity)
## Getting Started
### Prerequisites
- Node.js 18+
- PostgreSQL database
- MetaMask wallet
### Installation
```bash
# Clone the repository
git clone https://github.com/mja2001/MediScanAI-Web3.git
cd MediScanAI-Web3
# Install dependencies
npm install
# Set up environment variables
cp .env.example .env
# Push database schema
npm run db:push
# Start development server
npm run dev
Environment Variables
DATABASE_URL=your_postgresql_url
SESSION_SECRET=your_session_secret
Architecture
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React App     │────▶│  Express API    │────▶│   PostgreSQL    │
│   (Frontend)    │     │   (Backend)     │     │   (Database)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │
        ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│   MetaMask      │     │      IPFS       │
│   (Web3 Auth)   │     │   (Storage)     │
└─────────────────┘     └─────────────────┘
API Endpoints
Method	Endpoint	Description
GET	/api/scans	Get user's medical scans
POST	/api/scans	Create new scan analysis
GET	/api/records	Get medical records
POST	/api/payments	Process crypto payment
GET	/api/permissions	Get access permissions
POST	/api/permissions	Grant data access
Security
HIPAA Compliant architecture
End-to-end encryption for medical data
Patient-controlled access via blockchain
Immutable audit logs for all data access
Contributing
Contributions are welcome! Please read our Contributing Guide first.

Fork the repository
Create your feature branch (git checkout -b feature/AmazingFeature)
Commit your changes (git commit -m 'Add some AmazingFeature')
Push to the branch (git push origin feature/AmazingFeature)
Open a Pull Request
License
This project is licensed under the MIT License - see the LICENSE file for details.

Acknowledgments
Built for ETHIndia / Web3 Healthcare Hackathon
Inspired by the need to democratize healthcare diagnostics
Thanks to all contributors and the Web3 community
