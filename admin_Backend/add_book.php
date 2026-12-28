<?php
session_start();
require 'db.php';

if (!isset($_SESSION['admin_id']) || ($_SESSION['role'] ?? 'Admin') !== 'Admin') {
    header("Location: login.php");
    exit;
}

$publishers = $conn->query("SELECT * FROM Publisher")->fetchAll();
$authors = $conn->query("SELECT * FROM Author")->fetchAll();

$message = "";

if (isset($_POST['add'])) {

    try {

        $chosen = array_unique($_POST['authors'] ?? []);
        if (!$chosen) {
            throw new PDOException("A book must have at least one author");
        }

        $conn->beginTransaction();

        $stmt = $conn->prepare(
            "INSERT INTO Book (ISBN, Title, PublicationYear, SellingPrice, Category,
                               QuantityInStock, Threshold, PublisherID)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([
            $_POST['isbn'],
            $_POST['title'],
            $_POST['year'],
            $_POST['price'],
            $_POST['category'],
            $_POST['quantity'],
            $_POST['threshold'],
            $_POST['publisher']
        ]);

        $stmt = $conn->prepare("INSERT INTO Book_Author VALUES (?, ?)");
        foreach ($chosen as $authorId) {
            $stmt->execute([$_POST['isbn'], $authorId]);
        }

        $conn->commit();
        $message = "Book added successfully!";

    } catch (PDOException $e) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }
        $message = "Error adding book!";
    }
}
?>

<h2>Add New Book</h2>

<form method="POST">

ISBN:<br>
<input type="text" name="isbn" required><br><br>

Title:<br>
<input type="text" name="title" required><br><br>

Publication Year:<br>
<input type="number" name="year" required><br><br>

Selling Price:<br>
<input type="number" step="0.01" name="price" required><br><br>

Category:<br>
<select name="category">
    <option>Science</option>
    <option>Art</option>
    <option>Religion</option>
    <option>History</option>
    <option>Geography</option>
</select><br><br>

Quantity:<br>
<input type="number" name="quantity" min="0" required><br><br>

Threshold:<br>
<input type="number" name="threshold" min="0" required><br><br>

Publisher:<br>
<select name="publisher">
    <?php foreach ($publishers as $p) { ?>
        <option value="<?= $p['PublisherID'] ?>">
            <?= htmlspecialchars($p['PublisherName']) ?>
        </option>
    <?php } ?>
</select><br><br>

Authors (Hold Ctrl to select multiple):<br>
<select name="authors[]" multiple required>
    <?php foreach ($authors as $a) { ?>
        <option value="<?= $a['AuthorID'] ?>">
            <?= htmlspecialchars($a['AuthorName']) ?>
        </option>
    <?php } ?>
</select><br><br>

<button type="submit" name="add">Add Book</button>

</form>

<p><?= $message ?></p>

<a href="dashboard.php">Back to Dashboard</a>
