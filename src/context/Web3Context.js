import { ethers } from 'ethers';
import { createContext, useContext, useEffect, useState } from 'react';

const Web3Context = createContext(null);

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [walletType, setWalletType] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  // Check if MetaMask is installed
  const isMetaMaskInstalled = () => {
    return typeof window.ethereum !== 'undefined';
  };

  // Check if Phantom is installed
  const isPhantomInstalled = () => {
    return typeof window.solana !== 'undefined' && window.solana.isPhantom;
  };

  // Connect MetaMask
  const connectMetaMask = async () => {
    if (!isMetaMaskInstalled()) {
      alert('Please install MetaMask to use this feature');
      return { success: false, error: 'MetaMask not installed' };
    }

    setIsConnecting(true);

    try {
      // Request accounts first
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      // Check current network and switch to Polygon Amoy if needed
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const polygonAmoyChainId = '0x13882'; // 80002 in hex
      
      if (chainId !== polygonAmoyChainId) {
        try {
          // Try to switch to Polygon Amoy
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: polygonAmoyChainId }],
          });
        } catch (switchError) {
          // If network not added, add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: polygonAmoyChainId,
                chainName: 'Polygon Amoy Testnet',
                nativeCurrency: {
                  name: 'POL',
                  symbol: 'POL',
                  decimals: 18
                },
                rpcUrls: ['https://rpc-amoy.polygon.technology/'],
                blockExplorerUrls: ['https://amoy.polygonscan.com/']
              }]
            });
          } else {
            throw switchError;
          }
        }
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      setProvider(provider);
      setAccount(address);
      setWalletType('metamask');

      setIsConnecting(false);
      return { success: true, address };
    } catch (error) {
      console.error('MetaMask connection error:', error);
      setIsConnecting(false);
      return { success: false, error: error.message };
    }
  };

  // Connect Phantom
  const connectPhantom = async () => {
    if (!isPhantomInstalled()) {
      alert('Please install Phantom Wallet to use this feature');
      return { success: false, error: 'Phantom not installed' };
    }

    setIsConnecting(true);

    try {
      const resp = await window.solana.connect();
      const address = resp.publicKey.toString();

      setAccount(address);
      setWalletType('phantom');
      setProvider(window.solana);

      setIsConnecting(false);
      return { success: true, address };
    } catch (error) {
      console.error('Phantom connection error:', error);
      setIsConnecting(false);
      return { success: false, error: error.message };
    }
  };

  // Disconnect wallet
  const disconnect = async () => {
    if (walletType === 'phantom' && window.solana) {
      await window.solana.disconnect();
    }
    setAccount(null);
    setProvider(null);
    setWalletType(null);
  };

  // Send Ethereum/Polygon payment
  const sendEthPayment = async (toAddress, amount) => {
    if (!provider || walletType !== 'metamask') {
      return { success: false, error: 'MetaMask not connected' };
    }

    try {
      const signer = await provider.getSigner();
      const tx = await signer.sendTransaction({
        to: toAddress,
        value: ethers.parseEther(amount.toString()),
      });

      const receipt = await tx.wait();

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber,
      };
    } catch (error) {
      console.error('ETH payment error:', error);
      return { success: false, error: error.message };
    }
  };

  // Send Solana payment
  const sendSolPayment = async (toAddress, amount) => {
    if (!provider || walletType !== 'phantom') {
      return { success: false, error: 'Phantom not connected' };
    }

    try {
      const { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } =
        await import('@solana/web3.js');

      const connection = new Connection('https://api.devnet.solana.com', 'confirmed');
      const fromPubkey = new PublicKey(account);
      const toPubkey = new PublicKey(toAddress);

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey,
          lamports: amount * LAMPORTS_PER_SOL,
        })
      );

      transaction.feePayer = fromPubkey;
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;

      const signed = await window.solana.signTransaction(transaction);
      const signature = await connection.sendRawTransaction(signed.serialize());
      await connection.confirmTransaction(signature);

      return {
        success: true,
        signature,
      };
    } catch (error) {
      console.error('SOL payment error:', error);
      return { success: false, error: error.message };
    }
  };

  // Listen to account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          disconnect();
        } else {
          setAccount(accounts[0]);
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    if (window.solana) {
      window.solana.on('disconnect', () => {
        disconnect();
      });
    }
  }, []);

  const value = {
    account,
    provider,
    walletType,
    isConnecting,
    isMetaMaskInstalled: isMetaMaskInstalled(),
    isPhantomInstalled: isPhantomInstalled(),
    connectMetaMask,
    connectPhantom,
    disconnect,
    sendEthPayment,
    sendSolPayment,
  };

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
};
