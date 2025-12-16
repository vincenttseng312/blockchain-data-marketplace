// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract DataMarketplace is ReentrancyGuard {
    uint256 public nextId;

    struct Item {
        address payable seller;
        string metadata; // e.g. IPFS CID or description
        uint256 price; // in wei
        uint256 deadline; // unix timestamp for delivery/refund
        address payable buyer; // zero if not bought yet
        bool delivered; // seller flagged delivered
        bool withdrawn; // seller already withdrew
    }

    mapping(uint256 => Item) public items;

    event Listed(uint256 indexed id, address indexed seller, uint256 price, uint256 deadline, string metadata);
    event Purchased(uint256 indexed id, address indexed buyer, uint256 price);
    event Delivered(uint256 indexed id, string deliveryProof);
    event SellerWithdrawn(uint256 indexed id, address indexed seller, uint256 amount);
    event BuyerRefunded(uint256 indexed id, address indexed buyer, uint256 amount);

    /// @notice Seller lists data by providing metadata (CID), price and a delivery deadline (unix timestamp)
    function listData(string calldata metadata, uint256 price, uint256 deadline) external {
        require(price > 0, "Price must be > 0");
        require(deadline > block.timestamp, "Deadline must be in the future");

        uint256 id = nextId++;
        items[id] = Item({
            seller: payable(msg.sender),
            metadata: metadata,
            price: price,
            deadline: deadline,
            buyer: payable(address(0)),
            delivered: false,
            withdrawn: false
        });

        emit Listed(id, msg.sender, price, deadline, metadata);
    }

    /// @notice Buyer purchases an item by sending exactly price ETH
    function buy(uint256 id) external payable nonReentrant {
        Item storage it = items[id];
        require(it.seller != address(0), "Item not found");
        require(it.buyer == address(0), "Already sold");
        require(msg.value == it.price, "Incorrect ETH sent");
        require(block.timestamp <= it.deadline, "Past deadline");

        it.buyer = payable(msg.sender);

        emit Purchased(id, msg.sender, msg.value);
    }

    /// @notice Seller delivers the (encrypted) data or reveals delivery proof (e.g. encrypted key or IPFS CID)
    /// deliveryProof should be an off-chain pointer or encrypted key (string), not the raw data.
    function deliver(uint256 id, string calldata deliveryProof) external {
        Item storage it = items[id];
        require(it.seller == msg.sender, "Only seller");
        require(it.buyer != address(0), "No buyer yet");
        require(!it.delivered, "Already delivered");

        it.delivered = true;
        emit Delivered(id, deliveryProof);
    }

    /// @notice Seller withdraws payment after delivery; can be called once seller delivered and deadline passed
    function sellerWithdraw(uint256 id) external nonReentrant {
        Item storage it = items[id];
        require(it.seller == msg.sender, "Only seller");
        require(it.delivered, "Not delivered");
        require(!it.withdrawn, "Already withdrawn");
        require(block.timestamp >= it.deadline, "Cannot withdraw before deadline");

        it.withdrawn = true;
        uint256 amount = it.price;
        (bool ok, ) = it.seller.call{value: amount}("");
        require(ok, "Transfer failed");

        emit SellerWithdrawn(id, it.seller, amount);
    }

    /// @notice Buyer refunds if seller didn't deliver and deadline passed
    function buyerRefund(uint256 id) external nonReentrant {
        Item storage it = items[id];
        require(it.buyer == msg.sender, "Only buyer");
        require(!it.delivered, "Already delivered");
        require(block.timestamp >= it.deadline, "Deadline not reached");

        address payable b = it.buyer;
        uint256 amount = it.price;

        // reset buyer to avoid reentrancy/duplicate refunds
        it.buyer = payable(address(0));
        (bool ok, ) = b.call{value: amount}("");
        require(ok, "Refund failed");

        emit BuyerRefunded(id, b, amount);
    }

    /// @notice Getter helper: returns basic info for an item
    function getItem(uint256 id) external view returns (
        address seller,
        string memory metadata,
        uint256 price,
        uint256 deadline,
        address buyer,
        bool delivered,
        bool withdrawn
    ) {
        Item storage it = items[id];
        seller = it.seller;
        metadata = it.metadata;
        price = it.price;
        deadline = it.deadline;
        buyer = it.buyer;
        delivered = it.delivered;
        withdrawn = it.withdrawn;
    }
}
