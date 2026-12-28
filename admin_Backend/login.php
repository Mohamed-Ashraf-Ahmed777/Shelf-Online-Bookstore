<?php
session_start();
require 'db.php';

$message = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $username = $_POST['username'];
    $password = $_POST['password'];

    $stmt = $conn->prepare(
        "SELECT * FROM Account WHERE Username = ? AND Role = 'Admin'"
    );

    $stmt->execute([$username]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($admin && password_verify($password, $admin['PasswordHash'])) {
        session_regenerate_id(true);
        $_SESSION['admin_id'] = $admin['AccountID'];
        $_SESSION['account_id'] = $admin['AccountID'];
        $_SESSION['admin_username'] = $admin['Username'];
        $_SESSION['role'] = 'Admin';

        header("Location: dashboard.php");
        exit;
    } else {
        $message = "Invalid username or password";
    }
}
?>

<h2>Admin Login</h2>

<form method="POST">
    <input type="text" name="username" placeholder="Username" required>
    <br><br>

    <input type="password" name="password" placeholder="Password" required>
    <br><br>

    <button type="submit">Login</button>
</form>

<p><?php echo $message; ?></p>