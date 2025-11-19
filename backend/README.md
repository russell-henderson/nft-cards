# Archive Runs Backend API

Backend service for Neon Archivists Archive Runs game.

## Features

- Wallet signature-based authentication
- NFT ownership verification on Base
- Run generation and progression
- XP and level tracking
- Item and inventory management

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

3. Set up database:
   ```bash
   npx prisma migrate dev
   ```

4. Run development server:
   ```bash
   npm run dev
   ```

## Environment Variables

See `.env.example` for required variables.

## API Documentation

See [docs/BACKEND_API.md](../docs/BACKEND_API.md) for complete API specification.

