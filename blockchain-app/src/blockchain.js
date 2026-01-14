// Simple hash function (for demo purposes - not cryptographically secure)
function simpleHash(data) {
  let hash = 0;
  const str = JSON.stringify(data);
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  // Convert to hex-like string
  const hexHash = Math.abs(hash).toString(16).padStart(8, '0');
  return '0x' + hexHash.repeat(8).slice(0, 64);
}

// Transaction class
export class Transaction {
  constructor(fromAddress, toAddress, amount, timestamp = Date.now()) {
    this.id = simpleHash({ fromAddress, toAddress, amount, timestamp, random: Math.random() }).slice(0, 18);
    this.fromAddress = fromAddress;
    this.toAddress = toAddress;
    this.amount = amount;
    this.timestamp = timestamp;
  }
}

// Block class
export class Block {
  constructor(timestamp, transactions, previousHash = '') {
    this.index = 0;
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return simpleHash({
      index: this.index,
      previousHash: this.previousHash,
      timestamp: this.timestamp,
      transactions: this.transactions,
      nonce: this.nonce,
    });
  }

  // Proof of work - mine block with difficulty
  mineBlock(difficulty) {
    const target = Array(difficulty + 1).join('0');
    while (this.hash.substring(2, 2 + difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

// Blockchain class
export class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 2;
    this.pendingTransactions = [];
    this.miningReward = 10;
    this.wallets = {
      'user': { address: 'user-wallet-' + simpleHash({ id: 'user' }).slice(0, 8), balance: 100 },
      'alice': { address: 'alice-wallet-' + simpleHash({ id: 'alice' }).slice(0, 8), balance: 50 },
      'bob': { address: 'bob-wallet-' + simpleHash({ id: 'bob' }).slice(0, 8), balance: 50 },
      'charlie': { address: 'charlie-wallet-' + simpleHash({ id: 'charlie' }).slice(0, 8), balance: 25 },
    };
  }

  createGenesisBlock() {
    const genesisBlock = new Block(Date.now(), [], '0');
    genesisBlock.index = 0;
    return genesisBlock;
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  // Create a new transaction
  createTransaction(fromWalletId, toWalletId, amount) {
    const fromWallet = this.wallets[fromWalletId];
    const toWallet = this.wallets[toWalletId];

    if (!fromWallet) {
      return { success: false, error: 'Sender wallet not found' };
    }
    if (!toWallet) {
      return { success: false, error: 'Recipient wallet not found' };
    }
    if (fromWallet.balance < amount) {
      return { success: false, error: 'Insufficient balance' };
    }
    if (amount <= 0) {
      return { success: false, error: 'Amount must be positive' };
    }
    if (fromWalletId === toWalletId) {
      return { success: false, error: 'Cannot send to yourself' };
    }

    const transaction = new Transaction(fromWallet.address, toWallet.address, amount);
    this.pendingTransactions.push(transaction);

    // Update balances
    fromWallet.balance -= amount;
    toWallet.balance += amount;

    return { success: true, transaction };
  }

  // Mine pending transactions
  minePendingTransactions(miningRewardAddress) {
    if (this.pendingTransactions.length === 0) {
      return { success: false, error: 'No pending transactions to mine' };
    }

    const block = new Block(Date.now(), this.pendingTransactions, this.getLatestBlock().hash);
    block.index = this.chain.length;
    block.mineBlock(this.difficulty);

    this.chain.push(block);

    // Add mining reward
    const rewardWallet = Object.values(this.wallets).find(w => w.address === miningRewardAddress);
    if (rewardWallet) {
      rewardWallet.balance += this.miningReward;
    }

    const minedTransactions = [...this.pendingTransactions];
    this.pendingTransactions = [];

    return { success: true, block, transactions: minedTransactions };
  }

  // Get balance of a wallet
  getBalance(walletId) {
    const wallet = this.wallets[walletId];
    return wallet ? wallet.balance : 0;
  }

  // Get all transactions for a wallet
  getTransactionsForWallet(walletAddress) {
    const transactions = [];
    for (const block of this.chain) {
      for (const tx of block.transactions) {
        if (tx.fromAddress === walletAddress || tx.toAddress === walletAddress) {
          transactions.push({ ...tx, blockIndex: block.index });
        }
      }
    }
    return transactions;
  }

  // Validate blockchain integrity
  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }

  // Get chain stats
  getStats() {
    let totalTransactions = 0;
    for (const block of this.chain) {
      totalTransactions += block.transactions.length;
    }
    return {
      blocks: this.chain.length,
      transactions: totalTransactions,
      pendingTransactions: this.pendingTransactions.length,
      isValid: this.isChainValid(),
    };
  }

  // Get all wallet IDs except the given one
  getOtherWallets(excludeId) {
    return Object.keys(this.wallets).filter(id => id !== excludeId);
  }
}

// Create singleton instance
export const blockchain = new Blockchain();

