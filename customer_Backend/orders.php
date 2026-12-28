<?php
// GET orders.php -> all past orders of the logged-in customer
require __DIR__ . '/db.php';
$id = require_customer();

$rows = query('SELECT o.OrderID, o.OrderDate, o.TotalPrice, i.ISBN, b.Title, i.Quantity, i.UnitPrice
               FROM Customer_Order o
               JOIN Order_Item i ON i.OrderID = o.OrderID
               JOIN Book b ON b.ISBN = i.ISBN
               WHERE o.CustomerID = ?
               ORDER BY o.OrderDate DESC, o.OrderID DESC, b.Title', [$id])->fetchAll();

$orders = [];
foreach ($rows as $r) {
    $orders[$r['OrderID']] ??= [
        'order_id' => $r['OrderID'], 'date' => $r['OrderDate'], 'total' => $r['TotalPrice'], 'items' => [],
    ];
    $orders[$r['OrderID']]['items'][] = [
        'isbn' => $r['ISBN'], 'title' => $r['Title'],
        'quantity' => $r['Quantity'], 'unit_price' => $r['UnitPrice'],
    ];
}
ok(['orders' => array_values($orders)]);
