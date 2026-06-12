# PowerShell Script to Verify Keyboard Shortcuts
# Checks if Alt+S has been properly changed to Ctrl+S

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Keyboard Shortcut Verification Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Define the base path
$basePath = "d:\heena\softclinic genx\web-softclinic-app\projects"

# Define all files to verify
$filesToVerify = @(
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

$issuesFound = @()
$correctFiles = 0
$missingFiles = 0

Write-Host "Checking keyboard shortcuts in $($filesToVerify.Count) files..." -ForegroundColor Yellow
Write-Host ""

foreach ($file in $filesToVerify) {
    $fullPath = Join-Path $basePath $file
    
    if (-not (Test-Path $fullPath)) {
        Write-Host "[MISSING] $file" -ForegroundColor Red
        $missingFiles++
        continue
    }
    
    $content = Get-Content -Path $fullPath -Raw
    
    # Check for old pattern (Alt+S for save)
    if ($content -match 'event\.altKey\s+&&\s+(!event\.shiftKey\s+&&\s+)?event\.key\.toLowerCase\(\)\s+===\s+[''"]s[''"]') {
        Write-Host "[ISSUE] $file - Still using Alt+S for save" -ForegroundColor Red
        $issuesFound += $file
    }
    # Check for new pattern (Ctrl+S for save)
    elseif ($content -match 'event\.ctrlKey\s+&&\s+event\.key\.toLowerCase\(\)\s+===\s+[''"]s[''"]') {
        Write-Host "[OK] $file - Using Ctrl+S correctly" -ForegroundColor Green
        $correctFiles++
    }
    else {
        Write-Host "[INFO] $file - No save shortcut found" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Verification Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Correct files (Ctrl+S): $correctFiles" -ForegroundColor Green
Write-Host "Files with issues: $($issuesFound.Count)" -ForegroundColor Red
Write-Host "Missing files: $missingFiles" -ForegroundColor Yellow
Write-Host ""

if ($issuesFound.Count -gt 0) {
    Write-Host "Files that still need fixing:" -ForegroundColor Red
    foreach ($issue in $issuesFound) {
        Write-Host "  - $issue" -ForegroundColor Red
    }
    Write-Host ""
}

if ($issuesFound.Count -eq 0 -and $missingFiles -eq 0) {
    Write-Host "All keyboard shortcuts are correctly configured! ✓" -ForegroundColor Green
} else {
    Write-Host "Some issues were found. Please review the files listed above." -ForegroundColor Yellow
}

Write-Host ""
