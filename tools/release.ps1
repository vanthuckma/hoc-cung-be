# Hoc cung be - tang phien ban, kiem tra, commit va dua len GitHub Pages (main + gh-pages).
# Duoc goi tu update.bat. Chi dung ky tu ASCII trong tep nay de PowerShell 5 doc dung.
param(
  [ValidateSet('patch', 'minor', 'major')][string]$Bump = 'patch',
  [switch]$Yes,
  [string]$Notes = ''
)
$ErrorActionPreference = 'Stop'
try { [Console]::InputEncoding = [System.Text.Encoding]::UTF8; [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
$Pages = 'https://vanthuckma.github.io/hoc-cung-be/'
$Utf8 = New-Object System.Text.UTF8Encoding($false)
function ReadText($p) { [System.IO.File]::ReadAllText((Join-Path $Root $p), $Utf8) }
function WriteText($p, $t) { [System.IO.File]::WriteAllText((Join-Path $Root $p), $t, $Utf8) }
function Fail($m) { Write-Host $m -ForegroundColor Red; exit 1 }

# 0) Kiem tra moi truong
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Fail 'Chua cai Git. Tai tai https://git-scm.com/download/win roi chay lai.' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Fail 'Chua cai Node.js. Tai ban LTS tai https://nodejs.org roi chay lai.' }
if (-not (Test-Path (Join-Path $Root '.git'))) { Fail ('Thu muc nay khong phai kho git: ' + $Root) }
git config user.name *> $null; if ($LASTEXITCODE -ne 0) { git config user.name 'vanthuckma' }
git config user.email *> $null; if ($LASTEXITCODE -ne 0) { git config user.email 'vanthuckma@users.noreply.github.com' }
$branch = (git branch --show-current).Trim()
if ($branch -ne 'main') { Fail ("Dang o nhanh '" + $branch + "'. Hay chuyen ve main: git checkout main") }
Write-Host 'Dang lay ban moi nhat tu GitHub...' -ForegroundColor DarkGray
git fetch origin main
if ($LASTEXITCODE -ne 0) { Fail 'Khong ket noi duoc GitHub. Kiem tra mang roi chay lai.' }
git merge-base --is-ancestor origin/main HEAD
if ($LASTEXITCODE -ne 0) { Fail 'Tren GitHub co thay doi ma may nay chua co. Chay: git pull origin main  roi chay lai update.bat.' }

# 1) Tinh phien ban moi
$pkg = ReadText 'package.json'
$m = [regex]::Match($pkg, '"version"\s*:\s*"(\d+)\.(\d+)\.(\d+)"')
if (-not $m.Success) { Fail 'Khong doc duoc version trong package.json' }
$p = @([int]$m.Groups[1].Value, [int]$m.Groups[2].Value, [int]$m.Groups[3].Value)
$old = ($p -join '.')
switch ($Bump) { 'major' { $p = @(($p[0] + 1), 0, 0) } 'minor' { $p = @($p[0], ($p[1] + 1), 0) } default { $p = @($p[0], $p[1], ($p[2] + 1)) } }
$new = ($p -join '.')
$date = Get-Date -Format 'yyyy-MM-dd'
$cacheId = (Get-Date -Format 'yyyyMMdd') + '-v' + ($p -join '')

Write-Host ''
Write-Host ('Phien ban: ' + $old + ' -> ' + $new + '   (ma offline: ' + $cacheId + ')') -ForegroundColor Cyan
$changes = @(git status --short)
if ($changes.Count) { Write-Host 'Tep da sua:' -ForegroundColor DarkGray; $changes | Select-Object -First 25 | ForEach-Object { Write-Host ('  ' + $_) } }
else { Write-Host 'Chua co tep nao thay doi (van phat hanh lai de may nguoi dung tai lai ban moi).' -ForegroundColor Yellow }

$notes = $Notes
if (-not $Yes -and -not $notes) { $notes = Read-Host 'Noi dung cap nhat (cach nhau bang dau ;  - Enter de bo qua)' }
if ([string]::IsNullOrWhiteSpace($notes)) { $notes = 'Cai thien va sua loi' }
$list = @($notes.Split(';') | ForEach-Object { $_.Trim() } | Where-Object { $_ })
if (-not $Yes) {
  $ok = Read-Host 'Dong y kiem tra va dua len GitHub? (y/N)'
  if ($ok -ne 'y' -and $ok -ne 'Y') { Write-Host 'Da huy. Khong co tep nao bi thay doi.' -ForegroundColor Yellow; exit 1 }
}

$touched = @('package.json', 'app.js', 'precache.js', 'sw.js', 'CHANGELOG.md')
$backup = @{}; foreach ($f in $touched) { if (Test-Path (Join-Path $Root $f)) { $backup[$f] = ReadText $f } }
function Restore { foreach ($k in $backup.Keys) { WriteText $k $backup[$k] } }

try {
  # 2) Ghi phien ban vao cac tep
  WriteText 'package.json' ($pkg -replace '"version"\s*:\s*"[0-9.]+"', ('"version":"' + $new + '"'))
  WriteText 'app.js' ((ReadText 'app.js') -replace "const APP_VERSION = '[0-9.]+';", ("const APP_VERSION = '" + $new + "';"))
  $pc = (ReadText 'precache.js') -replace "self\.VERSION='[^']*';", ("self.VERSION='" + $cacheId + "';")
  # Tu them vao goi offline cac script/style moi duoc khai bao trong index.html
  $html = ReadText 'index.html'
  $added = @()
  foreach ($mm in [regex]::Matches($html, '(?:src|href)="\./([^"?#]+\.(?:js|css))"')) {
    $f = './' + $mm.Groups[1].Value
    if (-not $pc.Contains('"' + $f + '"') -and -not $pc.Contains("'" + $f + "'") -and (Test-Path (Join-Path $Root $mm.Groups[1].Value))) { $added += $f }
  }
  if ($added.Count) { $pc = $pc.TrimEnd() + "`n`nself.PRECACHE.push(" + (($added | ForEach-Object { '"' + $_ + '"' }) -join ',') + ");`n"; Write-Host ('Them vao goi offline: ' + ($added -join ', ')) -ForegroundColor DarkGray }
  WriteText 'precache.js' $pc
  $sw = ReadText 'sw.js'
  $sw = $sw -replace "precache\.js\?v=[^'`"]+", ('precache.js?v=' + $cacheId)
  $sw = $sw -replace '^// Phi\S+ b\S+ \S+', ('// Phien ban ' + $cacheId)
  WriteText 'sw.js' $sw
  $log = ReadText 'CHANGELOG.md'
  $entry = '## ' + $new + ' (' + $date + ")`n`n" + (($list | ForEach-Object { '- ' + $_ }) -join "`n") + "`n`n"
  $i = $log.IndexOf('## ')
  if ($i -ge 0) { $log = $log.Insert($i, $entry) } else { $log = $log + "`n" + $entry }
  WriteText 'CHANGELOG.md' $log

  # 3) Kiem tra truoc khi dua len
  Write-Host 'Dang kiem tra (npm test)...' -ForegroundColor DarkGray
  node tests/check.cjs
  if ($LASTEXITCODE -ne 0) { throw 'Kiem tra that bai' }
} catch {
  Restore
  Fail ('Dung lai, da tra cac tep phien ban ve nhu cu. Ly do: ' + $_)
}

# 4) Commit va dua len GitHub (main la ma nguon, gh-pages la trang chay that)
git add -A
git commit -q -m ('Hoc cung be ' + $new + ': ' + ($list -join '; '))
if ($LASTEXITCODE -ne 0) { Fail 'Commit khong thanh cong.' }
Write-Host 'Dang tai len GitHub...' -ForegroundColor DarkGray
Write-Host '  Neu hien cua so dang nhap GitHub: chon "Sign in with your browser" (tai khoan vanthuckma).' -ForegroundColor DarkGray
git push origin main
if ($LASTEXITCODE -ne 0) { Fail 'Tai len main KHONG thanh cong (ban da commit tren may; chay lai update.bat sau).' }
git push origin main:gh-pages
if ($LASTEXITCODE -ne 0) { Fail 'Tai len gh-pages KHONG thanh cong. Chay: git push origin main:gh-pages' }
Write-Host ''
Write-Host ('Da phat hanh Hoc cung be ' + $new + '. Sau 1-2 phut: ' + $Pages) -ForegroundColor Green
Write-Host 'May da cai app se nhan ban moi khi mo lai luc co mang (hoac Goc ba me -> Kiem tra ban moi).'
exit 0
