# Testing checklist (mapped to the project PDF)

## Setup
- [ ] XAMPP has PHP 8.1 or newer.
- [ ] In phpMyAdmin, DROP the old `bookstore` database (this deletes its data).
- [ ] Import `Database/DDL.sql`, then `Database/Final_Project_Sample data.sql`, with no errors.
- [ ] Open http://localhost/Shelf/Frontend/ and press Ctrl+F5.
- [ ] Logins from `Database/TEST_CREDENTIALS.txt` work.

## Books (admin)
- [ ] Publishers & authors: add one of each.
- [ ] Add a book with a threshold, using that publisher and two authors.
- [ ] Duplicate ISBN, price 0 and negative stock are rejected.
- [ ] Search the book, then edit its details.
- [ ] Negative stock is rejected. In SQL: `UPDATE Book SET QuantityInStock=-1 WHERE ISBN='9780000000003';` gives an error.

## Publisher orders
- [ ] Set a book's stock above its threshold, then lower it one at a time. Exactly one order for 10 appears, when it first goes below.
- [ ] Lowering it further creates no second order.
- [ ] Confirm the order: status is Confirmed and stock rises by 10.

## Search (admin and customer)
- [ ] By ISBN, title, author, publisher.
- [ ] By category, year, price.
- [ ] Results show details and availability.

## Reports
- [ ] Sales between two dates: books sold and total price. Try an empty period.
- [ ] Top 5 customers, last 3 months, highest first.
- [ ] Top 3 books in each of the five categories.
- [ ] Times a chosen book was ordered from the publisher.
- [ ] Pending orders: order ID, ISBN, quantity, date.

## Customer
- [ ] Register with all fields. Duplicate username or email is rejected.
- [ ] A wrong password is rejected.
- [ ] Edit personal details and password, then log in with the new password.
- [ ] Add to cart, view items, line prices and total, remove an item.
- [ ] More copies than in stock is rejected.
- [ ] Checkout with `4111111111111111` and a future expiry succeeds.
- [ ] `4111111111111112` or a past expiry fails.
- [ ] Stock is reduced after checkout.
- [ ] Past orders show order number, date, ISBN, title and total.
- [ ] Add to cart, sign out, sign in: the cart is empty.

## Report and submission (PDF, page 5)
- [ ] Implemented features.
- [ ] ERD diagram.
- [ ] Relational schema.
- [ ] Logic of each screen, including Publishers & authors.
- [ ] Each of the four members' contributions.
- [ ] Final zip opened and tested on a second computer, submitted on time.
