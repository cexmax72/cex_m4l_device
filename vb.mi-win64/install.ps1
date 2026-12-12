# install.ps1 - installs the Windows builds of the vb.mi objects used by the cex_* devices
# into Documents\Max 9\Packages\vb.mi (creates the package if missing, overwrites same-name objects).
# Usage (PowerShell, from this folder or anywhere):
#   powershell -ExecutionPolicy Bypass -File install.ps1
# Close Live and Max first: Windows cannot overwrite an object that is loaded.

param([string]$Package = '')   # optional: another package folder (for tests)

$ErrorActionPreference = 'Stop'
$src = $PSScriptRoot
$docs = [Environment]::GetFolderPath('MyDocuments')
$pkg = if ($Package) { $Package } else { Join-Path $docs 'Max 9\Packages\vb.mi' }
$ext = Join-Path $pkg 'externals'

if (-not $Package -and (Get-Process -Name 'Max', 'Ableton Live*' -ErrorAction SilentlyContinue)) {
	Write-Warning 'Live or Max is running: close them and run the script again.'
	exit 1
}

New-Item -ItemType Directory -Force -Path $ext | Out-Null

# package files: only if the package does not have them yet
foreach ($f in 'package-info.json', 'License.md') {
	$dst = Join-Path $pkg $f
	if (-not (Test-Path $dst)) { Copy-Item (Join-Path $src $f) $dst }
}

# objects: back up the ones that will be replaced, then copy
$backup = Join-Path $pkg ('externals_backup_' + (Get-Date -Format 'yyyyMMdd_HHmmss'))
$n = 0
foreach ($f in Get-ChildItem (Join-Path $src 'externals\*.mxe64')) {
	$dst = Join-Path $ext $f.Name
	if (Test-Path $dst) {
		if ((Get-FileHash $dst).Hash -eq (Get-FileHash $f.FullName).Hash) { continue }
		New-Item -ItemType Directory -Force -Path $backup | Out-Null
		Copy-Item $dst $backup
	}
	Copy-Item $f.FullName $dst -Force
	$n++
	Write-Host ('  installed ' + $f.Name)
}

Write-Host ''
Write-Host ("vb.mi: $n objects installed in $ext")
if (Test-Path $backup) { Write-Host ("Replaced objects saved in $backup") }
Write-Host 'Restart Live to load them.'
