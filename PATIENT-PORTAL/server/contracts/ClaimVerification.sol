// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ClaimVerification
 * @dev Smart contract for anchoring insurance claim proofs to the blockchain
 * Provides immutable verification of claim submissions and approvals
 */
contract ClaimVerification {
    // Claim status enum
    enum ClaimStatus {
        Submitted,
        UnderReview,
        Approved,
        PartiallyApproved,
        Rejected,
        Appealed,
        Paid
    }

    // Claim struct
    struct Claim {
        string claimId;            // Off-chain database ID
        bytes32 claimHash;         // Hash of claim details
        address patientAddress;    // Patient's Ethereum address
        address insurerAddress;    // Insurance company's address
        string treatmentId;        // Related treatment plan ID
        uint256 submittedAt;       // Submission timestamp
        uint256 approvedAt;        // Approval timestamp
        ClaimStatus status;        // Current status
        uint256 amountClaimed;     // Amount claimed in wei
        uint256 amountApproved;    // Amount approved in wei
        bytes32 proofHash;         // Hash of supporting documents
        bool exists;               // Claim existence flag
    }

    // Appeal struct
    struct Appeal {
        string appealId;
        uint256 appealedAt;
        bytes32 appealDocHash;     // Hash of appeal documents
        string reason;
        bool resolved;
    }

    // Mappings
    mapping(string => Claim) private claims;
    mapping(string => Appeal[]) private claimAppeals;
    mapping(address => string[]) private patientClaims;
    mapping(address => string[]) private insurerClaims;
    mapping(string => string[]) private treatmentClaims;

    // Events
    event ClaimSubmitted(
        string indexed claimId,
        bytes32 indexed claimHash,
        address indexed patientAddress,
        address insurerAddress,
        uint256 submittedAt,
        uint256 amountClaimed
    );

    event ClaimStatusUpdated(
        string indexed claimId,
        ClaimStatus previousStatus,
        ClaimStatus newStatus,
        uint256 timestamp
    );

    event ClaimApproved(
        string indexed claimId,
        uint256 amountApproved,
        uint256 approvedAt
    );

    event ClaimRejected(
        string indexed claimId,
        string reason,
        uint256 rejectedAt
    );

    event AppealFiled(
        string indexed claimId,
        string appealId,
        bytes32 appealDocHash,
        uint256 appealedAt
    );

    event ProofUpdated(
        string indexed claimId,
        bytes32 newProofHash,
        uint256 timestamp
    );

    /**
     * @dev Submit an insurance claim to the blockchain
     * @param _claimId Unique claim identifier
     * @param _claimHash Hash of claim details
     * @param _patientAddress Patient's Ethereum address
     * @param _insurerAddress Insurer's Ethereum address
     * @param _treatmentId Related treatment plan ID
     * @param _amountClaimed Amount claimed in wei
     * @param _proofHash Hash of supporting documents
     */
    function submitClaim(
        string memory _claimId,
        bytes32 _claimHash,
        address _patientAddress,
        address _insurerAddress,
        string memory _treatmentId,
        uint256 _amountClaimed,
        bytes32 _proofHash
    ) external returns (bool) {
        require(bytes(_claimId).length > 0, "Claim ID cannot be empty");
        require(_claimHash != bytes32(0), "Claim hash cannot be zero");
        require(_patientAddress != address(0), "Patient address cannot be zero");
        require(_insurerAddress != address(0), "Insurer address cannot be zero");
        require(!claims[_claimId].exists, "Claim already exists");
        require(_amountClaimed > 0, "Amount must be greater than zero");

        // Create claim
        claims[_claimId] = Claim({
            claimId: _claimId,
            claimHash: _claimHash,
            patientAddress: _patientAddress,
            insurerAddress: _insurerAddress,
            treatmentId: _treatmentId,
            submittedAt: block.timestamp,
            approvedAt: 0,
            status: ClaimStatus.Submitted,
            amountClaimed: _amountClaimed,
            amountApproved: 0,
            proofHash: _proofHash,
            exists: true
        });

        // Add to tracking arrays
        patientClaims[_patientAddress].push(_claimId);
        insurerClaims[_insurerAddress].push(_claimId);
        if (bytes(_treatmentId).length > 0) {
            treatmentClaims[_treatmentId].push(_claimId);
        }

        // Emit event
        emit ClaimSubmitted(
            _claimId,
            _claimHash,
            _patientAddress,
            _insurerAddress,
            block.timestamp,
            _amountClaimed
        );

        return true;
    }

    /**
     * @dev Update claim status
     * @param _claimId Claim identifier
     * @param _newStatus New status
     */
    function updateClaimStatus(
        string memory _claimId,
        ClaimStatus _newStatus
    ) external returns (bool) {
        require(claims[_claimId].exists, "Claim does not exist");

        Claim storage claim = claims[_claimId];
        ClaimStatus previousStatus = claim.status;

        claim.status = _newStatus;

        emit ClaimStatusUpdated(_claimId, previousStatus, _newStatus, block.timestamp);

        return true;
    }

    /**
     * @dev Approve a claim
     * @param _claimId Claim identifier
     * @param _amountApproved Amount approved in wei
     */
    function approveClaim(
        string memory _claimId,
        uint256 _amountApproved
    ) external returns (bool) {
        require(claims[_claimId].exists, "Claim does not exist");
        require(_amountApproved > 0, "Approved amount must be greater than zero");
        require(
            _amountApproved <= claims[_claimId].amountClaimed,
            "Approved amount cannot exceed claimed amount"
        );

        Claim storage claim = claims[_claimId];
        claim.amountApproved = _amountApproved;
        claim.approvedAt = block.timestamp;

        // Set status based on approval amount
        if (_amountApproved == claim.amountClaimed) {
            claim.status = ClaimStatus.Approved;
        } else {
            claim.status = ClaimStatus.PartiallyApproved;
        }

        emit ClaimApproved(_claimId, _amountApproved, block.timestamp);

        return true;
    }

    /**
     * @dev Reject a claim
     * @param _claimId Claim identifier
     * @param _reason Rejection reason
     */
    function rejectClaim(
        string memory _claimId,
        string memory _reason
    ) external returns (bool) {
        require(claims[_claimId].exists, "Claim does not exist");
        require(bytes(_reason).length > 0, "Reason cannot be empty");

        claims[_claimId].status = ClaimStatus.Rejected;

        emit ClaimRejected(_claimId, _reason, block.timestamp);

        return true;
    }

    /**
     * @dev File an appeal for a rejected claim
     * @param _claimId Claim identifier
     * @param _appealId Appeal identifier
     * @param _appealDocHash Hash of appeal documents
     * @param _reason Appeal reason
     */
    function fileAppeal(
        string memory _claimId,
        string memory _appealId,
        bytes32 _appealDocHash,
        string memory _reason
    ) external returns (bool) {
        require(claims[_claimId].exists, "Claim does not exist");
        require(
            claims[_claimId].status == ClaimStatus.Rejected,
            "Can only appeal rejected claims"
        );
        require(_appealDocHash != bytes32(0), "Appeal doc hash cannot be zero");

        Appeal memory newAppeal = Appeal({
            appealId: _appealId,
            appealedAt: block.timestamp,
            appealDocHash: _appealDocHash,
            reason: _reason,
            resolved: false
        });

        claimAppeals[_claimId].push(newAppeal);

        // Update claim status
        claims[_claimId].status = ClaimStatus.Appealed;

        emit AppealFiled(_claimId, _appealId, _appealDocHash, block.timestamp);

        return true;
    }

    /**
     * @dev Update claim proof documents
     * @param _claimId Claim identifier
     * @param _newProofHash New proof hash
     */
    function updateProof(
        string memory _claimId,
        bytes32 _newProofHash
    ) external returns (bool) {
        require(claims[_claimId].exists, "Claim does not exist");
        require(_newProofHash != bytes32(0), "Proof hash cannot be zero");

        claims[_claimId].proofHash = _newProofHash;

        emit ProofUpdated(_claimId, _newProofHash, block.timestamp);

        return true;
    }

    /**
     * @dev Get claim details
     * @param _claimId Claim identifier
     * @return claimHash Claim hash
     * @return patientAddress Patient's address
     * @return insurerAddress Insurer's address
     * @return submittedAt Submission timestamp
     * @return status Current status
     * @return amountClaimed Amount claimed
     * @return amountApproved Amount approved
     */
    function getClaim(string memory _claimId)
        external
        view
        returns (
            bytes32 claimHash,
            address patientAddress,
            address insurerAddress,
            uint256 submittedAt,
            ClaimStatus status,
            uint256 amountClaimed,
            uint256 amountApproved
        )
    {
        require(claims[_claimId].exists, "Claim does not exist");

        Claim memory claim = claims[_claimId];
        return (
            claim.claimHash,
            claim.patientAddress,
            claim.insurerAddress,
            claim.submittedAt,
            claim.status,
            claim.amountClaimed,
            claim.amountApproved
        );
    }

    /**
     * @dev Get all appeals for a claim
     * @param _claimId Claim identifier
     * @return Array of appeals
     */
    function getClaimAppeals(string memory _claimId)
        external
        view
        returns (Appeal[] memory)
    {
        require(claims[_claimId].exists, "Claim does not exist");
        return claimAppeals[_claimId];
    }

    /**
     * @dev Get patient's claims
     * @param _patientAddress Patient's Ethereum address
     * @return Array of claim IDs
     */
    function getPatientClaims(address _patientAddress)
        external
        view
        returns (string[] memory)
    {
        return patientClaims[_patientAddress];
    }

    /**
     * @dev Get claims for a treatment
     * @param _treatmentId Treatment plan ID
     * @return Array of claim IDs
     */
    function getTreatmentClaims(string memory _treatmentId)
        external
        view
        returns (string[] memory)
    {
        return treatmentClaims[_treatmentId];
    }

    /**
     * @dev Check if claim exists
     * @param _claimId Claim identifier
     * @return bool True if exists
     */
    function claimExists(string memory _claimId)
        external
        view
        returns (bool)
    {
        return claims[_claimId].exists;
    }

    /**
     * @dev Verify claim proof hash
     * @param _claimId Claim identifier
     * @param _proofHash Hash to verify
     * @return bool True if hash matches
     */
    function verifyClaimProof(
        string memory _claimId,
        bytes32 _proofHash
    ) external view returns (bool) {
        require(claims[_claimId].exists, "Claim does not exist");
        return claims[_claimId].proofHash == _proofHash;
    }
}
