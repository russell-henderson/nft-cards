# Neon Archivists: Archive Runs

A game-focused NFT collection where each NFT is a playable character in a browser-based narrative strategy game.

## Overview

Neon Archivists is a collection of 7,777 unique NFTs on Base L2. Each NFT represents an Archivist character with traits that directly map to gameplay stats. Players use their Archivists in **Archive Runs** - short 3-7 minute browser sessions where they explore corrupted shards, make strategic choices, and earn progression rewards.

### Key Features

- **Game-First Design**: Each NFT is a playable character with meaningful gameplay impact
- **Short Sessions**: Complete runs in 3-7 minutes
- **Low Friction**: Gameplay logic runs off-chain for speed and cost efficiency
- **Progression System**: Archivists level up, earn items, and unlock perks through runs
- **Demo Mode**: Try the game before minting

## Project Structure

```
├── contracts/     # Solidity smart contracts (ERC-721A)
├── backend/       # Archive Runs API service
├── frontend/      # React web client
├── content/       # Node and encounter data
├── docs/          # Design documents and specifications
└── scripts/       # Deployment and maintenance scripts
```

## Design Documents

All design documents are located in the `docs/` directory:

- **[PRD.md](docs/PRD.md)** - Product Requirements Document
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - Technical architecture and system design
- **[BACKEND_API.md](docs/BACKEND_API.md)** - Backend API specification
- **[GAME_DESIGN.md](docs/GAME_DESIGN.md)** - Gameplay mechanics and systems
- **[CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md)** - Content creation guidelines
- **[GAME_NFT_COLLECTION_SPEC.md](docs/GAME_NFT_COLLECTION_SPEC.md)** - NFT collection specification
- **[TASK_LIST.md](docs/TASK_LIST.md)** - High-level task breakdown

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0 (or pnpm)
- Git

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd neon-archivists
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` files in each workspace
   - Configure Base RPC endpoints, contract addresses, etc.

4. **Run contracts tests**
   ```bash
   cd contracts
   npm test
   ```

5. **Run backend locally**
   ```bash
   cd backend
   npm run dev
   ```

6. **Run frontend locally**
   ```bash
   cd frontend
   npm run dev
   ```

## Technology Stack

- **Contracts**: Solidity, Hardhat/Foundry, ERC-721A, OpenZeppelin
- **Backend**: TypeScript/Node.js or Python/FastAPI, PostgreSQL
- **Frontend**: React, Vite, wagmi, Tailwind CSS
- **Chain**: Base (Ethereum L2)

## Development Status

This project is in active development. See [TODO.md](TODO.md) for the current implementation checklist.

## License

MIT License - see [LICENSE](LICENSE) file for details.

