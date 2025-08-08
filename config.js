import { createPublicClient, http, createWalletClient, custom } from "viem";
import { createBundlerClient } from "viem/account-abstraction";
import { sepolia as chain } from "viem/chains";
import { 
  Implementation, 
  toMetaMaskSmartAccount,
} from "@metamask/delegation-toolkit";

const publicClient = createPublicClient({
  chain,
  transport: http()
});

// Function to get MetaMask account
export const getMetaMaskAccount = async () => {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('MetaMask is not installed');
  }

  const walletClient = createWalletClient({
    chain,
    transport: custom(window.ethereum)
  });

  const [account] = await walletClient.getAddresses();
  return { address: account };
};

// Function to create smart account with MetaMask account
export const createSmartAccount = async () => {
  const account = await getMetaMaskAccount();
  
  return await toMetaMaskSmartAccount({
    client: publicClient,
    implementation: Implementation.Hybrid,
    deployParams: [account.address, [], [], []],
    deploySalt: "0x",
    signatory: { account },
  });
};

export const bundlerClient = createBundlerClient({
  client: publicClient,
  transport: http("https://public.pimlico.io/v2/1/rpc")
});
export { publicClient };
