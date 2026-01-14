import { useState, useEffect, useCallback } from 'react';
import { blockchain } from './blockchain';

// Format timestamp
const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Truncate hash for display
const truncateHash = (hash) => {
  if (!hash) return '';
  return hash.slice(0, 10) + '...' + hash.slice(-8);
};

// Info Tooltip Component
function InfoTooltip({ title, children }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="info-tooltip-wrapper">
      <button 
        className="info-trigger"
        onClick={() => setIsOpen(!isOpen)}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
      >
        <span className="info-icon-btn">ℹ️</span>
        <span>{title}</span>
      </button>
      {isOpen && (
        <div className="info-tooltip fade-in">
          <div className="info-tooltip-arrow" />
          {children}
        </div>
      )}
    </div>
  );
}

// Education Card Component
function EducationCard({ icon, title, children, type = 'default' }) {
  return (
    <div className={`edu-card ${type}`}>
      <div className="edu-icon">{icon}</div>
      <div className="edu-content">
        <h4>{title}</h4>
        <p>{children}</p>
      </div>
    </div>
  );
}

// Animated Coin Component
function AnimatedCoin({ delay = 0 }) {
  return (
    <div className="coin-float" style={{ animationDelay: `${delay}s` }}>
      ₿
    </div>
  );
}

// Transaction Animation Component
function TransactionAnimation({ type, amount, onComplete }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="tx-animation-overlay">
      <div className="tx-animation-content">
        {type === 'send' ? (
          <>
            <div className="tx-anim-wallet from">
              <span className="wallet-emoji">👤</span>
              <span>You</span>
            </div>
            <div className="tx-anim-coins">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flying-coin send" style={{ animationDelay: `${i * 0.15}s` }}>
                  ₿
                </div>
              ))}
            </div>
            <div className="tx-anim-wallet to">
              <span className="wallet-emoji">🔑</span>
              <span>Recipient</span>
            </div>
            <div className="tx-anim-amount">-₿{amount}</div>
          </>
        ) : (
          <>
            <div className="tx-anim-wallet from">
              <span className="wallet-emoji">🔑</span>
              <span>Sender</span>
            </div>
            <div className="tx-anim-coins">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flying-coin receive" style={{ animationDelay: `${i * 0.15}s` }}>
                  ₿
                </div>
              ))}
            </div>
            <div className="tx-anim-wallet to">
              <span className="wallet-emoji">👤</span>
              <span>You</span>
            </div>
            <div className="tx-anim-amount success">+₿{amount}</div>
          </>
        )}
      </div>
    </div>
  );
}

// Mining Animation Component
function MiningAnimation({ onComplete, reward }) {
  const [stage, setStage] = useState(0);
  const stages = [
    { text: 'Collecting transactions...', icon: '📦' },
    { text: 'Computing hash...', icon: '🔢' },
    { text: 'Finding valid nonce...', icon: '🎯' },
    { text: 'Block mined!', icon: '✅' },
  ];

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 800),
      setTimeout(() => setStage(2), 1600),
      setTimeout(() => setStage(3), 2400),
      setTimeout(onComplete, 3200),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="mining-animation-overlay">
      <div className="mining-animation-content">
        <div className="mine-visual">
          <div className="pickaxe-container">
            <span className="pickaxe">⛏️</span>
            <div className="mine-sparks">
              {[...Array(8)].map((_, i) => (
                <span key={i} className="spark" style={{ '--i': i }}>✨</span>
              ))}
            </div>
          </div>
          <div className="block-forming">
            <div className={`forming-block ${stage >= 3 ? 'complete' : ''}`}>
              <span className="block-icon">📦</span>
              {stage >= 3 && <span className="block-check">✓</span>}
            </div>
          </div>
        </div>
        
        <div className="mining-stages">
          {stages.map((s, i) => (
            <div key={i} className={`mining-stage ${stage >= i ? 'active' : ''} ${stage > i ? 'done' : ''}`}>
              <span className="stage-icon">{s.icon}</span>
              <span className="stage-text">{s.text}</span>
              {stage > i && <span className="stage-check">✓</span>}
            </div>
          ))}
        </div>

        {stage >= 3 && (
          <div className="mining-reward fade-in">
            <span className="reward-label">Mining Reward</span>
            <span className="reward-amount">+₿{reward}</span>
          </div>
        )}

        <div className="hash-stream">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="hash-line" style={{ animationDelay: `${i * 0.2}s` }}>
              {`0x${Math.random().toString(16).slice(2, 10)}...`}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Chain Validation Animation
function ChainValidationAnimation({ chain, onComplete }) {
  const [currentBlock, setCurrentBlock] = useState(-1);
  const [validationStatus, setValidationStatus] = useState([]);

  useEffect(() => {
    let blockIndex = 0;
    const interval = setInterval(() => {
      if (blockIndex < chain.length) {
        setCurrentBlock(blockIndex);
        setValidationStatus(prev => [...prev, { index: blockIndex, valid: true }]);
        blockIndex++;
      } else {
        clearInterval(interval);
        setTimeout(onComplete, 1000);
      }
    }, 600);
    return () => clearInterval(interval);
  }, [chain.length, onComplete]);

  return (
    <div className="validation-animation-overlay">
      <div className="validation-content">
        <h3>🔍 Validating Blockchain</h3>
        <p className="validation-subtitle">Checking hash integrity and chain links</p>
        
        <div className="validation-chain">
          {chain.map((block, i) => (
            <div key={i} className="validation-block-wrapper">
              <div className={`validation-block ${currentBlock >= i ? 'checking' : ''} ${validationStatus.find(v => v.index === i)?.valid ? 'valid' : ''}`}>
                <span className="vb-index">#{block.index}</span>
                <span className="vb-hash">{truncateHash(block.hash)}</span>
                {currentBlock === i && <div className="scanning-line" />}
                {validationStatus.find(v => v.index === i) && (
                  <span className="vb-check">✓</span>
                )}
              </div>
              {i < chain.length - 1 && (
                <div className={`chain-link ${currentBlock > i ? 'linked' : ''}`}>
                  <span>🔗</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="validation-steps">
          <div className={`v-step ${currentBlock >= 0 ? 'active' : ''}`}>
            <span>1.</span> Check each block's hash matches its contents
          </div>
          <div className={`v-step ${currentBlock >= 1 ? 'active' : ''}`}>
            <span>2.</span> Verify previousHash links to prior block
          </div>
          <div className={`v-step ${currentBlock >= chain.length - 1 ? 'active' : ''}`}>
            <span>3.</span> Confirm entire chain is unbroken
          </div>
        </div>
      </div>
    </div>
  );
}

// Wallet Card Component
function WalletCard({ wallet, walletId, isUser }) {
  return (
    <div className={`wallet-card ${isUser ? 'user-wallet' : ''}`}>
      <div className="wallet-header">
        <span className="wallet-icon">{isUser ? '👤' : '🔑'}</span>
        <span className="wallet-name">{walletId.charAt(0).toUpperCase() + walletId.slice(1)}</span>
        {isUser && <span className="user-badge">You</span>}
      </div>
      <div className="wallet-balance">
        <span className="btc-icon">₿</span>
        <span className="balance-amount">{wallet.balance.toFixed(2)}</span>
      </div>
      <div className="wallet-address">{truncateHash(wallet.address)}</div>
    </div>
  );
}

// Transaction Item Component
function TransactionItem({ tx, userAddress }) {
  const isSent = tx.fromAddress === userAddress;
  const isReceived = tx.toAddress === userAddress;
  
  return (
    <div className={`tx-item ${isSent ? 'sent' : ''} ${isReceived ? 'received' : ''}`}>
      <div className="tx-icon">
        {isSent ? '↑' : '↓'}
      </div>
      <div className="tx-details">
        <div className="tx-type">{isSent ? 'Sent' : 'Received'}</div>
        <div className="tx-address">
          {isSent ? `To: ${truncateHash(tx.toAddress)}` : `From: ${truncateHash(tx.fromAddress)}`}
        </div>
      </div>
      <div className="tx-amount-wrapper">
        <div className={`tx-amount ${isSent ? 'negative' : 'positive'}`}>
          {isSent ? '-' : '+'}₿{tx.amount.toFixed(2)}
        </div>
        <div className="tx-time">{formatTime(tx.timestamp)}</div>
      </div>
    </div>
  );
}

// Block Component
function BlockCard({ block, isGenesis }) {
  return (
    <div className={`block-card ${isGenesis ? 'genesis' : ''}`}>
      <div className="block-header">
        <span className="block-index">Block #{block.index}</span>
        {isGenesis && <span className="genesis-badge">Genesis</span>}
        <span className="block-time">{formatTime(block.timestamp)}</span>
      </div>
      <div className="block-info">
        <div className="block-row">
          <span className="label">Hash:</span>
          <span className="hash">{truncateHash(block.hash)}</span>
        </div>
        <div className="block-row">
          <span className="label">Previous:</span>
          <span className="hash">{block.previousHash === '0' ? 'None (Genesis)' : truncateHash(block.previousHash)}</span>
        </div>
        <div className="block-row">
          <span className="label">Nonce:</span>
          <span className="value">{block.nonce}</span>
        </div>
        <div className="block-row">
          <span className="label">Transactions:</span>
          <span className="value">{block.transactions.length}</span>
        </div>
      </div>
      {block.transactions.length > 0 && (
        <div className="block-transactions">
          {block.transactions.map((tx, i) => (
            <div key={i} className="block-tx">
              <span className="tx-short">₿{tx.amount}</span>
              <span className="tx-arrow">→</span>
              <span className="tx-addr">{truncateHash(tx.toAddress)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Main App
export default function App() {
  const [activeTab, setActiveTab] = useState('wallet');
  const [wallets, setWallets] = useState(blockchain.wallets);
  const [chain, setChain] = useState(blockchain.chain);
  const [pending, setPending] = useState(blockchain.pendingTransactions);
  const [stats, setStats] = useState(blockchain.getStats());
  const [userTransactions, setUserTransactions] = useState([]);
  
  // Send form state
  const [sendTo, setSendTo] = useState('');
  const [sendAmount, setSendAmount] = useState('');
  const [sendError, setSendError] = useState('');
  const [sendSuccess, setSendSuccess] = useState('');
  
  // Animation states
  const [showTxAnimation, setShowTxAnimation] = useState(null);
  const [showMiningAnimation, setShowMiningAnimation] = useState(false);
  const [showValidationAnimation, setShowValidationAnimation] = useState(false);
  
  // Mining state
  const [isMining, setIsMining] = useState(false);
  const [mineResult, setMineResult] = useState(null);

  const userWallet = wallets['user'];

  // Refresh state from blockchain
  const refreshState = useCallback(() => {
    setWallets({ ...blockchain.wallets });
    setChain([...blockchain.chain]);
    setPending([...blockchain.pendingTransactions]);
    setStats(blockchain.getStats());
    setUserTransactions(blockchain.getTransactionsForWallet(blockchain.wallets['user'].address));
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  // Handle send transaction
  const handleSend = (e) => {
    e.preventDefault();
    setSendError('');
    setSendSuccess('');

    const amount = parseFloat(sendAmount);
    if (isNaN(amount) || amount <= 0) {
      setSendError('Please enter a valid amount');
      return;
    }

    const result = blockchain.createTransaction('user', sendTo, amount);
    
    if (result.success) {
      setShowTxAnimation({ type: 'send', amount: amount.toFixed(2) });
    } else {
      setSendError(result.error);
    }
  };

  const handleTxAnimationComplete = () => {
    setShowTxAnimation(null);
    setSendSuccess(`Transaction created! It will be confirmed when mined.`);
    setSendTo('');
    setSendAmount('');
    refreshState();
  };

  // Handle mining
  const handleMine = async () => {
    if (pending.length === 0) {
      setMineResult({ success: false, message: 'No pending transactions to mine' });
      return;
    }

    setIsMining(true);
    setMineResult(null);
    setShowMiningAnimation(true);
  };

  const handleMiningComplete = () => {
    const result = blockchain.minePendingTransactions(userWallet.address);
    setShowMiningAnimation(false);
    
    if (result.success) {
      setMineResult({
        success: true,
        message: `Block #${result.block.index} mined! You earned ₿${blockchain.miningReward}`,
      });
      refreshState();
    } else {
      setMineResult({ success: false, message: result.error });
    }
    setIsMining(false);
  };

  // Handle validation
  const handleValidateChain = () => {
    setShowValidationAnimation(true);
  };

  return (
    <div className="app-container">
      <div className="bg-effects" />
      
      {/* Animations */}
      {showTxAnimation && (
        <TransactionAnimation 
          type={showTxAnimation.type} 
          amount={showTxAnimation.amount}
          onComplete={handleTxAnimationComplete}
        />
      )}
      {showMiningAnimation && (
        <MiningAnimation 
          onComplete={handleMiningComplete}
          reward={blockchain.miningReward}
        />
      )}
      {showValidationAnimation && (
        <ChainValidationAnimation 
          chain={chain}
          onComplete={() => setShowValidationAnimation(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">⛓️</div>
          <span className="logo-text">BlockVault</span>
        </div>
        
        <nav className="nav">
          <button
            className={`nav-item ${activeTab === 'wallet' ? 'active' : ''}`}
            onClick={() => setActiveTab('wallet')}
          >
            <span className="nav-icon">💰</span>
            Wallet
          </button>
          <button
            className={`nav-item ${activeTab === 'send' ? 'active' : ''}`}
            onClick={() => setActiveTab('send')}
          >
            <span className="nav-icon">📤</span>
            Send
          </button>
          <button
            className={`nav-item ${activeTab === 'mine' ? 'active' : ''}`}
            onClick={() => setActiveTab('mine')}
          >
            <span className="nav-icon">⛏️</span>
            Mine
            {pending.length > 0 && <span className="nav-badge">{pending.length}</span>}
          </button>
          <button
            className={`nav-item ${activeTab === 'explorer' ? 'active' : ''}`}
            onClick={() => setActiveTab('explorer')}
          >
            <span className="nav-icon">🔍</span>
            Explorer
          </button>
          <button
            className={`nav-item ${activeTab === 'learn' ? 'active' : ''}`}
            onClick={() => setActiveTab('learn')}
          >
            <span className="nav-icon">📚</span>
            Learn
          </button>
        </nav>

        <div className="sidebar-stats">
          <div className="stat">
            <span className="stat-value">{stats.blocks}</span>
            <span className="stat-label">Blocks</span>
          </div>
          <div className="stat">
            <span className="stat-value">{stats.transactions}</span>
            <span className="stat-label">Transactions</span>
          </div>
          <button 
            className={`chain-status ${stats.isValid ? 'valid' : 'invalid'}`}
            onClick={handleValidateChain}
          >
            {stats.isValid ? '✓ Chain Valid' : '✗ Chain Invalid'}
            <span className="verify-hint">Click to verify</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Wallet Tab */}
        {activeTab === 'wallet' && (
          <div className="tab-content fade-in">
            <div className="page-header">
              <h1>Your Wallet</h1>
              <p>Manage your dummy Bitcoin balance</p>
            </div>

            <EducationCard icon="💡" title="What is a Wallet?" type="highlight">
              A crypto wallet stores your <strong>private keys</strong> - secret codes that prove you own your coins. 
              It doesn't actually store Bitcoin; instead, it stores the keys to access your Bitcoin on the blockchain.
              Think of it like a keychain for your digital money!
            </EducationCard>

            <div className="balance-hero">
              <div className="coin-animation-bg">
                {[...Array(6)].map((_, i) => <AnimatedCoin key={i} delay={i * 0.5} />)}
              </div>
              <div className="balance-label">Total Balance</div>
              <div className="balance-value">
                <span className="btc-symbol">₿</span>
                {userWallet.balance.toFixed(2)}
              </div>
              <div className="wallet-full-address">{userWallet.address}</div>
            </div>

            <div className="section">
              <h2 className="section-title">All Wallets</h2>
              <div className="wallets-grid">
                {Object.entries(wallets).map(([id, wallet]) => (
                  <WalletCard key={id} wallet={wallet} walletId={id} isUser={id === 'user'} />
                ))}
              </div>
            </div>

            <div className="section">
              <h2 className="section-title">Recent Transactions</h2>
              {userTransactions.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">📭</span>
                  <p>No transactions yet. Try sending some Bitcoin!</p>
                </div>
              ) : (
                <div className="tx-list">
                  {userTransactions.slice().reverse().map((tx, i) => (
                    <TransactionItem key={tx.id || i} tx={tx} userAddress={userWallet.address} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Send Tab */}
        {activeTab === 'send' && (
          <div className="tab-content fade-in">
            <div className="page-header">
              <h1>Send Bitcoin</h1>
              <p>Transfer coins to another wallet</p>
            </div>

            <EducationCard icon="📤" title="How Sending Works" type="info">
              When you send Bitcoin, you're creating a <strong>transaction</strong> - a signed message saying 
              "I want to transfer X coins to this address." This transaction goes into a <strong>pending pool</strong> 
              and waits to be included in a block by miners. Until it's mined, it's not confirmed!
            </EducationCard>

            <div className="send-card">
              <div className="send-balance">
                <span>Available Balance:</span>
                <span className="send-balance-value">₿{userWallet.balance.toFixed(2)}</span>
              </div>

              <form onSubmit={handleSend} className="send-form">
                <div className="form-group">
                  <label>Recipient</label>
                  <select
                    value={sendTo}
                    onChange={(e) => setSendTo(e.target.value)}
                    className="form-select"
                  >
                    <option value="">Select recipient...</option>
                    {blockchain.getOtherWallets('user').map(id => (
                      <option key={id} value={id}>
                        {id.charAt(0).toUpperCase() + id.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Amount (BTC)</label>
                  <div className="amount-input-wrapper">
                    <span className="amount-prefix">₿</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={userWallet.balance}
                      value={sendAmount}
                      onChange={(e) => setSendAmount(e.target.value)}
                      placeholder="0.00"
                      className="form-input amount-input"
                    />
                  </div>
                </div>

                {sendError && <div className="alert error">{sendError}</div>}
                {sendSuccess && <div className="alert success">{sendSuccess}</div>}

                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={!sendTo || !sendAmount}
                >
                  <span>📤</span>
                  Send Transaction
                </button>
              </form>

              <div className="send-flow-visual">
                <div className="flow-step">
                  <span className="flow-icon">👤</span>
                  <span>You</span>
                </div>
                <div className="flow-arrow">
                  <span>→</span>
                  <span className="flow-label">Transaction</span>
                </div>
                <div className="flow-step">
                  <span className="flow-icon">📦</span>
                  <span>Pending</span>
                </div>
                <div className="flow-arrow">
                  <span>→</span>
                  <span className="flow-label">Mining</span>
                </div>
                <div className="flow-step">
                  <span className="flow-icon">✅</span>
                  <span>Confirmed</span>
                </div>
              </div>
            </div>

            {pending.length > 0 && (
              <div className="section">
                <h2 className="section-title">
                  Pending Transactions ({pending.length})
                  <span className="pending-hint">⏳ Waiting to be mined</span>
                </h2>
                <div className="pending-list">
                  {pending.map((tx, i) => (
                    <div key={tx.id || i} className="pending-item pulse-border">
                      <span className="pending-icon">⏳</span>
                      <span className="pending-amount">₿{tx.amount}</span>
                      <span className="pending-arrow">→</span>
                      <span className="pending-addr">{truncateHash(tx.toAddress)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mine Tab */}
        {activeTab === 'mine' && (
          <div className="tab-content fade-in">
            <div className="page-header">
              <h1>Mine Blocks</h1>
              <p>Process pending transactions and earn rewards</p>
            </div>

            <EducationCard icon="⛏️" title="What is Mining?" type="highlight">
              Mining is the process of <strong>validating transactions</strong> and adding them to the blockchain. 
              Miners compete to solve a mathematical puzzle (finding a valid hash). The first to solve it gets to 
              add the next block and earns a <strong>reward</strong>. This is called <strong>Proof of Work</strong>!
            </EducationCard>

            <div className="mine-card">
              <div className="mine-info">
                <div className="mine-stat">
                  <span className="mine-stat-value">{pending.length}</span>
                  <span className="mine-stat-label">Pending Transactions</span>
                </div>
                <div className="mine-stat">
                  <span className="mine-stat-value">₿{blockchain.miningReward}</span>
                  <span className="mine-stat-label">Mining Reward</span>
                </div>
                <div className="mine-stat">
                  <span className="mine-stat-value">{blockchain.difficulty}</span>
                  <span className="mine-stat-label">Difficulty</span>
                </div>
              </div>

              <div className="mine-visual-demo">
                <div className="nonce-demo">
                  <span className="nonce-label">Finding valid nonce...</span>
                  <div className="nonce-values">
                    {['0', '1', '2', '...', 'n'].map((n, i) => (
                      <span key={i} className="nonce-val">{n}</span>
                    ))}
                  </div>
                  <span className="nonce-explain">Try each until hash starts with {blockchain.difficulty} zeros</span>
                </div>
              </div>

              <button
                className={`btn btn-mine ${isMining ? 'mining' : ''}`}
                onClick={handleMine}
                disabled={isMining || pending.length === 0}
              >
                {isMining ? (
                  <>
                    <span className="spinner-small" />
                    Mining...
                  </>
                ) : (
                  <>
                    <span>⛏️</span>
                    Mine Block
                  </>
                )}
              </button>

              {mineResult && (
                <div className={`alert ${mineResult.success ? 'success' : 'error'}`}>
                  {mineResult.message}
                </div>
              )}
            </div>

            <div className="section">
              <h2 className="section-title">Mining Process Explained</h2>
              <div className="process-steps">
                <div className="process-step">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <h4>📦 Collect Transactions</h4>
                    <p>Gather pending transactions from the mempool into a new block</p>
                  </div>
                </div>
                <div className="process-connector" />
                <div className="process-step">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <h4>🔗 Link to Previous</h4>
                    <p>Include the hash of the previous block to create the chain</p>
                  </div>
                </div>
                <div className="process-connector" />
                <div className="process-step">
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <h4>🎯 Proof of Work</h4>
                    <p>Find a nonce that makes the block's hash start with required zeros</p>
                  </div>
                </div>
                <div className="process-connector" />
                <div className="process-step">
                  <div className="step-number">4</div>
                  <div className="step-content">
                    <h4>💰 Get Reward</h4>
                    <p>Receive newly minted coins for successfully mining the block</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Explorer Tab */}
        {activeTab === 'explorer' && (
          <div className="tab-content fade-in">
            <div className="page-header">
              <h1>Blockchain Explorer</h1>
              <p>View all blocks in the chain</p>
            </div>

            <EducationCard icon="🔍" title="What is a Blockchain Explorer?" type="info">
              An explorer lets you view all transactions and blocks on the blockchain. 
              Every block contains: a <strong>hash</strong> (unique fingerprint), the <strong>previous hash</strong> (creating the chain), 
              a <strong>nonce</strong> (the solved puzzle number), and <strong>transactions</strong>.
            </EducationCard>

            <div className="explorer-stats">
              <div className="explorer-stat">
                <span className="explorer-stat-icon">📦</span>
                <span className="explorer-stat-value">{stats.blocks}</span>
                <span className="explorer-stat-label">Total Blocks</span>
              </div>
              <div className="explorer-stat">
                <span className="explorer-stat-icon">💸</span>
                <span className="explorer-stat-value">{stats.transactions}</span>
                <span className="explorer-stat-label">Total Transactions</span>
              </div>
              <div className="explorer-stat clickable" onClick={handleValidateChain}>
                <span className="explorer-stat-icon">{stats.isValid ? '✅' : '❌'}</span>
                <span className="explorer-stat-value">{stats.isValid ? 'Valid' : 'Invalid'}</span>
                <span className="explorer-stat-label">Chain Status</span>
                <span className="click-hint">Click to animate</span>
              </div>
            </div>

            <div className="chain-visual">
              <h3>Chain Structure</h3>
              <div className="chain-diagram">
                {chain.slice(-4).map((block, i, arr) => (
                  <div key={block.index} className="chain-block-mini">
                    <div className="mini-block">
                      <span className="mini-index">#{block.index}</span>
                      <span className="mini-hash">{block.hash.slice(0, 8)}...</span>
                    </div>
                    {i < arr.length - 1 && (
                      <div className="chain-arrow">
                        <span className="arrow-line">→</span>
                        <span className="arrow-label">prev hash</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="blocks-list">
              {[...chain].reverse().map((block, i) => (
                <BlockCard key={block.index} block={block} isGenesis={block.index === 0} />
              ))}
            </div>
          </div>
        )}

        {/* Learn Tab */}
        {activeTab === 'learn' && (
          <div className="tab-content fade-in">
            <div className="page-header">
              <h1>Learn Blockchain</h1>
              <p>Understand how cryptocurrency works</p>
            </div>

            <div className="learn-grid">
              <div className="learn-card">
                <div className="learn-card-header">
                  <span className="learn-icon">💰</span>
                  <h3>What is a Wallet?</h3>
                </div>
                <div className="learn-card-body">
                  <p>A cryptocurrency wallet is software that stores your <strong>private keys</strong> - the secret passwords that prove you own your coins.</p>
                  <div className="learn-diagram">
                    <div className="diagram-item">
                      <span>🔐</span>
                      <span>Private Key</span>
                      <small>Keep secret!</small>
                    </div>
                    <span className="diagram-arrow">→</span>
                    <div className="diagram-item">
                      <span>📮</span>
                      <span>Public Address</span>
                      <small>Share to receive</small>
                    </div>
                  </div>
                  <p className="learn-note">Your wallet doesn't store coins - it stores keys to access coins on the blockchain!</p>
                </div>
              </div>

              <div className="learn-card">
                <div className="learn-card-header">
                  <span className="learn-icon">📤</span>
                  <h3>How Transactions Work</h3>
                </div>
                <div className="learn-card-body">
                  <p>When you send Bitcoin, you create a <strong>signed message</strong> that transfers ownership:</p>
                  <div className="learn-steps">
                    <div className="learn-step">
                      <span className="step-num">1</span>
                      <span>Create transaction with amount & recipient</span>
                    </div>
                    <div className="learn-step">
                      <span className="step-num">2</span>
                      <span>Sign with your private key</span>
                    </div>
                    <div className="learn-step">
                      <span className="step-num">3</span>
                      <span>Broadcast to the network</span>
                    </div>
                    <div className="learn-step">
                      <span className="step-num">4</span>
                      <span>Wait for mining confirmation</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="learn-card">
                <div className="learn-card-header">
                  <span className="learn-icon">⛏️</span>
                  <h3>What is Mining?</h3>
                </div>
                <div className="learn-card-body">
                  <p>Mining is a <strong>competition</strong> to add the next block to the blockchain:</p>
                  <div className="mining-diagram">
                    <div className="mining-challenge">
                      <span className="challenge-title">The Challenge:</span>
                      <span className="challenge-text">Find a number (nonce) that makes the block's hash start with zeros</span>
                    </div>
                    <div className="hash-example">
                      <span className="hash-bad">❌ 8f3a2b... (invalid)</span>
                      <span className="hash-good">✅ 00003f... (valid!)</span>
                    </div>
                  </div>
                  <p className="learn-note">More zeros required = harder puzzle = more secure</p>
                </div>
              </div>

              <div className="learn-card">
                <div className="learn-card-header">
                  <span className="learn-icon">🔗</span>
                  <h3>Chain Validation</h3>
                </div>
                <div className="learn-card-body">
                  <p>The blockchain is <strong>tamper-proof</strong> because each block references the previous one:</p>
                  <div className="validation-diagram">
                    <div className="val-block">
                      <span>Block 1</span>
                      <span className="val-hash">hash: abc...</span>
                    </div>
                    <span className="val-arrow">→</span>
                    <div className="val-block">
                      <span>Block 2</span>
                      <span className="val-prev">prev: abc...</span>
                    </div>
                    <span className="val-arrow">→</span>
                    <div className="val-block">
                      <span>Block 3</span>
                      <span className="val-prev">prev: def...</span>
                    </div>
                  </div>
                  <p className="learn-highlight">If someone changes Block 1, its hash changes, breaking the link to Block 2!</p>
                  <button className="btn btn-secondary" onClick={handleValidateChain}>
                    🔍 Watch Validation Animation
                  </button>
                </div>
              </div>

              <div className="learn-card full-width">
                <div className="learn-card-header">
                  <span className="learn-icon">✅</span>
                  <h3>Why is the Chain Valid?</h3>
                </div>
                <div className="learn-card-body">
                  <p>A valid blockchain must pass these checks:</p>
                  <div className="validity-checks">
                    <div className="validity-check">
                      <span className="check-icon">🔢</span>
                      <div>
                        <strong>Hash Integrity</strong>
                        <p>Each block's hash must match its actual contents</p>
                      </div>
                    </div>
                    <div className="validity-check">
                      <span className="check-icon">🔗</span>
                      <div>
                        <strong>Chain Links</strong>
                        <p>Each block's "previousHash" must match the prior block's hash</p>
                      </div>
                    </div>
                    <div className="validity-check">
                      <span className="check-icon">⛏️</span>
                      <div>
                        <strong>Proof of Work</strong>
                        <p>Each hash must meet the difficulty requirement (start with zeros)</p>
                      </div>
                    </div>
                  </div>
                  <div className="tamper-demo">
                    <span className="tamper-title">🚫 If someone tries to cheat:</span>
                    <p>Changing any transaction → Changes block hash → Breaks chain links → Everyone rejects the fake chain</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
