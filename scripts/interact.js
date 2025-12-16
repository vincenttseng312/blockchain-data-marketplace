const hre = require("hardhat");
const fs = require("fs");

async function main() {
  const data = JSON.parse(fs.readFileSync("deployedAddress.json", "utf8"));
  const contractAddress = data.address;

  const HelloWorld = await hre.ethers.getContractFactory("HelloWorld");
  const helloWorld = HelloWorld.attach(contractAddress);

  console.log("📩 Message from contract:", await helloWorld.greet());

  const tx = await helloWorld.setMessage("Hello from Vincent!");
  await tx.wait();

  console.log("✅ Updated message:", await helloWorld.greet());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
