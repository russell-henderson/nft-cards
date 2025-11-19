import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccount, useChainId, useSwitchChain, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { base, baseSepolia } from 'wagmi/chains';
import { parseEther, formatEther } from 'viem';
import { useContract, useContractConfig } from '../hooks/useContract';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import LoadingState from '../components/common/LoadingState';
import ErrorBanner from '../components/common/ErrorBanner';

const MINT_ABI = [
  {
    type: 'function',
    name: 'publicMint',
    stateMutability: 'payable',
    inputs: [{ name: 'quantity', type: 'uint256' }],
    outputs: [],
  },
] as const;

export default function Mint() {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  const contractState = useContract();
  const { isConfigured, address: contractAddress } = useContractConfig();

  const [quantity, setQuantity] = useState(1);
  const [mintStatus, setMintStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const isBaseNetwork = chainId === base.id || chainId === baseSepolia.id;
  const targetChain = baseSepolia; // Use Sepolia for now, can be made configurable

  const {
    writeContract,
    data: hash,
    isPending: isWritePending,
    error: writeError,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Calculate total cost
  const totalCost = contractState.mintPrice
    ? parseEther((Number(contractState.mintPrice) * quantity).toString())
    : undefined;

  // Validate quantity
  const canMint =
    isConnected &&
    isBaseNetwork &&
    contractState.publicMintEnabled &&
    contractState.remainingSupply !== undefined &&
    contractState.remainingSupply >= BigInt(quantity) &&
    contractState.maxPerTransaction !== undefined &&
    quantity <= contractState.maxPerTransaction &&
    contractState.maxPerWallet !== undefined &&
    (contractState.userBalance || 0) + quantity <= contractState.maxPerWallet &&
    totalCost !== undefined;

  // Handle mint success
  useEffect(() => {
    if (isConfirmed && hash) {
      setMintStatus('success');
      // Refresh profile to get new Archivists
      // The user will be redirected to Play page
      setTimeout(() => {
        navigate('/play');
      }, 2000);
    }
  }, [isConfirmed, hash, navigate]);

  // Handle write errors
  useEffect(() => {
    if (writeError) {
      setMintStatus('error');
      if (writeError.message.includes('user rejected') || writeError.message.includes('User rejected')) {
        setError('Mint cancelled in wallet. You can try again when ready.');
      } else if (writeError.message.includes('insufficient funds')) {
        setError('Insufficient funds. Please add more ETH to your wallet.');
      } else if (writeError.message.includes('Exceeds max supply')) {
        setError('Mint failed: Exceeds max supply. Please reduce quantity.');
      } else if (writeError.message.includes('Exceeds max per wallet')) {
        setError('Mint failed: Exceeds max per wallet limit.');
      } else if (writeError.message.includes('Exceeds max per transaction')) {
        setError('Mint failed: Exceeds max per transaction limit.');
      } else {
        setError(`Mint failed: ${writeError.message}`);
      }
    }
  }, [writeError]);

  const handleMint = async () => {
    if (!canMint || !contractAddress || !totalCost) {
      return;
    }

    setMintStatus('pending');
    setError(null);

    try {
      writeContract({
        address: contractAddress,
        abi: MINT_ABI,
        functionName: 'publicMint',
        args: [BigInt(quantity)],
        value: totalCost,
      });
    } catch (err: any) {
      setMintStatus('error');
      setError(err.message || 'Failed to initiate mint');
    }
  };

  const handleSwitchNetwork = () => {
    if (switchChain) {
      switchChain({ chainId: targetChain.id });
    }
  };

  const handleQuantityChange = (newQuantity: number) => {
    const max = Math.min(
      contractState.maxPerTransaction || 1,
      contractState.maxPerWallet ? contractState.maxPerWallet - (contractState.userBalance || 0) : 1,
      contractState.remainingSupply ? Number(contractState.remainingSupply) : 1
    );
    setQuantity(Math.max(1, Math.min(newQuantity, max)));
  };

  if (!isConfigured) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Mint Neon Archivists</h1>
        <ErrorBanner message="Contract address not configured. Please set VITE_CONTRACT_ADDRESS environment variable." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Narrative Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4 text-neon-primary">Recruit New Archivists</h1>
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <p className="text-gray-300 leading-relaxed mb-3">
            The Archives call for new Archivists to descend into corrupted shards and preserve the truth. 
            Each Archivist is a unique playable character whose traits map directly to in-game abilities.
          </p>
          <p className="text-gray-400 text-sm italic">
            Recruit Archivists to explore the digital ruins of Rhea City, make strategic choices, 
            and shape the narrative through your runs.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onClose={() => setError(null)} />
        </div>
      )}

      {/* Collection Summary */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-neon-primary">Collection Status</h2>
        {contractState.isLoading ? (
          <LoadingState message="Loading collection data..." />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-gray-400">Total Supply</div>
              <div className="text-2xl font-bold">
                {contractState.maxSupply ? Number(contractState.maxSupply).toLocaleString() : '—'}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-400">Minted</div>
              <div className="text-2xl font-bold">
                {contractState.totalSupply ? Number(contractState.totalSupply).toLocaleString() : '—'}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-400">Remaining</div>
              <div className="text-2xl font-bold text-neon-primary">
                {contractState.remainingSupply !== undefined
                  ? Number(contractState.remainingSupply).toLocaleString()
                  : '—'}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-400">Price</div>
              <div className="text-2xl font-bold">
                {contractState.mintPrice ? formatEther(contractState.mintPrice) : '—'} ETH
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Network Status */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-neon-primary">Network Status</h2>
        <div className="flex items-center gap-4">
          <div className={`px-4 py-2 rounded-lg ${isBaseNetwork ? 'bg-success/20 text-success border border-success/30' : 'bg-warning/20 text-warning border border-warning/30'}`}>
            {isBaseNetwork ? '✓ Connected to Base' : '⚠ Wrong Network'}
          </div>
          {isBaseNetwork && (
            <div className="text-sm text-gray-400">
              {chainId === base.id ? 'Base Mainnet' : 'Base Sepolia Testnet'}
            </div>
          )}
        </div>
      </div>

      {/* Mint Phase Status */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-neon-primary">Mint Status</h2>
        <div className="flex gap-4">
          <div className={`px-4 py-2 rounded-lg border ${contractState.allowlistMintEnabled ? 'bg-success/20 text-success border-success/30' : 'bg-gray-700/50 text-gray-400 border-gray-600'}`}>
            Allowlist: {contractState.allowlistMintEnabled ? 'Active' : 'Inactive'}
          </div>
          <div className={`px-4 py-2 rounded-lg border ${contractState.publicMintEnabled ? 'bg-success/20 text-success border-success/30' : 'bg-gray-700/50 text-gray-400 border-gray-600'}`}>
            Public: {contractState.publicMintEnabled ? 'Active' : 'Inactive'}
          </div>
        </div>
      </div>

      {/* Mint Form */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        {!isConnected ? (
          <div className="text-center py-8">
            <p className="text-gray-300 mb-4">Connect your wallet to recruit an Archivist</p>
            <ConnectButton />
          </div>
        ) : !isBaseNetwork ? (
          <div className="text-center py-8">
            <p className="text-gray-300 mb-4">Please switch to Base network to mint</p>
            <button
              onClick={handleSwitchNetwork}
              className="px-6 py-3 bg-neon-primary text-neon-dark font-semibold rounded-lg hover:bg-neon-primary/80 transition"
            >
              Switch to Base
            </button>
          </div>
        ) : !contractState.publicMintEnabled ? (
          <div className="text-center py-8">
            <p className="text-gray-300">Public mint is not currently active</p>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-semibold mb-4">Recruit Archivists</h2>

            {/* Quantity Selector */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Quantity</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1 || mintStatus === 'pending'}
                  className="px-4 py-2 bg-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={Math.min(
                    contractState.maxPerTransaction || 1,
                    contractState.maxPerWallet ? contractState.maxPerWallet - (contractState.userBalance || 0) : 1,
                    contractState.remainingSupply ? Number(contractState.remainingSupply) : 1
                  )}
                  value={quantity}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                  disabled={mintStatus === 'pending'}
                  className="w-20 px-4 py-2 bg-gray-700 rounded text-center"
                />
                <button
                  onClick={() => handleQuantityChange(quantity + 1)}
                  disabled={
                    quantity >= (contractState.maxPerTransaction || 1) ||
                    quantity >= (contractState.maxPerWallet ? contractState.maxPerWallet - (contractState.userBalance || 0) : 1) ||
                    quantity >= (contractState.remainingSupply ? Number(contractState.remainingSupply) : 1) ||
                    mintStatus === 'pending'
                  }
                  className="px-4 py-2 bg-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  +
                </button>
                <span className="text-sm text-gray-400">
                  Max: {Math.min(
                    contractState.maxPerTransaction || 1,
                    contractState.maxPerWallet ? contractState.maxPerWallet - (contractState.userBalance || 0) : 1,
                    contractState.remainingSupply ? Number(contractState.remainingSupply) : 1
                  )}
                </span>
              </div>
              {contractState.userBalance !== undefined && contractState.userBalance > 0 && (
                <p className="text-sm text-gray-400 mt-2">
                  You have {contractState.userBalance} Archivist{contractState.userBalance !== 1 ? 's' : ''} (max {contractState.maxPerWallet} per wallet)
                </p>
              )}
            </div>

            {/* Total Cost */}
            {totalCost && (
              <div className="mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Total Cost</span>
                  <span className="text-2xl font-bold">{formatEther(totalCost)} ETH</span>
                </div>
              </div>
            )}

            {/* Mint Button */}
            <button
              onClick={handleMint}
              disabled={!canMint || mintStatus === 'pending' || isWritePending || isConfirming}
              className="w-full px-6 py-4 bg-neon-primary text-neon-dark font-bold text-lg rounded-lg hover:bg-neon-primary/80 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-glow"
            >
              {mintStatus === 'pending' || isWritePending || isConfirming
                ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-neon-dark border-t-transparent rounded-full animate-spin" />
                    Writing to Archive...
                  </span>
                )
                : mintStatus === 'success'
                ? '✓ Mint Successful! Redirecting...'
                : `Recruit ${quantity} Archivist${quantity !== 1 ? 's' : ''}`}
            </button>

            {/* Transaction Status */}
            {(mintStatus === 'pending' || isWritePending || isConfirming) && (
              <div className="mt-4 p-4 bg-gray-900/50 border border-gray-700 rounded-lg space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  {isWritePending && (
                    <>
                      <div className="w-4 h-4 border-2 border-neon-primary border-t-transparent rounded-full animate-spin" />
                      <span className="text-gray-300">Step 1: Sending transaction to wallet...</span>
                    </>
                  )}
                  {isConfirming && !isWritePending && (
                    <>
                      <div className="w-4 h-4 border-2 border-neon-primary border-t-transparent rounded-full animate-spin" />
                      <span className="text-gray-300">Step 2: Waiting for Base network confirmation...</span>
                    </>
                  )}
                </div>
                {hash && (
                  <a
                    href={`https://basescan.org/tx/${hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-neon-primary hover:text-neon-secondary transition"
                  >
                    <span>View transaction on Basescan</span>
                    <span>↗</span>
                  </a>
                )}
              </div>
            )}

            {mintStatus === 'success' && (
              <div className="mt-4 p-4 bg-success/20 border border-success/50 rounded-lg">
                <p className="text-success font-semibold mb-2">✓ Mint Successful!</p>
                <p className="text-sm text-gray-300">Redirecting to Play page...</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
