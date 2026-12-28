  <?php
// GET  cart.php -> items, line totals, cart total
// POST cart.php?action=add -> {isbn, quantity}  adds to the current quantity
// POST cart.php?action=update -> {isbn, quantity}  replaces the quantity
// POST cart.php?action=remove -> {isbn}
require __DIR__ . '/db.php';
$id = require_customer();

// Create the cart the first time the customer needs it
query('INSERT IGNORE INTO Shopping_Cart (CustomerID) VALUES (?)', [$id]);
$cartId = query('SELECT CartID FROM Shopping_Cart WHERE CustomerID = ?', [$id])->fetchColumn();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $items = query('SELECT ci.ISBN, b.Title, ci.Quantity, b.SellingPrice AS UnitPrice,
                           ci.Quantity * b.SellingPrice AS LineTotal, b.QuantityInStock
                    FROM Cart_Item ci JOIN Book b ON b.ISBN = ci.ISBN
                    WHERE ci.CartID = ? ORDER BY ci.CartItemID', [$cartId])->fetchAll();
    ok(['items' => $items,
        'total' => number_format(array_sum(array_column($items, 'LineTotal')), 2, '.', '')]);
}

$data = input();
$action = $_GET['action'] ?? '';
$isbn = field($data, 'isbn', 20);

if ($action === 'remove') {
    $st = query('DELETE FROM Cart_Item WHERE CartID = ? AND ISBN = ?', [$cartId, $isbn]);
    if (!$st->rowCount()) fail('Item is not in the cart', 404);
    ok();
}
if ($action !== 'add' && $action !== 'update') fail('Unknown action', 404);

$quantity = filter_var($data['quantity'] ?? 1, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
if ($quantity === false) fail('Quantity must be a positive whole number');

$stock = query('SELECT QuantityInStock FROM Book WHERE ISBN = ?', [$isbn])->fetchColumn();
if ($stock === false) fail('Book not found', 404);

if ($action === 'add') {
    $quantity += (int) query('SELECT Quantity FROM Cart_Item WHERE CartID = ? AND ISBN = ?',
                             [$cartId, $isbn])->fetchColumn();
}
if ($quantity > $stock) fail("Only $stock copies in stock", 409);

query('INSERT INTO Cart_Item (CartID, ISBN, Quantity) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE Quantity = ?', [$cartId, $isbn, $quantity, $quantity]);
ok();
