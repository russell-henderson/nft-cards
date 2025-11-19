# Neon Archivists Contracts

Smart contracts for the Neon Archivists NFT collection on Base L2.

## Contracts

- **NeonArchivists.sol** - ERC-721A NFT contract for the main collection (7,777 supply)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your values

3. Compile contracts:
   ```bash
   npm run compile
   ```

4. Run tests:
   ```bash
   npm test
   ```

## Deployment

### Local Network
```bash
npm run deploy:local
```

### Base Sepolia Testnet
```bash
npm run deploy:sepolia
```

### Base Mainnet
```bash
npm run deploy:mainnet
```

## Gas Reporting

Generate gas usage reports:
```bash
REPORT_GAS=true npm test
```

## Contract Verification

After deployment, verify on Basescan:
```bash
npx hardhat verify --network baseSepolia <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

