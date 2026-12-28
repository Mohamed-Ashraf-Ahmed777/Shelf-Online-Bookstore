-- Sample Data for the bookstore database


USE bookstore;

-- 1. ACCOUNTS
INSERT INTO Account (AccountID, Username, PasswordHash, Role) VALUES
(1, 'admin1', '$2y$12$IXPVf8S/NJr5VmjqpO4gweGFVkPnSiodMegSM9siu4wY24gXMCAwe', 'Admin'),
(2, 'admin2', '$2y$12$IXPVf8S/NJr5VmjqpO4gweGFVkPnSiodMegSM9siu4wY24gXMCAwe', 'Admin'),
(3, 'admin3', '$2y$12$IXPVf8S/NJr5VmjqpO4gweGFVkPnSiodMegSM9siu4wY24gXMCAwe', 'Admin'),
(4, 'admin4', '$2y$12$IXPVf8S/NJr5VmjqpO4gweGFVkPnSiodMegSM9siu4wY24gXMCAwe', 'Admin'),
(5, 'customer01', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(6, 'customer02', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(7, 'customer03', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(8, 'customer04', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(9, 'customer05', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(10, 'customer06', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(11, 'customer07', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(12, 'customer08', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(13, 'customer09', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(14, 'customer10', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(15, 'customer11', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer'),
(16, 'customer12', '$2y$12$uCicWaGZ5j6hLdDiAgvxjO0MSWgZN9H8fgGNE1IBa2zs6NMBnZn1u', 'Customer');

-- 2. CUSTOMER PROFILES
INSERT INTO Customer (AccountID, FirstName, LastName, Email, PhoneNumber, ShippingAddress) VALUES
(5, 'Omar', 'Hassan', 'customer01@example.com', '+201010000001', '1 Nile Street, Alexandria, Egypt'),
(6, 'Mariam', 'Ali', 'customer02@example.com', '+201010000002', '2 Tahrir Street, Alexandria, Egypt'),
(7, 'Youssef', 'Ibrahim', 'customer03@example.com', '+201010000003', '3 Corniche Road, Alexandria, Egypt'),
(8, 'Nour', 'Mahmoud', 'customer04@example.com', '+201010000004', '4 El-Horreya Avenue, Alexandria, Egypt'),
(9, 'Ahmed', 'Khaled', 'customer05@example.com', '+201010000005', '5 Nile Street, Alexandria, Egypt'),
(10, 'Salma', 'Samir', 'customer06@example.com', '+201010000006', '6 Tahrir Street, Alexandria, Egypt'),
(11, 'Kareem', 'Adel', 'customer07@example.com', '+201010000007', '7 Corniche Road, Alexandria, Egypt'),
(12, 'Laila', 'Nabil', 'customer08@example.com', '+201010000008', '8 El-Horreya Avenue, Alexandria, Egypt'),
(13, 'Mostafa', 'Fathy', 'customer09@example.com', '+201010000009', '9 Nile Street, Alexandria, Egypt'),
(14, 'Hana', 'Rashad', 'customer10@example.com', '+201010000010', '10 Tahrir Street, Alexandria, Egypt'),
(15, 'Ziad', 'Tarek', 'customer11@example.com', '+201010000011', '11 Corniche Road, Alexandria, Egypt'),
(16, 'Farida', 'Said', 'customer12@example.com', '+201010000012', '12 El-Horreya Avenue, Alexandria, Egypt');

-- 3. PUBLISHERS
INSERT INTO Publisher (PublisherID, PublisherName, Address, Telephone) VALUES
(1, 'Cairo Knowledge House', '12 Ramses Street, Cairo, Egypt', '+20225710001'),
(2, 'Nile Academic Press', '8 El-Geish Road, Alexandria, Egypt', '+2035910002'),
(3, 'Horizon Books', '25 Abbas El-Akkad Street, Cairo, Egypt', '+20224030003'),
(4, 'Delta Publishing', '17 Fouad Street, Alexandria, Egypt', '+2034860004'),
(5, 'Pyramid Publications', '5 Talaat Harb Street, Giza, Egypt', '+20235600005'),
(6, 'Blue Sea Press', '41 Corniche Road, Alexandria, Egypt', '+2035900006'),
(7, 'Future Readers', '9 Makram Ebeid Street, Cairo, Egypt', '+20226700007'),
(8, 'Atlas Publishing Group', '14 El-Mansheya Square, Alexandria, Egypt', '+2034800008');

-- 4. AUTHORS
INSERT INTO Author (AuthorID, AuthorName) VALUES
(1, 'Amr El-Masry'),
(2, 'Mona Farouk'),
(3, 'Karim Hassan'),
(4, 'Salma Naguib'),
(5, 'Youssef Adel'),
(6, 'Laila Mahmoud'),
(7, 'Hany Ibrahim'),
(8, 'Nour El-Din Ali'),
(9, 'Rania Samir'),
(10, 'Tamer Fathy'),
(11, 'Dina Khaled'),
(12, 'Omar Zaki'),
(13, 'Mai Sherif'),
(14, 'Hossam Nabil'),
(15, 'Farida Mostafa'),
(16, 'Adel Rashad');

-- 5. BOOKS
-- Books are created through the stored procedure so each book receives its first author.
CALL AddBookWithFirstAuthor('9780000000001', 'Foundations of Modern Physics', 2021, 320.00, 'Science', 18, 15, 1, 1);
CALL AddBookWithFirstAuthor('9780000000002', 'The Living Cell', 2020, 275.00, 'Science', 65, 20, 2, 2);
CALL AddBookWithFirstAuthor('9780000000003', 'Introduction to Astronomy', 2022, 410.00, 'Science', 54, 18, 3, 3);
CALL AddBookWithFirstAuthor('9780000000004', 'Data and Scientific Thinking', 2023, 350.00, 'Science', 72, 22, 4, 4);
CALL AddBookWithFirstAuthor('9780000000005', 'Chemistry Around Us', 2019, 290.00, 'Science', 48, 16, 5, 5);
CALL AddBookWithFirstAuthor('9780000000006', 'The Human Brain Explained', 2024, 460.00, 'Science', 80, 25, 6, 6);
CALL AddBookWithFirstAuthor('9780000000007', 'Environmental Science Today', 2021, 330.00, 'Science', 57, 20, 7, 7);
CALL AddBookWithFirstAuthor('9780000000008', 'Mathematics in Daily Life', 2018, 240.00, 'Science', 43, 15, 8, 8);
CALL AddBookWithFirstAuthor('9780000000009', 'The Art of Color', 2020, 280.00, 'Art', 52, 18, 1, 9);
CALL AddBookWithFirstAuthor('9780000000010', 'A Short History of Painting', 2019, 310.00, 'Art', 47, 16, 2, 10);
CALL AddBookWithFirstAuthor('9780000000011', 'Design Principles', 2022, 390.00, 'Art', 61, 20, 3, 11);
CALL AddBookWithFirstAuthor('9780000000012', 'Photography: Light and Form', 2023, 425.00, 'Art', 39, 14, 4, 12);
CALL AddBookWithFirstAuthor('9780000000013', 'Sculpture Through Ages', 2017, 360.00, 'Art', 44, 15, 5, 13);
CALL AddBookWithFirstAuthor('9780000000014', 'Modern Arabic Calligraphy', 2021, 295.00, 'Art', 58, 18, 6, 14);
CALL AddBookWithFirstAuthor('9780000000015', 'World Religions: An Overview', 2020, 340.00, 'Religion', 50, 18, 7, 15);
CALL AddBookWithFirstAuthor('9780000000016', 'Ethics and Society', 2022, 260.00, 'Religion', 46, 16, 8, 16);
CALL AddBookWithFirstAuthor('9780000000017', 'A History of Religious Thought', 2018, 375.00, 'Religion', 41, 15, 1, 1);
CALL AddBookWithFirstAuthor('9780000000018', 'Faith and Civilization', 2024, 315.00, 'Religion', 63, 20, 2, 2);
CALL AddBookWithFirstAuthor('9780000000019', 'Ancient Egypt: A New Perspective', 2021, 450.00, 'History', 70, 22, 3, 3);
CALL AddBookWithFirstAuthor('9780000000020', 'The Mediterranean in History', 2019, 380.00, 'History', 55, 18, 4, 4);
CALL AddBookWithFirstAuthor('9780000000021', 'World History: Key Turning Points', 2023, 490.00, 'History', 49, 17, 5, 5);
CALL AddBookWithFirstAuthor('9780000000022', 'Alexandria Across the Centuries', 2020, 295.00, 'History', 38, 14, 6, 6);
CALL AddBookWithFirstAuthor('9780000000023', 'The Rise and Fall of Empires', 2017, 420.00, 'History', 67, 20, 7, 7);
CALL AddBookWithFirstAuthor('9780000000024', 'Maps and Human Geography', 2022, 350.00, 'Geography', 45, 16, 8, 8);
CALL AddBookWithFirstAuthor('9780000000025', 'Exploring the African Continent', 2021, 395.00, 'Geography', 53, 18, 1, 9);
CALL AddBookWithFirstAuthor('9780000000026', 'Climate and the Changing Earth', 2024, 440.00, 'Geography', 62, 20, 2, 10);
CALL AddBookWithFirstAuthor('9780000000027', 'Cities of the Modern World', 2019, 325.00, 'Geography', 40, 15, 3, 11);
CALL AddBookWithFirstAuthor('9780000000028', 'Rivers, Mountains and Deserts', 2018, 285.00, 'Geography', 51, 18, 4, 12);
CALL AddBookWithFirstAuthor('9780000000029', 'The Geography of Egypt', 2023, 300.00, 'Geography', 36, 14, 5, 13);
CALL AddBookWithFirstAuthor('9780000000030', 'Art, Culture and Identity', 2024, 370.00, 'Art', 59, 20, 6, 14);

-- Additional author relationships: selected books have more than one author.
INSERT INTO Book_Author (ISBN, AuthorID) VALUES
('9780000000001', 9),
('9780000000002', 10),
('9780000000003', 11),
('9780000000009', 12),
('9780000000015', 13),
('9780000000019', 14),
('9780000000024', 15),
('9780000000030', 16);

-- 6. PUBLISHER ORDERS
-- Seven pending and seven confirmed orders. Confirmed rows are seed data;
-- their quantities are already reflected in the initial stock values above.
INSERT INTO Publisher_Order (PublisherOrderID, ISBN, QuantityOrdered, OrderDate, OrderStatus) VALUES
(1, '9780000000002', 10, DATE_SUB(NOW(), INTERVAL 5 DAY), 'Pending'),
(2, '9780000000004', 12, DATE_SUB(NOW(), INTERVAL 10 DAY), 'Pending'),
(3, '9780000000006', 8, DATE_SUB(NOW(), INTERVAL 15 DAY), 'Pending'),
(4, '9780000000008', 15, DATE_SUB(NOW(), INTERVAL 20 DAY), 'Pending'),
(5, '9780000000010', 10, DATE_SUB(NOW(), INTERVAL 25 DAY), 'Pending'),
(6, '9780000000012', 14, DATE_SUB(NOW(), INTERVAL 30 DAY), 'Pending'),
(7, '9780000000014', 9, DATE_SUB(NOW(), INTERVAL 35 DAY), 'Pending'),
(8, '9780000000016', 10, DATE_SUB(NOW(), INTERVAL 40 DAY), 'Confirmed'),
(9, '9780000000018', 11, DATE_SUB(NOW(), INTERVAL 45 DAY), 'Confirmed'),
(10, '9780000000020', 8, DATE_SUB(NOW(), INTERVAL 50 DAY), 'Confirmed'),
(11, '9780000000022', 13, DATE_SUB(NOW(), INTERVAL 55 DAY), 'Confirmed'),
(12, '9780000000024', 12, DATE_SUB(NOW(), INTERVAL 60 DAY), 'Confirmed'),
(13, '9780000000026', 10, DATE_SUB(NOW(), INTERVAL 65 DAY), 'Confirmed'),
(14, '9780000000028', 16, DATE_SUB(NOW(), INTERVAL 70 DAY), 'Confirmed');

-- 7. CUSTOMER ORDERS
-- Two orders per customer. Dates are relative to the current date:
-- 18 orders fall within roughly the last three months; six are older.
INSERT INTO Customer_Order (OrderID, CustomerID, OrderDate, TotalPrice) VALUES
(1, 5, DATE_SUB(NOW(), INTERVAL 2 DAY), 0.00),
(2, 5, DATE_SUB(NOW(), INTERVAL 5 DAY), 0.00),
(3, 6, DATE_SUB(NOW(), INTERVAL 9 DAY), 0.00),
(4, 6, DATE_SUB(NOW(), INTERVAL 13 DAY), 0.00),
(5, 7, DATE_SUB(NOW(), INTERVAL 18 DAY), 0.00),
(6, 7, DATE_SUB(NOW(), INTERVAL 22 DAY), 0.00),
(7, 8, DATE_SUB(NOW(), INTERVAL 27 DAY), 0.00),
(8, 8, DATE_SUB(NOW(), INTERVAL 31 DAY), 0.00),
(9, 9, DATE_SUB(NOW(), INTERVAL 36 DAY), 0.00),
(10, 9, DATE_SUB(NOW(), INTERVAL 42 DAY), 0.00),
(11, 10, DATE_SUB(NOW(), INTERVAL 48 DAY), 0.00),
(12, 10, DATE_SUB(NOW(), INTERVAL 54 DAY), 0.00),
(13, 11, DATE_SUB(NOW(), INTERVAL 61 DAY), 0.00),
(14, 11, DATE_SUB(NOW(), INTERVAL 68 DAY), 0.00),
(15, 12, DATE_SUB(NOW(), INTERVAL 75 DAY), 0.00),
(16, 12, DATE_SUB(NOW(), INTERVAL 82 DAY), 0.00),
(17, 13, DATE_SUB(NOW(), INTERVAL 89 DAY), 0.00),
(18, 13, DATE_SUB(NOW(), INTERVAL 90 DAY), 0.00),
(19, 14, DATE_SUB(NOW(), INTERVAL 120 DAY), 0.00),
(20, 14, DATE_SUB(NOW(), INTERVAL 140 DAY), 0.00),
(21, 15, DATE_SUB(NOW(), INTERVAL 160 DAY), 0.00),
(22, 15, DATE_SUB(NOW(), INTERVAL 180 DAY), 0.00),
(23, 16, DATE_SUB(NOW(), INTERVAL 200 DAY), 0.00),
(24, 16, DATE_SUB(NOW(), INTERVAL 220 DAY), 0.00);

-- 8. ORDER ITEMS
-- Each order contains two different books. Quantities and categories vary.
INSERT INTO Order_Item (OrderID, ISBN, Quantity, UnitPrice) VALUES
(1, '9780000000001', 4, 320.00),
(1, '9780000000016', 1, 260.00),
(2, '9780000000006', 2, 460.00),
(2, '9780000000023', 1, 420.00),
(3, '9780000000009', 1, 280.00),
(3, '9780000000030', 2, 370.00),
(4, '9780000000012', 3, 425.00),
(4, '9780000000007', 1, 330.00),
(5, '9780000000015', 2, 340.00),
(5, '9780000000014', 2, 295.00),
(6, '9780000000018', 1, 315.00),
(6, '9780000000021', 3, 490.00),
(7, '9780000000021', 1, 490.00),
(7, '9780000000028', 1, 285.00),
(8, '9780000000024', 2, 350.00),
(8, '9780000000005', 1, 290.00),
(9, '9780000000027', 1, 325.00),
(9, '9780000000012', 2, 425.00),
(10, '9780000000030', 3, 370.00),
(10, '9780000000019', 1, 450.00),
(11, '9780000000003', 2, 410.00),
(11, '9780000000026', 2, 440.00),
(12, '9780000000006', 1, 460.00),
(12, '9780000000003', 3, 410.00),
(13, '9780000000009', 1, 280.00),
(13, '9780000000010', 1, 310.00),
(14, '9780000000012', 2, 425.00),
(14, '9780000000017', 1, 375.00),
(15, '9780000000015', 1, 340.00),
(15, '9780000000024', 2, 350.00),
(16, '9780000000018', 3, 315.00),
(16, '9780000000001', 1, 320.00),
(17, '9780000000021', 2, 490.00),
(17, '9780000000008', 2, 240.00),
(18, '9780000000024', 1, 350.00),
(18, '9780000000015', 3, 340.00),
(19, '9780000000027', 1, 325.00),
(19, '9780000000022', 1, 295.00),
(20, '9780000000030', 2, 370.00),
(20, '9780000000029', 1, 300.00),
(21, '9780000000003', 1, 410.00),
(21, '9780000000006', 2, 460.00),
(22, '9780000000006', 3, 460.00),
(22, '9780000000013', 1, 360.00),
(23, '9780000000009', 2, 280.00),
(23, '9780000000020', 2, 380.00),
(24, '9780000000012', 1, 425.00),
(24, '9780000000027', 3, 325.00);

-- 9. SHOPPING CARTS
INSERT INTO Shopping_Cart (CartID, CustomerID) VALUES
(1, 5), (2, 7), (3, 9), (4, 11);

-- 10. CART ITEMS
INSERT INTO Cart_Item (CartID, ISBN, Quantity) VALUES
(1, '9780000000002', 1),
(1, '9780000000009', 2),
(1, '9780000000024', 1),
(2, '9780000000003', 1),
(2, '9780000000015', 1),
(3, '9780000000019', 2),
(3, '9780000000026', 1),
(4, '9780000000006', 1),
(4, '9780000000030', 2);

