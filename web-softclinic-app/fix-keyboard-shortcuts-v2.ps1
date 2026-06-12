# PowerShell Script to Fix Keyboard Shortcuts - Version 2
# Changes Alt+S to Ctrl+S and ensures it triggers the actual save button

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Keyboard Shortcut Fix Script v2.0" -ForegroundColor Cyan
Write-Host "Fixing Alt+S to Ctrl+S (triggers save button)" -ForegroundColor Cyan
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
$detailedLog = @()

Write-Host "Total files to process: $totalFiles" -ForegroundColor Yellow
Write-Host ""

# Create backup directory
$backupDir = Join-Path $basePath "..\keyboard-shortcuts-backup-v2-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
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
        $detailedLog += "[SKIP] $file - File not found"
        Write-Host ""
        continue
    }
    
    try {
        # Read the file content
        $content = Get-Content -Path $fullPath -Raw -Encoding UTF8
        $originalContent = $content
        $changesMade = $false
        
        # Create backup
        $backupPath = Join-Path $backupDir $file
        $backupFolder = Split-Path $backupPath -Parent
        New-Item -ItemType Directory -Path $backupFolder -Force | Out-Null
        Copy-Item -Path $fullPath -Destination $backupPath -Force
        
        # Pattern 1: Change Alt+S to Ctrl+S for save operations
        # This pattern looks for: event.altKey && event.key.toLowerCase() === 's'
        # And changes to: event.ctrlKey && event.key.toLowerCase() === 's'
        
        # Handle pattern with !event.shiftKey
        if ($content -match 'event\.altKey\s+&&\s+!event\.shiftKey\s+&&\s+event\.key\.toLowerCase\(\)\s+===\s+[''"]s[''"]') {
            $content = $content -replace 'event\.altKey(\s+&&\s+!event\.shiftKey\s+&&\s+event\.key\.toLowerCase\(\)\s+===\s+[''"]s[''"])', 'event.ctrlKey$1'
            $changesMade = $true
            Write-Host "  [FIXED] Changed Alt+S to Ctrl+S (with shift check)" -ForegroundColor Green
            $detailedLog += "[FIXED] $file - Alt+S to Ctrl+S (with shift check)"
        }
        
        # Handle pattern without !event.shiftKey
        if ($content -match 'event\.altKey\s+&&\s+event\.key\.toLowerCase\(\)\s+===\s+[''"]s[''"]' -and $content -notmatch 'event\.altKey\s+&&\s+event\.shiftKey') {
            $content = $content -replace '(\s+)event\.altKey(\s+&&\s+event\.key\.toLowerCase\(\)\s+===\s+[''"]s[''"])', '$1event.ctrlKey$2'
            $changesMade = $true
            Write-Host "  [FIXED] Changed Alt+S to Ctrl+S" -ForegroundColor Green
            $detailedLog += "[FIXED] $file - Alt+S to Ctrl+S"
        }
        
        # Verify that Alt+Shift+C, Alt+Shift+F, Alt+Shift+S are NOT changed
        if ($content -match 'event\.altKey\s+&&\s+event\.shiftKey') {
            Write-Host "  [INFO] Alt+Shift combinations preserved" -ForegroundColor Gray
        }
        
        # Check if any changes were made
        if ($changesMade) {
            # Write the updated content back to the file
            Set-Content -Path $fullPath -Value $content -Encoding UTF8 -NoNewline
            $fixedFiles++
        } else {
            Write-Host "  [INFO] No changes needed" -ForegroundColor Gray
            $detailedLog += "[INFO] $file - No changes needed"
        }
        
    } catch {
        Write-Host "  [ERROR] Failed to process: $_" -ForegroundColor Red
        $errorFiles++
        $detailedLog += "[ERROR] $file - $_"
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

# Save detailed log
$logPath = Join-Path $backupDir "fix-log.txt"
$detailedLog | Out-File -FilePath $logPath -Encoding UTF8
Write-Host "Detailed log saved: $logPath" -ForegroundColor Cyan
Write-Host ""

if ($fixedFiles -gt 0) {
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host "IMPORTANT NEXT STEPS:" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host "1. Rebuild your Angular application: ng build" -ForegroundColor White
    Write-Host "2. Clear browser cache (Ctrl+Shift+Delete)" -ForegroundColor White
    Write-Host "3. Test Ctrl+S in all modules" -ForegroundColor White
    Write-Host ""
    Write-Host "NOTE: Ctrl+S will now trigger the save button click," -ForegroundColor Cyan
    Write-Host "      which includes all form validation." -ForegroundColor Cyan
    Write-Host ""
    Write-Host "If you see 'Invalid Form Data', it means:" -ForegroundColor Yellow
    Write-Host "  - Required fields are empty" -ForegroundColor White
    Write-Host "  - Field values don't match validation rules" -ForegroundColor White
    Write-Host "  - Check browser console (F12) for details" -ForegroundColor White
}

Write-Host ""
Write-Host "Script completed!" -ForegroundColor Green
