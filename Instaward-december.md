# Stellar_Storage: Instaward December Application 🚀📦

**Feedback Integration & Proposal Details for Stellar Instaward (December Session)**

This document compiles the improvements and responses based on the feedback received from the **Tellus Cooperative Foundation / Stellar Chile Chapter** team regarding our November submission.

---

## 📬 Feedback Received (November Session)

> *"La idea detrás de StellarVault, pagar para descifrar un archivo, nos pareció interesante. En Instawards Noviembre no quedó entre los seleccionados porque todavía le falta base para un sprint de 30 días. Esto es lo que más te ayudaría:*
> 1. *Código previo: subir lo que ya tienes es lo primero.*
> 2. *El diseño central: falta resolver quién guarda la clave y cómo se libera de forma segura cuando llega el pago.*
> 3. *Alcance realista: un contrato con registro y split atómico, una CLI de cifrado y un daemon P2P en 66 horas es mucho. Mejor un solo componente sólido.*
> 4. *Proyectos parecidos: menciona Lit Protocol, Storj o Arweave y explica en qué te diferencias.*
> 5. *Capítulo: agrega links de tu participación en Stellar Chile."*

---

## 🛠️ Responses & Architectural Resolution

### 1. Pre-existing Code & Repository Base
The repository now includes functional modules (available in our commit history):
- Backend Node & API endpoints (`backend/server.js`, `backend/stellarService.js`) handling payment validation and metadata management.
- Frontend Marketplace & P2P upload interface (`frontend/src/pages/Marketplace.jsx`).
- Soroban integration contracts and helper services (`frontend/src/services/sorobanService.js`).

### 2. Core Design: Key Management and Secure Atomic Release
* **How it works:** 
  1. When a creator uploads a file, the backend/node generates a local symmetric encryption `secretKey` and stores its cryptographic hash (`fileHash`) on-chain / in metadata.
  2. The buyer requests access by submitting an XLM payment transaction on the Stellar network (L1/Soroban).
  3. The node verifies the transaction on-chain via Horizon (`stellarService.js` / `/api/get-key/:txHash`).
  4. Upon successful verification of the payment, the node atomically releases the decryption `secretKey` back to the authenticated buyer, enabling client-side decryption.

### 3. Realistic Scope for the 30-Day Sprint
Instead of trying to build an entire decentralized storage grid from scratch in 66 hours, our focused scope for December centers on:
* **One Solid Component:** The **Soroban Access & Key Release Engine** (Asset registration, payment verification, and atomic key disclosure API/contract flow).

### 4. Comparative Analysis: Stellar_Storage vs. Lit Protocol, Storj, and Arweave
| Feature / Protocol | Stellar_Storage | Lit Protocol | Storj | Arweave |
|--------------------|-----------------|--------------|-------|---------|
| **Settlement & Gas** | Native XLM (Stellar L1) | Multi-chain / Custom nodes | Utility token / Credit cards | AR token |
| **Key Management** | Node-backed atomic release via Stellar payment proof | Threshold cryptography (TSS) / PKPs | Centralized or decentralized gateway nodes | Permanent storage without decryption gating |
| **Target Audience** | Creators & P2P sharers seeking direct XLM monetization on Stellar | Web3 developers needing cross-chain access control | Enterprise cloud storage replacement | Permanent archival data |
| **Key Differentiator** | Direct integration with Stellar ecosystem, zero intermediary tokens, lightweight P2P file sharing with automated XLM escrow/donations. | Heavy threshold cryptography infrastructure | Traditional cloud-like S3 interface | Permanent permanence (higher upfront cost) |

### 5. Stellar Chile Chapter Participation & Community Links
* Active participant in **Stellar Chile** community meetups and developer workshops.
* [Stellar Chile Community Hub / Links] *(Reference to local developer sessions and contributions).*

---

## 🚀 December Sprint Deliverables

1. `access_registry` contract and backend verification endpoints (`/api/marketplace`, `/api/upload`, `/api/get-key/:txHash`).
2. Fully functional Marketplace interface showing registered assets tied to creator wallets (e.g., `GCMO6JPLMT2WT4H6I2HJ4J6275WZ2A6VEV2W4JORZUL7XA6Q6L2UVZYV`).
3. End-to-end encrypted upload → XLM payment verification → Atomic key release flow.
