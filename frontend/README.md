# Neon Archivists Frontend

React + Vite frontend for Neon Archivists Archive Runs game.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. Run development server:
   ```bash
   npm run dev
   ```

## Environment Variables

- `VITE_WALLET_CONNECT_PROJECT_ID` - WalletConnect project ID
- `VITE_API_URL` - Backend API URL (default: http://localhost:3000)
- `VITE_CONTRACT_ADDRESS` - NeonArchivists contract address

## Build

```bash
npm run build
```

## Pages

- `/` - Home page
- `/mint` - Mint page
- `/play` - Play page (Archive Runs)
- `/profile` - Player profile

