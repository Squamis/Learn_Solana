use solana_program::{
    account_info::AccountInfo,
    entrypoint,
    entrypoint::ProgramResult,
    msg,
    pubkey::Pubkey,
};

// entrypoint! is a macro that tells the Solana runtime which function
// to call when your program is invoked on-chain. every Solana program
// needs exactly one. it's like main() but for on-chain programs.
//
// the function it points to must always have this exact signature —
// all three parameters are required, you cannot omit any of them:
//   fn(program_id, accounts, instruction_data) -> ProgramResult
//
// - program_id: the public key of THIS program (your deployed program's address)
// - accounts: array of all accounts passed into the transaction.
//   Solana requires you to declare every account upfront — the runtime
//   won't let you touch an account you didn't list here.
// - instruction_data: raw bytes the caller sends as input. you parse
//   these yourself to figure out what the caller wants to do.
// - ProgramResult: returns Ok(()) on success or a ProgramError on failure.
entrypoint!(process_instruction);

fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8],
) -> ProgramResult {
    msg!("Program invoked: {}", program_id);
    msg!("Number of accounts: {}", accounts.len());
    msg!("Instruction data length: {}", instruction_data.len());
    Ok(())
}

// --- Build & Deploy ---
// Solana programs compile to BPF bytecode, not normal binaries.
// Use this instead of cargo build:
//   cargo build-bpf
//
// The compiled program will be at:
//   target/deploy/learn_solana.so
//
// To deploy to the network (make sure solana config points to the right cluster):
//   solana program deploy target/deploy/learn_solana.so
//
// To check which network you're on:
//   solana config get
//
// To switch networks:
//   solana config set --url https://api.mainnet-beta.solana.com
//   solana config set --url https://api.devnet.solana.com
