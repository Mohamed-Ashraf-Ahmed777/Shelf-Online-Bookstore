<?php
session_start();

if (!isset($_SESSION['admin_id']) || ($_SESSION['role'] ?? 'Admin') !== 'Admin') {
    header("Location: login.php");
    exit;
}
?>

<h1>Admin Dashboard</h1>

<h2>Welcome <?= htmlspecialchars($_SESSION['admin_username']) ?></h2>

<hr>

<h3>Book Management</h3>
<a href="add_book.php">Add New Book</a><br><br>
<a href="edit_book.php">Edit Existing Book</a>

<hr>

<h3>Publishers &amp; Authors</h3>
<a href="publishers_authors.php">Manage Publishers &amp; Authors</a>

<hr>

<h3>Publisher Orders</h3>
<a href="publisher_orders.php">View & Confirm Publisher Orders</a>

<hr>

<h3>Reports</h3>
<a href="reports.php">View System Reports</a>

<hr>

<a href="logout.php">Logout</a>
