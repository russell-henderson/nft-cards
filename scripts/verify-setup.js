#!/usr/bin/env node

/**
 * Neon Archivists Setup Verification Script
 * 
 * Verifies that all required environment variables and external connections
 * are properly configured.
 * 
 * Usage: node scripts/verify-setup.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkFile(filePath, description) {
  if (fs.existsSync(filePath)) {
    log(`✓ ${description} exists`, 'green');
    return true;
  } else {
    log(`✗ ${description} missing: ${filePath}`, 'red');
    return false;
  }
}

function checkEnvVar(env, varName, description, required = true, validator = null) {
  const value = env[varName];
  
  if (!value || value.trim() === '') {
    if (required) {
      log(`✗ ${description} (${varName}) is missing or empty`, 'red');
      return false;
    } else {
      log(`○ ${description} (${varName}) is not set (optional)`, 'yellow');
      return true;
    }
  }
  
  // Check for example/placeholder values
  const exampleValues = [
    '0x0000000000000000000000000000000000000000',
    'your-super-secret-jwt-key-change-this-in-production',
    'your-walletconnect-project-id',
    'your-project-id',
  ];
  
  if (exampleValues.some(ex => value.includes(ex))) {
    log(`⚠ ${description} (${varName}) appears to be an example value`, 'yellow');
    return false;
  }
  
  // Run custom validator if provided
  if (validator) {
    const result = validator(value);
    if (!result.valid) {
      log(`✗ ${description} (${varName}): ${result.message}`, 'red');
      return false;
    }
  }
  
  log(`✓ ${description} (${varName}) is set`, 'green');
  return true;
}

function validateAddress(value) {
  if (!value.startsWith('0x')) {
    return { valid: false, message: 'Must start with 0x' };
  }
  if (value.length !== 42) {
    return { valid: false, message: 'Must be 42 characters (0x + 40 hex)' };
  }
  if (!/^0x[0-9a-fA-F]{40}$/.test(value)) {
    return { valid: false, message: 'Must be valid hex address' };
  }
  return { valid: true };
}

function validateUrl(value) {
  try {
    new URL(value);
    return { valid: true };
  } catch {
    return { valid: false, message: 'Must be a valid URL' };
  }
}

function validateDatabaseUrl(value) {
  if (!value.startsWith('postgresql://')) {
    return { valid: false, message: 'Must start with postgresql://' };
  }
  return { valid: true };
}

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }
  
  const env = {};
  const content = fs.readFileSync(filePath, 'utf-8');
  
  content.split('\n').forEach(line => {
    line = line.trim();
    if (line && !line.startsWith('#')) {
      const match = line.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        let value = match[2].trim();
        // Remove quotes if present
        if ((value.startsWith('"') && value.endsWith('"')) || 
            (value.startsWith("'") && value.endsWith("'"))) {
          value = value.slice(1, -1);
        }
        env[key] = value;
      }
    }
  });
  
  return env;
}

function testRpcConnection(rpcUrl) {
  try {
    const result = execSync(
      `curl -s -X POST -H "Content-Type: application/json" --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' "${rpcUrl}"`,
      { encoding: 'utf-8', timeout: 5000, stdio: 'pipe' }
    );
    const response = JSON.parse(result);
    return response.result !== undefined;
  } catch (error) {
    return false;
  }
}

function main() {
  log('\n🔍 Neon Archivists Setup Verification\n', 'cyan');
  
  const projectRoot = path.resolve(__dirname, '..');
  let allPassed = true;
  
  // Check contracts
  log('\n📄 Contracts Configuration', 'blue');
  log('─'.repeat(50), 'blue');
  
  const contractsEnvPath = path.join(projectRoot, 'contracts', '.env');
  const contractsEnv = loadEnvFile(contractsEnvPath);
  
  if (!checkFile(contractsEnvPath, 'contracts/.env')) {
    log('  → Copy contracts/.env.example to contracts/.env and fill in values', 'yellow');
    allPassed = false;
  } else {
    const checks = [
      checkEnvVar(contractsEnv, 'PRIVATE_KEY', 'Private key', true, (v) => 
        v.length >= 66 ? { valid: true } : { valid: false, message: 'Must be at least 66 characters (0x + 64 hex)' }
      ),
      checkEnvVar(contractsEnv, 'BASE_SEPOLIA_RPC_URL', 'Base Sepolia RPC URL', true, validateUrl),
      checkEnvVar(contractsEnv, 'BASE_MAINNET_RPC_URL', 'Base Mainnet RPC URL', false, validateUrl),
      checkEnvVar(contractsEnv, 'BASESCAN_API_KEY', 'Basescan API key', false),
    ];
    
    if (checks.some(c => !c)) {
      allPassed = false;
    }
    
    // Test RPC connection if set
    if (contractsEnv.BASE_SEPOLIA_RPC_URL) {
      log('  Testing RPC connection...', 'cyan');
      if (testRpcConnection(contractsEnv.BASE_SEPOLIA_RPC_URL)) {
        log('  ✓ RPC connection successful', 'green');
      } else {
        log('  ✗ RPC connection failed', 'red');
        allPassed = false;
      }
    }
  }
  
  // Check backend
  log('\n📄 Backend Configuration', 'blue');
  log('─'.repeat(50), 'blue');
  
  const backendEnvPath = path.join(projectRoot, 'backend', '.env');
  const backendEnv = loadEnvFile(backendEnvPath);
  
  if (!checkFile(backendEnvPath, 'backend/.env')) {
    log('  → Copy backend/.env.example to backend/.env and fill in values', 'yellow');
    allPassed = false;
  } else {
    const checks = [
      checkEnvVar(backendEnv, 'DATABASE_URL', 'Database URL', true, validateDatabaseUrl),
      checkEnvVar(backendEnv, 'JWT_SECRET', 'JWT Secret', true, (v) => 
        v.length >= 32 ? { valid: true } : { valid: false, message: 'Should be at least 32 characters for security' }
      ),
      checkEnvVar(backendEnv, 'NEON_ARCHIVISTS_CONTRACT_ADDRESS', 'Contract address', false, validateAddress),
      checkEnvVar(backendEnv, 'BASE_RPC_URL', 'Base RPC URL', false, validateUrl),
      checkEnvVar(backendEnv, 'BASE_SEPOLIA_RPC_URL', 'Base Sepolia RPC URL', false, validateUrl),
    ];
    
    if (checks.some(c => !c)) {
      allPassed = false;
    }
    
    // Check that at least one RPC URL is set
    if (!backendEnv.BASE_RPC_URL && !backendEnv.BASE_SEPOLIA_RPC_URL) {
      log('  ✗ Either BASE_RPC_URL or BASE_SEPOLIA_RPC_URL must be set', 'red');
      allPassed = false;
    }
  }
  
  // Check frontend
  log('\n📄 Frontend Configuration', 'blue');
  log('─'.repeat(50), 'blue');
  
  const frontendEnvPath = path.join(projectRoot, 'frontend', '.env');
  const frontendEnvLocalPath = path.join(projectRoot, 'frontend', '.env.local');
  const frontendEnv = loadEnvFile(frontendEnvPath);
  const frontendEnvLocal = loadEnvFile(frontendEnvLocalPath);
  const frontendEnvCombined = { ...frontendEnv, ...frontendEnvLocal }; // .env.local takes precedence
  
  const hasEnvFile = fs.existsSync(frontendEnvPath) || fs.existsSync(frontendEnvLocalPath);
  
  if (!hasEnvFile) {
    log('  ✗ frontend/.env or frontend/.env.local missing', 'red');
    log('  → Copy frontend/.env.example to frontend/.env and fill in values', 'yellow');
    allPassed = false;
  } else {
    const checks = [
      checkEnvVar(frontendEnvCombined, 'VITE_CONTRACT_ADDRESS', 'Contract address', true, validateAddress),
      checkEnvVar(frontendEnvCombined, 'VITE_WALLET_CONNECT_PROJECT_ID', 'WalletConnect Project ID', true),
      checkEnvVar(frontendEnvCombined, 'VITE_API_URL', 'API URL', true, validateUrl),
    ];
    
    if (checks.some(c => !c)) {
      allPassed = false;
    }
  }
  
  // Summary
  log('\n📊 Summary', 'blue');
  log('─'.repeat(50), 'blue');
  
  if (allPassed) {
    log('\n✅ All checks passed! Your setup looks good.', 'green');
    log('\nNext steps:', 'cyan');
    log('  1. Deploy contract: cd contracts && npx hardhat run scripts/deploy.ts --network baseSepolia', 'reset');
    log('  2. Run migrations: cd backend && npx prisma migrate dev', 'reset');
    log('  3. Start backend: cd backend && npm run dev', 'reset');
    log('  4. Start frontend: cd frontend && npm run dev', 'reset');
    process.exit(0);
  } else {
    log('\n❌ Some checks failed. Please fix the issues above.', 'red');
    log('\nSee docs/SETUP_GUIDE.md for detailed setup instructions.', 'yellow');
    process.exit(1);
  }
}

main();

