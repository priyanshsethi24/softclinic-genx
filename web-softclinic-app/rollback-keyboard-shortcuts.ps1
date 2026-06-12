# PowerShell Script to Rollback Keyboard Shortcut Changes
# Restores files from the most recent backup

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Keyboard Shortcut Rollback Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Define the base path
$basePath = "d:\heena\softclinic genx\web-softclinic-app"
$projectsPath = Join-Path $basePath "projects"

# Find the most recent backup folder
$backupFolders = Get-ChildItem -Path $basePath -Directory -Filter "keyboard-shortcuts-backup-*" | Sort-Object Name -Descending

if ($backupFolders.Count -eq 0) {
    Write-Host "No backup folders found!" -ForegroundColor Red
    Write-Host "Backup folders should be named: keyboard-shortcuts-backup-YYYYMMDD-HHMMSS" -ForegroundColor Yellow
    Write-Host ""
    exit
}

Write-Host "Available backups:" -ForegroundColor Yellow
for ($i = 0; $i -lt $backupFolders.Count; $i++) {
    Write-Host "  [$i] $($backupFolders[$i].Name) - Created: $($backupFolders[$i].CreationTime)" -ForegroundColor Cyan
}
Write-Host ""

# Ask user to select a backup
$selection = Read-Host "Enter the number of the backup to restore (or 'q' to quit)"

if ($selection -eq 'q') {
    Write-Host "Rollback cancelled." -ForegroundColor Yellow
    exit
}

try {
    $selectedIndex = [int]$selection
    if ($selectedIndex -lt 0 -or $selectedIndex -ge $backupFolders.Count) {
        Write-Host "Invalid selection!" -ForegroundColor Red
        exit
    }
} catch {
    Write-Host "Invalid input!" -ForegroundColor Red
    exit
}

$backupFolder = $backupFolders[$selectedIndex]
$backupPath = $backupFolder.FullName

Write-Host ""
Write-Host "Selected backup: $($backupFolder.Name)" -ForegroundColor Green
Write-Host ""

# Confirm rollback
$confirm = Read-Host "Are you sure you want to rollback? This will overwrite current files. (yes/no)"

if ($confirm -ne "yes") {
    Write-Host "Rollback cancelled." -ForegroundColor Yellow
    exit
}

Write-Host ""
Write-Host "Starting rollback..." -ForegroundColor Yellow
Write-Host ""

# Get all files from backup
$backupFiles = Get-ChildItem -Path $backupPath -File -Recurse

$restoredCount = 0
$errorCount = 0

foreach ($backupFile in $backupFiles) {
    # Calculate relative path
    $relativePath = $backupFile.FullName.Substring($backupPath.Length + 1)
    $targetPath = Join-Path $projectsPath $relativePath
    
    Write-Host "Restoring: $relativePath" -ForegroundColor Cyan
    
    try {
        # Ensure target directory exists
        $targetDir = Split-Path $targetPath -Parent
        if (-not (Test-Path $targetDir)) {
            New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
        }
        
        # Copy file from backup to target
        Copy-Item -Path $backupFile.FullName -Destination $targetPath -Force
        Write-Host "  [OK] Restored successfully" -ForegroundColor Green
        $restoredCount++
    } catch {
        Write-Host "  [ERROR] Failed to restore: $_" -ForegroundColor Red
        $errorCount++
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Rollback Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Files restored: $restoredCount" -ForegroundColor Green
Write-Host "Errors: $errorCount" -ForegroundColor Red
Write-Host ""

if ($restoredCount -gt 0) {
    Write-Host "IMPORTANT: Please rebuild your Angular application!" -ForegroundColor Yellow
    Write-Host "Run: ng build" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Rollback completed!" -ForegroundColor Green
