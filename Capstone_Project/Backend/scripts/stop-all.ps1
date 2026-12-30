# Stops all AgriConnect processes recorded in Backend/logs/all.pids
$backendRoot = Split-Path -Parent $PSScriptRoot
$pidFile = Join-Path $backendRoot 'logs\all.pids'
if (Test-Path $pidFile) {
    Get-Content $pidFile | ForEach-Object {
        $parts = $_ -split '='
        if ($parts.Length -eq 2) {
            $procId = [int]$parts[1]
            Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
            Write-Output "Stopped $($parts[0]) (PID $procId)"
        }
    }
    Remove-Item -Force $pidFile -ErrorAction SilentlyContinue
} else {
    Write-Output "No Backend/logs/all.pids file found."
}
