# Rebuild the static page from templates and data. No external dependencies.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding $false

function Read-ProjectFile([string] $relativePath) {
    [System.IO.File]::ReadAllText((Join-Path $root $relativePath), $utf8)
}

function Encode-Text([string] $value) {
    [System.Net.WebUtility]::HtmlEncode($value)
}

function Render-Template([string] $template, [hashtable] $values) {
    # One pass: user text is never interpreted as a template.
    [regex]::Replace($template, '\{\{([a-zA-Z0-9_-]+)\}\}', [System.Text.RegularExpressions.MatchEvaluator] {
        param($match)
        $key = $match.Groups[1].Value
        if (-not $values.ContainsKey($key)) { throw "Missing template value: $key" }
        [string] $values[$key]
    })
}

$reviews = Read-ProjectFile 'data/reviews.json' | ConvertFrom-Json
$cardTemplate = Read-ProjectFile 'components/review-card.html'
$cards = @()
$ids = @{}
foreach ($review in $reviews) {
    if ($review.id -notmatch '^[a-z][a-z0-9-]*$' -or $ids.ContainsKey($review.id)) {
        throw "Invalid or duplicate review id: $($review.id)"
    }
    $ids[$review.id] = $true
    if ([string]::IsNullOrWhiteSpace($review.author) -or -not $review.paragraphs.Count) {
        throw "Review requires an author and text: $($review.id)"
    }
    foreach ($paragraph in $review.paragraphs) {
        if ($paragraph -isnot [string] -or [string]::IsNullOrWhiteSpace($paragraph)) {
            throw "Empty or invalid paragraph: $($review.id)"
        }
    }
    $sourceLabel = Encode-Text $review.source.label
    if ([string]::IsNullOrWhiteSpace($sourceLabel)) { throw "Missing review source: $($review.id)" }
    if ($review.source.url) {
        $uri = $null
        if (-not [uri]::TryCreate($review.source.url, [UriKind]::Absolute, [ref] $uri) -or $uri.Scheme -ne 'https') {
            throw "Review source must be an HTTPS URL: $($review.id)"
        }
        $source = '<a class="review-source review-source-link" href="' + (Encode-Text $review.source.url) + '" target="_blank" rel="noopener noreferrer">' + $sourceLabel + ' <span aria-hidden="true">&#8599;</span></a>'
    } else {
        $source = '<p class="review-source">' + $sourceLabel + '</p>'
    }
    $date = ''
    if ($review.date) {
        $parsedDate = [datetime]::ParseExact($review.date, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture)
        $label = $parsedDate.ToString('d MMMM yyyy', [Globalization.CultureInfo]::GetCultureInfo('ru-RU'))
        $date = '<time datetime="' + (Encode-Text $review.date) + '">' + (Encode-Text $label) + '</time>'
    }
    $paragraphs = @($review.paragraphs | ForEach-Object { '<p>' + (Encode-Text $_) + '</p>' }) -join [Environment]::NewLine
    $cards += Render-Template $cardTemplate @{
        id = $review.id
        author = Encode-Text $review.author
        date = $date
        paragraphs = $paragraphs
        source = $source
    }
}

$serviceData = Read-ProjectFile 'data/services.json' | ConvertFrom-Json
$rates = @{}
$rateTemplate = Read-ProjectFile 'components/duration-rate.html'
$tariffs = @()
foreach ($rate in $serviceData.rates) {
    $minutes = [int] $rate.minutes
    $price = [int] $rate.price
    if ($minutes -le 0 -or $minutes -ne $rate.minutes -or $price -lt 0 -or $price -ne $rate.price -or $rates.ContainsKey($minutes)) {
        throw 'Invalid or duplicate duration rate.'
    }
    $rates[$minutes] = $price
    $tariffs += Render-Template $rateTemplate @{
        minutes = [string] $minutes
        priceLabel = Encode-Text ($price.ToString('N0', [Globalization.CultureInfo]::GetCultureInfo('ru-RU')))
    }
}
$minimumMinutes = [int] $serviceData.minimumMinutes
if (-not $rates.ContainsKey($minimumMinutes)) { throw 'Minimum duration must match a configured rate.' }
$serviceTemplate = Read-ProjectFile 'components/service-duration.html'
$optionTemplate = Read-ProjectFile 'components/duration-option.html'
$serviceChoices = @()
$serviceIds = @{}
foreach ($service in $serviceData.services) {
    if ($service.id -notmatch '^[a-z][a-z0-9-]*$' -or $serviceIds.ContainsKey($service.id) -or [string]::IsNullOrWhiteSpace($service.name)) {
        throw 'Invalid or duplicate service.'
    }
    $serviceIds[$service.id] = $true
    if ([string]::IsNullOrWhiteSpace($service.description)) { throw "Service requires a description: $($service.id)" }
    $options = @()
    $durations = @{}
    foreach ($duration in $service.durations) {
        $minutes = [int] $duration
        if ($minutes -ne $duration -or -not $rates.ContainsKey($minutes) -or $durations.ContainsKey($minutes)) {
            throw "Invalid duration for service: $($service.id)"
        }
        $durations[$minutes] = $true
        $price = $rates[$minutes]
        $options += Render-Template $optionTemplate @{
            id = $service.id
            minutes = [string] $minutes
            price = [string] $price
        }
    }
    if (-not $options.Count) { throw "Service has no durations: $($service.id)" }
    $serviceChoices += Render-Template $serviceTemplate @{
        id = $service.id
        name = Encode-Text $service.name
        description = Encode-Text $service.description
        options = $options -join [Environment]::NewLine
    }
}

$page = Read-ProjectFile 'components/page.html'
$page = [regex]::Replace($page, '\{\{include:([a-z0-9/-]+)\}\}', [System.Text.RegularExpressions.MatchEvaluator] {
    param($match)
    Read-ProjectFile ('components/' + $match.Groups[1].Value + '.html')
})
if (-not $page.Contains('{{reviews}}') -or -not $page.Contains('{{serviceChoices}}') -or -not $page.Contains('{{tariffs}}')) { throw 'Data insertion point is missing.' }
$page = Render-Template $page @{
    reviews = $cards -join [Environment]::NewLine
    serviceChoices = $serviceChoices -join [Environment]::NewLine
    tariffs = $tariffs -join [Environment]::NewLine
    minimumMinutes = [string] $minimumMinutes
}
if ($page -match '\{\{include:') { throw 'Unresolved include in generated page.' }
$page = [regex]::Replace($page, '(?m)[ \t]+(?=\r?$)', '')
[System.IO.File]::WriteAllText((Join-Path $root 'index.html'), $page, $utf8)
Write-Output ("Built index.html with {0} reviews and {1} services." -f $reviews.Count, $serviceChoices.Count)
