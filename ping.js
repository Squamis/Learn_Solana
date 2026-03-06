const {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
} = require("@solana/web3.js");

// Connect to devnet (free test network — no real SOL needed)
// Mainnet would be: https://api.mainnet-beta.solana.com
const connection = new Connection("https://api.devnet.solana.com", "confirmed");

async function main() {
  // --- 1. Create two accounts (keypairs) ---
  // A keypair = a wallet. The public key is the address, the secret key signs transactions.
  const sender = Keypair.generate();
  const receiver = Keypair.generate();

  console.log("Sender address:", sender.publicKey.toBase58());
  console.log("Receiver address:", receiver.publicKey.toBase58());

  // --- 2. Airdrop SOL to the sender ---
  // On devnet you can request free SOL for testing.
  // This is like a faucet — it doesn't exist on mainnet.
  console.log("\nRequesting airdrop of 1 SOL to sender...");
  const airdropSignature = await connection.requestAirdrop(
    sender.publicKey,
    1 * LAMPORTS_PER_SOL // 1 SOL = 1,000,000,000 lamports (like satoshis to bitcoin)
  );

  // Wait for the airdrop to be confirmed on-chain
  await connection.confirmTransaction(airdropSignature);
  console.log("Airdrop confirmed!");

  // Check the balance
  const balance = await connection.getBalance(sender.publicKey);
  console.log("Sender balance:", balance / LAMPORTS_PER_SOL, "SOL");

  // --- 3. Send a basic transaction ---
  // Transfer 0.1 SOL from sender to receiver using the SystemProgram.
  // SystemProgram is a built-in Solana program that handles basic operations
  // like transferring SOL and creating accounts.
  const transaction = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: sender.publicKey,
      toPubkey: receiver.publicKey,
      lamports: 0.1 * LAMPORTS_PER_SOL, // sending 0.1 SOL
    })
  );

  // Sign and send the transaction
  // sendAndConfirmTransaction handles: signing with the sender's keypair,
  // submitting to the network, and waiting for confirmation.
  console.log("\nSending 0.1 SOL from sender to receiver...");
  const txSignature = await sendAndConfirmTransaction(connection, transaction, [
    sender, // the sender must sign because SOL is leaving their account
  ]);

  console.log("Transaction confirmed!");
  console.log("Transaction signature:", txSignature);
  console.log(
    "View on explorer: https://explorer.solana.com/tx/" +
      txSignature +
      "?cluster=devnet"
  );

  // --- 4. Check final balances ---
  const senderBalance = await connection.getBalance(sender.publicKey);
  const receiverBalance = await connection.getBalance(receiver.publicKey);
  console.log("\n--- Final Balances ---");
  console.log("Sender:", senderBalance / LAMPORTS_PER_SOL, "SOL");
  console.log("Receiver:", receiverBalance / LAMPORTS_PER_SOL, "SOL");
  // Note: sender will have less than 0.9 SOL because of the transaction fee
  // (~0.000005 SOL per transaction, paid by the signer)
}

main().catch(console.error);
