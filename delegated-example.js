import { http, createWalletClient, zeroAddress } from "viem";
import { sepolia as chain } from "viem/chains";
import { bundlerClient, getMetaMaskAccount, publicClient } from "./config.js";

import {
  Implementation,
  getDeleGatorEnvironment,
  toMetaMaskSmartAccount,
} from "@metamask/delegation-toolkit";


import { privateKeyToAccount } from "viem/accounts";

export const authorize7702DelegationWithPK = async () => {
  const account = privateKeyToAccount(
    "0x1a97f727c3754eecde07ae259e4d27009d4eb73679b5eb18c064fc74aac1b5f9"
  );
  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(),
  });
  const environment = getDeleGatorEnvironment(chain.id);
  const contractAddress =
    environment.implementations.EIP7702StatelessDeleGatorImpl;

  const authorization = await walletClient.signAuthorization({
    account,
    contractAddress,
    executor: "self",
  });
  const hash = await walletClient.sendTransaction({
    authorizationList: [authorization],
    data: "0x",
    to: zeroAddress,
  });
  return hash;
};

export const createDelegatedSmartAccount = async () => {
  const account = await getMetaMaskAccount();

  return await toMetaMaskSmartAccount({
    client: publicClient,
    implementation: Implementation.Stateless7702,
    address: getMetaMaskAccount(),
    signatory: { account },
  });
};

export async function sendUserOperationWithDelegation() {
  try {
    console.log("Signing and sending transaction to authorize 7702 Delegation");
    const hash = await authorize7702DelegationWithPK();
    console.log(`Done: ${hash}`);
    console.log("Creating a delegated smart account with MetaMask...");
    const smartAccount = await createDelegatedSmartAccount();
    console.log("Smart account created:", smartAccount.address);

    console.log("Sending user operation...");

    const userOperationHash = await bundlerClient.sendUserOperation({
      account: smartAccount,
      calls: [
        {
          to: "0x1234567890123456789012345678901234567890",
          value: parseEther("0.00001"),
        },
      ],
    });

    console.log("User operation sent with hash:", userOperationHash);

    console.log("Waiting for transaction receipt...");
    const { receipt } = await bundlerClient.waitForUserOperationReceipt({
      hash: userOperationHash,
    });

    console.log("Transaction confirmed! Hash:", receipt.transactionHash);
    return {
      success: true,
      userOperationHash,
      transactionHash: receipt.transactionHash,
      smartAccountAddress: smartAccount.address,
    };
  } catch (error) {
    console.error("Error sending user operation:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}
