import * as StellarSdk from '@stellar/stellar-sdk';

// Usamos Horizon Testnet
const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

export const getAccountDetails = async (publicKey) => {
  try {
    const account = await server.loadAccount(publicKey);
    return account;
  } catch (error) {
    console.error('Error loading account:', error);
    throw error;
  }
};
