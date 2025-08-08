import React, { useState } from 'react'
import { sendUserOperation } from '../example.js'
import { sendUserOperationWithDelegation } from '../delegated-example.js'

function App() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [account, setAccount] = useState(null)

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setResult({
        success: false,
        error: 'MetaMask is not installed. Please install MetaMask to continue.'
      })
      return
    }

    try {
      setIsLoading(true)
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      })
      
      if (accounts.length > 0) {
        setIsConnected(true)
        setAccount(accounts[0])
        setResult(null)
      }
    } catch (error) {
      setResult({
        success: false,
        error: 'Failed to connect wallet: ' + error.message
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendUserOperation = async () => {
    if (!isConnected) {
      setResult({
        success: false,
        error: 'Please connect your wallet first'
      })
      return
    }

    setIsLoading(true)
    setResult(null)
    
    try {
      console.log('Starting user operation...')
      const operationResult = await sendUserOperationWithDelegation()
      setResult(operationResult)
    } catch (error) {
      console.error('Failed to send user operation:', error)
      setResult({
        success: false,
        error: error.message
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container">
      <h1>MetaMask Account Abstraction Test</h1>
      
      <div className="card">
        <h2>Wallet Connection</h2>
        {!isConnected ? (
          <div>
            <p>Connect your MetaMask wallet to get started.</p>
            <button 
              onClick={connectWallet}
              disabled={isLoading}
            >
              {isLoading ? 'Connecting...' : 'Connect MetaMask'}
            </button>
          </div>
        ) : (
          <div>
            <p>✅ Connected: {account}</p>
          </div>
        )}
      </div>

      {isConnected && (
        <div className="card">
          <h2>Send User Operation</h2>
          <p>
            This will create a MetaMask smart account using your connected wallet and send a user operation 
            to transfer 0.00001 ETH to a test address using account abstraction.
          </p>
          
          <button 
            onClick={handleSendUserOperation}
            disabled={isLoading}
          >
            {isLoading ? 'Sending...' : 'Send User Operation'}
          </button>
        </div>
      )}

      {isLoading && (
        <div className="status loading">
          <h3>Sending User Operation...</h3>
          <p>Please wait while we process your transaction. Check the console for detailed logs.</p>
        </div>
      )}

      {result && !isLoading && (
        <div className={`status ${result.success ? 'success' : 'error'}`}>
          {result.success ? (
            <div>
              <h3>✅ User Operation Successful!</h3>
              <p><strong>Smart Account Address:</strong> {result.smartAccountAddress}</p>
              <p><strong>User Operation Hash:</strong> {result.userOperationHash}</p>
              <p><strong>Transaction Hash:</strong> {result.transactionHash}</p>
              <p>
                <a 
                  href={`https://sepolia.etherscan.io/tx/${result.transactionHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on Etherscan
                </a>
              </p>
            </div>
          ) : (
            <div>
              <h3>❌ User Operation Failed</h3>
              <p><strong>Error:</strong> {result.error}</p>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <h3>How it works</h3>
        <ul style={{ textAlign: 'left' }}>
          <li>Connects to your MetaMask wallet</li>
          <li>Creates a MetaMask smart account using your wallet address as the owner</li>
          <li>Uses Pimlico bundler for user operation submission</li>
          <li>Automatically deploys the smart account if it hasn't been deployed yet</li>
          <li>Sends a small amount of ETH (0.00001) to demonstrate the functionality</li>
          <li>Waits for transaction confirmation and displays the result</li>
        </ul>
      </div>
    </div>
  )
}

export default App