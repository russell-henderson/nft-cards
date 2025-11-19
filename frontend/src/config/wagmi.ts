import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { base, baseSepolia } from 'wagmi/chains'

export const config = getDefaultConfig({
  appName: 'Neon Archivists',
  projectId: process.env.VITE_WALLET_CONNECT_PROJECT_ID || 'your-project-id',
  chains: [base, baseSepolia],
  ssr: false,
})

