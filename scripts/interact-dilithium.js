const hre = require("hardhat");
const fs = require("fs");
const { ml_dsa65 } = require('@noble/post-quantum/ml-dsa');
const { keccak256 } = require('@ethersproject/keccak256');

async function main() {
  console.log("🔐 Dilithium 資料交易完整流程演示\n");
  
  // 讀取合約地址
  const data = JSON.parse(fs.readFileSync("deployedAddressDilithium.json", "utf8"));
  const contractAddress = data.address;
  
  console.log("📍 合約地址:", contractAddress);
  
  // 連接合約
  const DataMarketplaceDilithium = await hre.ethers.getContractFactory("DataMarketplaceDilithium");
  const marketplace = DataMarketplaceDilithium.attach(contractAddress);
  
  // 獲取帳戶
  const [seller] = await hre.ethers.getSigners();
  console.log("👤 賣家地址:", seller.address);
  
  console.log("\n" + "=".repeat(60));
  console.log("步驟 1：賣家生成 Dilithium 密鑰對");
  console.log("=".repeat(60));
  
  // 生成 Dilithium 密鑰對
  const seed = new Uint8Array(32);
  for (let i = 0; i < 32; i++) seed[i] = Math.floor(Math.random() * 256);
  
  const keys = ml_dsa65.keygen(seed);
  const publicKey = keys.publicKey;
  const secretKey = keys.secretKey;
  
  console.log("✅ Dilithium 公鑰長度:", publicKey.length, "bytes");
  console.log("✅ Dilithium 私鑰長度:", secretKey.length, "bytes");
  
  // 計算公鑰雜湊
  const publicKeyHash = keccak256(publicKey);
  console.log("✅ 公鑰雜湊 (bytes32):", publicKeyHash);
  
  console.log("\n" + "=".repeat(60));
  console.log("步驟 2：賣家上架資料");
  console.log("=".repeat(60));
  
  const metadata = "QmDilithiumTestData123";
  const price = hre.ethers.parseEther("0.01");
  const deadline = Math.floor(Date.now() / 1000) + 86400; // +1 day
  
  console.log("📦 資料元數據:", metadata);
  console.log("💰 價格:", hre.ethers.formatEther(price), "ETH");
  console.log("⏰ 截止時間:", new Date(deadline * 1000).toLocaleString());
  
  const tx1 = await marketplace.listData(metadata, price, deadline, publicKeyHash);
  await tx1.wait();
  
  console.log("✅ 資料已上架！交易雜湊:", tx1.hash);
  
  const item = await marketplace.getItem(0);
  console.log("✅ 商品 ID: 0");
  console.log("✅ 公鑰雜湊已儲存:", item.dilithiumPublicKeyHash);
  
  console.log("\n" + "=".repeat(60));
  console.log("步驟 3：賣家用 Dilithium 簽署資料");
  console.log("=".repeat(60));
  
  // 簽署資料
  const deliveryProof = "QmDeliveryProofIPFSHash456";
  const messageBytes = new TextEncoder().encode(deliveryProof);
  const signature = ml_dsa65.sign(secretKey, messageBytes);
  
  console.log("📝 交付證明:", deliveryProof);
  console.log("✅ Dilithium 簽章長度:", signature.length, "bytes");
  
  // 計算簽章雜湊
  const signatureHash = keccak256(signature);
  console.log("✅ 簽章雜湊 (bytes32):", signatureHash);
  
  // 驗證簽章（鏈下）
  const isValid = ml_dsa65.verify(publicKey, messageBytes, signature);
  console.log("✅ 鏈下驗證結果:", isValid ? "有效 ✓" : "無效 ✗");
  
  console.log("\n" + "=".repeat(60));
  console.log("📊 Dilithium vs ECDSA 比較");
  console.log("=".repeat(60));
  
  console.log("\n公鑰大小：");
  console.log("  Dilithium:", publicKey.length, "bytes");
  console.log("  ECDSA:    ", 64, "bytes");
  console.log("  差異:      " + (publicKey.length / 64).toFixed(1) + "x");
  
  console.log("\n簽章大小：");
  console.log("  Dilithium:", signature.length, "bytes");
  console.log("  ECDSA:    ", 65, "bytes");
  console.log("  差異:      " + (signature.length / 65).toFixed(1) + "x");
  
  console.log("\n" + "=".repeat(60));
  console.log("✅ 演示完成！");
  console.log("=".repeat(60));
  
  console.log("\n💡 重要發現：");
  console.log("- Dilithium 資料較大，不適合完整存在鏈上");
  console.log("- 使用雜湊值可以大幅降低 Gas 成本");
  console.log("- 買家可以在鏈下驗證完整的 Dilithium 簽章");
  console.log("- 合約只需儲存雜湊值作為證明");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});