import { parseEther } from "viem";
import { bundlerClient, createSmartAccount } from "./config.js";

export async function sendUserOperation() {
  try {
    console.log("Creating smart account with MetaMask...");
    const smartAccount = await createSmartAccount();
    console.log("Smart account created:", smartAccount.address);
    
    console.log("Sending user operation...");
    
    const userOperationHash = await bundlerClient.sendUserOperation({
      account: smartAccount,
      calls: [
        {
          to: "0x1234567890123456789012345678901234567890",
          value: parseEther("0.00001")
        }
      ]
    });
    
    const userOperationHash2 = await bundlerClient.sendUserOperation({
      account: smartAccount,
      calls: [
        {
          to: "0x1234567890123456789012345678901234567890",
          value: parseEther("0.00001")
        }
      ]
    });

    console.log("User operation sent with hash:", userOperationHash);

    console.log("Waiting for transaction receipt...");
    const { receipt } = await bundlerClient.waitForUserOperationReceipt({
      hash: userOperationHash
    });

    console.log("Transaction confirmed! Hash:", receipt.transactionHash);
    const { receipt2 } = await bundlerClient.waitForUserOperationReceipt({
      hash: userOperationHash2
    });

    console.log("Transaction confirmed! Hash:", receipt2.transactionHash);
    return {
      success: true,
      userOperationHash,
      transactionHash: receipt.transactionHash,
      smartAccountAddress: smartAccount.address
    };
  } catch (error) {
    console.error("Error sending user operation:", error);
    return {
      success: false,
      error: error.message
    };
  }
}