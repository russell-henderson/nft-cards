---
Version: 1.0.0
Last Updated: 2025-01-XX
Status: Active
---

# Staging Environment Access Guide

This guide provides step-by-step instructions for accessing the Neon Archivists staging environment.

---

## Staging URLs

**Frontend**: `[STAGING_FRONTEND_URL]`  
**Backend**: `[STAGING_BACKEND_URL]`  
**Network**: Base Sepolia Testnet  
**Chain ID**: 84532

---

## Step 1: Get Testnet ETH

You'll need Base Sepolia testnet ETH to mint Archivists and interact with the contract.

### Option A: Official Base Faucet

1. Visit: `https://www.coinbase.com/faucets/base-ethereum-goerli-faucet` (if available)
2. Connect your wallet
3. Request testnet ETH

### Option B: Alternative Faucets

- Base Sepolia Faucet: `[FAUCET_URL]`
- QuickNode Faucet: `[FAUCET_URL]`

**Note**: Faucets may have rate limits. If one doesn't work, try another.

---

## Step 2: Add Base Sepolia to Your Wallet

### MetaMask

1. Open MetaMask extension
2. Click network dropdown (top left)
3. Click "Add Network" or "Add a network manually"
4. Enter the following:
   - **Network Name**: Base Sepolia
   - **RPC URL**: `https://sepolia.base.org`
   - **Chain ID**: 84532
   - **Currency Symbol**: ETH
   - **Block Explorer URL**: `https://sepolia.basescan.org`
5. Click "Save"

### Other Wallets

For other wallets (Rainbow, Coinbase Wallet, etc.), follow similar steps to add a custom network with the same details above.

---

## Step 3: Access the Staging Frontend

1. Open your browser
2. Navigate to: `[STAGING_FRONTEND_URL]`
3. You should see the Neon Archivists homepage

---

## Step 4: Connect Your Wallet

1. Click "Connect Wallet" button (top right)
2. Select your wallet provider (MetaMask, Rainbow, etc.)
3. Approve the connection request
4. Switch to Base Sepolia network if prompted

---

## Step 5: Sign In

After connecting your wallet:

1. You'll be prompted to sign a message
2. This verifies you own the wallet (doesn't cost gas)
3. Approve the signature request
4. You're now signed in!

---

## Step 6: Mint an Archivist (Optional)

To test Standard mode runs, you'll need at least one Archivist:

1. Go to the **Mint** page
2. Ensure you're on Base Sepolia network
3. Enter quantity (1 is fine for testing)
4. Click "Recruit Archivists"
5. Approve the transaction in your wallet
6. Wait for confirmation

**Note**: Minting costs testnet ETH, not real money.

---

## Step 7: Start Playing

### Demo Mode (No Wallet Needed)

1. Go to **Play** page
2. Click "Run Demo"
3. Make choices and complete a run

### Standard Mode (Requires Wallet and Archivist)

1. Go to **Play** page
2. Select an Archivist from your collection
3. Choose "Standard Run"
4. Click "Enter Shard"
5. Make choices and complete a run

---

## Troubleshooting

### "Wrong Network" Error

**Solution**: Switch your wallet to Base Sepolia network (see Step 2).

### "Insufficient Funds" Error

**Solution**: Get more testnet ETH from a faucet (see Step 1).

### "Contract Not Found" Error

**Solution**: Verify you're on Base Sepolia and the contract address is correct. Contact playtest coordinator if issue persists.

### Can't Connect Wallet

**Solution**:
- Ensure wallet extension is installed and unlocked
- Try refreshing the page
- Try a different browser
- Clear browser cache

### "Rate Limited" Error

**Solution**: You've made too many requests. Wait a minute and try again.

---

## Known Limitations

**Staging Environment Differences**:
- Uses testnet contracts (not real NFTs)
- Testnet ETH has no real value
- Some features may be disabled or limited
- Performance may differ from production

**Current Limitations**:
- [List any known issues or missing features]

---

## Support

If you encounter issues not covered here:

1. Check `PLAYTEST_GUIDE.md` for general testing guidance
2. Report issues in `PLAYTEST_ISSUES.md`
3. Contact playtest coordinator: `[CONTACT_INFO]`

---

## Quick Reference

| Item | Value |
|------|-------|
| Network | Base Sepolia |
| Chain ID | 84532 |
| RPC URL | `https://sepolia.base.org` |
| Explorer | `https://sepolia.basescan.org` |
| Frontend | `[STAGING_FRONTEND_URL]` |
| Backend | `[STAGING_BACKEND_URL]` |
| Contract | `[CONTRACT_ADDRESS]` |

---

**Last Updated**: [DATE]  
**Maintained By**: [TEAM]

