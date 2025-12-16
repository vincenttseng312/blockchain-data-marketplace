const { ml_dsa65 } = require('@noble/post-quantum/ml-dsa');

async function main() {
  console.log("🔐 開始測試 Dilithium（ML-DSA-65）...\n");

  // 1. 生成密鑰對
  console.log("步驟 1：生成密鑰對...");
  const seed = new Uint8Array(32); // 使用零種子測試
  for (let i = 0; i < 32; i++) seed[i] = i; // 填充測試數據
  
  const keys = ml_dsa65.keygen(seed);
  const publicKey = keys.publicKey;
  const secretKey = keys.secretKey;
  
  console.log("✅ 公鑰長度:", publicKey.length, "bytes");
  console.log("✅ 私鑰長度:", secretKey.length, "bytes");
  
  // 2. 簽署訊息
  console.log("\n步驟 2：簽署訊息...");
  const message = "QmTestIPFSHash123";
  const messageBytes = new TextEncoder().encode(message);
  const signature = ml_dsa65.sign(secretKey, messageBytes);
  
  console.log("✅ 簽章長度:", signature.length, "bytes");
  
  // 3. 驗證簽章
  console.log("\n步驟 3：驗證簽章...");
  const isValid = ml_dsa65.verify(publicKey, messageBytes, signature);
  
  if (isValid) {
    console.log("✅ 簽章驗證成功！");
  } else {
    console.log("❌ 簽章驗證失敗！");
  }
  
  console.log("\n🎉 Dilithium 測試完成！");
}

main().catch((error) => {
  console.error("❌ 錯誤:", error);
  process.exitCode = 1;
});