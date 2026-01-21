// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title MedicalRecordRegistry
 * @dev Smart contract for anchoring medical record hashes to the blockchain
 * Provides immutable proof of existence and integrity verification
 */
contract MedicalRecordRegistry {
    // Struct to store medical record metadata
    struct MedicalRecord {
        bytes32 recordHash;        // Hash of the medical record
        string recordId;           // Off-chain database ID
        address patientAddress;    // Patient's Ethereum address
        address uploaderAddress;   // Who uploaded the record
        uint256 timestamp;         // Block timestamp when anchored
        bool exists;               // Record existence flag
        string category;           // Record category (lab, imaging, etc.)
    }

    // Mapping from recordId to MedicalRecord
    mapping(string => MedicalRecord) private records;

    // Mapping from patient address to array of record IDs
    mapping(address => string[]) private patientRecords;

    // Mapping from hash to recordId for reverse lookups
    mapping(bytes32 => string) private hashToRecordId;

    // Events
    event RecordAnchored(
        string indexed recordId,
        bytes32 indexed recordHash,
        address indexed patientAddress,
        address uploaderAddress,
        uint256 timestamp,
        string category
    );

    event RecordVerified(
        string indexed recordId,
        bytes32 recordHash,
        bool isValid
    );

    /**
     * @dev Anchor a medical record hash to the blockchain
     * @param _recordId Unique identifier from off-chain database
     * @param _recordHash Hash of the medical record content
     * @param _patientAddress Patient's Ethereum address
     * @param _category Record category
     */
    function anchorRecord(
        string memory _recordId,
        bytes32 _recordHash,
        address _patientAddress,
        string memory _category
    ) external returns (bool) {
        require(bytes(_recordId).length > 0, "Record ID cannot be empty");
        require(_recordHash != bytes32(0), "Record hash cannot be zero");
        require(_patientAddress != address(0), "Patient address cannot be zero");
        require(!records[_recordId].exists, "Record already anchored");
        require(bytes(hashToRecordId[_recordHash]).length == 0, "Hash already anchored");

        // Create medical record entry
        records[_recordId] = MedicalRecord({
            recordHash: _recordHash,
            recordId: _recordId,
            patientAddress: _patientAddress,
            uploaderAddress: msg.sender,
            timestamp: block.timestamp,
            exists: true,
            category: _category
        });

        // Add to patient's record list
        patientRecords[_patientAddress].push(_recordId);

        // Map hash to recordId
        hashToRecordId[_recordHash] = _recordId;

        // Emit event
        emit RecordAnchored(
            _recordId,
            _recordHash,
            _patientAddress,
            msg.sender,
            block.timestamp,
            _category
        );

        return true;
    }

    /**
     * @dev Verify a medical record by checking its hash
     * @param _recordId Record identifier
     * @param _recordHash Hash to verify
     * @return bool True if hash matches, false otherwise
     */
    function verifyRecord(
        string memory _recordId,
        bytes32 _recordHash
    ) external returns (bool) {
        require(records[_recordId].exists, "Record does not exist");

        bool isValid = records[_recordId].recordHash == _recordHash;

        emit RecordVerified(_recordId, _recordHash, isValid);

        return isValid;
    }

    /**
     * @dev Get medical record details by ID
     * @param _recordId Record identifier
     * @return recordHash Hash of the record
     * @return patientAddress Patient's address
     * @return uploaderAddress Uploader's address
     * @return timestamp When record was anchored
     * @return category Record category
     */
    function getRecord(string memory _recordId)
        external
        view
        returns (
            bytes32 recordHash,
            address patientAddress,
            address uploaderAddress,
            uint256 timestamp,
            string memory category
        )
    {
        require(records[_recordId].exists, "Record does not exist");

        MedicalRecord memory record = records[_recordId];
        return (
            record.recordHash,
            record.patientAddress,
            record.uploaderAddress,
            record.timestamp,
            record.category
        );
    }

    /**
     * @dev Get all record IDs for a patient
     * @param _patientAddress Patient's Ethereum address
     * @return Array of record IDs
     */
    function getPatientRecords(address _patientAddress)
        external
        view
        returns (string[] memory)
    {
        return patientRecords[_patientAddress];
    }

    /**
     * @dev Check if a record exists
     * @param _recordId Record identifier
     * @return bool True if exists, false otherwise
     */
    function recordExists(string memory _recordId)
        external
        view
        returns (bool)
    {
        return records[_recordId].exists;
    }

    /**
     * @dev Get record ID by hash (reverse lookup)
     * @param _recordHash Hash to look up
     * @return recordId Associated record ID
     */
    function getRecordByHash(bytes32 _recordHash)
        external
        view
        returns (string memory recordId)
    {
        recordId = hashToRecordId[_recordHash];
        require(bytes(recordId).length > 0, "Hash not found");
        return recordId;
    }

    /**
     * @dev Get total number of records for a patient
     * @param _patientAddress Patient's Ethereum address
     * @return count Number of records
     */
    function getPatientRecordCount(address _patientAddress)
        external
        view
        returns (uint256 count)
    {
        return patientRecords[_patientAddress].length;
    }
}
