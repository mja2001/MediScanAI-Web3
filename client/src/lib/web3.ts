import { ethers } from "ethers";

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  balance: string | null;
  chainId: number | null;
  chainName: string | null;
}

export const SUPPORTED_CHAINS: Record<number, { name: string; symbol: string; rpcUrl: string }> = {
  1: { name: "Ethereum Mainnet", symbol: "ETH", rpcUrl: "https://eth.llamarpc.com" },
  137: { name: "Polygon Mainnet", symbol: "MATIC", rpcUrl: "https://polygon-rpc.com" },
  80001: { name: "Polygon Mumbai", symbol: "MATIC", rpcUrl: "https://rpc-mumbai.maticvigil.com" },
  11155111: { name: "Sepolia Testnet", symbol: "ETH", rpcUrl: "https://rpc.sepolia.org" },
};

export const formatAddress = (address: string): string => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatBalance = (balance: string, decimals: number = 4): string => {
  const num = parseFloat(balance);
  return num.toFixed(decimals);
};

export const getChainName = (chainId: number): string => {
  return SUPPORTED_CHAINS[chainId]?.name || `Chain ${chainId}`;
};

export async function connectWallet(): Promise<WalletState> {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("MetaMask is not installed. Please install MetaMask to continue.");
  }

  const ethereum = (window as any).ethereum;
  
  try {
    const accounts = await ethereum.request({ method: "eth_requestAccounts" });
    const chainIdHex = await ethereum.request({ method: "eth_chainId" });
    const chainId = parseInt(chainIdHex, 16);
    
    const provider = new ethers.BrowserProvider(ethereum);
    const balance = await provider.getBalance(accounts[0]);
    const balanceInEth = ethers.formatEther(balance);
    
    return {
      isConnected: true,
      address: accounts[0],
      balance: balanceInEth,
      chainId,
      chainName: getChainName(chainId),
    };
  } catch (error: any) {
    if (error.code === 4001) {
      throw new Error("Connection rejected. Please approve the connection in MetaMask.");
    }
    throw error;
  }
}

export async function disconnectWallet(): Promise<void> {
  // MetaMask doesn't have a disconnect method, so we just clear local state
  return;
}

export async function signMessage(message: string): Promise<string> {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("MetaMask is not installed");
  }

  const ethereum = (window as any).ethereum;
  const provider = new ethers.BrowserProvider(ethereum);
  const signer = await provider.getSigner();
  
  return signer.signMessage(message);
}

export async function switchChain(chainId: number): Promise<void> {
  if (typeof window === "undefined" || !(window as any).ethereum) {
    throw new Error("MetaMask is not installed");
  }

  const ethereum = (window as any).ethereum;
  const chainIdHex = `0x${chainId.toString(16)}`;

  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: chainIdHex }],
    });
  } catch (error: any) {
    if (error.code === 4902) {
      // Chain not added, try to add it
      const chain = SUPPORTED_CHAINS[chainId];
      if (chain) {
        await ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: chainIdHex,
            chainName: chain.name,
            nativeCurrency: { name: chain.symbol, symbol: chain.symbol, decimals: 18 },
            rpcUrls: [chain.rpcUrl],
          }],
        });
      }
    } else {
      throw error;
    }
  }
}

// Simulate IPFS upload (in production, use Pinata, Infura, or web3.storage)
export async function uploadToIPFS(file: File): Promise<string> {
  // Simulate IPFS upload with a fake CID
  return new Promise((resolve) => {
    setTimeout(() => {
      const randomCid = `Qm${Array.from({ length: 44 }, () => 
        "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"[Math.floor(Math.random() * 58)]
      ).join("")}`;
      resolve(randomCid);
    }, 1500);
  });
}

// Simulate blockchain transaction
export async function recordOnBlockchain(data: { type: string; hash: string }): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const txHash = `0x${Array.from({ length: 64 }, () => 
        "0123456789abcdef"[Math.floor(Math.random() * 16)]
      ).join("")}`;
      resolve(txHash);
    }, 2000);
  });
}

// Generate mock AI analysis
export function generateMockAnalysis(scanType: string): {
  diagnosis: string;
  confidence: number;
  findings: any[];
} {
  const diagnoses: Record<string, { options: string[]; findings: string[] }> = {
    "chest-xray": {
      options: ["No abnormalities detected", "Mild opacity in lower left lobe", "Clear lungs, no infiltrates"],
      findings: ["Lung fields clear", "Heart size normal", "No pleural effusion", "Costophrenic angles sharp"],
    },
    "skin-lesion": {
      options: ["Benign nevus - no intervention needed", "Seborrheic keratosis", "Recommend follow-up in 6 months"],
      findings: ["Symmetric borders", "Uniform coloration", "Diameter < 6mm", "No significant changes"],
    },
    "retinal-scan": {
      options: ["No diabetic retinopathy detected", "Mild non-proliferative changes", "Healthy retinal vasculature"],
      findings: ["Macula appears healthy", "No hemorrhages detected", "Optic disc normal", "Blood vessels intact"],
    },
    "ct-scan": {
      options: ["No significant findings", "Normal brain parenchyma", "No mass lesions identified"],
      findings: ["Ventricles normal size", "No midline shift", "Gray-white differentiation preserved", "No acute hemorrhage"],
    },
    "mri": {
      options: ["No abnormalities detected", "Normal signal intensity", "No evidence of pathology"],
      findings: ["Brain structures normal", "No mass effect", "Cerebral vessels patent", "No restricted diffusion"],
    },
  };

  const category = diagnoses[scanType] || diagnoses["chest-xray"];
  const randomDiagnosis = category.options[Math.floor(Math.random() * category.options.length)];
  const confidence = 88 + Math.random() * 10; // 88-98%

  return {
    diagnosis: randomDiagnosis,
    confidence: parseFloat(confidence.toFixed(1)),
    findings: category.findings.map((f, i) => ({
      id: i + 1,
      description: f,
      severity: "normal",
      confidence: 85 + Math.random() * 14,
    })),
  };
}
