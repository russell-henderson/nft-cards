# Neon Archivists: Setup Guide

Complete step-by-step guide for setting up all external services and acquiring necessary API keys and credentials.

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [External Services Setup](#external-services-setup)
   - [WalletConnect Cloud](#1-walletconnect-cloud)
   - [RPC Provider (Alchemy/Infura/QuickNode)](#2-rpc-provider-alchemyinfuraquicknode)
   - [PostgreSQL Database](#3-postgresql-database)
   - [Basescan API Key](#4-basescan-api-key)
   - [Metadata Storage (Optional)](#5-metadata-storage-optional)
4. [Environment Configuration](#environment-configuration)
5. [Verification Steps](#verification-steps)
6. [Troubleshooting](#troubleshooting)

---

## Overview

This guide walks you through setting up all external services required to run the Neon Archivists project. You'll need accounts and API keys for:

- **WalletConnect Cloud** - Wallet connection
- **RPC Provider** - Blockchain access (Alchemy, Infura, or QuickNode)
- **PostgreSQL Database** - Data storage (local or cloud)
- **Basescan** - Contract verification (optional but recommended)
- **Metadata Storage** - IPFS/Arweave (optional, for NFT metadata)

**Estimated Time**: 30-60 minutes

**Cost**: Can be done entirely on free tiers for development/testing

---

## Prerequisites

Before starting, ensure you have:

- [ ] A GitHub account (for repository access)
- [ ] A web browser
- [ ] An email address for account creation
- [ ] Basic understanding of blockchain concepts (wallets, RPC, etc.)

---

## External Services Setup

### 1. WalletConnect Cloud

**Purpose**: Enables wallet connection in the frontend via RainbowKit

**Cost**: Free tier available

**Steps**:

1. **Visit WalletConnect Cloud**
   - Go to: https://cloud.walletconnect.com/
   - Click "Sign Up" or "Get Started"

2. **Create Account**
   - Sign up with email or GitHub
   - Verify your email if required

3. **Create New Project**
   - Click "Create New Project" or "New Project"
   - Enter project name: `Neon Archivists` (or your preferred name)
   - Select "App" as project type
   - Click "Create"

4. **Get Project ID**
   - After creating the project, you'll see a dashboard
   - Find the "Project ID" field (usually displayed prominently)
   - Copy the Project ID (format: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)

5. **Configure in Frontend**
   - Open `frontend/.env` (or create from `frontend/.env.example`)
   - Set `VITE_WALLET_CONNECT_PROJECT_ID` to your Project ID
   - Example: `VITE_WALLET_CONNECT_PROJECT_ID=abc123def456...`

**Verification**: 
- After setting up, test wallet connection in the frontend
- You should see wallet options when clicking "Connect Wallet"

---

### 2. RPC Provider (Alchemy/Infura/QuickNode)

**Purpose**: Provides reliable, high-rate-limit access to Base network

**Options**: 
- **Alchemy** (recommended) - Best for production, excellent analytics
- **Infura** - Reliable, widely used
- **QuickNode** - Fast, good support
- **Public RPC** - Free but rate-limited (okay for development)

**Recommended**: Start with Alchemy for best experience

#### Option A: Alchemy (Recommended)

**Steps**:

1. **Visit Alchemy**
   - Go to: https://www.alchemy.com/
   - Click "Sign Up" or "Get Started"

2. **Create Account**
   - Sign up with email
   - Verify your email

3. **Create App**
   - After logging in, click "Create App" or "Apps" → "Create App"
   - Fill in:
     - **Name**: `Neon Archivists` (or your preferred name)
     - **Description**: `Archive Runs Game` (optional)
     - **Chain**: Select "Base"
     - **Network**: Select "Base Sepolia" (for testnet) or "Base Mainnet" (for production)
   - Click "Create App"

4. **Get RPC URL**
   - After creating the app, you'll see the app details
   - Find the "HTTP" or "RPC URL" field
   - Click "View Key" or "Copy" to get the full URL
   - Format: `https://base-sepolia.g.alchemy.com/v2/YOUR-API-KEY`

5. **Configure**
   - For **contracts**: Add to `contracts/.env` as `BASE_SEPOLIA_RPC_URL` or `BASE_MAINNET_RPC_URL`
   - For **backend**: Add to `backend/.env` as `BASE_RPC_URL` or `BASE_SEPOLIA_RPC_URL`

**Note**: Create separate apps for testnet and mainnet if deploying to both.

#### Option B: Infura

**Steps**:

1. **Visit Infura**
   - Go to: https://www.infura.io/
   - Click "Get Started" or "Sign Up"

2. **Create Account**
   - Sign up with email
   - Verify your email

3. **Create Project**
   - After logging in, go to "Dashboard"
   - Click "Create New Key" or "New Project"
   - Select "Web3 API" as key type
   - Enter project name: `Neon Archivists`
   - Select "Base" as network
   - Click "Create"

4. **Get RPC URL**
   - After creating, you'll see the project details
   - Find the "Endpoint" or "RPC URL" field
   - Copy the URL
   - Format: `https://base-sepolia.infura.io/v3/YOUR-PROJECT-ID`

5. **Configure**
   - Same as Alchemy above

#### Option C: QuickNode

**Steps**:

1. **Visit QuickNode**
   - Go to: https://www.quicknode.com/
   - Click "Sign Up" or "Get Started"

2. **Create Account**
   - Sign up with email
   - Verify your email

3. **Create Endpoint**
   - After logging in, click "Create Endpoint"
   - Select "Base" as chain
   - Select "Base Sepolia" (testnet) or "Base Mainnet" (production)
   - Select plan (free tier available)
   - Click "Create Endpoint"

4. **Get RPC URL**
   - After creating, you'll see the endpoint details
   - Copy the "HTTP Provider" URL
   - Format: `https://your-endpoint-name.base.quiknode.pro/YOUR-API-KEY/`

5. **Configure**
   - Same as Alchemy above

#### Option D: Public RPC (Development Only)

**For Development/Testing Only**:

- **Base Sepolia**: `https://sepolia.base.org`
- **Base Mainnet**: `https://mainnet.base.org`

**Limitations**: 
- Rate-limited (may fail under load)
- No analytics or advanced features
- Not recommended for production

**Configure**: Use these URLs directly in your `.env` files (no account needed)

---

### 3. PostgreSQL Database

**Purpose**: Stores player profiles, runs, XP, items, and all game data

**Options**:
- **Local PostgreSQL** - For development
- **Supabase** (recommended for free tier) - Easy setup, free tier
- **Neon** - Serverless PostgreSQL, free tier
- **Railway** - Includes PostgreSQL, easy deployment
- **Render** - Managed PostgreSQL, free tier
- **AWS RDS / Google Cloud SQL** - Production-grade

**Recommended**: Start with Supabase or Neon for easiest setup

#### Option A: Supabase (Recommended for Free Tier)

**Steps**:

1. **Visit Supabase**
   - Go to: https://supabase.com/
   - Click "Start your project" or "Sign Up"

2. **Create Account**
   - Sign up with GitHub (recommended) or email
   - Verify your email if required

3. **Create New Project**
   - Click "New Project"
   - Fill in:
     - **Name**: `neon-archivists` (or your preferred name)
     - **Database Password**: Create a strong password (save it!)
     - **Region**: Choose closest to you
     - **Pricing Plan**: Select "Free" (or paid if needed)
   - Click "Create new project"
   - Wait 1-2 minutes for project to initialize

4. **Get Connection String**
   - After project is ready, go to "Settings" → "Database"
   - Find "Connection string" section
   - Select "URI" tab
   - Copy the connection string
   - Format: `postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres`
   - Replace `[YOUR-PASSWORD]` with the password you created

5. **Configure in Backend**
   - Open `backend/.env`
   - Set `DATABASE_URL` to your connection string
   - Example: `DATABASE_URL=postgresql://postgres:mypassword@db.abc123.supabase.co:5432/postgres`

**Note**: Supabase free tier includes 500MB database, which is sufficient for MVP.

#### Option B: Neon

**Steps**:

1. **Visit Neon**
   - Go to: https://neon.tech/
   - Click "Sign Up" or "Get Started"

2. **Create Account**
   - Sign up with GitHub or email
   - Verify your email

3. **Create Project**
   - After logging in, click "Create Project"
   - Enter project name: `neon-archivists`
   - Select region
   - Click "Create Project"
   - Wait for project to initialize

4. **Get Connection String**
   - After project is ready, you'll see connection details
   - Find "Connection string" or "Connection URI"
   - Copy the connection string
   - Format: `postgresql://user:password@ep-xxxxx.us-east-2.aws.neon.tech/neonarchivists`

5. **Configure in Backend**
   - Same as Supabase above

#### Option C: Local PostgreSQL

**Steps**:

1. **Install PostgreSQL**
   - **Windows**: Download from https://www.postgresql.org/download/windows/
   - **macOS**: `brew install postgresql` or download from website
   - **Linux**: `sudo apt-get install postgresql` (Ubuntu/Debian) or use package manager

2. **Start PostgreSQL Service**
   - **Windows**: PostgreSQL should start automatically as a service
   - **macOS/Linux**: `sudo service postgresql start` or `brew services start postgresql`

3. **Create Database**
   - Open terminal/command prompt
   - Run: `createdb neonarchivists`
   - Or use psql: `psql -U postgres -c "CREATE DATABASE neonarchivists;"`

4. **Get Connection String**
   - Format: `postgresql://postgres:password@localhost:5432/neonarchivists`
   - Replace `password` with your PostgreSQL user password
   - Default user is usually `postgres`

5. **Configure in Backend**
   - Same as Supabase above

#### Option D: Railway

**Steps**:

1. **Visit Railway**
   - Go to: https://railway.app/
   - Click "Start a New Project" or "Sign Up"

2. **Create Account**
   - Sign up with GitHub (recommended)
   - Authorize Railway to access your GitHub

3. **Create PostgreSQL Database**
   - Click "New Project"
   - Select "Provision PostgreSQL"
   - Wait for database to be created

4. **Get Connection String**
   - Click on the PostgreSQL service
   - Go to "Variables" tab
   - Find `DATABASE_URL` variable
   - Copy the connection string

5. **Configure in Backend**
   - Same as Supabase above

---

### 4. Basescan API Key

**Purpose**: Allows automatic contract verification on Basescan after deployment

**Cost**: Free

**Steps**:

1. **Visit Basescan**
   - Go to: https://basescan.org/ (mainnet) or https://sepolia.basescan.org/ (testnet)
   - Click "Sign In" or "Create Account" (top right)

2. **Create Account**
   - Click "Sign Up" or "Create Account"
   - Enter email and password
   - Verify your email

3. **Get API Key**
   - After logging in, go to "My Account" or "API-KEYs"
   - Click "Add" or "Create API Key"
   - Enter a name: `Neon Archivists`
   - Click "Create" or "Generate"
   - Copy the API key

4. **Configure in Contracts**
   - Open `contracts/.env`
   - Set `BASESCAN_API_KEY` to your API key
   - Example: `BASESCAN_API_KEY=ABC123DEF456...`

**Note**: This is optional but recommended. Contract verification helps users trust your contract code.

---

### 5. Metadata Storage (Optional)

**Purpose**: Host NFT metadata (JSON) and images for the collection

**Options**:
- **Pinata** - Popular IPFS pinning service
- **NFT.Storage** - Free IPFS service
- **Web3.Storage** - Similar to NFT.Storage
- **Arweave** - Permanent storage (requires AR tokens)

**When Needed**: Only if you're deploying NFTs and need to host metadata

**Recommended**: Pinata for ease of use, NFT.Storage for free tier

#### Option A: Pinata

**Steps**:

1. **Visit Pinata**
   - Go to: https://www.pinata.cloud/
   - Click "Sign Up" or "Get Started"

2. **Create Account**
   - Sign up with email
   - Verify your email

3. **Get API Key**
   - After logging in, go to "API Keys" in dashboard
   - Click "New Key"
   - Enter name: `Neon Archivists`
   - Select permissions (at minimum: "pinFileToIPFS", "pinJSONToIPFS")
   - Click "Create"
   - Copy the API Key and Secret

4. **Use for Metadata Upload**
   - Use Pinata API or web interface to upload metadata
   - Get IPFS hash for baseURI
   - Set in contract deployment

**Note**: Pinata free tier includes 1GB storage, sufficient for metadata.

#### Option B: NFT.Storage

**Steps**:

1. **Visit NFT.Storage**
   - Go to: https://nft.storage/
   - Click "Get Started" or "Sign Up"

2. **Create Account**
   - Sign up with email
   - Verify your email

3. **Get API Key**
   - After logging in, go to "API Keys"
   - Click "Create API Key"
   - Copy the API key

4. **Use for Metadata Upload**
   - Use NFT.Storage API to upload metadata
   - Get IPFS hash for baseURI

**Note**: NFT.Storage free tier includes 5GB storage.

---

## Environment Configuration

After setting up all external services, configure your environment variables:

### Step 1: Copy Example Files

```bash
# Contracts
cd contracts
cp .env.example .env

# Backend
cd ../backend
cp .env.example .env

# Frontend
cd ../frontend
cp .env.example .env
```

### Step 2: Fill in Values

Edit each `.env` file with the values you obtained:

**`contracts/.env`**:
```env
PRIVATE_KEY=0x... (your deployer wallet private key)
BASE_SEPOLIA_RPC_URL=https://... (from Alchemy/Infura/QuickNode)
BASE_MAINNET_RPC_URL=https://... (from Alchemy/Infura/QuickNode)
BASESCAN_API_KEY=... (from Basescan)
BASE_URI=https://... (your metadata URL, after uploading)
```

**`backend/.env`**:
```env
DATABASE_URL=postgresql://... (from Supabase/Neon/etc.)
JWT_SECRET=... (generate with: openssl rand -hex 32)
NEON_ARCHIVISTS_CONTRACT_ADDRESS=0x... (after deploying contract)
BASE_RPC_URL=https://... (from Alchemy/Infura/QuickNode)
```

**`frontend/.env`**:
```env
VITE_CONTRACT_ADDRESS=0x... (after deploying contract)
VITE_WALLET_CONNECT_PROJECT_ID=... (from WalletConnect Cloud)
VITE_API_URL=http://localhost:3000/api/v1 (or your backend URL)
```

### Step 3: Generate JWT Secret

For the backend `JWT_SECRET`, generate a secure random string:

```bash
# Using OpenSSL
openssl rand -hex 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and use it as your `JWT_SECRET`.

---

## Verification Steps

After configuring everything, verify your setup:

### 1. Verify Database Connection

```bash
cd backend
npm install
npx prisma migrate dev
```

If successful, you should see:
- Database migrations applied
- Prisma client generated
- No connection errors

### 2. Verify RPC Connection

```bash
cd contracts
npm install
npx hardhat run scripts/deploy.ts --network baseSepolia --dry-run
```

If successful, you should see:
- Network connection established
- No RPC errors

### 3. Verify Frontend Configuration

```bash
cd frontend
npm install
npm run build
```

If successful, you should see:
- Build completes without errors
- No missing environment variable warnings

### 4. Test Wallet Connection

1. Start frontend: `cd frontend && npm run dev`
2. Open browser to `http://localhost:5173`
3. Click "Connect Wallet"
4. You should see wallet options (MetaMask, etc.)

If you see wallet options, WalletConnect is configured correctly.

---

## Troubleshooting

### Database Connection Issues

**Error**: `Connection refused` or `ECONNREFUSED`

**Solutions**:
- Verify database is running (local PostgreSQL)
- Check connection string format
- Verify firewall/network allows connections
- For cloud databases, check IP whitelist settings

### RPC Connection Issues

**Error**: `Network error` or `Rate limit exceeded`

**Solutions**:
- Verify RPC URL is correct
- Check API key is valid
- Try different RPC provider
- For public RPC, wait a few minutes and retry

### WalletConnect Issues

**Error**: `Invalid project ID` or wallet not connecting

**Solutions**:
- Verify Project ID is correct (no extra spaces)
- Check Project ID is from WalletConnect Cloud (v2)
- Clear browser cache and retry
- Verify `VITE_` prefix is used in frontend `.env`

### Environment Variables Not Loading

**Error**: Variables are `undefined` in code

**Solutions**:
- Verify `.env` file exists (not just `.env.example`)
- Check variable names match exactly (case-sensitive)
- For Vite, ensure `VITE_` prefix is used
- Restart dev server after changing `.env`

### Contract Address Issues

**Error**: `Invalid contract address` or `Contract not found`

**Solutions**:
- Verify address is correct (42 characters, starts with `0x`)
- Check address is deployed on correct network
- Verify contract is verified on Basescan
- Check RPC endpoint matches network (testnet vs mainnet)

---

## Next Steps

After completing setup:

1. **Deploy Contract**: See `contracts/scripts/deploy.ts`
2. **Run Migrations**: See `backend/README.md`
3. **Start Development**: See main `README.md`
4. **Test Integration**: Run through full mint → play → run flow

---

## Support

If you encounter issues:

1. Check this guide's troubleshooting section
2. Review service provider documentation
3. Check project GitHub issues
4. Verify all environment variables are set correctly

---

## Security Reminders

- **Never commit `.env` files to git**
- **Use different secrets for each environment** (dev, staging, production)
- **Rotate secrets periodically**
- **Use strong passwords for databases**
- **Keep private keys secure** (use hardware wallets for production)
- **Use multisig for production deployments**

---

**Last Updated**: 2025-01-27

