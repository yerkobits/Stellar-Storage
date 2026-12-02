import { Horizon } from 'stellar-sdk';

// Asegúrate de usar la URL correcta según tu red (testnet o mainnet)
const server = new Horizon.Server('https://horizon-testnet.stellar.org');
const accountId = 'GD5OKGOLHJVBYIRJAYWRNMJPRS5ZF5YZMBRNQYHVM6EE7WXLF3A6MIGF';

async function checkAccount() {
  try {
    const account = await server.loadAccount(accountId);
    console.log("✅ Conexión exitosa a Horizon.");
    console.log("💰 Saldo actual:", account.balances[0].balance, account.balances[0].asset_code || 'XLM');
  } catch (err) {
    console.error("❌ Error conectando a la cuenta:", err);
  }
}

checkAccount();
