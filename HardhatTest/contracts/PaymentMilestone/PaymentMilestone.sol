//SPDX License Identifier: MIT
pragma solidity ^0.8.9;

import "../MilestoneTracker/MileStoneTracker.sol";
import "../AssetNFT/AssetNFT.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract PaymentMilestone is Ownable, ReentrancyGuard {
    MilestoneTracker public milestoneTracker;
    //import the token from MilestoneTracker
    MilestoneTracker.Token public Token;
    AssetNFT public assetNFT;


    struct paymentMilestone {
        uint256 amount;
        uint256 percentage;
        bool paid;
        OrderStatus status;
        MilestoneTracker.Token token;
        MilestoneTracker.MilestoneType milestoneType;
    }

    enum OrderStatus {
        Open,
        Closed
    }

    modifier isAuthorized() {
        require(
            milestoneTracker.authorizedAddresses(msg.sender),
            "Not authorized"
        );
        _;
    }


/*
    function updatePaymentMilestone(
        uint _milestoneId,
        uint256 _amountPaid,
        address _sender
    ) public isAuthorized {
        require(_milestoneId < milestoneTracker.numMilestones(), "Invalid milestone ID");
        MilestoneTracker.Milestone memory milestone = milestoneTracker.milestones[_milestoneId];
        //require(milestone.client == _sender || milestone.contractors.contains(_sender), "Only client or contractor can update payment milestone");
        require(!milestone.completed, "Milestone is already completed");
        bool isContractor = false;
        for (uint i = 0; i < milestone.contractors.length; i++) {
            if (milestone.contractors[i] == _sender) {
                isContractor = true;
                break;
            }
        }
        require(
            milestone.client == _sender || isContractor,
            "Only client or contractor can update payment milestone"
        );

        for (uint i = 0; i < milestone.paymentMilestones.length; i++) {
            paymentMilestone storage milestonePayment = milestone
                .paymentMilestones[i];
            if (
                !milestonePayment.paid && milestonePayment.amount == _amountPaid
            ) {
                milestonePayment.paid = true;
                milestonePayment.status = OrderStatus.Closed;
                uint256 milestoneValue = milestone.projectValue.div(
                    milestone.paymentMilestones.length
                );
                //make an array of the milestone document hash and the description
                bytes32[] memory params = new bytes32[](2);
                params[0] = milestone.documentHash;
                params[1] = milestone.description;
                bytes memory documentHashBytes = abi.encodePacked(
                    milestone.documentHash
                );
                string memory documentHashString = string(documentHashBytes);
                uint256 tokenId = assetNFT.mintAsset(
                    "Payment",
                    params,
                    documentHashString
                );
                milestonePayment.token = Token({
                    tokenId: tokenId,
                    owner: milestone.contractors[i]
                });
                //transferOwnership(_milestoneId, i, milestone.contractors[i]);
            }
        }
    }
*/
/*
    function payMilestone(
        uint _milestoneId,
        uint _paymentMilestoneIndex
    ) public {
        require(_milestoneId < milestoneTracker.numMilestones, "Invalid milestone ID");
        MilestoneTracker.Milestone milestone = milestoneTracker.milestones[_milestoneId];
        PaymentMilestone storage paymentMilestone = milestone.paymentMilestones[
            _paymentMilestoneIndex
        ];
        require(
            paymentMilestone.status == OrderStatus.Open,
            "Payment milestone is already paid"
        );

        if (paymentMilestone.milestoneType == MilestoneTracker.MilestoneType.Payment) {
            uint256 amountToPay = paymentMilestone
                .amount
                .mul(paymentMilestone.percentage)
                .div(100);
            uint256 remainingPayment = amountToPay;

            for (uint i = 0; i < milestone.contractors.length; i++) {
                address contractor = milestone.contractors[i];
                uint256 contractorPayment = 0;

                for (
                    uint j = 0;
                    j < ProjectOrganizationInterface(milestone.client)
                        .getNumPaymentMilestones();
                    j++
                ) {
                    uint256 paymentPercentage = ProjectOrganizationInterface(
                        milestone.client
                    ).getPaymentMilestonePercentage(j);

                    if (j == _paymentMilestoneIndex) {
                        contractorPayment = remainingPayment
                            .mul(paymentPercentage)
                            .div(100);
                        remainingPayment = remainingPayment.sub(
                            contractorPayment
                        );
                        break;
                    }
                }

                if (contractorPayment > 0) {
                    paymentMilestone.token.owner = contractor;
                    // AssetNFT.mintNFTToken() is called to generate an NFT token for the contractor with the corresponding value
                    uint256 tokenId = AssetNFT.mintNFTToken(
                        contractor,
                        contractorPayment
                    );
                    paymentMilestone.token.tokenId = tokenId;
                    emit milestoneTracker.ContractorPaid(
                        _milestoneId,
                        contractor,
                        contractorPayment
                    );
                }
            }
        } else if (paymentMilestone.milestoneType == MilestoneTracker.MilestoneType.Regular) {
            // Transfer the milestone amount to the contractor
            uint256 amountToPay = paymentMilestone.amount;
            for (uint i = 0; i < milestone.contractors.length; i++) {
                address contractor = milestone.contractors[i];
                paymentMilestone.token.owner = contractor;
                // AssetNFT.mintNFTToken() is called to generate an NFT token for the contractor with the corresponding value
                uint256 tokenId = AssetNFT.mintNFTToken(
                    contractor,
                    amountToPay.div(milestone.contractors.length)
                );
                paymentMilestone.token.tokenId = tokenId;
                emit milestoneTracker.ContractorPaid(
                    _milestoneId,
                    contractor,
                    amountToPay.div(milestone.contractors.length)
                );
            }
        }

        // Mark the payment milestone as paid and closed
        paymentMilestone.paid = true;
        paymentMilestone.status = OrderStatus.Closed;
        emit milestoneTracker.MilestonePaid(_milestoneId);

        // If all payment milestones are completed, transfer the ownership of NFT tokens to the client
        if (_areAllPaymentMilestonesPaid(milestone)) {
            for (uint i = 0; i < milestone.paymentMilestones.length; i++) {
                PaymentMilestone storage pm = milestone.paymentMilestones[i];
                if (pm.token.owner != address(0)) {
                    // AssetNFT.transferFrom() is called to transfer ownership of the NFT token to the client
                    AssetNFT.transferFrom(
                        pm.token.owner,
                        milestone.client,
                        pm.token.tokenId
                    );
                }
                // Add this code to the end of the function
                // Mark the milestone as completed if all payment milestones are paid
                if(milestoneTracker._areAllMilestonesPaid(_milestoneId)) {
                    milestone.completed = true;
                    emit milestoneTracker.MilestoneCompleted(_milestoneId);
                }
            }
        }
    }
*/

    // Helper function to check if all payment milestones are paid
    function _areAllPaymentMilestonesPaid(MilestoneTracker.Milestone memory milestone) private pure returns (bool) {
        for (uint i = 0; i < milestone.paymentMilestones.length; i++) {
            if (milestone.paymentMilestones[i].paid == false ) {
                return false;
            }
        }
        return true;
    }

}
