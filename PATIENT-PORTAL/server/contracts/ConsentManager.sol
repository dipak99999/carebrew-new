// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ConsentManager
 * @dev Smart contract for managing patient consent and data access permissions
 * Provides immutable audit trail of consent grants and revocations
 */
contract ConsentManager {
    // Consent status enum
    enum ConsentStatus {
        Active,
        Revoked,
        Expired
    }

    // Consent record struct
    struct Consent {
        string consentId;          // Off-chain database ID
        address patientAddress;    // Patient who gave consent
        address providerAddress;   // Provider receiving access
        string recordId;           // Medical record ID
        uint256 grantedAt;         // Timestamp when granted
        uint256 expiresAt;         // Expiration timestamp (0 = no expiration)
        ConsentStatus status;      // Current status
        string purpose;            // Purpose of access
        bytes32 consentHash;       // Hash of consent document
        bool exists;               // Consent existence flag
    }

    // Mappings
    mapping(string => Consent) private consents;
    mapping(address => string[]) private patientConsents;
    mapping(address => string[]) private providerConsents;
    mapping(string => string[]) private recordConsents;

    // Events
    event ConsentGranted(
        string indexed consentId,
        address indexed patientAddress,
        address indexed providerAddress,
        string recordId,
        uint256 grantedAt,
        uint256 expiresAt,
        string purpose
    );

    event ConsentRevoked(
        string indexed consentId,
        address indexed patientAddress,
        address indexed providerAddress,
        uint256 revokedAt,
        string reason
    );

    event ConsentAccessed(
        string indexed consentId,
        address indexed accessorAddress,
        uint256 accessedAt
    );

    /**
     * @dev Grant consent for a provider to access medical records
     * @param _consentId Unique consent identifier
     * @param _patientAddress Patient's Ethereum address
     * @param _providerAddress Provider's Ethereum address
     * @param _recordId Medical record ID
     * @param _expiresAt Expiration timestamp (0 for no expiration)
     * @param _purpose Purpose of access
     * @param _consentHash Hash of consent document
     */
    function grantConsent(
        string memory _consentId,
        address _patientAddress,
        address _providerAddress,
        string memory _recordId,
        uint256 _expiresAt,
        string memory _purpose,
        bytes32 _consentHash
    ) external returns (bool) {
        require(bytes(_consentId).length > 0, "Consent ID cannot be empty");
        require(_patientAddress != address(0), "Patient address cannot be zero");
        require(_providerAddress != address(0), "Provider address cannot be zero");
        require(bytes(_recordId).length > 0, "Record ID cannot be empty");
        require(!consents[_consentId].exists, "Consent already exists");
        require(
            _expiresAt == 0 || _expiresAt > block.timestamp,
            "Expiration must be in future or zero"
        );

        // Create consent record
        consents[_consentId] = Consent({
            consentId: _consentId,
            patientAddress: _patientAddress,
            providerAddress: _providerAddress,
            recordId: _recordId,
            grantedAt: block.timestamp,
            expiresAt: _expiresAt,
            status: ConsentStatus.Active,
            purpose: _purpose,
            consentHash: _consentHash,
            exists: true
        });

        // Add to tracking arrays
        patientConsents[_patientAddress].push(_consentId);
        providerConsents[_providerAddress].push(_consentId);
        recordConsents[_recordId].push(_consentId);

        // Emit event
        emit ConsentGranted(
            _consentId,
            _patientAddress,
            _providerAddress,
            _recordId,
            block.timestamp,
            _expiresAt,
            _purpose
        );

        return true;
    }

    /**
     * @dev Revoke a consent
     * @param _consentId Consent identifier
     * @param _reason Reason for revocation
     */
    function revokeConsent(
        string memory _consentId,
        string memory _reason
    ) external returns (bool) {
        require(consents[_consentId].exists, "Consent does not exist");
        require(
            consents[_consentId].status == ConsentStatus.Active,
            "Consent is not active"
        );

        Consent storage consent = consents[_consentId];
        consent.status = ConsentStatus.Revoked;

        emit ConsentRevoked(
            _consentId,
            consent.patientAddress,
            consent.providerAddress,
            block.timestamp,
            _reason
        );

        return true;
    }

    /**
     * @dev Log consent access (audit trail)
     * @param _consentId Consent identifier
     */
    function logConsentAccess(string memory _consentId)
        external
        returns (bool)
    {
        require(consents[_consentId].exists, "Consent does not exist");

        emit ConsentAccessed(_consentId, msg.sender, block.timestamp);

        return true;
    }

    /**
     * @dev Check if consent is valid
     * @param _consentId Consent identifier
     * @return bool True if consent is active and not expired
     */
    function isConsentValid(string memory _consentId)
        external
        view
        returns (bool)
    {
        if (!consents[_consentId].exists) {
            return false;
        }

        Consent memory consent = consents[_consentId];

        // Check if revoked
        if (consent.status == ConsentStatus.Revoked) {
            return false;
        }

        // Check if expired
        if (consent.expiresAt > 0 && block.timestamp > consent.expiresAt) {
            return false;
        }

        return consent.status == ConsentStatus.Active;
    }

    /**
     * @dev Get consent details
     * @param _consentId Consent identifier
     * @return patientAddress Patient's address
     * @return providerAddress Provider's address
     * @return recordId Medical record ID
     * @return grantedAt Grant timestamp
     * @return expiresAt Expiration timestamp
     * @return status Consent status
     * @return purpose Purpose of access
     */
    function getConsent(string memory _consentId)
        external
        view
        returns (
            address patientAddress,
            address providerAddress,
            string memory recordId,
            uint256 grantedAt,
            uint256 expiresAt,
            ConsentStatus status,
            string memory purpose
        )
    {
        require(consents[_consentId].exists, "Consent does not exist");

        Consent memory consent = consents[_consentId];
        return (
            consent.patientAddress,
            consent.providerAddress,
            consent.recordId,
            consent.grantedAt,
            consent.expiresAt,
            consent.status,
            consent.purpose
        );
    }

    /**
     * @dev Get all consent IDs for a patient
     * @param _patientAddress Patient's Ethereum address
     * @return Array of consent IDs
     */
    function getPatientConsents(address _patientAddress)
        external
        view
        returns (string[] memory)
    {
        return patientConsents[_patientAddress];
    }

    /**
     * @dev Get all consent IDs for a provider
     * @param _providerAddress Provider's Ethereum address
     * @return Array of consent IDs
     */
    function getProviderConsents(address _providerAddress)
        external
        view
        returns (string[] memory)
    {
        return providerConsents[_providerAddress];
    }

    /**
     * @dev Get all consent IDs for a record
     * @param _recordId Medical record ID
     * @return Array of consent IDs
     */
    function getRecordConsents(string memory _recordId)
        external
        view
        returns (string[] memory)
    {
        return recordConsents[_recordId];
    }

    /**
     * @dev Check if consent exists
     * @param _consentId Consent identifier
     * @return bool True if exists
     */
    function consentExists(string memory _consentId)
        external
        view
        returns (bool)
    {
        return consents[_consentId].exists;
    }
}
