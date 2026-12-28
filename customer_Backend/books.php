<?php
require __DIR__ . '/db.php';
require_login();

$filters = [
    'isbn'      => ['b.ISBN = ?', false],
    'title'     => ['b.Title LIKE ?', true],
    'category'  => ['b.Category = ?', false],
    'author'    => ['EXISTS (SELECT 1 FROM Book_Author x JOIN Author y ON y.AuthorID = x.AuthorID
                             WHERE x.ISBN = b.ISBN AND y.AuthorName LIKE ?)', true],
    'publisher' => ['p.PublisherName LIKE ?', true],
    'year'      => ['b.PublicationYear = ?', false],
    'min_price' => ['b.SellingPrice >= ?', false],
    'max_price' => ['b.SellingPrice <= ?', false],
];

$where = [];
$params = [];
foreach ($filters as $key => [$condition, $partial]) {
    $value = $_GET[$key] ?? '';
    if (!is_string($value) || trim($value) === '') continue;
    $value = trim($value);
    $where[] = $condition;
    $params[] = $partial ? '%' . addcslashes($value, '%_\\') . '%' : $value;
}

$sql = "SELECT b.ISBN, b.Title, b.PublicationYear, b.SellingPrice, b.Category, b.QuantityInStock,
               p.PublisherName,
               (SELECT GROUP_CONCAT(a.AuthorName ORDER BY a.AuthorName SEPARATOR ', ')
                  FROM Book_Author ba JOIN Author a ON a.AuthorID = ba.AuthorID
                 WHERE ba.ISBN = b.ISBN) AS Authors
        FROM Book b JOIN Publisher p ON p.PublisherID = b.PublisherID"
     . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
     . ' ORDER BY b.Title';

$books = query($sql, $params)->fetchAll();
foreach ($books as &$book) {
    $book['Available'] = $book['QuantityInStock'] > 0;
}
ok(['books' => $books]);
