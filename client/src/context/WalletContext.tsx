import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { type WalletState, connectWallet as web3Connect, disconnectWallet as web3Disconnect } from "@/lib/web3";

interface WalletContextType {
  wallet: WalletState;
  isConnecting: boolean;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  clearError: () => void;
}

const defaultWalletState: WalletState = {
  isConnected: false,
  address: null,
  balance: null,
  chainId: null,
  chainName: null,
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<WalletState>(defaultWalletState);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    
    try {
      const walletState = await web3Connect();
      setWallet(walletState);
      localStorage.setItem("walletConnected", "true");
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet");
      setWallet(defaultWalletState);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    web3Disconnect();
    setWallet(defaultWalletState);
    localStorage.removeItem("walletConnected");
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Auto-reconnect if previously connected
  useEffect(() => {
    const wasConnected = localStorage.getItem("walletConnected");
    if (wasConnected === "true") {
      connect();
    }
  }, [connect]);

  // Listen for account/chain changes
  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      const ethereum = (window as any).ethereum;

      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnect();
        } else if (wallet.isConnected) {
          connect();
        }
      };

      const handleChainChanged = () => {
        if (wallet.isConnected) {
          connect();
        }
      };

      ethereum.on("accountsChanged", handleAccountsChanged);
      ethereum.on("chainChanged", handleChainChanged);

      return () => {
        ethereum.removeListener("accountsChanged", handleAccountsChanged);
        ethereum.removeListener("chainChanged", handleChainChanged);
      };
    }
  }, [wallet.isConnected, connect, disconnect]);

  return (
    <WalletContext.Provider value={{ wallet, isConnecting, error, connect, disconnect, clearError }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}
