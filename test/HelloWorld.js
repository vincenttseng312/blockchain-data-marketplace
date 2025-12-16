const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HelloWorld contract", function () {
  it("Should return the initial message", async function () {
    const HelloWorld = await ethers.getContractFactory("HelloWorld");
    const helloWorld = await HelloWorld.deploy("Hello from Vincent!");
    await helloWorld.deployed();

    expect(await helloWorld.greet()).to.equal("Hello from Vincent!");
  });

  it("Should update the message", async function () {
    const HelloWorld = await ethers.getContractFactory("HelloWorld");
    const helloWorld = await HelloWorld.deploy("Hello from Vincent!");
    await helloWorld.deployed();

    await helloWorld.setMessage("New Message");
    expect(await helloWorld.greet()).to.equal("New Message");
  });
});
