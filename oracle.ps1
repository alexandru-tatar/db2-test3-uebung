# Optionale Oracle-Datenbank fuer die SQLX-/XMLType-Aufgaben (Windows).
#   .\oracle.ps1 start   Docker-Container starten (beim 1. Mal ca. 1,5 GB Download) + Tabellen anlegen
#   .\oracle.ps1 reset   Tabellen neu anlegen
#   .\oracle.ps1 stop    Container anhalten
param([ValidateSet("start", "reset", "stop")][string]$Befehl = "start")
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$Name = "db2-oracle"
$Image = "gvenzl/oracle-free:slim-faststart"
$VenvPy = "app\.venv\Scripts\python.exe"

function Venv {
  if (-not (Test-Path $VenvPy)) {
    Write-Host "Python-Umgebung anlegen (python-oracledb)..."
    py -3 -m venv app\.venv
    & $VenvPy -m pip install -q oracledb
  }
}

function DockerBereit {
  docker info *> $null
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Docker Desktop starten..."
    Start-Process "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
    for ($i = 0; $i -lt 60; $i++) {
      Start-Sleep 2
      docker info *> $null
      if ($LASTEXITCODE -eq 0) { return }
    }
    throw "Docker startet nicht."
  }
}

switch ($Befehl) {
  "start" {
    Venv
    DockerBereit
    $vorhanden = docker ps -a --format "{{.Names}}" | Where-Object { $_ -eq $Name }
    if ($vorhanden) { docker start $Name | Out-Null }
    else {
      docker run -d --name $Name -p 127.0.0.1:1521:1521 `
        -e ORACLE_PASSWORD=oracle -e APP_USER=db2 -e APP_USER_PASSWORD=db2 $Image | Out-Null
    }
    Write-Host -NoNewline "Warte auf Oracle"
    while ((docker inspect -f "{{.State.Health.Status}}" $Name) -ne "healthy") {
      Write-Host -NoNewline "."; Start-Sleep 3
    }
    Write-Host " bereit."
    & $VenvPy app\tools\oracle_init.py
    Write-Host "Lernumgebung neu starten (lernen.bat), damit SQLX ausgefuehrt wird."
  }
  "reset" { Venv; & $VenvPy app\tools\oracle_init.py }
  "stop"  { docker stop $Name | Out-Null; Write-Host "Oracle gestoppt." }
}
