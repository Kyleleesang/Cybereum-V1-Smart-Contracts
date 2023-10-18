# Smart_Contracts

PPSC_01.sol, VCDAO.SOL, ProjectDAO.sol, MilestoneTracker.sol, and AssetNFT.sol can be used to achieve the following requirements in the context of EPC projects:
Milestone Payment Schedule: PPC2000.sol, MilestoneTracker.sol, and AssetNFT.sol can be used to create a milestone payment schedule that tracks the progress of the project against a predetermined timeline. Specifically, MilestoneTracker.sol can be used to set up and track the milestones, and AssetNFT.sol can be used to create a system where project stakeholders are rewarded based on their contributions towards achieving the pre-established milestones.
Project Clients or promoters make payment upon attainment of certain milestones in a stipulated time: PPC2000.sol can be used to set up contracts that outline the payment schedule and conditions under which payments are made. MilestoneTracker.sol can help ensure that these milestones are being met on time and can trigger the transfer of payments for each milestone using PaymentMilestone struct. ProjectDAO.sol can use its decentralized decision-making process to verify the completion of various milestones as well as control the release of funds.
These milestones usually correspond to different completion stages of the project component: MilestoneTracker.sol can be used to describe each of the components that make up the entire project, and create a system to track the completion of each component. The same struct PaymentMilestone in MilestoneTracker.sol can record the components that make up a project, their associated milestones and payments due upon their completion.
Overall, these contracts can be used collectively to achieve greater transparency and accountability in EPC projects, by creating a milestone payment schedule that ensures all project stakeholders are rewarded for their contributions towards each milestone. Additionally, the contract will also serve as a means of fair distribution of payments for all the participants in the project based on their inputs into the overall project.

## Current Sepolita Testnet Addresses:

MilestoneTracker: 0xd252b5f625124e010a44C47f9Dd9763902ac073D
FIatMilestoneTracker: 0x90f2E23F72d8A832D752beEd5F57aC1248D23d7C
VCDAO: 0x178E4CAd9aE91B0D5bEf0DF7B31C3489ca41CB00
VerifySignature: 0x3a693646BF4910a24e8CAcDACB297AAc2013393f
PPC2000: 0x50020d6D5ee0D612a31e5989Ea894253Aa927420

## VCDAO.SOL
VCDAO.sol is a smart contract that represents a DAO that manages a list of verified companies. ProjectDAO.sol is a smart contract that represents a project-specific DAO that delegates authority to its members to create and vote on proposals.
To integrate the two contracts, you can use the setVCDAOAddress() function in ProjectDAO.sol to set the address of the deployed VCDAO contract, and then call the isVerified() function in VCDAO.sol from ProjectDAO.sol to check whether a company address is verified by the VCDAO.
For example, you can create a proposal in ProjectDAO.sol that requires a certain action to be taken by a member company of the VCDAO. You can then call the isVerified() function using the address of the company, to check if they are legitimately a member of the VCDAO that can vote on the proposal. If they are a verified member, they can then vote on the proposal or perform the required action. If they are not a verified member, they are not allowed to vote or perform the action, and the proposal is considered invalid.
VCDAO.sol is meant to verify companies and issue them credentials, so that they can be added to projects or supply chains. It can be maintained by companies for their approved vendors or contractors or higher up in the hierarchy for entire industry sectors.
## 	ProjectDAO.sol
ProjectDAO.sol is a smart contract written in Solidity, a programming language used to write smart contracts on the Ethereum blockchain. The contract defines a DAO (decentralized autonomous organization) that includes several data structures used to manage members, proposals, milestones, tasks, and roles.
The contract includes several modifier functions with onlyOwner, onlyMember, and onlyRole access control checks to ensure that only authorized parties can execute specific functions.
## 	ASSETNFT.SOL 
AssetNFT.sol is a smart contract written in Solidity, a programming language used to write smart contracts on the Ethereum blockchain. The contract defines an ERC-721 non-fungible token (NFT) standard used to create, manage, and transfer asset tokens.
The Asset struct contains information about the asset including its name, description, image, and related metadata.
The AssetNFT contract inherits from IERC721, ERC721 and ERC721URIStorage, which provide functionality required to create and manage NFTs, as well as for linking external metadata.
The assetIdToOwner mapping is used to keep track of which address owns each NFT. ownerAssetCount is used to keep track of the number of tokens held by each address.
The contract includes several modifier functions to ensure that only authorized parties are able to execute specific functions.
The paused state variable is used to control whether the contract is active or not via functions pauseContract() and resumeContract() called by the owner of the contract in case an unexpected issue or breach occurs.
Several events are emitted when tokens are created or transferred.
VCDAO.sol and ProjectDAO.sol can work together as described earlier - by setting the address of the deployed VCDAO contract in ProjectDAO.sol and calling the isVerified() function in VCDAO.sol to check whether a company is verified.
To integrate AssetNFT.sol, you can create a new NFT token for each asset using the createAsset() function in AssetNFT.sol. Once a new NFT is created, you can transfer ownership of the NFT to the DAO by calling the transfer() function in the NFT contract, passing in the address of the ProjectDAO.sol contract as the recipient.
Once the DAO owns the asset NFT, it can then sell, loan, or trade it as part of any proposals or votes passed by the members of the DAO. Any proceeds from these activities can then be added to the DAO's funds in the ProjectDAO.sol contract.
## 	PPSC_01.SOL
PPSC_01.sol is typically used as a project partnering agreement in construction projects, and it need not have a direct interaction with VCDAO.sol or AssetNFT.sol. But it is an example of industry specific overall legal contracts whose terms are executed using these other contracts.
However, if it makes sense for a project, you could potentially create an agreement in PPC2000.sol that involves the use of VC from VCDAO.sol as a form of payment, and for AssetNFT.sol to be used to represent the project's assets. ProjectDAO.sol could then be used to govern the use and management of these assets, while VCDAO.sol provides verification and oversight of the parties involved.
The exact implementation of this would depend on the specific requirements of your project.
## 	MILESTONETRACKER.SOL
MilestoneTracker.sol can be used to track the progress of the project by defining milestones and tasks. This can help to ensure that the project is on track and that everyone involved is meeting their obligations as defined in the partnering agreement. Once a milestone is completed, AssetNFT.sol can be used to represent the deliverables of the project and can be transferred to the owner of the project, which can be the ICO issuer or any other interested party.
