<?php
// post auth.php that action = register or login or logout
require __DIR__ . '/db.php';
require __DIR__ . '/validate.php';

$data = input();

switch ($_GET['action'] ?? '') {
case 'register':
    $username = field($data, 'username', 50);
    $password = new_password($data, 'password');
    $p = profile_fields($data);

    db()->beginTransaction();
    try {
        query("INSERT INTO Account (Username, PasswordHash, Role) VALUES (?, ?, 'Customer')",
              [$username, password_hash($password, PASSWORD_DEFAULT)]);
        $id = (int) db()->lastInsertId();
        query('INSERT INTO Customer (AccountID, FirstName, LastName, Email, PhoneNumber, ShippingAddress)
               VALUES (?, ?, ?, ?, ?, ?)', [$id, ...$p]);
        db()->commit();
    } catch (PDOException $e) {
        db()->rollBack();
        if ($e->getCode() === '23000') fail('Username or email already exists', 409);
        throw $e;
    }
    ok(['message' => 'Account created']);

case 'login':
    $username = field($data, 'username', 50);
    $password = (string) ($data['password'] ?? '');
    $user = query('SELECT AccountID, PasswordHash, Role FROM Account WHERE Username = ?', [$username])->fetch();
    if (!$user || !password_verify($password, $user['PasswordHash'])) fail('Wrong username or password', 401);

    session_regenerate_id(true);
    $_SESSION['account_id'] = (int) $user['AccountID'];
    $_SESSION['role'] = $user['Role'];
    ok(['role' => $user['Role']]);

case 'logout':
    // Project requirement: logout removes all items in the current cart
    if (($_SESSION['role'] ?? '') === 'Customer') {
        query('DELETE ci FROM Cart_Item ci JOIN Shopping_Cart c ON c.CartID = ci.CartID
               WHERE c.CustomerID = ?', [$_SESSION['account_id']]);
    }
    $_SESSION = [];
    session_destroy();
    ok();

default:
    fail('Unknown action', 404);
}
