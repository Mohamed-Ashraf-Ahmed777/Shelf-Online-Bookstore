<?php
session_start();
require 'db.php';

if (!isset($_SESSION['admin_id']) || ($_SESSION['role'] ?? 'Admin') !== 'Admin') {
    header("Location: login.php");
    exit;
}

$message = "";
$book = null;

if (isset($_POST['search'])) {
    $isbn = $_POST['isbn'];

    $stmt = $conn->prepare("SELECT * FROM Book WHERE ISBN = ?");
    $stmt->execute([$isbn]);
    $book = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$book) {
        $message = "Book not found!";
    }
}

if (isset($_POST['update'])) {
    try {
        $newAuthors = $_POST['authors'] ?? [];
        if (count($newAuthors) == 0) {
            throw new Exception("Select at least one author.");
        }

        $conn->beginTransaction();

        $stmt = $conn->prepare("\n            UPDATE Book SET\n            Title = ?,\n            PublicationYear = ?,\n            SellingPrice = ?,\n            Category = ?,\n            QuantityInStock = ?,\n            Threshold = ?,\n            PublisherID = ?\n            WHERE ISBN = ?\n        ");

        $stmt->execute([
            $_POST['title'],
            $_POST['year'],
            $_POST['price'],
            $_POST['category'],
            $_POST['quantity'],
            $_POST['threshold'],
            $_POST['publisher'],
            $_POST['isbn']
        ]);

        $add = $conn->prepare("INSERT IGNORE INTO Book_Author VALUES (?, ?)");
        foreach ($newAuthors as $authorId) {
            $add->execute([$_POST['isbn'], $authorId]);
        }

        $marks = implode(',', array_fill(0, count($newAuthors), '?'));
        $del = $conn->prepare(
            "DELETE FROM Book_Author WHERE ISBN = ? AND AuthorID NOT IN ($marks)"
        );
        $del->execute(array_merge([$_POST['isbn']], $newAuthors));

        $conn->commit();
        $message = "Book updated successfully!";

        $stmt = $conn->prepare("SELECT * FROM Book WHERE ISBN = ?");
        $stmt->execute([$_POST['isbn']]);
        $book = $stmt->fetch(PDO::FETCH_ASSOC);

    } catch (Throwable $e) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }
        $message = "Error updating book! Please check the entered data and selected authors.";
    }
}

$publishers = $conn->query("SELECT * FROM Publisher")->fetchAll(PDO::FETCH_ASSOC);
$authors = $conn->query("SELECT * FROM Author")->fetchAll(PDO::FETCH_ASSOC);

$bookAuthors = [];
if ($book) {
    $stmt = $conn->prepare("SELECT AuthorID FROM Book_Author WHERE ISBN = ?");
    $stmt->execute([$book['ISBN']]);
    $bookAuthors = $stmt->fetchAll(PDO::FETCH_COLUMN);
}
?>

<h2>Edit Book</h2>

<form method="POST">
    ISBN:
    <input type="text" name="isbn" required>
    <button type="submit" name="search">Search</button>
</form>

<p><?= htmlspecialchars($message) ?></p>

<?php if ($book) { ?>

<form method="POST">
    <input type="hidden" name="isbn" value="<?= htmlspecialchars($book['ISBN']) ?>">

    Title:<br>
    <input type="text" name="title" value="<?= htmlspecialchars($book['Title']) ?>" required>
    <br><br>

    Publication Year:<br>
    <input type="number" name="year" value="<?= htmlspecialchars((string)$book['PublicationYear']) ?>" required>
    <br><br>

    Selling Price:<br>
    <input type="number" step="0.01" min="0.01" name="price" value="<?= htmlspecialchars((string)$book['SellingPrice']) ?>" required>
    <br><br>

    Category:<br>
    <select name="category">
        <?php
        $categories = ['Science', 'Art', 'Religion', 'History', 'Geography'];
        foreach ($categories as $category) {
            $selected = ($book['Category'] == $category) ? 'selected' : '';
            echo '<option value="' . $category . '" ' . $selected . '>' . $category . '</option>';
        }
        ?>
    </select>
    <br><br>

    Quantity:<br>
    <input type="number" name="quantity" min="0" value="<?= htmlspecialchars((string)$book['QuantityInStock']) ?>" required>
    <br><br>

    Threshold:<br>
    <input type="number" name="threshold" min="0" value="<?= htmlspecialchars((string)$book['Threshold']) ?>" required>
    <br><br>

    Publisher:<br>
    <select name="publisher" required>
        <?php foreach ($publishers as $publisher) { ?>
            <option value="<?= $publisher['PublisherID'] ?>" <?= ($book['PublisherID'] == $publisher['PublisherID']) ? 'selected' : '' ?>>
                <?= htmlspecialchars($publisher['PublisherName']) ?>
            </option>
        <?php } ?>
    </select>
    <br><br>

    Authors (Hold Ctrl to select multiple):<br>
    <select name="authors[]" multiple required>
        <?php foreach ($authors as $author) { ?>
            <option value="<?= $author['AuthorID'] ?>" <?= in_array($author['AuthorID'], $bookAuthors) ? 'selected' : '' ?>>
                <?= htmlspecialchars($author['AuthorName']) ?>
            </option>
        <?php } ?>
    </select>
    <br><br>

    <button type="submit" name="update">Update Book</button>
</form>

<?php } ?>

<br>
<a href="dashboard.php">Back to Dashboard</a>
