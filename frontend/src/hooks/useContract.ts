import { useReadContract, useReadContracts, useAccount } from 'wagmi';
import { useMemo } from 'react';
import { Address } from 'viem';

// Contract ABI - only the functions we need to read
const CONTRACT_ABI = [
  {
    type: 'function',
    name: 'MAX_SUPPLY',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'totalSupply',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'mintPrice',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'maxPerWallet',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'maxPerTransaction',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function',
    name: 'allowlistMintEnabled',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'publicMintEnabled',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'balanceOf',
    stateMutability: 'view',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const;

const CONTRACT_ADDRESS = (import.meta.env.VITE_CONTRACT_ADDRESS || '') as Address;

export interface ContractState {
  maxSupply: bigint | undefined;
  totalSupply: bigint | undefined;
  remainingSupply: bigint | undefined;
  mintPrice: bigint | undefined;
  maxPerWallet: number | undefined;
  maxPerTransaction: number | undefined;
  allowlistMintEnabled: boolean | undefined;
  publicMintEnabled: boolean | undefined;
  userBalance: number | undefined;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook to read NeonArchivists contract state
 * Reads remaining supply, mint price, mint phase status, and owned tokens
 */
export function useContract(): ContractState {
  const { address } = useAccount();

  // Read all contract state in parallel
  const contracts = useMemo(
    () => [
      {
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'MAX_SUPPLY' as const,
      },
      {
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'totalSupply' as const,
      },
      {
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'mintPrice' as const,
      },
      {
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'maxPerWallet' as const,
      },
      {
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'maxPerTransaction' as const,
      },
      {
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'allowlistMintEnabled' as const,
      },
      {
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'publicMintEnabled' as const,
      },
      ...(address
        ? [
            {
              address: CONTRACT_ADDRESS,
              abi: CONTRACT_ABI,
              functionName: 'balanceOf' as const,
              args: [address] as const,
            },
          ]
        : []),
    ],
    [address]
  );

  const { data, isLoading, error } = useReadContracts({
    contracts: contracts as any,
  });

  // Parse results
  const maxSupply = data?.[0]?.result as bigint | undefined;
  const totalSupply = data?.[1]?.result as bigint | undefined;
  const mintPrice = data?.[2]?.result as bigint | undefined;
  const maxPerWallet = data?.[3]?.result as number | undefined;
  const maxPerTransaction = data?.[4]?.result as number | undefined;
  const allowlistMintEnabled = data?.[5]?.result as boolean | undefined;
  const publicMintEnabled = data?.[6]?.result as boolean | undefined;
  const userBalance = address ? (data?.[7]?.result as number | undefined) : undefined;

  // Calculate remaining supply
  const remainingSupply = useMemo(() => {
    if (maxSupply === undefined || totalSupply === undefined) {
      return undefined;
    }
    return maxSupply - totalSupply;
  }, [maxSupply, totalSupply]);

  return {
    maxSupply,
    totalSupply,
    remainingSupply,
    mintPrice,
    maxPerWallet,
    maxPerTransaction,
    allowlistMintEnabled: allowlistMintEnabled ?? false,
    publicMintEnabled: publicMintEnabled ?? false,
    userBalance,
    isLoading,
    error: error as Error | null,
  };
}

/**
 * Hook to check if contract is configured
 */
export function useContractConfig(): { isConfigured: boolean; address: Address | null } {
  return {
    isConfigured: !!CONTRACT_ADDRESS && CONTRACT_ADDRESS !== '',
    address: CONTRACT_ADDRESS || null,
  };
}

