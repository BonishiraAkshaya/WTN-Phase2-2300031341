# Starts the complete AgriConnect stack (Backend microservices and Angular Frontend)
$ErrorActionPreference = 'Stop'
$backendRoot = Split-Path -Parent $PSScriptRoot
$projectRoot = Split-Path -Parent $backendRoot
$frontendRoot = Join-Path $projectRoot 'Frontend'
$envFile = Join-Path $backendRoot '.env'
$logDir = Join-Path $backendRoot 'logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        if ($line -and -not $line.StartsWith('#') -and $line.Contains('=')) {
            $idx = $line.IndexOf('=')
            $key = $line.Substring(0, $idx).Trim()
            $val = $line.Substring($idx + 1).Trim()
            [Environment]::SetEnvironmentVariable($key, $val, 'Process')
        }
    }
} else {
    throw ".env file not found at $envFile"
}

$services = @(
    @{ Name = 'discovery-server';     Jar = 'services\discovery-server\target\discovery-server-1.0.0-SNAPSHOT.jar';         Port = 8761 },
    @{ Name = 'auth-service';         Jar = 'services\auth-service\target\auth-service-1.0.0-SNAPSHOT.jar';                 Port = 8081 },
    @{ Name = 'user-service';         Jar = 'services\user-service\target\user-service-1.0.0-SNAPSHOT.jar';                 Port = 8082 },
    @{ Name = 'farmer-service';       Jar = 'services\farmer-service\target\farmer-service-1.0.0-SNAPSHOT.jar';             Port = 8083 },
    @{ Name = 'product-service';      Jar = 'services\product-service\target\product-service-1.0.0-SNAPSHOT.jar';           Port = 8084 },
    @{ Name = 'inventory-service';    Jar = 'services\inventory-service\target\inventory-service-1.0.0-SNAPSHOT.jar';       Port = 8085 },
    @{ Name = 'order-service';        Jar = 'services\order-service\target\order-service-1.0.0-SNAPSHOT.jar';               Port = 8086 },
    @{ Name = 'payment-service';      Jar = 'services\payment-service\target\payment-service-1.0.0-SNAPSHOT.jar';           Port = 8087 },
    @{ Name = 'notification-service'; Jar = 'services\notification-service\target\notification-service-1.0.0-SNAPSHOT.jar'; Port = 8088 },
    @{ Name = 'api-gateway';          Jar = 'services\api-gateway\target\api-gateway-1.0.0-SNAPSHOT.jar';                   Port = 8080 }
)

$pids = @()
foreach ($svc in $services) {
    $jarPath = Join-Path $backendRoot $svc.Jar
    if (-not (Test-Path $jarPath)) {
        throw "JAR not found: $jarPath. Run 'mvn -o package -DskipTests' in Backend/ first."
    }
    $outLog = Join-Path $logDir "$($svc.Name).out.log"
    $errLog = Join-Path $logDir "$($svc.Name).err.log"
    $proc = Start-Process -FilePath 'java' `
        -ArgumentList @('-Xms32m', '-Xmx128m', '-XX:+UseSerialGC', '-jar', $jarPath) `
        -WorkingDirectory $backendRoot `
        -RedirectStandardOutput $outLog `
        -RedirectStandardError $errLog `
        -PassThru
    $pids += "$($svc.Name)=$($proc.Id)"
    Write-Output "Started $($svc.Name) (PID $($proc.Id), port $($svc.Port))"

    if ($svc.Name -eq 'discovery-server') {
        for ($i = 1; $i -le 30; $i++) {
            try {
                $r = Invoke-WebRequest -Uri 'http://localhost:8761/actuator/health' -UseBasicParsing -TimeoutSec 2
                if ($r.StatusCode -eq 200) { Write-Output "discovery-server healthy"; break }
            } catch { Start-Sleep -Seconds 2 }
        }
    }
}

# Start Angular Frontend dev server (port 4200)
$feOut = Join-Path $logDir 'frontend.out.log'
$feErr = Join-Path $logDir 'frontend.err.log'
$feProc = Start-Process -FilePath 'cmd.exe' `
    -ArgumentList @('/c', 'npm start') `
    -WorkingDirectory $frontendRoot `
    -RedirectStandardOutput $feOut `
    -RedirectStandardError $feErr `
    -PassThru
$pids += "frontend=$($feProc.Id)"
Write-Output "Started frontend (PID $($feProc.Id), port 4200)"

$pids | Set-Content (Join-Path $logDir 'all.pids')
Write-Output "All AgriConnect services launched. PIDs saved to Backend/logs/all.pids."
