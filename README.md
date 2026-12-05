# Stellar_Storage 🛡️📦

**Decentralized and Monetizable Storage Layer on Stellar Network**

Stellar_Storage is an encrypted file storage infrastructure (papers, multimedia, high-value resources) powered by smart contracts in **Soroban (Stellar L1)** and a P2P network of independent nodes. It is specifically designed to guarantee fair compensation to creators and validating nodes, discouraging piracy, Sybil attacks, and malicious spam through direct economic incentives in **XLM**.

---

## 🌟 Key Features

*   **Encryption and Privacy:** Files are stored in the P2P network as encrypted blobs. Each download requires an individual decryption key managed atomically.
*   **XLM-Based Economic Model:** No intermediary utility tokens; all gas, stakes, and donation distributions are executed directly in **XLM**.
*   **Structural Anti-Piracy:** Unauthorized copies cannot integrate into the validated node protocol, so external piracy lacks economic incentives.
*   **Sybil and Spam Resistance:** Integration of mandatory economic *Stakes* for both creators and nodes, combined with traceable identities and on-chain reputation.

---

## 🏗️ System Architecture

The architecture is an optimized hybrid model:
1.  **Consensus and Settlement Layer (Soroban L1):** Smart contracts managing author registries, node identities, *stakes*, and automatic XLM payment distributions.
2.  **P2P Storage Layer (Sidechain):** A network of distributed nodes that store and serve encrypted file blocks.

```
+-------------------------------------------------------------+
|                      User / Buyer                           |
+------------------------------+------------------------------+
                               |
                        Pays in XLM (L1)
                               v
+-------------------------------------------------------------+
|                Soroban Smart Contracts (L1)                 |
|  - Verifies download    - Distributes Minimum Donation (Nodes)|
|  - Validates Authorship - Sends Voluntary Donation (Author) |
+------------------------------+------------------------------+
                               |
              Releases Individual Decryption Key
                               v
+-------------------------------------------------------------+
|                 P2P Storage Node Network                    |
|  - Serves the single encrypted file                         |
|  - Active nodes instantly receive their share of XLM        |
+-------------------------------------------------------------+
```

---

## 💰 Business Model and Donation Flow

When a user requests file download, they execute a unified transaction automatically split by the Smart Contract:

1.  **Mandatory Minimum Donation:** Mathematically distributed among **all nodes actively serving the file** at that exact millisecond. If a node is offline or lacks the file, it receives nothing.
2.  **Voluntary Donation:** Goes entirely to the content creator as recognition for their work.

---

## 🛡️ Mitigation of Bad Practices and Security

### 1. Sybil Attacks (Thousands of fake nodes by a single actor)
*   **Node Stake:** Any node wishing to serve files must lock a deposit in XLM within the smart contract. Creating thousands of fake nodes becomes economically unfeasible.
*   **Proof of Unique Copy (PoUC):** The protocol cryptographically limits and audits the copies stored by each node to prevent artificial saturation of donation shares.

### 2. Spam and Malicious Files
*   **Publication Stake:** The creator must deposit a small stake in XLM to upload a file. If the community reports the file as mass spam, the stake is confiscated.
*   **Node Identity and Slashing:** Nodes are not anonymous; they operate with a verifiable identity on the Stellar network. If a node distributes malware, its identity is penalized, and its *Node Stake* is confiscated (*slashing*).
*   **Deletion Consensus:** If a file is categorized as censurable or malicious, nodes stop serving it in a coordinated manner, making it organically disappear from the network.

### 3. Protection Against Fake Re-uploads
*   The Soroban smart contract stores the cryptographic hash and digital signature of the original creator. It is impossible for a third party to register an existing file as their own.

---

## 📁 Repository Structure

```text
Stellar_Storage/
├── contracts/          # Rust smart contracts for Soroban (L1)
├── node/               # P2P daemon for storage nodes
├── client/             # SDK / CLI for creators and end users
├── docs/               # Technical documentation and protocol specifications
└── scripts/            # Deployment, testing, and diagnostic scripts
```

---

## 🚀 Instaward Application (December Session)

For our application to the **Stellar Instaward - Stellar Chile Chapter** (December session), please check the dedicated application document:
👉 **[Instaward-december.md](./Instaward-december.md)**

---

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.
