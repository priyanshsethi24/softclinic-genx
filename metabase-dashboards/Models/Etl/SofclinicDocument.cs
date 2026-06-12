namespace MetabaseApi.Models.Etl
{
    public class SofclinicDocument
    {
        public string Id { get; set; } = string.Empty;
        public string SourceDatabase { get; set; } = string.Empty;
        public string RecordType { get; set; } = string.Empty;
        public string? PatientId { get; set; }
        public string? FullName { get; set; }
        public string? Mobile { get; set; }
        public string? Email { get; set; }
        public string? Gender { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public string? DoctorId { get; set; }
        public string? DoctorName { get; set; }
        public string? FacilityId { get; set; }
        public string? FacilityName { get; set; }
        public string? TenantId { get; set; }
        public string? Department { get; set; }
        public string? Diagnosis { get; set; }
        public decimal? TransactionAmount { get; set; }
        public string? TransactionType { get; set; }
        public string? PaymentStatus { get; set; }
        public string? ItemName { get; set; }
        public int? Quantity { get; set; }
        public string? Category { get; set; }
        public string? EmployeeId { get; set; }
        public string? EmployeeName { get; set; }
        public string? Designation { get; set; }
        public string? Status { get; set; }
        public string? Description { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public DateTime SyncedAt { get; set; } = DateTime.UtcNow;
    }
}
