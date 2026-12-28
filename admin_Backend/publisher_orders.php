<?php
require 'db.php';
session_start();

if (!isset($_SESSION['admin_id']) || ($_SESSION['role'] ?? 'Admin') !== 'Admin') {
    header("Location: login.php");
    exit;
}

$message = "";

if (isset($_POST['confirm'])) {
    $id = $_POST['order_id'];

    $stmt = $conn->prepare("
        UPDATE Publisher_Order
        SET OrderStatus = 'Confirmed'
        WHERE PublisherOrderID = ? AND OrderStatus = 'Pending'
    ");

    $stmt->execute([$id]);
    $message = "Order confirmed successfully!";
}

$stmt = $conn->query("
    SELECT po.PublisherOrderID, po.ISBN, b.Title,
           po.QuantityOrdered, po.OrderDate, po.OrderStatus
    FROM Publisher_Order po
    JOIN Book b ON po.ISBN = b.ISBN
    ORDER BY po.OrderDate DESC
");

$orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
?>

<!DOCTYPE html>
<html>
<head>
    <title>Publisher Orders</title>
</head>
<body>

<h2>Publisher Orders</h2>

<p><?php echo $message; ?></p>

<table border="1" cellpadding="10">
    <tr>
        <th>Order ID</th>
        <th>ISBN</th>
        <th>Book Title</th>
        <th>Quantity</th>
        <th>Order Date</th>
        <th>Status</th>
        <th>Action</th>
    </tr>

    <?php foreach ($orders as $order): ?>
    <tr>
        <td><?php echo $order['PublisherOrderID']; ?></td>
        <td><?php echo htmlspecialchars($order['ISBN']); ?></td>
        <td><?php echo htmlspecialchars($order['Title']); ?></td>
        <td><?php echo $order['QuantityOrdered']; ?></td>
        <td><?php echo $order['OrderDate']; ?></td>
        <td><?php echo $order['OrderStatus']; ?></td>

        <td>
            <?php if ($order['OrderStatus'] == 'Pending'): ?>
                <form method="POST">
                    <input type="hidden" name="order_id"
                           value="<?php echo $order['PublisherOrderID']; ?>">
                    <button type="submit" name="confirm">
                        Confirm
                    </button>
                </form>
            <?php else: ?>
                Confirmed
            <?php endif; ?>
        </td>
    </tr>
    <?php endforeach; ?>

</table>

<br>
<a href="dashboard.php">Back to Dashboard</a>

</body>
</html>