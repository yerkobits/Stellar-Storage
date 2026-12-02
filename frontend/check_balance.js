import * as StellarSdk from '@stellar/stellar-sdk';

const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
const publicKey = 'GD5OKGOLHJVBYIRJAYWRNMJPRS5ZF5YZMBRNQYHVM6EE7WXLF3A6MIGF';

async function checkBalance() {
  try {
    const account = await server.loadAccount(publicKey);
    console.log('--- Saldo de la cuenta ---');
    account.balances.forEach(balance => {
      console.log(`Tipo: ${balance.asset_type === 'native' ? 'XLM (Nativo)' : balance.asset_type}, Saldo: ${balance.balance}`);
    });
  } catch (err) {
    console.error('Error cargando cuenta (¿ya la fondeaste con el Friendbot?):', err.message);
  }
}

checkBalance();
