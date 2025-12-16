const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("開始部署 DataMarketplace...");

  const DataMarketplace = await hre.ethers.getContractFactory("DataMarketplace");
  const marketplace = await DataMarketplace.deploy();
  
  await marketplace.waitForDeployment();
  
  const address = await marketplace.getAddress();
  console.log("✅ DataMarketplace 部署成功！");
  console.log("📍 合約地址:", address);
  
  // 儲存合約地址到 JSON 文件
  fs.writeFileSync(
    "deployedAddress.json",
    JSON.stringify({ 
      contract: "DataMarketplace",
      network: "sepolia",
      address: address 
    }, null, 2)
  );
  
  console.log("✅ 合約地址已儲存到 deployedAddress.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});