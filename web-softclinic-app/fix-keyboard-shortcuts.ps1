# PowerShell Script to Fix Keyboard Shortcuts
# Changes Alt+S to Ctrl+S for save operations across all components

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Keyboard Shortcut Fix Script" -ForegroundColor Cyan
Write-Host "Changing Alt+S to Ctrl+S for Save" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Define the base path
$basePath = "d:\heena\softclinic genx\web-softclinic-app\projects"

# Define all files that need to be fixed
$filesToFix = @(
    # CPOE Service App
    "cpoe-service-app\src\lib\componets\allergenmaster\allergenmaster-detail.component.ts",
    "cpoe-service-app\src\lib\componets\appointment\appointment-calendar\appointment-calendar.component.ts",
    "cpoe-service-app\src\lib\componets\appointment\appointment-categorys\appointment-categorys-detail.component.ts",
    "cpoe-service-app\src\lib\componets\appointment\appointment-out-patient\appointment-out-patient-detail.component.ts",
    "cpoe-service-app\src\lib\componets\appointment\appointment-slot-type\appointment-slot-type-detail.component.ts",
    "cpoe-service-app\src\lib\componets\appointment\clinic\clinic-detail.component.ts",
    "cpoe-service-app\src\lib\componets\appointment\resource-calendar\resource-calendar-detail.component.ts",
    "cpoe-service-app\src\lib\componets\chief-complaints\chief-complaints-detail.component.ts",
    "cpoe-service-app\src\lib\componets\nursing-work-bench\nursing-work-bench.component.ts",
    
    # Dashboard App
    "dashboard-app\src\lib\components\dashboard2\dashboard2-appoinement-details\dashboard2-appoinement-details.component.ts",
    
    # IPD Service App
    "ipdservice-app\src\lib\Components\admission\admission-detail.component.ts",
    "ipdservice-app\src\lib\Components\bed-transfer\bed-transfer-detail.component.ts",
    "ipdservice-app\src\lib\Components\bed-transfer\list-bedtransfer.component.ts",
    "ipdservice-app\src\lib\Components\discharge\discharge-detail.component.ts",
    
    # Patient Service App
    "patient-service-app\src\lib\componets\patientregistrations\patientregistrations-detail.component.ts",
    "patient-service-app\src\lib\componets\patienttypes\patienttypes-detail.component.ts",
    "patient-service-app\src\lib\componets\registrationtypes\registrationtypes-detail.component.ts"
)

# Counters
$totalFiles = $filesToFix.Count
$fixedFiles = 0
$skippedFiles = 0
$errorFiles = 0

Write-Host "Total files to process: $totalFiles" -ForegroundColor Yellow
Write-Host ""

# Create backup directory
$backupDir = Join-Path $basePath "..\keyboard-shortcuts-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
Write-Host "Backup directory created: $backupDir" -ForegroundColor Green
Write-Host ""

# Process each file
foreach ($file in $filesToFix) {
    $fullPath = Join-Path $basePath $file
    
    Write-Host "Processing: $file" -ForegroundColor Cyan
    
    # Check if file exists
    if (-not (Test-Path $fullPath)) {
        Write-Host "  [SKIP] File not found" -ForegroundColor Yellow
        $skippedFiles++
        Write-Host ""
        continue
    }
    
    try {
        # Read the file content
        $content = Get-Content -Path $fullPath -Raw -Encoding UTF8
        $originalContent = $content
        
        # Create backup
        $backupPath = Join-Path $backupDir $file
        $backupFolder = Split-Path $backupPath -Parent
        New-Item -ItemType Directory -Path $backupFolder -Force | Out-Null
        Copy-Item -Path $fullPath -Destination $backupPath -Force
        
        # Pattern 1: Change "event.altKey && event.key.toLowerCase() === 's'" to "event.ctrlKey && event.key.toLowerCase() === 's'"
        # This handles save operations (Alt+S -> Ctrl+S)
        $pattern1 = 'event\.altKey\s+&&\s+(!event\.shiftKey\s+&&\s+)?event\.key\.toLowerCase\(\)\s+===\s+[''"]s[''"]'
        $replacement1 = 'event.ctrlKey && event.key.toLowerCase() === ''s'''
        
        # Apply the replacement
        $newContent = $content -replace $pattern1, $replacement1
        
        # Check if any changes were made
        if ($content -ne $newContent) {
            # Write the updated content back to the file
            Set-Content -Path $fullPath -Value $newContent -Encoding UTF8 -NoNewline
            Write-Host "  [FIXED] Alt+S changed to Ctrl+S" -ForegroundColor Green
            $fixedFiles++
        } else {
            Write-Host "  [INFO] No changes needed" -ForegroundColor Gray
        }
        
    } catch {
        Write-Host "  [ERROR] Failed to process: $_" -ForegroundColor Red
        $errorFiles++
    }
    
    Write-Host ""
}

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Total files processed: $totalFiles" -ForegroundColor White
Write-Host "Successfully fixed: $fixedFiles" -ForegroundColor Green
Write-Host "Skipped (not found): $skippedFiles" -ForegroundColor Yellow
Write-Host "Errors: $errorFiles" -ForegroundColor Red
Write-Host ""
Write-Host "Backup location: $backupDir" -ForegroundColor Cyan
Write-Host ""

if ($fixedFiles -gt 0) {
    Write-Host "IMPORTANT: Please rebuild your Angular application for changes to take effect!" -ForegroundColor Yellow
    Write-Host "Run: ng build" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Script completed!" -ForegroundColor Green
