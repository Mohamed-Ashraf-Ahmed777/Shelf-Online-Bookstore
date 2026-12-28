
CREATE DATABASE IF NOT EXISTS bookstore;

USE bookstore;

-- ACCOUNT TABLE
CREATE TABLE Account (
    AccountID INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    Role ENUM('Admin', 'Customer') NOT NULL
) ENGINE=InnoDB;

-- CUSTOMER TABLE
CREATE TABLE Customer (
    AccountID INT PRIMARY KEY,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Email VARCHAR(100) NOT NULL UNIQUE,
    PhoneNumber VARCHAR(20) NOT NULL,
    ShippingAddress VARCHAR(255) NOT NULL,

    CONSTRAINT fk_customer_account
        FOREIGN KEY (AccountID)
        REFERENCES Account(AccountID)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- PUBLISHER TABLE
CREATE TABLE Publisher (
    PublisherID INT AUTO_INCREMENT PRIMARY KEY,
    PublisherName VARCHAR(150) NOT NULL,
    Address VARCHAR(255) NOT NULL,
    Telephone VARCHAR(20) NOT NULL,

    CONSTRAINT chk_publisher_details
        CHECK (TRIM(PublisherName) <> '' AND TRIM(Address) <> '' AND TRIM(Telephone) <> '')
) ENGINE=InnoDB;

-- AUTHOR TABLE
CREATE TABLE Author (
    AuthorID INT AUTO_INCREMENT PRIMARY KEY,
    AuthorName VARCHAR(150) NOT NULL,

    CONSTRAINT chk_author_name
        CHECK (TRIM(AuthorName) <> '')
) ENGINE=InnoDB;

-- BOOK TABLE
CREATE TABLE Book (
    ISBN VARCHAR(20) PRIMARY KEY,
    Title VARCHAR(255) NOT NULL,
    PublicationYear SMALLINT NOT NULL,
    SellingPrice DECIMAL(10,2) NOT NULL,
    Category ENUM(
        'Science',
        'Art',
        'Religion',
        'History',
        'Geography'
    ) NOT NULL,
    QuantityInStock INT NOT NULL DEFAULT 0,
    Threshold INT NOT NULL,
    PublisherID INT NOT NULL,

    CONSTRAINT chk_book_isbn
        CHECK (TRIM(ISBN) <> ''),

    CONSTRAINT chk_book_title
        CHECK (TRIM(Title) <> ''),

    CONSTRAINT chk_book_year
        CHECK (PublicationYear BETWEEN 1000 AND 2100),

    CONSTRAINT chk_book_category
        CHECK (Category IN ('Science', 'Art', 'Religion', 'History', 'Geography')),

    CONSTRAINT chk_book_price
        CHECK (SellingPrice > 0),

    CONSTRAINT chk_book_stock
        CHECK (QuantityInStock >= 0),

    CONSTRAINT chk_book_threshold
        CHECK (Threshold >= 0),

    CONSTRAINT fk_book_publisher
        FOREIGN KEY (PublisherID)
        REFERENCES Publisher(PublisherID)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- BOOK_AUTHOR TABLE
CREATE TABLE Book_Author (
    ISBN VARCHAR(20) NOT NULL,
    AuthorID INT NOT NULL,

    PRIMARY KEY (ISBN, AuthorID),

    CONSTRAINT fk_book_author_book
        FOREIGN KEY (ISBN)
        REFERENCES Book(ISBN)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_book_author_author
        FOREIGN KEY (AuthorID)
        REFERENCES Author(AuthorID)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- PUBLISHER_ORDER TABLE
CREATE TABLE Publisher_Order (
    PublisherOrderID INT AUTO_INCREMENT PRIMARY KEY,
    ISBN VARCHAR(20) NOT NULL,
    QuantityOrdered INT NOT NULL,
    OrderDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    OrderStatus ENUM('Pending', 'Confirmed') NOT NULL DEFAULT 'Pending',

    CONSTRAINT chk_publisher_order_quantity
        CHECK (QuantityOrdered > 0),

    CONSTRAINT fk_publisher_order_book
        FOREIGN KEY (ISBN)
        REFERENCES Book(ISBN)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- CUSTOMER_ORDER TABLE
CREATE TABLE Customer_Order (
    OrderID INT AUTO_INCREMENT PRIMARY KEY,
    CustomerID INT NOT NULL,
    OrderDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    TotalPrice DECIMAL(12,2) NOT NULL DEFAULT 0,

    CONSTRAINT chk_customer_order_total
        CHECK (TotalPrice >= 0),

    CONSTRAINT fk_customer_order_customer
        FOREIGN KEY (CustomerID)
        REFERENCES Customer(AccountID)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ORDER_ITEM TABLE
CREATE TABLE Order_Item (
    OrderID INT NOT NULL,
    ISBN VARCHAR(20) NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL,

    PRIMARY KEY (OrderID, ISBN),

    CONSTRAINT chk_order_item_quantity
        CHECK (Quantity > 0),

    CONSTRAINT chk_order_item_price
        CHECK (UnitPrice > 0),

    CONSTRAINT fk_order_item_order
        FOREIGN KEY (OrderID)
        REFERENCES Customer_Order(OrderID)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_order_item_book
        FOREIGN KEY (ISBN)
        REFERENCES Book(ISBN)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- SHOPPING_CART TABLE
CREATE TABLE Shopping_Cart (
    CartID INT AUTO_INCREMENT PRIMARY KEY,
    CustomerID INT NOT NULL UNIQUE,

    CONSTRAINT fk_cart_customer
        FOREIGN KEY (CustomerID)
        REFERENCES Customer(AccountID)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- CART_ITEM TABLE
CREATE TABLE Cart_Item (
    CartItemID INT AUTO_INCREMENT PRIMARY KEY,
    CartID INT NOT NULL,
    ISBN VARCHAR(20) NOT NULL,
    Quantity INT NOT NULL,

    CONSTRAINT chk_cart_item_quantity
        CHECK (Quantity > 0),

    CONSTRAINT uq_cart_item
        UNIQUE (CartID, ISBN),

    CONSTRAINT fk_cart_item_cart
        FOREIGN KEY (CartID)
        REFERENCES Shopping_Cart(CartID)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_cart_item_book
        FOREIGN KEY (ISBN)
        REFERENCES Book(ISBN)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- DATABASE TRIGGERS

DELIMITER $$

-- Check That the Account Belongs to a Customer Before Adding Customer Information
CREATE TRIGGER trg_customer_before_insert
BEFORE INSERT ON Customer
FOR EACH ROW
BEGIN
    DECLARE account_role VARCHAR(20);

    SELECT Role INTO account_role
    FROM Account
    WHERE AccountID = NEW.AccountID;

    IF account_role IS NULL OR account_role <> 'Customer' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Only customer accounts can have customer information';
    END IF;
END$$

-- Prevent Changing an Account's Role After Creation
CREATE TRIGGER trg_account_before_update
BEFORE UPDATE ON Account
FOR EACH ROW
BEGIN
    IF OLD.Role <> NEW.Role THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'An account role cannot be changed after creation';
    END IF;
END$$


-- Prevent Updating Book Stock to a Negative Value
CREATE TRIGGER trg_book_before_update
BEFORE UPDATE ON Book
FOR EACH ROW
BEGIN
    IF NEW.QuantityInStock < 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Stock quantity cannot be negative';
    END IF;
END$$

-- Automatically Create a Publisher Order When Book Stock Falls Below Its Threshold
CREATE TRIGGER trg_book_after_update
AFTER UPDATE ON Book
FOR EACH ROW
BEGIN
    IF OLD.QuantityInStock >= OLD.Threshold
       AND NEW.QuantityInStock < NEW.Threshold THEN

        INSERT INTO Publisher_Order (
            ISBN,
            QuantityOrdered,
            OrderStatus
        )
        VALUES (
            NEW.ISBN,
            10,
            'Pending'
        );

    END IF;
END$$

-- Allow Only Customer Accounts to Place Book Orders
CREATE TRIGGER trg_customer_order_before_insert
BEFORE INSERT ON Customer_Order
FOR EACH ROW
BEGIN
    DECLARE account_role VARCHAR(20);

    SELECT Role INTO account_role
    FROM Account
    WHERE AccountID = NEW.CustomerID;

    IF account_role IS NULL OR account_role <> 'Customer' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Only customers can create customer orders';
    END IF;
END$$

-- Allow Only Customer Accounts to Create Shopping Carts
CREATE TRIGGER trg_cart_before_insert
BEFORE INSERT ON Shopping_Cart
FOR EACH ROW
BEGIN
    DECLARE account_role VARCHAR(20);

    SELECT Role INTO account_role
    FROM Account
    WHERE AccountID = NEW.CustomerID;

    IF account_role IS NULL OR account_role <> 'Customer' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Only customers can have shopping carts';
    END IF;
END$$

-- Prevent Changing a Confirmed Publisher Order Back to Pending
CREATE TRIGGER trg_publisher_order_before_update
BEFORE UPDATE ON Publisher_Order
FOR EACH ROW
BEGIN
    IF OLD.OrderStatus = 'Confirmed'
       AND NEW.OrderStatus = 'Pending' THEN

        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'A confirmed order cannot return to pending status';
    END IF;
END$$

-- Increase Book Stock When a Publisher Order Is Confirmed
CREATE TRIGGER trg_publisher_order_after_update
AFTER UPDATE ON Publisher_Order
FOR EACH ROW
BEGIN
    IF OLD.OrderStatus = 'Pending'
       AND NEW.OrderStatus = 'Confirmed' THEN

        UPDATE Book
        SET QuantityInStock = QuantityInStock + NEW.QuantityOrdered
        WHERE ISBN = NEW.ISBN;

    END IF;
END$$

-- Check Book Availability and Stock Quantity Before Adding an Order Item
CREATE TRIGGER trg_order_item_before_insert
BEFORE INSERT ON Order_Item
FOR EACH ROW
BEGIN
    DECLARE available_stock INT;

    SELECT QuantityInStock INTO available_stock
    FROM Book
    WHERE ISBN = NEW.ISBN;

    IF available_stock IS NULL THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Book does not exist';
    END IF;

    IF NEW.Quantity > available_stock THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Insufficient stock for this purchase';
    END IF;
END$$

-- Deduct Purchased Book Quantity from Stock and Update the Order Total
CREATE TRIGGER trg_order_item_after_insert
AFTER INSERT ON Order_Item
FOR EACH ROW
BEGIN
    UPDATE Book
    SET QuantityInStock = QuantityInStock - NEW.Quantity
    WHERE ISBN = NEW.ISBN;

    UPDATE Customer_Order
    SET TotalPrice = TotalPrice + (NEW.Quantity * NEW.UnitPrice)
    WHERE OrderID = NEW.OrderID;
END$$

-- Prevent Removing the Last Author Assigned to a Book
CREATE TRIGGER trg_book_author_before_delete
BEFORE DELETE ON Book_Author
FOR EACH ROW
BEGIN
    DECLARE author_count INT;

    SELECT COUNT(*) INTO author_count
    FROM Book_Author
    WHERE ISBN = OLD.ISBN;

    IF author_count <= 1 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'A book must have at least one author';
    END IF;
END$$

DELIMITER ;

-- STORED PROCEDURE

DELIMITER $$

-- Add a New Book and Assign Its First Author
CREATE PROCEDURE AddBookWithFirstAuthor(
    IN p_ISBN VARCHAR(20),
    IN p_Title VARCHAR(255),
    IN p_PublicationYear SMALLINT,
    IN p_SellingPrice DECIMAL(10,2),
    IN p_Category VARCHAR(20),
    IN p_QuantityInStock INT,
    IN p_Threshold INT,
    IN p_PublisherID INT,
    IN p_AuthorID INT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    INSERT INTO Book (
        ISBN,
        Title,
        PublicationYear,
        SellingPrice,
        Category,
        QuantityInStock,
        Threshold,
        PublisherID
    )
    VALUES (
        p_ISBN,
        p_Title,
        p_PublicationYear,
        p_SellingPrice,
        p_Category,
        p_QuantityInStock,
        p_Threshold,
        p_PublisherID
    );

    INSERT INTO Book_Author (
        ISBN,
        AuthorID
    )
    VALUES (
        p_ISBN,
        p_AuthorID
    );

    COMMIT;
END$$

DELIMITER ;
