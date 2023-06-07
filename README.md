# Smart_Contracts
## VCDAO.SOL
VCDAO.sol is a smart contract that represents a DAO that manages a list of verified companies. Project_DAO.sol is a smart contract that represents a project-specific DAO that delegates authority to its members to create and vote on proposals.
To integrate the two contracts, you can use the setVCDAOAddress() function in Project_DAO.sol to set the address of the deployed VCDAO contract, and then call the isVerified() function in VCDAO.sol from Project_DAO.sol to check whether a company address is verified by the VCDAO.
For example, you can create a proposal in Project_DAO.sol that requires a certain action to be taken by a member company of the VCDAO. You can then call the isVerified() function using the address of the company, to check if they are legitimately a member of the VCDAO that can vote on the proposal. If they are a verified member, they can then vote on the proposal or perform the required action. If they are not a verified member, they are not allowed to vote or perform the action, and the proposal is considered invalid.
VCDAO.sol is meant to verify companies and issue them credentials, so that they can be added to projects or supply chains. It can be maintained by companies for their approved vendors or contractors or higher up in the hierarchy for entire industry sectors.
## 	Project_DAO.sol
Project_DAO.sol is a smart contract written in Solidity, a programming language used to write smart contracts on the Ethereum blockchain. The contract defines a DAO (decentralized autonomous organization) that includes several data structures used to manage members, proposals, milestones, tasks, and roles.
The contract includes several modifier functions with onlyOwner, onlyMember, and onlyRole access control checks to ensure that only authorized parties can execute specific functions.
## 	ASSETNFT.SOL 
AssetNFT.sol is a smart contract written in Solidity, a programming language used to write smart contracts on the Ethereum blockchain. The contract defines an ERC-721 non-fungible token (NFT) standard used to create, manage, and transfer asset tokens.
The Asset struct contains information about the asset including its name, description, image, and related metadata.
The AssetNFT contract inherits from IERC721, ERC721 and ERC721URIStorage, which provide functionality required to create and manage NFTs, as well as for linking external metadata.
The assetIdToOwner mapping is used to keep track of which address owns each NFT. ownerAssetCount is used to keep track of the number of tokens held by each address.
The contract includes several modifier functions to ensure that only authorized parties are able to execute specific functions.
The paused state variable is used to control whether the contract is active or not via functions pauseContract() and resumeContract() called by the owner of the contract in case an unexpected issue or breach occurs.
Several events are emitted when tokens are created or transferred.
VCDAO.sol and Project_DAO.sol can work together as described earlier - by setting the address of the deployed VCDAO contract in Project_DAO.sol and calling the isVerified() function in VCDAO.sol to check whether a company is verified.
To integrate AssetNFT.sol, you can create a new NFT token for each asset using the createAsset() function in AssetNFT.sol. Once a new NFT is created, you can transfer ownership of the NFT to the DAO by calling the transfer() function in the NFT contract, passing in the address of the Project_DAO.sol contract as the recipient.
Once the DAO owns the asset NFT, it can then sell, loan, or trade it as part of any proposals or votes passed by the members of the DAO. Any proceeds from these activities can then be added to the DAO's funds in the Project_DAO.sol contract.
## 	PPSC_01.SOL
PPSC_01.sol is typically used as a project partnering agreement in construction projects, and it need not have a direct interaction with VCDAO.sol or AssetNFT.sol. But it is an example of industry specific overall legal contracts whose terms are executed using these other contracts.
However, if it makes sense for your project, you could potentially create an agreement in PPC2000.sol that involves the use of VC from VCDAO.sol as a form of payment, and for AssetNFT.sol to be used to represent the project's assets. Project_DAO.sol could then be used to govern the use and management of these assets, while VCDAO.sol provides verification and oversight of the parties involved.
The exact implementation of this would depend on the specific requirements of your project.
## 	MILESTONETRACKER.SOL
MilestoneTracker.sol can be used to track the progress of the project by defining milestones and tasks. This can help to ensure that the project is on track and that everyone involved is meeting their obligations as defined in the partnering agreement. Once a milestone is completed, AssetNFT.sol can be used to represent the deliverables of the project and can be transferred to the owner of the project, which can be the ICO issuer or any other interested party.
