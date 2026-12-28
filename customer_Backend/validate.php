<?php
// Validation shared by register and profile update
function new_password(array $data, string $key): string {
    $password = (string) ($data[$key] ?? '');
    if (strlen($password) < 8 || strlen($password) > 72) fail('Password must be 8 to 72 characters');
    return $password;
}


function profile_fields(array $data): array {
    $first   = field($data, 'first_name', 50);
    $last    = field($data, 'last_name', 50);
    $email   = field($data, 'email', 100);
    $phone   = field($data, 'phone', 20);
    $address = field($data, 'address', 255);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Invalid email');
    if (!preg_match('/^\+?[0-9]{7,15}$/', $phone)) fail('Invalid phone number');
    return [$first, $last, $email, $phone, $address];
}
