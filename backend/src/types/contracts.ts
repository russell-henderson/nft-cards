// Type definitions for contract ABIs
// These will be generated from contract compilation

export interface NeonArchivists {
  ownerOf(tokenId: bigint): Promise<string>;
  balanceOf(owner: string): Promise<bigint>;
  totalSupply(): Promise<bigint>;
}

