param(
  [Parameter(Mandatory = $true)]
  [string]$RepoUrl,

  [string]$Branch = 'main'
)

$ErrorActionPreference = 'Stop'
$git = 'C:\Program Files\Git\cmd\git.exe'

if (-not (Test-Path $git)) {
  throw 'Git is not installed. Install it from https://git-scm.com/download/win'
}

if (-not (Test-Path '.git')) {
  & $git init
}

& $git add .

& $git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  & $git commit -m "Silk AI electronics repair assistant - initial release"
} else {
  Write-Host 'No new changes to commit.'
}

& $git branch -M $Branch

$existing = & $git remote
if ($existing -contains 'origin') {
  & $git remote set-url origin $RepoUrl
} else {
  & $git remote add origin $RepoUrl
}

& $git push -u origin $Branch

Write-Host ''
Write-Host 'Code pushed. Open the Actions tab on GitHub to follow the deployment.'
Write-Host 'The permanent URL appears in the Deploy step (actions/deploy-pages).'
