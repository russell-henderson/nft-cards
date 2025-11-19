export default function Home() {
  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold mb-4 text-neon-primary">
        Neon Archivists: Archive Runs
      </h1>
      <p className="text-xl mb-8 text-gray-300">
        A game-focused NFT collection where each NFT is a playable character
      </p>
      <div className="flex justify-center gap-4">
        <a
          href="/mint"
          className="px-6 py-3 bg-neon-primary text-neon-dark font-semibold rounded-lg hover:bg-neon-primary/80 transition"
        >
          Mint an Archivist
        </a>
        <a
          href="/play"
          className="px-6 py-3 border-2 border-neon-primary text-neon-primary font-semibold rounded-lg hover:bg-neon-primary/10 transition"
        >
          Try Demo Run
        </a>
      </div>
    </div>
  )
}

