import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RainbowKitProvider } from '@rainbow-me/rainbowkit'
import { config } from './config/wagmi'
import { AuthProvider } from './hooks/useAuth'
import Home from './pages/Home'
import Mint from './pages/Mint'
import Play from './pages/Play'
import Profile from './pages/Profile'
import RunInterface from './components/RunInterface/RunInterface'
import ArchivistDetail from './components/ArchivistDetail'
import Layout from './components/Layout'
import '@rainbow-me/rainbowkit/styles.css'

const queryClient = new QueryClient()

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <AuthProvider>
            <BrowserRouter>
              <Layout>
                <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/mint" element={<Mint />} />
                <Route path="/play" element={<Play />} />
                <Route path="/play/run/:runId" element={<RunInterface />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/archivists/:tokenId" element={<ArchivistDetail />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </AuthProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default App

