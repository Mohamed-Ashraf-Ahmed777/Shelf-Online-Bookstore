<div align="center">

# Shelf — Online Bookstore

### A Database-Driven Order Processing System

[![PHP](https://img.shields.io/badge/PHP-8.1%2B-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-MariaDB-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)

*A web-based bookstore for discovering books, managing inventory, and processing customer orders.*

</div>

---

## Overview

**Shelf** is a full-stack online bookstore built around a relational database and an order-processing workflow. It provides separate experiences for customers and administrators, covering the book catalog, shopping cart, checkout, inventory control, publisher replenishment, and management reports.

## Application Preview

### Customer Experience

<table>
  <tr>
    <td width="50%">
      <img src="screenshots/login-and-registration.png" alt="Shelf login and registration screens" width="100%">
      <p align="center"><strong>Authentication</strong></p>
    </td>
    <td width="50%">
      <img src="screenshots/customer-book-catalog.png" alt="Customer book catalog" width="100%">
      <p align="center"><strong>Book Catalog & Search</strong></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="screenshots/shopping-cart.png" alt="Shopping cart" width="100%">
      <p align="center"><strong>Shopping Cart</strong></p>
    </td>
    <td width="50%">
      <img src="screenshots/checkout.png" alt="Checkout form" width="100%">
      <p align="center"><strong>Checkout</strong></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="screenshots/order-history.png" alt="Customer order history" width="100%">
      <p align="center"><strong>Order History</strong></p>
    </td>
    <td width="50%">
      <img src="screenshots/customer-profile.png" alt="Customer profile" width="100%">
      <p align="center"><strong>Customer Profile</strong></p>
    </td>
  </tr>
</table>

### Administration

<table>
  <tr>
    <td width="50%">
      <img src="screenshots/admin-dashboard.png" alt="Admin dashboard" width="100%">
      <p align="center"><strong>Admin Dashboard</strong></p>
    </td>
    <td width="50%">
      <img src="screenshots/book-inventory.png" alt="Book inventory management" width="100%">
      <p align="center"><strong>Book Inventory</strong></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="screenshots/publisher-orders.png" alt="Publisher orders" width="100%">
      <p align="center"><strong>Publisher Orders</strong></p>
    </td>
    <td width="50%">
      <img src="screenshots/admin-reports.png" alt="Admin reports" width="100%">
      <p align="center"><strong>Management Reports</strong></p>
    </td>
  </tr>
</table>

## Key Features

### Customer
- Account registration, login, logout, and profile management.
- Search books by ISBN, title, author, or publisher.
- Filter and sort by category, publication year, and price.
- View book availability and add books to a shopping cart.
- Update cart quantities, remove items, and review totals.
- Complete checkout using validated card details in a simulated payment flow.
- View previous orders and their details.

### Administrator
- Dashboard with inventory, sales, pending publisher orders, and customer summaries.
- Add books with publishers, authors, stock quantities, and reorder thresholds.
- Search and update book details, authors, and inventory.
- Manage publishers and authors.
- Review and confirm publisher replenishment orders.
- Generate sales, customer, category, and publisher-order reports.

### Database Rules & Security
- Relational schema with primary keys, foreign keys, unique constraints, and checks.
- Database triggers enforce stock and order-processing rules.
- Low-stock events automatically generate publisher replenishment orders.
- Prepared statements are used for database queries.
- Passwords are stored as hashes.
- Administrative pages require an authenticated admin session.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Customer Backend | PHP, PDO, JSON API |
| Admin Backend | PHP, PDO, server-rendered pages |
| Database | MySQL / MariaDB |
| Local Server | Apache, PHP 8.1+ (XAMPP) |

## Database Design

The database is designed around the core bookstore entities: accounts, customers, books, authors, publishers, carts, customer orders, order items, and publisher orders.

<p align="center">
  <img src="Database/ERD.png" alt="Shelf bookstore entity relationship diagram" width="100%">
</p>

The SQL schema, sample data, relational schema, and ER diagram are available in the [`Database`](Database/) directory.

## Project Structure

```text
Shelf/
├── admin_Backend/       # Admin pages and management workflows
├── customer_Backend/    # Customer JSON API
├── Database/            # SQL scripts, relational schema, and ERD
├── Frontend/
│   ├── css/
│   ├── js/
│   └── index.html
├── screenshots/         # Application screenshots
└── TESTING_CHECKLIST.md
```

## Getting Started

### Prerequisites
- XAMPP with Apache, MySQL, and PHP 8.1 or newer.
- A web browser.

### Installation

1. Clone the repository into the XAMPP `htdocs` directory:

   ```bash
   git clone https://github.com/Mohamed-Ashraf-Ahmed777/Shelf-Online-Bookstore.git
   ```

2. Start **Apache** and **MySQL** from the XAMPP Control Panel.

3. Open phpMyAdmin and create a database named `bookstore`.

4. Import [`Database/DDL.sql`](Database/DDL.sql).

5. To load the demonstration records, import [`Database/Final_Project_Sample data.sql`](Database/Final_Project_Sample%20data.sql).

6. Configure the database connection in:
   - `admin_Backend/db.php`
   - `customer_Backend/db.php`

   Use the database credentials configured in your local XAMPP environment.

7. Open the application:

   ```text
   http://localhost/Shelf/Frontend/
   ```

> **Note:** Checkout uses a simulated payment validation flow; no real payment is processed.

## Testing

See [`TESTING_CHECKLIST.md`](TESTING_CHECKLIST.md) for the project's testing checklist.

## Team

Developed as a four-member academic project for **Database Systems — Fall 2026**, Faculty of Engineering, Alexandria University.

---

<div align="center">

**Shelf — Online Bookstore**

*Designed to connect readers, books, and order processing in one system.*

</div>
