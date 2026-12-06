# Stellar_Storage: Instawards December Application 🚀📦

**Feedback Integration & Proposal Details for Stellar Instawards (December Session)**

This document compiles the improvements and responses based on the feedback received from the **Tellus Cooperative Foundation / Stellar Chile Chapter** team regarding our November submission.

---

## 📬 Feedback Received (November Session)

> *"The idea behind StellarVault—paying to decrypt a file—struck us as interesting. However, it was not selected for the November Instawards as it lacked the necessary foundation for a 30-day sprint. The following improvements are recommended:*
> 1. *Pre-existing code: Uploading what you already have is the first step.*
> 2. *Core design: You need to resolve who holds the key and how it is released securely once payment is received.*
> 3. *Realistic scope: A contract with registry and atomic split, a crypto CLI, and a P2P daemon in 66 hours is too much. Better to focus on one solid component.*
> 4. *Similar projects: Mention Lit Protocol, Storj, or Arweave and explain your differentiators.*
> 5. *Chapter: Add links to your participation in Stellar Chile."*

---

## 🛠️ Responses & Architectural Resolution

### 1. Pre-existing Code & Repository Base
The repository now includes functional modules (available in our commit history):
- **Backend Node & API:** (`backend/server.js`, `backend/stellarService.js`) handles payment validation and metadata management.
- **Frontend Marketplace:** (`frontend/src/pages/Marketplace.jsx`) P2P upload interface and user-facing assets.
- **Soroban Contracts:** (`contracts/`) Helper services and contracts for asset registration (`frontend/src/services/sorobanService.js`).

### 2. Core Design: Key Management and Secure Atomic Release
* **How it works:** 
  1. **Upload:** When a creator uploads a file, the node generates a local symmetric encryption `secretKey` and stores its cryptographic hash (`fileHash`) on-chain.
  2. **Request:** The buyer requests access by submitting an XLM payment transaction via the Stellar network (Soroban/L1).
  3. **Verification:** The node verifies the transaction on-chain via Horizon (`/api/get-key/:txHash`).
  4. **Atomic Release:** Upon successful payment verification, the node atomically releases the decryption `secretKey` to the authenticated buyer, enabling local client-side decryption.

### 3. Realistic Scope for the 30-Day Sprint
Instead of attempting to build an entire decentralized storage grid from scratch, our December sprint is laser-focused on:
* **The "Soroban Access & Key Release Engine":** A single, robust, production-grade component managing asset registration, on-chain payment verification, and secure, atomic key disclosure.

### 4. Comparative Analysis: Stellar_Storage vs. Peers
| Feature / Protocol | Stellar_Storage | Lit Protocol | Storj | Arweave | Filecoin (Saturn/Fetcher) |
|--------------------|-----------------|--------------|-------|---------|---------------------------|
| **Settlement & Gas** | Native XLM (Stellar L1) | Multi-chain / Custom nodes | Utility token / Credit cards | AR token | FIL (Filecoin network) |
| **Key Management** | Node-backed atomic release via Stellar payment proof | Threshold cryptography (TSS) / PKPs | Centralized or decentralized gateway nodes | Permanent storage without decryption gating | Open / IPFS-based (requires external layers) |
| **Target Audience** | Creators & P2P sharers seeking direct XLM monetization on Stellar | Web3 developers needing cross-chain access control | Enterprise cloud storage replacement | Permanent archival data | Large scale data & archival |
| **Key Differentiator** | Direct Stellar integration, zero intermediary tokens, automated XLM escrow/donations. | Heavy threshold cryptography infrastructure | Traditional cloud-like S3 interface | Permanent storage (higher cost) | Massive scale, protocol-level complexity |

### 5. Stellar Chile Chapter Participation & Community Links
- [Speaker](https://luma.com/0fk7rtpj)
- [Stellar Barrio](https://x.com/TellusCoop/status/2129221933652680732)
- [Passport Builder Profile](https://demo.stellarpassport.xyz/builder/yerkobits)

---

## 🚀 December Sprint Deliverables

1. **Engine:** `access_registry` contract and backend verification endpoints (`/api/marketplace`, `/api/upload`, `/api/get-key/:txHash`).
2. **UI/UX:** A fully functional Marketplace interface integrated with Varial Wallet.
3. **Security (TRL-4):** Security hardening of the payment-to-key communication channel, integrity checks for data, and comprehensive technical documentation for third-party developers.
