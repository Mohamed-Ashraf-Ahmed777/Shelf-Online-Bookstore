<?php
// POST checkout.php {card_number, expiry: "MM/YY"}
require __DIR__ . '/db.php';
$id = require_customer();
$data = input();

function valid_card(string $number): bool {
    if (!preg_match('/^[0-9]{13,19}$/', $number)) return false;
    $sum = 0;
    foreach (str_split(strrev($number)) as $i => $digit) {
        $d = (int) $digit * ($i % 2 ? 2 : 1);
        $sum += $d > 9 ? $d - 9 : $d;
    }
    return $sum % 10 === 0;
}
$number = str_replace([' ', '-'], '', field($data, 'card_number', 30));
if (!valid_card($number)) fail('Invalid card number');
if (!preg_match('#^(0[1-9]|1[0-2])/([0-9]{2})$#', field($data, 'expiry', 5), $m)) fail('Expiry must be MM/YY');
if ('20' . $m[2] . $m[1] < date('Ym')) fail('Card has expired');

db()->beginTransaction();
try {
    // Lock the cart items and books so two checkouts cannot sell the same copy
    $items = query('SELECT ci.ISBN, ci.Quantity, b.SellingPrice, b.Title, b.QuantityInStock
                    FROM Shopping_Cart c
                    JOIN Cart_Item ci ON ci.CartID = c.CartID
                    JOIN Book b ON b.ISBN = ci.ISBN
                    WHERE c.CustomerID = ? ORDER BY ci.ISBN FOR UPDATE', [$id])->fetchAll();
    if (!$items) { db()->rollBack(); fail('Your cart is empty'); }

    foreach ($items as $item) {
        if ($item['Quantity'] > $item['QuantityInStock']) {
            db()->rollBack();
            fail("Not enough stock for {$item['Title']} (available: {$item['QuantityInStock']})", 409);
        }
    }

    query('INSERT INTO Customer_Order (CustomerID) VALUES (?)', [$id]);
    $orderId = (int) db()->lastInsertId();

    // The triggers on Order_Item deduct the stock and update TotalPrice. Do NOT do it here too.
    foreach ($items as $item) {
        query('INSERT INTO Order_Item (OrderID, ISBN, Quantity, UnitPrice) VALUES (?, ?, ?, ?)',
              [$orderId, $item['ISBN'], $item['Quantity'], $item['SellingPrice']]);
    }

    query('DELETE ci FROM Cart_Item ci JOIN Shopping_Cart c ON c.CartID = ci.CartID
           WHERE c.CustomerID = ?', [$id]);
    $total = query('SELECT TotalPrice FROM Customer_Order WHERE OrderID = ?', [$orderId])->fetchColumn();
    db()->commit();
} catch (Throwable $e) {
    if (db()->inTransaction()) db()->rollBack();
    throw $e;
}
ok(['order_id' => $orderId, 'total' => $total]);
