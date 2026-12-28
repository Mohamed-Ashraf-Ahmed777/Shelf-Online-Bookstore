<?php
// GET profile.php  -> current data
// POST profile.php -> update data (send current_password + new_password to change the password)
require __DIR__ . '/db.php';
require __DIR__ . '/validate.php';

$id = require_customer();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    ok(['profile' => query(
        'SELECT a.Username, c.FirstName, c.LastName, c.Email, c.PhoneNumber, c.ShippingAddress
         FROM Account a JOIN Customer c ON c.AccountID = a.AccountID WHERE a.AccountID = ?', [$id])->fetch()]);
}

$data = input();
$username = field($data, 'username', 50);
$p = profile_fields($data);

$hash = null;
if (($data['new_password'] ?? '') !== '') {
    $new = new_password($data, 'new_password');
    $old = query('SELECT PasswordHash FROM Account WHERE AccountID = ?', [$id])->fetchColumn();
    if (!password_verify((string) ($data['current_password'] ?? ''), $old)) fail('Current password is wrong', 403);
    $hash = password_hash($new, PASSWORD_DEFAULT);
}

db()->beginTransaction();
try {
    query('UPDATE Account SET Username = ?, PasswordHash = COALESCE(?, PasswordHash) WHERE AccountID = ?',
          [$username, $hash, $id]);
    query('UPDATE Customer SET FirstName = ?, LastName = ?, Email = ?, PhoneNumber = ?, ShippingAddress = ?
           WHERE AccountID = ?', [...$p, $id]);
    db()->commit();
} catch (PDOException $e) {
    db()->rollBack();
    if ($e->getCode() === '23000') fail('Username or email already exists', 409);
    throw $e;
}
ok(['message' => 'Profile updated']);
