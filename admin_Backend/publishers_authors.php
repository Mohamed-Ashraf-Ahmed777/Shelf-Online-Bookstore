<?php
session_start();
require 'db.php';

if (!isset($_SESSION['admin_id']) || ($_SESSION['role'] ?? 'Admin') !== 'Admin') {
    header("Location: login.php");
    exit;
}

$message = "";

try {
    if (isset($_POST['add_publisher'])) {
        $name = trim($_POST['name'] ?? '');
        $address = trim($_POST['address'] ?? '');
        $telephone = trim($_POST['telephone'] ?? '');

        if ($name === '' || $address === '' || !preg_match('/^\+?[0-9]{7,15}$/', $telephone)) {
            $message = "Enter a name, an address and a valid telephone number.";
        } else {
            $stmt = $conn->prepare("INSERT INTO Publisher (PublisherName, Address, Telephone) VALUES (?, ?, ?)");
            $stmt->execute([$name, $address, $telephone]);
            $message = "Publisher added successfully!";
        }
    }

    if (isset($_POST['add_author'])) {
        $name = trim($_POST['name'] ?? '');

        if ($name === '') {
            $message = "Enter the author name.";
        } else {
            $stmt = $conn->prepare("INSERT INTO Author (AuthorName) VALUES (?)");
            $stmt->execute([$name]);
            $message = "Author added successfully!";
        }
    }
} catch (PDOException $e) {
    $message = "Error saving. Please check the entered data.";
}

$publishers = $conn->query("SELECT PublisherID, PublisherName, Address, Telephone FROM Publisher ORDER BY PublisherName")->fetchAll(PDO::FETCH_NUM);
$authors = $conn->query("SELECT AuthorID, AuthorName FROM Author ORDER BY AuthorName")->fetchAll(PDO::FETCH_NUM);

function show_rows(array $rows): void {
    foreach ($rows as $row) {
        echo '<tr>';
        foreach ($row as $value) {
            echo '<td>' . htmlspecialchars((string)$value) . '</td>';
        }
        echo '</tr>';
    }
}
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Publishers and Authors</title>
</head>
<body>

<h2>Publishers &amp; Authors</h2>
<p><?= htmlspecialchars($message) ?></p>

<h3>Add Publisher</h3>
<form method="POST">
    <input type="text" name="name" placeholder="Name" maxlength="150" required>
    <input type="text" name="address" placeholder="Address" maxlength="255" required>
    <input type="text" name="telephone" placeholder="Telephone" maxlength="20" required>
    <button type="submit" name="add_publisher">Add Publisher</button>
</form>

<div id="publishers">
<table border="1" cellpadding="8">
    <tr><th>ID</th><th>Name</th><th>Address</th><th>Telephone</th></tr>
    <?php show_rows($publishers); ?>
</table>
</div>

<h3>Add Author</h3>
<form method="POST">
    <input type="text" name="name" placeholder="Author name" maxlength="150" required>
    <button type="submit" name="add_author">Add Author</button>
</form>

<div id="authors">
<table border="1" cellpadding="8">
    <tr><th>ID</th><th>Name</th></tr>
    <?php show_rows($authors); ?>
</table>
</div>

<br>
<a href="dashboard.php">Back to Dashboard</a>

</body>
</html>
