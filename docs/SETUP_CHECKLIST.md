# Neon Archivists: Setup Verification Checklist

Use this checklist to verify that all environment variables and external connections are properly configured before running the application.

---

## Quick Verification

Run the setup verification script:

```bash
# From project root
node scripts/verify-setup.js
```

Or manually check each section below.

---

## 1. Contracts Configuration

**Location**: `contracts/.env`

### Required Variables

- [ ] `PRIVATE_KEY` is set
  - Format: `0x` followed by 64 hex characters
  - Not the example value (`0x0000...`)
  - Different from production key (if applicable)

- [ ] `BASE_SEPOLIA_RPC_URL` is set
  - Format: `https://...` or `wss://...`
  - Not empty
  - Accessible (test with curl or browser)

- [ ] `BASE_MAINNET_RPC_URL` is set (if deploying to mainnet)
  - Format: `https://...` or `wss://...`
  - Not empty
  - Accessible

### Optional Variables

- [ ] `BASESCAN_API_KEY` is set (recommended)
  - Not empty if you want automatic contract verification

- [ ] `BASE_URI` is set (if deploying with metadata)
  - Format: `https://...` or `ipfs://...` or `ar://...`

- [ ] `REPORT_GAS` is set (optional)
  - Value: `true` or `false`

### Verification Commands

```bash
cd contracts

# Test RPC connection
npx hardhat run scripts/deploy.ts --network baseSepolia --dry-run

# Check environment variables are loaded
node -e "require('dotenv').config(); console.log('RPC URL:', process.env.BASE_SEPOLIA_RPC_URL ? 'Set' : 'Missing')"
```

---

## 2. Backend Configuration

**Location**: `backend/.env`

### Required Variables

- [ ] `DATABASE_URL` is set
  - Format: `postgresql://user:password@host:port/database`
  - Not the example value
  - Database exists and is accessible

- [ ] `JWT_SECRET` is set
  - Not the example value (`your-super-secret-jwt-key-change-this-in-production`)
  - Minimum 32 characters recommended
  - Different from other environments

- [ ] `NEON_ARCHIVISTS_CONTRACT_ADDRESS` is set (if using standard mode)
  - Format: `0x` followed by 40 hex characters (42 total)
  - Contract is deployed on correct network
  - Contract is verified (optional but recommended)

- [ ] `BASE_RPC_URL` or `BASE_SEPOLIA_RPC_URL` is set
  - Format: `https://...` or `wss://...`
  - Not empty
  - Accessible

### Optional Variables

- [ ] `PORT` is set (defaults to 3000)
- [ ] `NODE_ENV` is set (defaults to `development`)
- [ ] `CONTENT_DIR` is set (defaults to `../content/nodes`)
- [ ] `ENABLE_TELEMETRY` is set (if using telemetry)
- [ ] `TELEMETRY_DIR` is set (if using telemetry)
- [ ] `CORS_ORIGIN` is set (if restricting CORS)

### Verification Commands

```bash
cd backend

# Test database connection
npx prisma db pull

# Run migrations (creates tables)
npx prisma migrate dev

# Test RPC connection
node -e "const { ethers } = require('ethers'); const provider = new ethers.JsonRpcProvider(process.env.BASE_RPC_URL || process.env.BASE_SEPOLIA_RPC_URL); provider.getBlockNumber().then(n => console.log('Connected! Block:', n)).catch(e => console.error('RPC Error:', e.message))"

# Check environment variables
node -e "require('dotenv').config(); console.log('DB URL:', process.env.DATABASE_URL ? 'Set' : 'Missing'); console.log('JWT Secret:', process.env.JWT_SECRET && process.env.JWT_SECRET !== 'your-super-secret-jwt-key-change-this-in-production' ? 'Set' : 'Missing or default'); console.log('Contract:', process.env.NEON_ARCHIVISTS_CONTRACT_ADDRESS ? 'Set' : 'Missing')"
```

---

## 3. Frontend Configuration

**Location**: `frontend/.env` or `frontend/.env.local`

### Required Variables

- [ ] `VITE_CONTRACT_ADDRESS` is set
  - Format: `0x` followed by 40 hex characters (42 total)
  - Not the example value (`0x0000...`)
  - Contract is deployed on correct network

- [ ] `VITE_WALLET_CONNECT_PROJECT_ID` is set
  - Not the example value (`your-walletconnect-project-id`)
  - Valid WalletConnect Cloud Project ID
  - Project exists in WalletConnect dashboard

- [ ] `VITE_API_URL` is set
  - Format: `http://...` or `https://...`
  - Backend is accessible at this URL
  - Not empty

### Verification Commands

```bash
cd frontend

# Check environment variables (Vite requires VITE_ prefix)
node -e "console.log('Contract:', process.env.VITE_CONTRACT_ADDRESS || 'Missing (check .env file)'); console.log('WalletConnect:', process.env.VITE_WALLET_CONNECT_PROJECT_ID || 'Missing (check .env file)'); console.log('API URL:', process.env.VITE_API_URL || 'Missing (check .env file)')"

# Test build (will show missing variables)
npm run build

# Test backend connection
curl -f http://localhost:3000/api/v1/health || echo "Backend not running or not accessible"
```

---

## 4. External Services Verification

### WalletConnect Cloud

- [ ] Account created at https://cloud.walletconnect.com/
- [ ] Project created
- [ ] Project ID copied to `VITE_WALLET_CONNECT_PROJECT_ID`
- [ ] Project ID is valid (not example value)

**Test**: Start frontend and try connecting wallet. Should see wallet options.

### RPC Provider

- [ ] Account created (Alchemy/Infura/QuickNode) OR using public RPC
- [ ] RPC URL obtained and added to `.env` files
- [ ] RPC URL is accessible (test with curl or provider dashboard)
- [ ] Correct network selected (testnet vs mainnet)

**Test**: 
```bash
# Test RPC connection
curl -X POST -H "Content-Type: application/json" --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' YOUR_RPC_URL
```

### PostgreSQL Database

- [ ] Database created (local or cloud)
- [ ] Connection string obtained
- [ ] Database is accessible
- [ ] Migrations can run successfully

**Test**:
```bash
cd backend
npx prisma db pull  # Should connect and show schema
```

### Basescan (Optional)

- [ ] Account created at https://basescan.org/
- [ ] API key obtained
- [ ] API key added to `contracts/.env` as `BASESCAN_API_KEY`

**Test**: Try verifying a contract (will use API key automatically).

---

## 5. Integration Tests

After verifying all individual components, test the full integration:

### Test 1: Contract Deployment

```bash
cd contracts
npx hardhat run scripts/deploy.ts --network baseSepolia
```

**Expected**: Contract deploys successfully, address is returned.

**Action**: Copy contract address to `backend/.env` and `frontend/.env`.

### Test 2: Database Setup

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

**Expected**: Migrations run successfully, Prisma client generated.

### Test 3: Backend Startup

```bash
cd backend
npm run dev
```

**Expected**: 
- Server starts on port 3000 (or configured port)
- No connection errors
- Content nodes loaded (check console for "Loaded X nodes")

**Test API**:
```bash
curl http://localhost:3000/api/v1/health
```

### Test 4: Frontend Build

```bash
cd frontend
npm run build
```

**Expected**: Build completes without errors, no missing environment variable warnings.

### Test 5: Frontend Dev Server

```bash
cd frontend
npm run dev
```

**Expected**: 
- Dev server starts
- No console errors about missing variables
- Can access at http://localhost:5173

### Test 6: Wallet Connection

1. Open http://localhost:5173 in browser
2. Click "Connect Wallet"
3. **Expected**: See wallet options (MetaMask, etc.)

### Test 7: Full Flow (After Contract Deployment)

1. Connect wallet
2. Navigate to Mint page
3. **Expected**: See contract info (supply, price, etc.)
4. Navigate to Play page
5. **Expected**: Can start demo run (no wallet needed) or standard run (with wallet)

---

## 6. Common Issues Checklist

### Environment Variables Not Loading

- [ ] `.env` file exists (not just `.env.example`)
- [ ] `.env` file is in correct directory
- [ ] Variable names match exactly (case-sensitive)
- [ ] For Vite, variables have `VITE_` prefix
- [ ] No extra spaces or quotes around values
- [ ] Dev server restarted after changing `.env`

### Database Connection Issues

- [ ] Database is running (if local)
- [ ] Connection string format is correct
- [ ] Credentials are correct
- [ ] Network/firewall allows connection
- [ ] Database exists

### RPC Connection Issues

- [ ] RPC URL is correct
- [ ] API key is valid (if using provider)
- [ ] Network matches (testnet vs mainnet)
- [ ] Rate limits not exceeded
- [ ] Provider account is active

### Wallet Connection Issues

- [ ] WalletConnect Project ID is correct
- [ ] Project ID has no extra spaces
- [ ] Project exists in WalletConnect dashboard
- [ ] Browser cache cleared
- [ ] `VITE_` prefix used in frontend `.env`

### Contract Issues

- [ ] Contract address is correct (42 characters)
- [ ] Contract is deployed on correct network
- [ ] RPC endpoint matches network
- [ ] Contract is verified (optional)

---

## 7. Production Checklist

Before deploying to production:

### Security

- [ ] All `.env` files are in `.gitignore`
- [ ] Different secrets for production
- [ ] Strong passwords for databases
- [ ] JWT secret is strong (32+ characters)
- [ ] Private keys secured (use hardware wallet/multisig)
- [ ] CORS origins restricted to production domain

### Configuration

- [ ] Production database created and tested
- [ ] Production RPC provider configured
- [ ] Production contract deployed and verified
- [ ] Production frontend URL configured
- [ ] Production backend URL configured
- [ ] Environment variables set in hosting platform

### Testing

- [ ] All integration tests pass
- [ ] Full flow tested (mint → play → run)
- [ ] Error handling tested
- [ ] Rate limiting tested
- [ ] Database migrations tested

---

## Quick Reference

**Generate JWT Secret**:
```bash
openssl rand -hex 32
```

**Test RPC Connection**:
```bash
curl -X POST -H "Content-Type: application/json" --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' YOUR_RPC_URL
```

**Test Database Connection**:
```bash
cd backend
npx prisma db pull
```

**Verify Environment Variables**:
```bash
# Contracts
cd contracts && node -e "require('dotenv').config(); console.log(process.env)"

# Backend
cd backend && node -e "require('dotenv').config(); console.log(process.env)"

# Frontend (Vite variables need to be checked at build time)
cd frontend && npm run build
```

---

## Next Steps

After completing this checklist:

1. ✅ All items checked
2. ✅ All verification commands pass
3. ✅ Integration tests pass
4. ✅ Ready to deploy/run

See `SETUP_GUIDE.md` for detailed setup instructions.

See main `README.md` for development workflow.

---

**Last Updated**: 2025-01-27

