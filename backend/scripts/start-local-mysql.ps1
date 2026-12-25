# Only start the previously provisioned Shixu instance. Never initialize data or control Windows services.
$ErrorActionPreference = 'Stop'
$instance = Join-Path $env:LOCALAPPDATA 'ShixuTea\mysql-3324'
$config = Join-Path $instance 'my.ini'
$server = 'D:\soft\mysql\bin\mysqld.exe'
$port = 3324
$pidFile = Join-Path $instance 'mysqld.pid'
if (!(Test-Path -LiteralPath $config) -or !(Test-Path -LiteralPath (Join-Path $instance 'data\auto.cnf'))) {
    throw "Shixu instance not provisioned in $instance"
}

# Match the private data directory, binding and port before launching the shared executable.
$options = Get-Content -LiteralPath $config
if ($options -notcontains ('datadir=' + $instance.Replace('\', '/') + '/data') -or
    $options -notcontains "port=$port" -or $options -notcontains 'bind-address=127.0.0.1') {
    throw 'The Shixu instance configuration does not match the expected local data directory or port.'
}

function Get-ShixuListener {
    Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue
}

$listener = @(Get-ShixuListener)
if (!$listener.Count) {
    $process = Start-Process -FilePath $server -ArgumentList ('--defaults-file="' + $config + '"') -WorkingDirectory $instance -WindowStyle Hidden -PassThru
    $limit = (Get-Date).AddSeconds(30)
    do {
        Start-Sleep -Milliseconds 400
        if ($process.HasExited) { throw "MySQL exited. See $instance\logs\mysql.err" }
    } until ([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -contains $port -or (Get-Date) -ge $limit)
    $listener = @(Get-ShixuListener)
}

# A port conflict must not trigger a restart or a connection to someone else's instance.
if ($listener.Count -ne 1 -or $listener[0].LocalAddress -ne '127.0.0.1' -or !(Test-Path -LiteralPath $pidFile)) {
    throw "Port $port is unavailable or not owned by the local Shixu instance."
}
$ownerId = [int](Get-Content -LiteralPath $pidFile -Raw)
$owner = Get-CimInstance Win32_Process -Filter "ProcessId=$ownerId"
if ($listener[0].OwningProcess -ne $ownerId -or $owner.ExecutablePath -ne $server -or
    !$owner.CommandLine -or !$owner.CommandLine.Contains($config)) {
    throw "Listener on $port is not the expected Shixu MySQL process."
}
Write-Output "Shixu MySQL is listening on 127.0.0.1:$port (PID $ownerId)."
