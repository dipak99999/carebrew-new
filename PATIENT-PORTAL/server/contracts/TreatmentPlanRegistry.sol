// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title TreatmentPlanRegistry
 * @dev Smart contract for anchoring treatment plans to the blockchain
 * Provides immutable record of treatment agreements and milestones
 */
contract TreatmentPlanRegistry {
    // Treatment plan status enum
    enum TreatmentStatus {
        Pending,
        Confirmed,
        InProgress,
        Completed,
        Cancelled
    }

    // Treatment plan struct
    struct TreatmentPlan {
        string planId;             // Off-chain database ID
        bytes32 planHash;          // Hash of treatment plan details
        address patientAddress;    // Patient's Ethereum address
        address providerAddress;   // Provider's Ethereum address
        uint256 createdAt;         // Creation timestamp
        uint256 confirmedAt;       // Confirmation timestamp
        uint256 completedAt;       // Completion timestamp
        TreatmentStatus status;    // Current status
        uint256 estimatedCost;     // Estimated cost in wei
        string procedure;          // Procedure name
        bytes32 agreementHash;     // Hash of signed agreement
        bool exists;               // Plan existence flag
    }

    // Milestone struct for tracking treatment progress
    struct Milestone {
        string description;
        uint256 completedAt;
        bytes32 proofHash;         // Hash of milestone proof (e.g., medical report)
        bool completed;
    }

    // Mappings
    mapping(string => TreatmentPlan) private plans;
    mapping(string => Milestone[]) private planMilestones;
    mapping(address => string[]) private patientPlans;
    mapping(address => string[]) private providerPlans;

    // Events
    event PlanAnchored(
        string indexed planId,
        bytes32 indexed planHash,
        address indexed patientAddress,
        address providerAddress,
        uint256 createdAt,
        string procedure
    );

    event PlanStatusUpdated(
        string indexed planId,
        TreatmentStatus previousStatus,
        TreatmentStatus newStatus,
        uint256 timestamp
    );

    event MilestoneAdded(
        string indexed planId,
        uint256 milestoneIndex,
        string description,
        uint256 timestamp
    );

    event MilestoneCompleted(
        string indexed planId,
        uint256 milestoneIndex,
        bytes32 proofHash,
        uint256 completedAt
    );

    event AgreementSigned(
        string indexed planId,
        bytes32 agreementHash,
        uint256 timestamp
    );

    /**
     * @dev Anchor a treatment plan to the blockchain
     * @param _planId Unique plan identifier
     * @param _planHash Hash of treatment plan details
     * @param _patientAddress Patient's Ethereum address
     * @param _providerAddress Provider's Ethereum address
     * @param _estimatedCost Estimated cost in wei
     * @param _procedure Procedure name
     */
    function anchorPlan(
        string memory _planId,
        bytes32 _planHash,
        address _patientAddress,
        address _providerAddress,
        uint256 _estimatedCost,
        string memory _procedure
    ) external returns (bool) {
        require(bytes(_planId).length > 0, "Plan ID cannot be empty");
        require(_planHash != bytes32(0), "Plan hash cannot be zero");
        require(_patientAddress != address(0), "Patient address cannot be zero");
        require(_providerAddress != address(0), "Provider address cannot be zero");
        require(!plans[_planId].exists, "Plan already anchored");

        // Create treatment plan
        plans[_planId] = TreatmentPlan({
            planId: _planId,
            planHash: _planHash,
            patientAddress: _patientAddress,
            providerAddress: _providerAddress,
            createdAt: block.timestamp,
            confirmedAt: 0,
            completedAt: 0,
            status: TreatmentStatus.Pending,
            estimatedCost: _estimatedCost,
            procedure: _procedure,
            agreementHash: bytes32(0),
            exists: true
        });

        // Add to tracking arrays
        patientPlans[_patientAddress].push(_planId);
        providerPlans[_providerAddress].push(_planId);

        // Emit event
        emit PlanAnchored(
            _planId,
            _planHash,
            _patientAddress,
            _providerAddress,
            block.timestamp,
            _procedure
        );

        return true;
    }

    /**
     * @dev Update treatment plan status
     * @param _planId Plan identifier
     * @param _newStatus New status
     */
    function updatePlanStatus(
        string memory _planId,
        TreatmentStatus _newStatus
    ) external returns (bool) {
        require(plans[_planId].exists, "Plan does not exist");

        TreatmentPlan storage plan = plans[_planId];
        TreatmentStatus previousStatus = plan.status;

        plan.status = _newStatus;

        // Update timestamps based on status
        if (_newStatus == TreatmentStatus.Confirmed && plan.confirmedAt == 0) {
            plan.confirmedAt = block.timestamp;
        } else if (_newStatus == TreatmentStatus.Completed && plan.completedAt == 0) {
            plan.completedAt = block.timestamp;
        }

        emit PlanStatusUpdated(_planId, previousStatus, _newStatus, block.timestamp);

        return true;
    }

    /**
     * @dev Sign treatment agreement
     * @param _planId Plan identifier
     * @param _agreementHash Hash of signed agreement document
     */
    function signAgreement(
        string memory _planId,
        bytes32 _agreementHash
    ) external returns (bool) {
        require(plans[_planId].exists, "Plan does not exist");
        require(_agreementHash != bytes32(0), "Agreement hash cannot be zero");

        plans[_planId].agreementHash = _agreementHash;

        emit AgreementSigned(_planId, _agreementHash, block.timestamp);

        return true;
    }

    /**
     * @dev Add a milestone to a treatment plan
     * @param _planId Plan identifier
     * @param _description Milestone description
     */
    function addMilestone(
        string memory _planId,
        string memory _description
    ) external returns (uint256) {
        require(plans[_planId].exists, "Plan does not exist");
        require(bytes(_description).length > 0, "Description cannot be empty");

        Milestone memory newMilestone = Milestone({
            description: _description,
            completedAt: 0,
            proofHash: bytes32(0),
            completed: false
        });

        planMilestones[_planId].push(newMilestone);
        uint256 milestoneIndex = planMilestones[_planId].length - 1;

        emit MilestoneAdded(_planId, milestoneIndex, _description, block.timestamp);

        return milestoneIndex;
    }

    /**
     * @dev Complete a milestone with proof
     * @param _planId Plan identifier
     * @param _milestoneIndex Milestone index
     * @param _proofHash Hash of milestone completion proof
     */
    function completeMilestone(
        string memory _planId,
        uint256 _milestoneIndex,
        bytes32 _proofHash
    ) external returns (bool) {
        require(plans[_planId].exists, "Plan does not exist");
        require(_milestoneIndex < planMilestones[_planId].length, "Invalid milestone index");
        require(_proofHash != bytes32(0), "Proof hash cannot be zero");

        Milestone storage milestone = planMilestones[_planId][_milestoneIndex];
        require(!milestone.completed, "Milestone already completed");

        milestone.completed = true;
        milestone.completedAt = block.timestamp;
        milestone.proofHash = _proofHash;

        emit MilestoneCompleted(_planId, _milestoneIndex, _proofHash, block.timestamp);

        return true;
    }

    /**
     * @dev Get treatment plan details
     * @param _planId Plan identifier
     * @return planHash Plan hash
     * @return patientAddress Patient's address
     * @return providerAddress Provider's address
     * @return createdAt Creation timestamp
     * @return status Current status
     * @return procedure Procedure name
     */
    function getPlan(string memory _planId)
        external
        view
        returns (
            bytes32 planHash,
            address patientAddress,
            address providerAddress,
            uint256 createdAt,
            TreatmentStatus status,
            string memory procedure
        )
    {
        require(plans[_planId].exists, "Plan does not exist");

        TreatmentPlan memory plan = plans[_planId];
        return (
            plan.planHash,
            plan.patientAddress,
            plan.providerAddress,
            plan.createdAt,
            plan.status,
            plan.procedure
        );
    }

    /**
     * @dev Get all milestones for a plan
     * @param _planId Plan identifier
     * @return Array of milestones
     */
    function getPlanMilestones(string memory _planId)
        external
        view
        returns (Milestone[] memory)
    {
        require(plans[_planId].exists, "Plan does not exist");
        return planMilestones[_planId];
    }

    /**
     * @dev Get patient's treatment plans
     * @param _patientAddress Patient's Ethereum address
     * @return Array of plan IDs
     */
    function getPatientPlans(address _patientAddress)
        external
        view
        returns (string[] memory)
    {
        return patientPlans[_patientAddress];
    }

    /**
     * @dev Get provider's treatment plans
     * @param _providerAddress Provider's Ethereum address
     * @return Array of plan IDs
     */
    function getProviderPlans(address _providerAddress)
        external
        view
        returns (string[] memory)
    {
        return providerPlans[_providerAddress];
    }

    /**
     * @dev Check if plan exists
     * @param _planId Plan identifier
     * @return bool True if exists
     */
    function planExists(string memory _planId)
        external
        view
        returns (bool)
    {
        return plans[_planId].exists;
    }
}
