---
Version: 1.0.0
Last Updated: 2025-01-XX
Status: Pre-Playtest Verification
---

# Staging Environment Checklist

Use this checklist to verify the staging environment is ready for playtesting.

## Pre-Playtest Verification

### Content Deployment

- [ ] Season 1 content fully deployed to staging
  - [ ] All 23 Season 1 nodes present in `content/nodes/`
  - [ ] Content validation script passes (`npm run validate-content`)
  - [ ] Content loaded successfully by backend on startup

### Backend Deployment

- [ ] Backend deployed to staging environment
  - [ ] Backend URL accessible: `[STAGING_BACKEND_URL]`
  - [ ] Health check endpoint responds: `GET /health`
  - [ ] Database connection working
  - [ ] All gameplay endpoints available:
    - [ ] `POST /auth/nonce`
    - [ ] `POST /auth/login`
    - [ ] `GET /profile`
    - [ ] `POST /runs/start`
    - [ ] `POST /runs/choice`
    - [ ] `GET /runs/:runId`
  - [ ] Rate limiting configured and working
  - [ ] Run expiry handling tested

### Frontend Deployment

- [ ] Frontend deployed to staging environment
  - [ ] Frontend URL accessible: `[STAGING_FRONTEND_URL]`
  - [ ] UI polish changes deployed
  - [ ] All pages load correctly:
    - [ ] Home page
    - [ ] Mint page
    - [ ] Play page
    - [ ] Profile page
  - [ ] Wallet connection works (RainbowKit)
  - [ ] Responsive layout works on desktop and mobile

### Smart Contract Deployment

- [ ] NeonArchivists contract deployed to Base Sepolia
  - [ ] Contract address: `[CONTRACT_ADDRESS]`
  - [ ] Contract verified on Basescan
  - [ ] Public mint enabled (or allowlist configured)
  - [ ] Mint price set correctly
  - [ ] Max supply configured (7777)

### Testnet Setup

- [ ] Base Sepolia testnet configured
  - [ ] RPC endpoint accessible: `https://sepolia.base.org`
  - [ ] Testnet ETH faucet available for testers
  - [ ] Faucet links documented in `STAGING_ACCESS.md`

### Database

- [ ] Staging database initialized
  - [ ] Prisma migrations applied
  - [ ] Test data seeded (optional but recommended)
  - [ ] Database backups configured (if applicable)

### Telemetry (Optional)

- [ ] Telemetry service enabled (if implemented)
  - [ ] `ENABLE_TELEMETRY` environment variable set
  - [ ] Telemetry logging to file or database
  - [ ] Metrics query script tested

### Documentation

- [ ] Playtest documentation complete
  - [ ] `PLAYTEST_GUIDE.md` available
  - [ ] `PLAYTEST_FEEDBACK_TEMPLATE.md` available
  - [ ] `PLAYTEST_ISSUES.md` created
  - [ ] `STAGING_ACCESS.md` complete with URLs and instructions

### Security

- [ ] Environment variables configured
  - [ ] No production secrets in staging
  - [ ] CORS configured for staging frontend URL
  - [ ] Rate limiting enabled

### Monitoring

- [ ] Basic monitoring in place (if available)
  - [ ] Error logging configured
  - [ ] Uptime monitoring (if applicable)

---

## Pre-Playtest Testing

Before inviting external testers, perform a dry run:

- [ ] Complete Scenario A (Demo run) as a fresh user
- [ ] Complete Scenario B (Full run with Archivist) with wallet
- [ ] Test minting flow on Base Sepolia
- [ ] Test run expiry and recovery
- [ ] Test rate limiting behavior
- [ ] Verify error messages are clear
- [ ] Test on at least one mobile device

---

## Sign-Off

**Environment Ready**: [ ] Yes  [ ] No

**Verified By**: _________________

**Date**: _________________

**Notes**:
_________________________________________________________
_________________________________________________________

---

## Post-Deployment Notes

After deployment, update this section with:
- Actual staging URLs
- Contract addresses
- Known limitations or differences from production
- Any temporary workarounds needed

