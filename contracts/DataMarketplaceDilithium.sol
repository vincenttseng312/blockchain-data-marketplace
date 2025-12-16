// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract DataMarketplaceDilithium is ReentrancyGuard {
    uint256 public nextId;

    struct Item {
        address payable seller;
        bytes32 dilithiumPublicKeyHash;  // Dilithium 公鑰的雜湊（不存完整公鑰）
        string metadata;
        uint256 price;
        uint256 deadline;
        address payable buyer;
        bytes32 dilithiumSignatureHash;  // Dilithium 簽章的雜湊
        bool delivered;
        bool withdrawn;
    }

    mapping(uint256 => Item) public items;

    event Listed(uint256 indexed id, address indexed seller, uint256 price, uint256 deadline, string metadata, bytes32 publicKeyHash);
    event Purchased(uint256 indexed id, address indexed buyer, uint256 price);
    event Delivered(uint256 indexed id, bytes32 signatureHash);
    event SellerWithdrawn(uint256 indexed id, address indexed seller, uint256 amount);
    event BuyerRefunded(uint256 indexed id, address indexed buyer, uint256 amount);

    /// @notice 賣家上架資料並提供 Dilithium 公鑰雜湊
    function listData(
        string calldata metadata,
        uint256 price,
        uint256 deadline,
        bytes32 dilithiumPublicKeyHash
    ) external {
        require(price > 0, "Price must be > 0");
        require(deadline > block.timestamp, "Deadline must be in the future");
        require(dilithiumPublicKeyHash != bytes32(0), "Invalid public key hash");

        uint256 id = nextId++;
        items[id] = Item({
            seller: payable(msg.sender),
            dilithiumPublicKeyHash: dilithiumPublicKeyHash,
            metadata: metadata,
            price: price,
            deadline: deadline,
            buyer: payable(address(0)),
            dilithiumSignatureHash: bytes32(0),
            delivered: false,
            withdrawn: false
        });

        emit Listed(id, msg.sender, price, deadline, metadata, dilithiumPublicKeyHash);
    }

    /// @notice 買家購買資料
    function buy(uint256 id) external payable nonReentrant {
        Item storage it = items[id];
        require(it.seller != address(0), "Item not found");
        require(it.buyer == address(0), "Already sold");
        require(msg.value == it.price, "Incorrect ETH sent");
        require(block.timestamp <= it.deadline, "Past deadline");

        it.buyer = payable(msg.sender);

        emit Purchased(id, msg.sender, msg.value);
    }

    /// @notice 賣家交付資料並提供 Dilithium 簽章雜湊
    function deliver(uint256 id, bytes32 dilithiumSignatureHash) external {
        Item storage it = items[id];
        require(it.seller == msg.sender, "Only seller");
        require(it.buyer != address(0), "No buyer yet");
        require(!it.delivered, "Already delivered");
        require(dilithiumSignatureHash != bytes32(0), "Invalid signature hash");

        it.delivered = true;
        it.dilithiumSignatureHash = dilithiumSignatureHash;
        
        emit Delivered(id, dilithiumSignatureHash);
    }

    /// @notice 賣家提款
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

    /// @notice 買家退款
    function buyerRefund(uint256 id) external nonReentrant {
        Item storage it = items[id];
        require(it.buyer == msg.sender, "Only buyer");
        require(!it.delivered, "Already delivered");
        require(block.timestamp >= it.deadline, "Deadline not reached");

        address payable b = it.buyer;
        uint256 amount = it.price;

        it.buyer = payable(address(0));
        (bool ok, ) = b.call{value: amount}("");
        require(ok, "Refund failed");

        emit BuyerRefunded(id, b, amount);
    }

    /// @notice 獲取商品資訊
    function getItem(uint256 id) external view returns (
        address seller,
        bytes32 dilithiumPublicKeyHash,
        string memory metadata,
        uint256 price,
        uint256 deadline,
        address buyer,
        bytes32 dilithiumSignatureHash,
        bool delivered,
        bool withdrawn
    ) {
        Item storage it = items[id];
        return (
            it.seller,
            it.dilithiumPublicKeyHash,
            it.metadata,
            it.price,
            it.deadline,
            it.buyer,
            it.dilithiumSignatureHash,
            it.delivered,
            it.withdrawn
        );
    }
}