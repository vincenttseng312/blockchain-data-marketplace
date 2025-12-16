# 基於後量子密碼學的區塊鏈資料交易平台

## 📖 專題簡介

本專題探討將後量子密碼學（Post-Quantum Cryptography）整合至以太坊智能合約的可行性，設計並實作一個結合傳統 ECDSA 與 Dilithium 後量子數位簽章的去中心化資料交易平台。

### 🎯 專題目標

- 驗證 Dilithium 在以太坊智能合約的整合可行性
- 實作 ECDSA + Dilithium 雙重驗證機制
- 評估後量子密碼對 Gas 成本的影響
- 提供量子安全的資料交付證明

---

## 🏗️ 系統架構
```
使用者層
    ↓
應用層（Dilithium 工具 + ethers.js）
    ↓
區塊鏈層（以太坊智能合約）
    ↓
儲存層（鏈上雜湊 + IPFS）
```

---

## 📋 專案結構
```
my-contract-demo/
├── contracts/
│   ├── DataMarketplace.sol           # 傳統 ECDSA 版本
│   └── DataMarketplaceDilithium.sol  # 後量子增強版本
│
├── scripts/
│   ├── deploy.js                     # 部署腳本（傳統版本）
│   ├── deploy-dilithium.js           # 部署腳本（Dilithium 版本）
│   ├── interact-dilithium.js         # 完整交易流程演示
│   └── dilithium-test.js             # Dilithium 功能測試
│
├── test/
│   └── DataMarketplace.js            # 單元測試
│
├── hardhat.config.js                 # Hardhat 配置
├── package.json                      # 專案依賴
└── README.md                         # 本文件
```

---

## 🚀 快速開始

### 前置需求

- Node.js 18+
- npm 或 yarn
- MetaMask 錢包
- Sepolia 測試幣

### 安裝步驟

1. **Clone 專案**
```bash
   git clone <repository-url>
   cd my-contract-demo
```

2. **安裝依賴**
```bash
   npm install
```

3. **設定環境變數**
   
   創建 `.env` 文件：
```
   SEPOLIA_PRIVATE_KEY=你的私鑰（不含 0x 前綴）
```

4. **編譯合約**
```bash
   npx hardhat compile
```

5. **執行測試**
```bash
   npx hardhat test
```

---

## 📦 部署

### 部署到 Sepolia 測試網

**部署傳統版本：**
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**部署 Dilithium 版本：**
```bash
npx hardhat run scripts/deploy-dilithium.js --network sepolia
```

### 已部署合約

| 合約 | 網路 | 地址 | Etherscan |
|------|------|------|-----------|
| DataMarketplace | Sepolia | `0x9535e99B25f1C3De1524f87fB3CecD60e2833761` | [查看](https://sepolia.etherscan.io/address/0x9535e99B25f1C3De1524f87fB3CecD60e2833761) |
| DataMarketplaceDilithium | Sepolia | `0x62594489aD24F6e0eFFAcA545b66764C51C15224` | [查看](https://sepolia.etherscan.io/address/0x62594489aD24F6e0eFFAcA545b66764C51C15224) |

---

## 🧪 測試與演示

### 1. 測試 Dilithium 功能
```bash
node scripts/dilithium-test.js
```

**輸出範例：**
```
✅ 公鑰長度: 1952 bytes
✅ 私鑰長度: 4032 bytes
✅ 簽章長度: 3309 bytes
✅ 簽章驗證成功！
```

### 2. 完整交易流程演示
```bash
npx hardhat run scripts/interact-dilithium.js --network sepolia
```

---

## 🔐 核心功能

### DataMarketplace.sol（傳統版本）

- ✅ **listData**：賣家上架資料
- ✅ **buy**：買家購買資料
- ✅ **deliver**：賣家交付資料
- ✅ **sellerWithdraw**：賣家提款
- ✅ **buyerRefund**：買家退款

### DataMarketplaceDilithium.sol（後量子版本）

在傳統版本基礎上增加：

- 🔐 **Dilithium 公鑰雜湊儲存**：上架時儲存公鑰雜湊
- 🔐 **Dilithium 簽章雜湊儲存**：交付時儲存簽章雜湊
- 🔐 **鏈下簽章驗證**：買家可驗證完整 Dilithium 簽章

---

## 📊 技術對比

### ECDSA vs Dilithium

| 特性 | ECDSA | Dilithium (ML-DSA-65) |
|------|-------|----------------------|
| **公鑰大小** | 64 bytes | 1,952 bytes (30.5x) |
| **私鑰大小** | 32 bytes | 4,032 bytes (126x) |
| **簽章大小** | 65 bytes | 3,309 bytes (50.9x) |
| **量子安全** | ❌ 不安全 | ✅ 安全 |
| **安全基礎** | 離散對數問題 | Module-LWE 格問題 |

### Gas 成本分析

| 操作 | DataMarketplace | DataMarketplaceDilithium | 差異 |
|------|----------------|-------------------------|------|
| 部署 | ~1,001,360 gas | ~1,050,000 gas | +5% |
| listData | ~139,482 gas | ~142,000 gas | +2% |
| buy | ~54,399 gas | ~54,500 gas | 幾乎相同 |
| deliver | ~32,009 gas | ~33,500 gas | +5% |

💡 **結論：使用雜湊值方式，Gas 成本增加不到 5%**

---

## 🛡️ 安全機制

1. **重入攻擊防護**：使用 OpenZeppelin ReentrancyGuard
2. **雙重驗證**：ECDSA（帳戶）+ Dilithium（資料）
3. **時間鎖機制**：deadline 保護買賣雙方權益
4. **狀態檢查**：防止重複操作

---

## 🔬 技術棧

- **智能合約**：Solidity ^0.8.28
- **開發框架**：Hardhat
- **測試**：Chai + Hardhat Network Helpers
- **安全庫**：OpenZeppelin Contracts
- **後量子密碼**：@noble/post-quantum (ML-DSA-65)
- **Web3 庫**：ethers.js
- **區塊鏈**：Ethereum Sepolia Testnet

---

## 📚 參考文獻

1. NIST. (2024). "Module-Lattice-Based Digital Signature Standard." *FIPS 204*.
2. Ducas, L., et al. (2018). "CRYSTALS-Dilithium: A Lattice-Based Digital Signature Scheme."
3. Aggarwal, D., et al. (2018). "Quantum attacks on Bitcoin, and how to protect against them."
4. Fernández-Caramés, T. M., & Fraga-Lamas, P. (2020). "Towards Post-Quantum Blockchain."

---

## 📝 授權

本專案為學術研究專題，僅供教育與研究用途。

---

## 🙏 致謝

感謝以下開源專案：
- [Hardhat](https://hardhat.org/)
- [OpenZeppelin](https://openzeppelin.com/)
- [Noble Cryptography](https://github.com/paulmillr/noble-post-quantum)
- [NIST Post-Quantum Cryptography](https://csrc.nist.gov/projects/post-quantum-cryptography)

---

**最後更新：** 2025 年 12 月