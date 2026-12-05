<?php
declare(strict_types=1);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../pages/contact.html');
    exit;
}

if (!empty($_POST['website'] ?? '')) {
    http_response_code(400);
    exit('Invalid submission.');
}

function clean(string $value): string {
    return trim(str_replace(["\r", "\n"], ' ', strip_tags($value)));
}

$name = clean((string)($_POST['name'] ?? ''));
$email = filter_var(trim((string)($_POST['email'] ?? '')), FILTER_VALIDATE_EMAIL);
$allowedActivities = ['Beaches & Relaxation', 'Ancient Heritage', 'Tea & Plantations', 'Wildlife Safaris', 'Hiking & Nature', 'Surfing', 'Kite Surfing', 'Whale Watching', 'Food & Culinary Experiences'];
$submittedActivities = is_array($_POST['activities'] ?? null) ? $_POST['activities'] : [];
$activities = array_values(array_intersect($allowedActivities, array_map('strval', $submittedActivities)));
$allowedTransportServices = ['Airport Transfer', 'Private Driver', 'Self-Drive Car Hire', 'Full Holiday Package', 'Custom Tour'];
$submittedTransportServices = is_array($_POST['transport_services'] ?? null) ? $_POST['transport_services'] : [];
$transportServices = array_values(array_intersect($allowedTransportServices, array_map('strval', $submittedTransportServices)));
$flightOptions = ['own' => 'I’ll book my own flights', 'organise' => 'Please organise my flights', 'booked' => 'I’ve booked my flights'];
$flightArrangement = (string)($_POST['flight_arrangement'] ?? '');
$flightDetailsTiming = (string)($_POST['flight_details_timing'] ?? '');
$holidayBudgetCurrency = in_array((string)($_POST['holiday_budget_currency'] ?? ''), ['AUD', 'USD'], true)
    ? (string)$_POST['holiday_budget_currency']
    : 'AUD';
$formType = (string)($_POST['form_type'] ?? 'holiday');

if (
    $name === '' ||
    !$email ||
    ($formType === 'transport_only' && !$transportServices) ||
    ($formType !== 'transport_only' && !isset($flightOptions[$flightArrangement])) ||
    ($formType !== 'transport_only' && $flightArrangement === 'booked' && !in_array($flightDetailsTiming, ['now', 'later'], true)) ||
    ($formType !== 'transport_only' && $flightArrangement === 'organise' && clean((string)($_POST['departure_city'] ?? '')) === '')
) {
    http_response_code(422);
    exit('Please provide a valid name and email address.');
}

$fields = $formType === 'transport_only' ? [
    'Enquiry type' => 'Transport quote',
    'Name' => $name,
    'Email' => (string)$email,
    'Phone' => clean((string)($_POST['phone'] ?? '')),
    'Transport services' => implode(', ', $transportServices),
] : [
    'Name' => $name,
    'Email' => (string)$email,
    'Phone' => clean((string)($_POST['phone'] ?? '')),
    'Travel month' => clean((string)($_POST['travel_month'] ?? '')),
    'Travellers' => clean((string)($_POST['travellers'] ?? '')),
    'Trip length' => clean((string)($_POST['duration'] ?? '')),
    'Estimated total budget' => ($holidayBudget = clean((string)($_POST['holiday_budget'] ?? ''))) !== '' ? $holidayBudgetCurrency . ' ' . $holidayBudget : 'Not provided',
    'Flight arrangement' => $flightOptions[$flightArrangement],
    'Preferred activities' => $activities ? implode(', ', $activities) : 'None selected',
    'Transport services' => $transportServices ? implode(', ', $transportServices) : 'None selected',
];

if (in_array('Airport Transfer', $transportServices, true)) {
    $fields += [
        'Transfer arrival airport' => clean((string)($_POST['transport_arrival_airport'] ?? '')),
        'Transfer pickup date' => clean((string)($_POST['transport_pickup_date'] ?? '')),
        'Transfer pickup time' => clean((string)($_POST['transport_pickup_time'] ?? '')),
        'Transfer pickup location' => clean((string)($_POST['transport_pickup_location'] ?? '')),
        'Transfer destination' => clean((string)($_POST['transport_destination'] ?? '')),
        'Transfer passengers' => clean((string)($_POST['transport_passengers'] ?? '')),
    ];
}

if (in_array('Private Driver', $transportServices, true)) {
    $fields += [
        'Driver start date' => clean((string)($_POST['driver_start_date'] ?? '')),
        'Driver end date' => clean((string)($_POST['driver_end_date'] ?? '')),
        'Driver pickup location' => clean((string)($_POST['driver_pickup_location'] ?? '')),
        'Driver approximate route' => trim(strip_tags((string)($_POST['driver_route'] ?? ''))),
        'Driver travellers' => clean((string)($_POST['driver_travellers'] ?? '')),
    ];
}

if ($formType !== 'transport_only' && $flightArrangement === 'organise') {
    $fields += [
        'Departure city' => clean((string)($_POST['departure_city'] ?? '')),
        'Preferred departure date' => clean((string)($_POST['preferred_departure_date'] ?? '')),
        'Preferred return date' => clean((string)($_POST['preferred_return_date'] ?? '')),
        'Travel dates flexible' => clean((string)($_POST['dates_flexible'] ?? '')),
        'Flexibility' => clean((string)($_POST['flexibility'] ?? '')),
        'Flight preference' => clean((string)($_POST['flight_preference'] ?? '')),
        'Maximum flight budget' => clean((string)($_POST['flight_budget'] ?? '')),
        'Preferred airline' => clean((string)($_POST['preferred_airline'] ?? '')),
        'Seat preference' => clean((string)($_POST['seat_preference'] ?? '')),
        'Cabin class' => clean((string)($_POST['cabin_class'] ?? '')),
        'Additional flight requests' => trim(strip_tags((string)($_POST['flight_requests'] ?? ''))),
    ];
} elseif ($formType !== 'transport_only' && $flightArrangement === 'booked') {
    $fields['Flight details'] = $flightDetailsTiming === 'now' ? 'Providing now' : 'Providing later';
    if ($flightDetailsTiming === 'now') {
        $fields += [
            'Arrival airport' => clean((string)($_POST['arrival_airport'] ?? '')),
            'Arrival date' => clean((string)($_POST['arrival_date'] ?? '')),
            'Arrival time' => clean((string)($_POST['arrival_time'] ?? '')),
            'Arrival flight number' => clean((string)($_POST['arrival_flight_number'] ?? '')),
            'Departure date' => clean((string)($_POST['booked_departure_date'] ?? '')),
            'Departure time' => clean((string)($_POST['booked_departure_time'] ?? '')),
            'Departure flight number' => clean((string)($_POST['departure_flight_number'] ?? '')),
        ];
    }
}

$body = '';
foreach ($fields as $label => $value) {
    $body .= $label . ": " . $value . "\n";
}

$sent = mail(
    'hello@meharajourneys.com.au',
    ($formType === 'transport_only' ? 'New transport quote request from ' : 'New website enquiry from ') . $name,
    $body,
    "From: Mehara Journeys Website <hello@meharajourneys.com.au>\r\nReply-To: " . $email
);

$title = $sent ? 'Thank you' : 'Enquiry received';
$message = $sent
    ? 'Your journey starts here. We will be in touch soon.'
    : 'Your server is not configured for email yet. Please email hello@meharajourneys.com.au directly.';
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow">
    <meta name="theme-color" content="#173f3a">
    <link rel="icon" type="image/png" href="../assets/img/elephant-mark.png">
    <title><?= htmlspecialchars($title) ?> | Mehara Journeys</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&amp;family=Playfair+Display:ital,wght@0,600;0,700;1,600&amp;display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../assets/css/tailwind.min.css">
    <link rel="stylesheet" href="../assets/css/main.css">
</head>
<body class="grid min-h-screen place-items-center bg-[#173f3a] p-6">
    <main class="max-w-xl rounded-[2rem] bg-[#fffaf1] p-12 text-center">
        <span class="text-4xl text-[#c85e3e]">✦</span>
        <h1 class="mt-4 text-5xl"><?= htmlspecialchars($title) ?></h1>
        <p class="mt-5 text-lg text-[#173f3a]/70"><?= htmlspecialchars($message) ?></p>
        <a
            class="mt-8 inline-block rounded-full bg-[#c85e3e] px-7 py-4 font-bold text-white"
            href="../index.html"
        >Back to home</a>
    </main>
</body>
</html>
