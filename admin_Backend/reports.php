<?php
require 'db.php';
session_start();

if (!isset($_SESSION['admin_id']) || ($_SESSION['role'] ?? 'Admin') !== 'Admin') {
    header("Location: login.php");
    exit;
}

$result = [];
$type = "";

if (isset($_POST['sales'])) {
    $type = "sales";

    $stmt = $conn->prepare("
        SELECT
            COALESCE(SUM(oi.Quantity), 0) AS TotalBooks,
            COALESCE(SUM(oi.Quantity * oi.UnitPrice), 0) AS TotalSales
        FROM Customer_Order co
        JOIN Order_Item oi ON co.OrderID = oi.OrderID
        WHERE co.OrderDate >= ? AND co.OrderDate < DATE_ADD(?, INTERVAL 1 DAY)
    ");

    $stmt->execute([$_POST['start'], $_POST['end']]);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
}

if (isset($_POST['customers'])) {
    $type = "customers";

    $stmt = $conn->query("
        SELECT a.Username,
               SUM(co.TotalPrice) AS TotalPurchase
        FROM Customer_Order co
        JOIN Customer c ON co.CustomerID = c.AccountID
        JOIN Account a ON c.AccountID = a.AccountID
        WHERE co.OrderDate >= DATE_SUB(NOW(), INTERVAL 3 MONTH)
        GROUP BY c.AccountID, a.Username
        ORDER BY TotalPurchase DESC
        LIMIT 5
    ");

    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
}

if (isset($_POST['books'])) {
    $type = "books";

    $stmt = $conn->prepare("
        SELECT b.ISBN, b.Title,
               SUM(oi.Quantity) AS TotalSold
        FROM Book b
        JOIN Order_Item oi ON b.ISBN = oi.ISBN
        WHERE b.Category = ?
        GROUP BY b.ISBN, b.Title
        ORDER BY TotalSold DESC
        LIMIT 3
    ");

    $stmt->execute([$_POST['category']]);
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
}

if (isset($_POST['ordered'])) {
    $type = "ordered";

    $stmt = $conn->prepare("
        SELECT COUNT(*) AS TotalOrders
        FROM Publisher_Order
        WHERE ISBN = ?
    ");

    $stmt->execute([$_POST['isbn']]);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
}

if (isset($_POST['pending'])) {
    $type = "pending";

    $stmt = $conn->query("
        SELECT PublisherOrderID, ISBN,
               QuantityOrdered, OrderDate
        FROM Publisher_Order
        WHERE OrderStatus = 'Pending'
        ORDER BY OrderDate DESC
    ");

    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>Admin Reports</title>
</head>
<body>

<h2>Admin Reports</h2>

<h3>1. Total Sales in a Period</h3>
<form method="POST">
    Start Date:
    <input type="date" name="start" required>

    End Date:
    <input type="date" name="end" required>

    <button name="sales">Show Report</button>
</form>

<h3>2. Top 5 Customers (Last 3 Months)</h3>
<form method="POST">
    <button name="customers">Show Report</button>
</form>

<h3>3. Top 3 Selling Books by Category</h3>
<form method="POST">
    <select name="category">
        <option>Science</option>
        <option>Art</option>
        <option>Religion</option>
        <option>History</option>
        <option>Geography</option>
    </select>

    <button name="books">Show Report</button>
</form>

<h3>4. Number of Times a Book Was Ordered</h3>
<form method="POST">
    ISBN:
    <input type="text" name="isbn" required>

    <button name="ordered">Show Report</button>
</form>

<h3>5. Pending Publisher Orders</h3>
<form method="POST">
    <button name="pending">Show Report</button>
</form>

<hr>

<?php if ($type == "sales"): ?>

    <h3>Sales Report</h3>
    <p>Total Books Sold: <?php echo $result['TotalBooks']; ?></p>
    <p>Total Sales: <?php echo $result['TotalSales']; ?></p>

<?php elseif ($type == "ordered"): ?>

    <h3>Book Orders Report</h3>
    <p>Total Orders: <?php echo $result['TotalOrders']; ?></p>

<?php elseif ($type == "customers" || $type == "books" || $type == "pending"): ?>

    <table border="1" cellpadding="10">
        <?php if ($type == "customers"): ?>
            <tr>
                <th>Username</th>
                <th>Total Purchase</th>
            </tr>

        <?php elseif ($type == "books"): ?>
            <tr>
                <th>ISBN</th>
                <th>Title</th>
                <th>Total Sold</th>
            </tr>

        <?php else: ?>
            <tr>
                <th>Order ID</th>
                <th>ISBN</th>
                <th>Quantity</th>
                <th>Order Date</th>
            </tr>
        <?php endif; ?>

        <?php foreach ($result as $row): ?>
            <tr>
                <?php foreach ($row as $value): ?>
                    <td><?php echo htmlspecialchars((string)$value); ?></td>
                <?php endforeach; ?>
            </tr>
        <?php endforeach; ?>

    </table>

<?php endif; ?>

<br>
<a href="dashboard.php">Back to Dashboard</a>

</body>
</html>