const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("🚀 開始部署 DataMarketplaceDilithium...\n");

  const DataMarketplaceDilithium = await hre.ethers.getContractFactory("DataMarketplaceDilithium");
  const marketplace = await DataMarketplaceDilithium.deploy();
  
  await marketplace.waitForDeployment();
  
  const address = await marketplace.getAddress();
  
  console.log("✅ DataMarketplaceDilithium 部署成功！");
  console.log("📍 合約地址:", address);
  console.log("🔗 Etherscan:", `https://sepolia.etherscan.io/address/${address}`);
  
  // 儲存合約地址
  const deploymentData = {
    contract: "DataMarketplaceDilithium",
    network: "sepolia",
    address: address,
    timestamp: new Date().toISOString()
  };
  
  fs.writeFileSync(
    "deployedAddressDilithium.json",
    JSON.stringify(deploymentData, null, 2)
  );
  
  console.log("\n✅ 合約地址已儲存到 deployedAddressDilithium.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});