import { Link, useLocation } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount, useChainId } from 'wagmi'
import { base, baseSepolia } from 'wagmi/chains'
import { useAuth } from '../hooks/useAuth'

interface LayoutProps {
  children: React.ReactNode
}

function GlobalStatus() {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { isAuthenticated } = useAuth()

  const isBaseNetwork = chainId === base.id || chainId === baseSepolia.id
  const chainName = chainId === base.id ? 'Base' : chainId === baseSepolia.id ? 'Base Sepolia' : 'Unknown'

  return (
    <div className="flex items-center gap-3 text-xs">
      {/* Wallet Status */}
      <div className="flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-success' : 'bg-gray-500'}`} />
        <span className="text-neon-gray">
          {isConnected ? 'Wallet Connected' : 'No Wallet'}
        </span>
      </div>

      {/* Chain Status */}
      {isConnected && (
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${isBaseNetwork ? 'bg-success' : 'bg-warning'}`} />
          <span className={`${isBaseNetwork ? 'text-neon-gray' : 'text-warning'}`}>
            {chainName}
          </span>
        </div>
      )}

      {/* Auth Status */}
      {isConnected && (
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${isAuthenticated ? 'bg-success' : 'bg-warning'}`} />
          <span className="text-neon-gray">
            {isAuthenticated ? 'Signed In' : 'Not Signed In'}
          </span>
        </div>
      )}
    </div>
  )
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="min-h-screen bg-neon-dark text-neon-light relative">
      {/* Background Pattern */}
      <div 
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(90deg, rgba(56, 232, 255, 0.1) 1px, transparent 1px),
            linear-gradient(rgba(56, 232, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at top, rgba(56, 232, 255, 0.05) 0%, transparent 50%)',
        }}
      />

      <nav className="border-b border-gray-800/50 bg-neon-dark/80 backdrop-blur-sm sticky top-0 z-50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link 
                to="/" 
                className="flex items-center px-2 py-2 text-xl font-display font-bold text-neon-primary hover:text-neon-secondary transition-colors focus:outline-none focus:ring-2 focus:ring-neon-primary focus:ring-offset-2 focus:ring-offset-neon-dark rounded"
              >
                Neon Archivists
              </Link>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <Link
                  to="/"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-neon-primary focus:ring-offset-2 focus:ring-offset-neon-dark rounded ${
                    isActive('/') 
                      ? 'border-neon-primary text-neon-primary' 
                      : 'border-transparent text-neon-gray hover:text-neon-light hover:border-neon-gray'
                  }`}
                >
                  Home
                </Link>
                <Link
                  to="/mint"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-neon-primary focus:ring-offset-2 focus:ring-offset-neon-dark rounded ${
                    isActive('/mint') 
                      ? 'border-neon-primary text-neon-primary' 
                      : 'border-transparent text-neon-gray hover:text-neon-light hover:border-neon-gray'
                  }`}
                >
                  Mint
                </Link>
                <Link
                  to="/play"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-neon-primary focus:ring-offset-2 focus:ring-offset-neon-dark rounded ${
                    isActive('/play') 
                      ? 'border-neon-primary text-neon-primary' 
                      : 'border-transparent text-neon-gray hover:text-neon-light hover:border-neon-gray'
                  }`}
                >
                  Play
                </Link>
                <Link
                  to="/profile"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-neon-primary focus:ring-offset-2 focus:ring-offset-neon-dark rounded ${
                    isActive('/profile') 
                      ? 'border-neon-primary text-neon-primary' 
                      : 'border-transparent text-neon-gray hover:text-neon-light hover:border-neon-gray'
                  }`}
                >
                  Profile
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:block">
                <GlobalStatus />
              </div>
              <ConnectButton />
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
        {children}
      </main>
    </div>
  )
}

