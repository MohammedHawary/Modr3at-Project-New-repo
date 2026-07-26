#!/usr/bin/env pwsh
param(
    [string]$BaseUrl = "http://localhost:3001/api/v1",
    [string]$Username = "admin",
    [SecureString]$Password = "admin"
)

$ErrorActionPreference = "Stop"
$OutputFile = Join-Path $PSScriptRoot "api-test-results.md"
$Headers = @{ "Content-Type" = "application/json" }

function Write-MD {
    param([string]$Content)
    Add-Content -Path $OutputFile -Value $Content -Encoding UTF8
}

function Get-Token {
    Write-Host "`n[1/6] Logging in..."
    $body = @{ username = $Username; password = $Password } | ConvertTo-Json
    try {
        $resp = Invoke-RestMethod -Uri "$BaseUrl/auth/login" -Method POST -Headers $Headers -Body $body
        $token = $resp.accessToken
        Write-Host "  Token: $($token.Substring(0, 20))..."
        return $token
    } catch {
        Write-Host "  FAIL: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

function Test-Endpoint {
    param(
        [string]$Title,
        [string]$Method,
        [string]$Url,
        [string]$Payload,
        [hashtable]$ExtraHeaders = @{}
    )

    Write-Host "`n[TEST] $Title"
    $allHeaders = $Headers.Clone()
    foreach ($k in $ExtraHeaders.Keys) { $allHeaders[$k] = $ExtraHeaders[$k] }

    $splat = @{ Method = $Method; Uri = $Url; Headers = $allHeaders; UseBasicParsing = $true }
    if ($Payload) { $splat["Body"] = $Payload }

    $status = "N/A"
    $response = ""
    try {
        $resp = Invoke-WebRequest @splat
        $status = $resp.StatusCode
        $response = $resp.Content
        Write-Host "  Status: $status" -ForegroundColor Green
    } catch {
        $status = $_.Exception.Response.StatusCode.value__
        $response = $_.ErrorDetails.Message
        Write-Host "  Status: $status" -ForegroundColor Yellow
    }

    # Write to MD
    Write-MD "`n### $Title"
    Write-MD "- **Method:** $Method"
    Write-MD "- **URL:** $Url"
    if ($Payload) {
        $prettyPayload = $Payload | ConvertFrom-Json | ConvertTo-Json -Depth 10
        Write-MD "- **Payload:**"
        Write-MD '```json'
        Write-MD $prettyPayload
        Write-MD '```'
    }
    Write-MD "- **Status:** $status"
    Write-MD "- **Response:**"
    Write-MD '```json'
    try {
        $prettyResp = $response | ConvertFrom-Json | ConvertTo-Json -Depth 10
        Write-MD $prettyResp
    } catch {
        Write-MD $response
    }
    Write-MD '```'
}

# Initialize output file
Write-MD "# API Test Results"
Write-MD "**Date:** $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-MD "**Base URL:** $BaseUrl"
Write-MD "**User:** $Username"
Write-MD ""

# Login
$token = Get-Token
if (-not $token) {
    Write-Host "`nFATAL: Cannot get token. Abort." -ForegroundColor Red
    exit 1
}
$AuthHeaders = @{
    "Content-Type"  = "application/json"
    "Authorization" = "Bearer $token"
}

# Test 1: Create Soldier (success)
Test-Endpoint `
    -Title "Create Soldier (Success)" `
    -Method "POST" `
    -Url "$BaseUrl/soldiers" `
    -Payload (@{
        name = "Test Soldier"
        militaryNumber = "TEST-$(Get-Random)"
        registryNumber = "999"
        weapon = "آلي"
        religion = "MUSLIM"
        governorate = "القاهرة"
        maritalStatus = "SINGLE"
        attendance = "PRESENT"
    } | ConvertTo-Json -Depth 10) `
    -ExtraHeaders $AuthHeaders

# Test 2: Create Soldier (duplicate military number)
Test-Endpoint `
    -Title "Create Soldier (Duplicate Military Number)" `
    -Method "POST" `
    -Url "$BaseUrl/soldiers" `
    -Payload (@{
        name = "Test Soldier 2"
        militaryNumber = "DUPLICATE-TEST-001"
        registryNumber = "999"
    } | ConvertTo-Json -Depth 10) `
    -ExtraHeaders $AuthHeaders

# Get a soldier ID for next tests
Write-Host "`n[Prep] Fetching soldier IDs..."
$soldiers = Invoke-RestMethod -Uri "$BaseUrl/soldiers?limit=5" -Headers $AuthHeaders
$soldierIds = $soldiers.data | Select-Object -First 3 -ExpandProperty id
Write-Host "  Found $($soldierIds.Count) soldier IDs"

# Test 3: Bulk Update (empty string = NULL)
Test-Endpoint `
    -Title "Bulk Update (empty strings become NULL)" `
    -Method "POST" `
    -Url "$BaseUrl/soldiers/bulk-update" `
    -Payload (@{
        soldierIds = @($soldierIds)
        unitId = ""
        subUnitId = ""
        barracksId = ""
        economicStatus = ""
    } | ConvertTo-Json -Depth 10) `
    -ExtraHeaders $AuthHeaders

# Test 4: Bulk Update (null = skip)
Test-Endpoint `
    -Title "Bulk Update (null values skipped)" `
    -Method "POST" `
    -Url "$BaseUrl/soldiers/bulk-update" `
    -Payload (@{
        soldierIds = @($soldierIds)
        attendance = "PRESENT"
        unitId = $null
        subUnitId = $null
    } | ConvertTo-Json -Depth 10) `
    -ExtraHeaders $AuthHeaders

# Test 5: Bulk Attendance
Test-Endpoint `
    -Title "Bulk Attendance Update" `
    -Method "POST" `
    -Url "$BaseUrl/soldiers/bulk-attendance" `
    -Payload (@{
        soldierIds = @($soldierIds)
        attendance = "ABSENT"
        secondaryAttendance = ""
    } | ConvertTo-Json -Depth 10) `
    -ExtraHeaders $AuthHeaders

# Test 6: Get Phases (to find one to delete)
Write-Host "`n[Prep] Fetching phases..."
$phases = Invoke-RestMethod -Uri "$BaseUrl/phases?limit=5" -Headers $AuthHeaders
Write-Host "  Found $($phases.data.Count) phases"

# Test 7: Create a test phase
Test-Endpoint `
    -Title "Create Test Phase" `
    -Method "POST" `
    -Url "$BaseUrl/phases" `
    -Payload (@{
        name = "Test Phase $(Get-Random)"
        year = "2099"
        expectedCount = 10
    } | ConvertTo-Json -Depth 10) `
    -ExtraHeaders $AuthHeaders

# Get the created phase ID
$phases2 = Invoke-RestMethod -Uri "$BaseUrl/phases?search=Test%20Phase&limit=1" -Headers $AuthHeaders
if ($phases2.data.Count -gt 0) {
    $testPhaseId = $phases2.data[0].id
    Write-Host "  Created test phase ID: $testPhaseId"

    # Test 8: Delete Phase Cascade
    Test-Endpoint `
        -Title "Delete Phase Cascade" `
        -Method "DELETE" `
        -Url "$BaseUrl/phases/$testPhaseId" `
        -ExtraHeaders $AuthHeaders
}

Write-Host "`n[Done] Results written to: $OutputFile" -ForegroundColor Green
Write-Host "Open it with: code $OutputFile"
