// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/math/SafeMath.sol";
import "../MilestoneTracker/MileStoneTracker.sol";

contract AssetNFT is ERC721URIStorage, Ownable {
    using SafeERC20 for IERC20;
    using SafeMath for uint256;
    MilestoneTracker public milestoneTracker;

constructor(IERC20 _token, uint256 _supply) ERC721("AssetNFT", "ASSETNFT") {
    token = _token;
    _totalSupply = _supply;
    balances[msg.sender] = _totalSupply;
     nextAssetId = 0;
    Owner = msg.sender;
}

uint256 public nextAssetId;
    
uint256 private _totalSupply;
mapping (address => uint256) public balances;
mapping (uint256 => address) public assetOwners;
mapping (address => mapping (address => bool)) public allowed;
mapping (uint256 => mapping (address => uint256)) public assetBalances;

struct Asset {
    uint256 id;
    string assetType;
}

struct swap {
    uint256 id;
    uint256 amount;
    IERC20 paymentToken;
    uint256 price;
    address seller;
    bool executed;
}


function createSwap(uint256 _id, uint256 _amount,  IERC20 _token, uint256 _price) public {
    require(_id > 0 && _id <= _totalSupply, "Token does not exist");
    require(_amount > 0, "Amount must be greater than zero");
    require(_price > 0, "Price must be greater than zero");
    require(_ownerOf(_id) == msg.sender, "You are not the owner of this token");
    require(assetBalances[_id][msg.sender] >= _amount, "Not enough tokens");
    swaps[_id] = swap(_id, _amount, _token, _price, msg.sender, false);
}

function getSwap(uint256 _id) public view returns (swap memory) {
return (swaps[_id]);
}

function executeSwap(uint256 _id) public {
    require(_id > 0 && _id <= _totalSupply, "Token does not exist");
    require(swaps[_id].id == _id, "Swap does not exist");
    require(swaps[_id].executed == false, "Swap already executed");
    require(swaps[_id].seller != msg.sender, "You cannot buy your own token");
    require(swaps[_id].amount > 0, "Amount must be greater than zero");
    require(swaps[_id].price > 0, "Price must be greater than zero");
    require(swaps[_id].paymentToken.allowance(msg.sender, address(this)) >= swaps[_id].price, "Not enough token allowance");
    //transfer NFT from seller to buyer using the _id
    swaps[_id].paymentToken.safeTransferFrom(msg.sender, swaps[_id].seller, swaps[_id].price);
    safeTransferFrom(swaps[_id].seller, msg.sender, _id);
    assetBalances[_id][swaps[_id].seller] -= swaps[_id].amount;
    swaps[_id].executed = true;
}


mapping(uint256 => swap) public swaps;

mapping(uint256 => mapping(bytes32 => bytes32)) public assetParams;

Asset[] public assets;

IERC20 public token;
address public Owner;

    function name() public pure override returns (string memory) {
        return "AssetNFT";
    }

    function symbol() public pure override returns (string memory) {
        return "ASSETNFT";
    }

// Function for allowing approved addresses to transfer token ownership
function approve(address _to) public {
    allowed[msg.sender][_to] = true;
}

// Function to burn tokens and update the total supply accordingly
function burn(address _owner, uint256 _tokenId) public {
    require(_tokenId > 0 && _tokenId <= balances[_owner], "Token does not exist or amount is greater than balance");
    require(ownerOf(_tokenId) == msg.sender, "You are not the owner of this token");
    require(allowed[msg.sender][address(this)] == true, "You are not allowed to burn this token");
    if (ownerOf(_tokenId) == msg.sender || ownerOf(_tokenId) == _owner) {
        //balances[_owner] -= _tokenId;
    }
    //_totalSupply -= _tokenId;
    //call ERC721 burn function
    _burn(_tokenId);
}

function mintAsset(string memory _assetType, bytes32[] memory _params, string memory _tokenURI) public onlyOwner returns (uint256 _id){
    assets.push(Asset( nextAssetId, _assetType));
    nextAssetId++;
    _safeMint(msg.sender, nextAssetId);
    _setTokenURI(nextAssetId, _tokenURI);
    //_setTokenURI(nextAssetId, string(abi.encodePacked("https://example.com/asset/", uint2str(int256(nextAssetId)))));
    for (uint i = 0; i < _params.length; i += 2) {
        assetParams[nextAssetId][_params[i]] = _params[i+1];
    }
    allowed[msg.sender][address(this)] = true;
    nextAssetId++;
    return nextAssetId;
}


function getAssetParams(uint256 _id, bytes32 _param) public view returns (bytes32) {
    return assetParams[_id][_param];
}

/*
function getNFTTokenIds(
        uint _milestoneId,
        uint256 _paymentMilestoneIndex
    ) public view returns (uint256[] memory) {
        Milestone storage milestone = milestones[_milestoneId];
        PaymentMilestone storage milestonePayment = milestone.paymentMilestones[
            _paymentMilestoneIndex
        ];
        require(milestonePayment.paid, "Payment has not been made yet");

        uint256[] memory tokenIds = new uint[](milestone.contractors.length);

        for (uint i = 0; i < milestone.contractors.length; i++) {
            tokenIds[i] = milestone
                .paymentMilestones[_paymentMilestoneIndex]
                .token
                .tokenId;
        }
        return tokenIds;
    }
*/

function getAsset(uint256 _id) public view returns (Asset memory) {
return (assets[_id]);
}

function transferAsset(address _to, uint256 _id) public {
  safeTransferFrom(msg.sender, _to, _id);
}

function buyTokens(uint256 _id, uint256 _amount) public {
    require(_id > 0 && _id <= _totalSupply, "Token does not exist");
    require(_amount > 0, "Price must be greater than zero");
    require(token.allowance(msg.sender, address(this)) >= _amount, "Not enough token allowance");
    require(_ownerOf(_id) != msg.sender, "You cannot buy your own token");
    //transfer NFT from seller to buyer using the _id
    token.safeTransferFrom(msg.sender, _ownerOf(_id), _amount);
    safeTransferFrom(_ownerOf(_id), msg.sender, _id);
    assetBalances[_id][msg.sender] += _amount;
}

function sellTokens(uint256 _id, uint256 _amount) public {
    require(_id < nextAssetId, "Asset does not exist");
    require(_amount > 0, "Price must be greater than zero");
    require(_ownerOf(_id) != msg.sender, "You cannot buy your own token");
    
    uint256 balance = assetBalances[_id][msg.sender];
    require(balance >= _amount, "Not enough tokens");
    assetBalances[_id][msg.sender] = balance - _amount;
    token.safeTransfer(msg.sender, _amount);
}


/*
function uint2str(int256 _i) internal pure returns (string memory str) {
    bool negative = false;
    if (_i < 0) {
        negative = true;
        _i = -_i;
    }
    if (_i == 0) {
        return "0";
    }
    uint256 j = uint256(_i);
    uint256 length;
    while (j != 0) {
        length++;
        j /= 10;
    }
    bytes memory bstr = new bytes(negative ? length + 1 : length);
    uint256 k = length;
    while (_i != 0) {
        bstr[--k] = bytes1(uint8(48 + _i % 10));
        _i /= 10;
    }
    if (negative) {
        bstr[0] = '-';
    }
    str = string(bstr);
}
*/
}
