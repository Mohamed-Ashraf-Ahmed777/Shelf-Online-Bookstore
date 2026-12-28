/* Shelf frontend. Customers use the JSON API, admins use the PHP pages (see api.js). */
const $ = s => document.querySelector(s);
const money = n => new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' }).format(Number(n) || 0);
// MySQL sends "YYYY-MM-DD HH:MM:SS"
const dateText = d => new Date(String(d).replace(' ', 'T')).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const localDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const esc = (s = '') => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let state = { books: [], cart: { items: [], total: 0 }, publisherOrders: [] };
let currentUser = null, currentPage = '', toastTimer;

function notify(message) {
  const t = $('#toast');
  t.textContent = message;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// An open <dialog> covers the toast, so errors are shown inside it
function showError(err) {
  if (err.status === 401 && currentUser) {
    currentUser = null;
    closeModal();
    showAuth();
    notify('Your session ended. Sign in again.');
    return;
  }
  const inModal = $('#modal').open && $('#modalError');
  if (inModal) { inModal.textContent = err.message; inModal.classList.remove('hidden'); }
  else notify(err.message);
}

const isAdmin = () => currentUser?.role === 'Admin';
const findBook = isbn => state.books.find(b => b.isbn === isbn);
const initials = u => ((u.firstName || u.username || 'U').charAt(0) + (u.lastName || '').charAt(0)).toUpperCase();

async function loadBooks() {
  state.books = (await Api.books()).map(b => ({
    isbn: b.ISBN, title: b.Title, year: b.PublicationYear, price: Number(b.SellingPrice),
    category: b.Category, stock: Number(b.QuantityInStock), publisher: b.PublisherName,
    authors: b.Authors || '', available: b.Available
  }));
}
async function loadCart() {
  const cart = await Api.cart();
  state.cart = {
    total: Number(cart.total),
    items: cart.items.map(i => ({
      isbn: i.ISBN, title: i.Title, quantity: Number(i.Quantity), price: Number(i.UnitPrice),
      lineTotal: Number(i.LineTotal), stock: Number(i.QuantityInStock)
    }))
  };
}
function toUser(p) {
  return { role: 'Customer', username: p.Username, firstName: p.FirstName, lastName: p.LastName };
}

// ---------- Session ----------
function showAuth(register = false) {
  $('#authView').classList.remove('hidden');
  $('#appView').classList.add('hidden');
  $('#loginFormWrap').classList.toggle('hidden', register);
  $('#registerFormWrap').classList.toggle('hidden', !register);
}
function showUser() {
  const name = currentUser.firstName ? `${currentUser.firstName} ${currentUser.lastName}` : currentUser.username;
  $('#userName').textContent = name;
  $('#userRole').textContent = currentUser.role;
  $('#userAvatar').textContent = $('#topAvatar').textContent = initials(currentUser);
}
function enterApp(user) {
  currentUser = user;
  $('#authView').classList.add('hidden');
  $('#appView').classList.remove('hidden');
  $('#workspaceLabel').textContent = isAdmin() ? 'ADMIN WORKSPACE' : 'CUSTOMER WORKSPACE';
  showUser();
  return navigate(isAdmin() ? 'overview' : 'catalog');
}
async function signIn(username, password) {
  const { role } = await Api.login(username, password);
  if (role === 'Admin') {
    await Api.admin.login(username, password);
    await enterApp({ role, username });
  } else {
    await enterApp(toUser(await Api.profile()));
  }
}
async function restoreSession() {
  try { return await enterApp(toUser(await Api.profile())); } catch { /* not a customer */ }
  try { await enterApp({ role: 'Admin', username: await Api.admin.currentUsername() }); } catch { showAuth(); }
}
async function signOut() {
  const admin = isAdmin();
  await (admin ? Api.admin.logout() : Api.logout());
  currentUser = null;
  state = { books: [], cart: { items: [], total: 0 }, publisherOrders: [] };
  showAuth();
  $('#loginForm').reset();
  notify(admin ? 'Signed out.' : 'Signed out. Your cart was emptied.');
}

// ---------- Navigation ----------
const pages = {
  overview: { title: 'Overview', icon: '▦', role: 'Admin', render: renderOverview },
  books: { title: 'Book inventory', icon: '▤', role: 'Admin', render: renderBooks },
  partners: { title: 'Publishers & authors', icon: '✎', role: 'Admin', render: renderPartners },
  'publisher-orders': { title: 'Publisher orders', icon: '⇄', role: 'Admin', render: renderPublisherOrders },
  reports: { title: 'Reports', icon: '▥', role: 'Admin', render: renderReports },
  catalog: { title: 'Browse books', icon: '⌕', role: 'Customer', render: renderCatalog },
  cart: { title: 'Shopping cart', icon: '▣', role: 'Customer', render: renderCart },
  orders: { title: 'My orders', icon: '◷', role: 'Customer', render: renderOrders },
  profile: { title: 'My profile', icon: '◎', role: 'Customer', render: renderProfile }
};
async function navigate(page) {
  currentPage = page;
  $('#sideNav').innerHTML = Object.entries(pages).filter(([, p]) => p.role === currentUser.role)
    .map(([id, p]) => `<button class="nav-item ${page === id ? 'active' : ''}" data-page="${id}"><span class="nav-icon">${p.icon}</span>${p.title}</button>`).join('');
  $('#pageTitle').textContent = pages[page].title;
  $('#breadcrumb').textContent = `${currentUser.role} / ${pages[page].title}`;
  $('#pageContent').innerHTML = '<div class="empty-state">Loading…</div>';
  try {
    // each renderer loads its data, then returns the HTML
    const html = await pages[page].render();
    if (currentPage === page && currentUser) $('#pageContent').innerHTML = html;
  } catch (err) {
    if (currentPage === page) $('#pageContent').innerHTML = `<div class="empty-state">${esc(err.message)}</div>`;
    showError(err);
  }
}

const heading = (title, note, extra = '') => `<div class="welcome-row"><div><h2>${title}</h2><p>${note}</p></div>${extra}</div>`;
const stat = (label, value, note, icon) => `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;
const table = (heads, rows, empty) => rows.length
  ? `<div class="table-wrap"><table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
  : `<div class="empty-state">${empty}</div>`;
const line = (label, value, cls = '') => `<div class="summary-line ${cls}"><span>${label}</span><b>${value}</b></div>`;
const categoryOptions = selected => APP_CONFIG.categories.map(c => `<option ${c === selected ? 'selected' : ''}>${c}</option>`).join('');

const rangeFilters = prefix => [['Year', 'Year', '1'], ['Min', 'Min price', '0.01'], ['Max', 'Max price', '0.01']]
  .map(([key, label, step]) => `<input class="range-filter" type="number" min="0" step="${step}" id="${prefix}${key}" placeholder="${label}" aria-label="${label}">`).join('');

// ---------- Admin pages ----------
async function renderOverview() {
  const [, orders, sales, customers] = await Promise.all([
    loadBooks(), Api.admin.publisherOrders(), Api.admin.salesReport('1000-01-01', localDate(new Date())), Api.admin.topCustomers()
  ]);
  const pending = orders.filter(o => o.status === 'Pending');
  const hour = new Date().getHours();
  return `${heading(`Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}, ${esc(currentUser.username)}.`, "Here's what's happening in your bookstore today.", '<button class="btn primary" data-action="add-book">＋ Add a book</button>')}
    <div class="stats-grid">
      ${stat('Total titles', state.books.length, 'Books in your catalogue', '▤')}
      ${stat('Units in stock', state.books.reduce((s, b) => s + b.stock, 0), 'Across all titles', '▥')}
      ${stat('Recorded sales', money(sales.total), `${sales.books} copies sold`, '↗')}
      ${stat('Pending publisher orders', pending.length, 'Awaiting confirmation', '◷')}
    </div>
    <div class="content-grid">
      <section class="panel"><div class="panel-head"><div><h3>Waiting for delivery</h3><p>Latest pending publisher orders</p></div><button class="btn ghost small" data-page="publisher-orders">View all</button></div>
        ${table(['BOOK', 'QUANTITY', 'ORDERED'], pending.slice(0, 5).map(o => `<tr><td><span class="book-title">${esc(o.title)}</span><small class="subtext">${esc(o.isbn)}</small></td><td>${o.quantity}</td><td>${dateText(o.date)}</td></tr>`), 'No pending publisher orders.')}</section>
      <section class="panel"><div class="panel-head"><div><h3>Top customers</h3><p>Last three months</p></div><button class="btn ghost small" data-page="reports">View reports</button></div>
        ${customers.length ? customers.map((c, i) => line(`${i + 1}. ${esc(c.username)}`, money(c.total))).join('') : '<div class="empty-state">No recent purchases.</div>'}</section>
    </div>`;
}

function inventoryRows(books) {
  const pending = new Set(state.publisherOrders.filter(o => o.status === 'Pending').map(o => o.isbn));
  return books.map(b => {
    const [colour, label] = b.stock === 0 ? ['red', 'Out of stock'] : pending.has(b.isbn) ? ['orange', 'Reorder pending'] : ['green', 'In stock'];
    return `<tr><td><span class="book-title">${esc(b.title)}</span><small class="subtext">${esc(b.isbn)}</small></td><td>${esc(b.authors)}</td><td>${esc(b.category)}</td><td>${money(b.price)}</td><td>${b.stock}</td><td><span class="pill ${colour}">${label}</span></td><td><button class="btn ghost small" data-action="edit-book" data-isbn="${esc(b.isbn)}">Edit</button></td></tr>`;
  });
}
async function renderBooks() {
  [, state.publisherOrders] = await Promise.all([loadBooks(), Api.admin.publisherOrders()]);
  return `${heading('Book inventory', 'Manage titles, pricing and stock thresholds.', '<button class="btn primary" data-action="add-book">＋ Add new book</button>')}
    <div class="panel"><div class="toolbar"><div class="searchbox"><span>⌕</span><input id="bookAdminSearch" placeholder="Search title, ISBN or author..."></div><select id="adminCategory"><option value="">All categories</option>${categoryOptions()}</select>${rangeFilters('admin')}</div>
    <div class="table-wrap"><table><thead><tr><th>BOOK</th><th>AUTHOR(S)</th><th>CATEGORY</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody id="bookAdminRows">${inventoryRows(state.books).join('')}</tbody></table></div></div>`;
}
// prefix is 'admin' or 'catalog': both screens have the same year and price inputs
function matchingBooks(prefix, query, category) {
  const q = query.trim().toLowerCase();
  const number = key => $(`#${prefix}${key}`).value;
  const year = number('Year'), min = number('Min'), max = number('Max');
  return state.books.filter(b => (!category || b.category === category)
    && (!year || Number(b.year) === Number(year))
    && (!min || b.price >= Number(min))
    && (!max || b.price <= Number(max))
    && [b.title, b.isbn, b.authors, b.publisher].join(' ').toLowerCase().includes(q));
}
function filterAdminBooks() {
  const rows = inventoryRows(matchingBooks('admin', $('#bookAdminSearch').value, $('#adminCategory').value));
  $('#bookAdminRows').innerHTML = rows.join('') || '<tr><td colspan="7">No matching books.</td></tr>';
}

async function renderPartners() {
  const { publishers, authors } = await Api.admin.publishersAndAuthors();
  const field = (label, name, attrs) => `<div class="form-field"><label>${label}</label><input name="${name}" required ${attrs}></div>`;
  return `${heading('Publishers & authors', 'Add them here before adding their books.')}
    <div class="panel"><div class="panel-head"><h3>Publishers</h3></div>
      ${table(['NAME', 'ADDRESS', 'TELEPHONE'], publishers.map(p => `<tr><td class="book-title">${esc(p.name)}</td><td>${esc(p.address)}</td><td>${esc(p.phone)}</td></tr>`), 'No publishers yet.')}
      <form id="publisherForm">${field('Name', 'name', 'maxlength="150"')}${field('Address', 'address', 'maxlength="255"')}${field('Telephone', 'telephone', 'type="tel" maxlength="20" pattern="\\+?[0-9]{7,15}" title="7 to 15 digits, optionally starting with +"')}<div class="form-actions"><button class="btn primary">Add publisher</button></div></form></div>
    <div class="panel"><div class="panel-head"><h3>Authors</h3></div>
      ${table(['NAME'], authors.map(a => `<tr><td>${esc(a.name)}</td></tr>`), 'No authors yet.')}
      <form id="authorForm">${field('Author name', 'name', 'maxlength="150"')}<div class="form-actions"><button class="btn primary">Add author</button></div></form></div>`;
}

async function renderPublisherOrders() {
  const orders = await Api.admin.publisherOrders();
  const rows = orders.map(o => `<tr><td class="book-title">#${esc(o.id)}</td><td>${esc(o.title)}<small class="subtext">${esc(o.isbn)}</small></td><td>${o.quantity}</td><td>${dateText(o.date)}</td><td><span class="pill ${o.status === 'Pending' ? 'orange' : 'green'}">${esc(o.status)}</span></td><td>${o.status === 'Pending' ? `<button class="btn secondary small" data-action="confirm-order" data-id="${esc(o.id)}">Confirm received</button>` : '—'}</td></tr>`);
  return `${heading('Publisher orders', 'Replenishment requests generated when stock falls below its threshold.')}
    <div class="notice">Confirming a pending publisher order adds the ordered quantity to the book's stock.</div>
    <div class="panel">${table(['ORDER ID', 'BOOK', 'QUANTITY', 'ORDER DATE', 'STATUS', 'ACTION'], rows, 'No publisher orders found.')}</div>`;
}

async function renderReports() {
  await loadBooks();
  const today = new Date(), from = new Date(today); from.setDate(from.getDate() - 90);
  const card = (title, note, controls, id) => `<section class="report-card"><h3>${title}</h3><p>${note}</p><div class="report-controls">${controls}</div><div id="${id}" class="report-result"></div></section>`;
  const run = (action, label = 'Run') => `<button class="btn primary small" data-action="${action}">${label}</button>`;
  return `${heading('Store reports', 'Five reports required by the project specification.')}<div class="report-grid">
    ${card('01 · Sales in a time period', 'Total copies sold and total sales value between two dates.', `<input type="date" id="salesFrom" value="${localDate(from)}"><input type="date" id="salesTo" value="${localDate(today)}">${run('report-sales')}`, 'salesResult')}
    ${card('02 · Top 5 customers', 'Customers ranked by purchase amount over the last three months.', run('report-customers', 'Generate report'), 'customersResult')}
    ${card('03 · Top 3 selling books', 'Books ranked by copies sold in a selected category.', `<select id="topBookCategory">${categoryOptions()}</select>${run('report-books')}`, 'topBooksResult')}
    ${card('04 · Book replenishment count', 'Number of publisher orders placed for a particular book.', `<select id="reorderBook">${state.books.map(b => `<option value="${esc(b.isbn)}">${esc(b.title)}</option>`).join('')}</select>${run('report-reorders')}`, 'reordersResult')}
    ${card('05 · Pending publisher orders', 'Unconfirmed orders with order ID, ISBN, quantity and date.', run('report-pending', 'Generate report'), 'pendingResult')}
  </div>`;
}
const reports = {
  async 'report-sales'() {
    const start = $('#salesFrom').value, end = $('#salesTo').value;
    if (!start || !end || start > end) return notify('Select a valid date range.');
    const r = await Api.admin.salesReport(start, end);
    $('#salesResult').innerHTML = line('Books sold', r.books) + line('Total sales', money(r.total), 'total');
  },
  async 'report-customers'() {
    const rows = await Api.admin.topCustomers();
    $('#customersResult').innerHTML = rows.map((x, i) => line(`${i + 1}. ${esc(x.username)}`, money(x.total))).join('') || '<p class="muted">No purchases in the last three months.</p>';
  },
  async 'report-books'() {
    const rows = await Api.admin.topBooks($('#topBookCategory').value);
    $('#topBooksResult').innerHTML = rows.map((x, i) => line(`${i + 1}. ${esc(x.title)}`, `${x.sold} copies`)).join('') || '<p class="muted">No sales recorded for this category.</p>';
  },
  async 'report-reorders'() {
    const isbn = $('#reorderBook').value;
    const times = await Api.admin.timesOrdered(isbn);
    $('#reordersResult').innerHTML = line('Book', esc(findBook(isbn)?.title || isbn)) + line('Times ordered', times, 'total');
  },
  async 'report-pending'() {
    const rows = await Api.admin.pendingOrders();
    $('#pendingResult').innerHTML = table(['ID', 'ISBN', 'QTY', 'DATE'], rows.map(o => `<tr><td>#${esc(o.id)}</td><td>${esc(o.isbn)}</td><td>${o.quantity}</td><td>${dateText(o.date)}</td></tr>`), 'No pending publisher orders.');
  }
};

// ---------- Customer pages ----------
function bookCard(b) {
  return `<article class="book-card"><div class="book-cover"><div class="cover-shape">${esc(b.title)}</div></div><div class="book-info"><h4>${esc(b.title)}</h4><p>${esc(b.authors)}</p><div class="book-meta"><span class="price">${money(b.price)}</span><span class="pill ${b.available ? 'green' : 'red'}">${b.available ? 'Available' : 'Out of stock'}</span></div><div class="book-actions"><button class="btn secondary small" data-action="add-cart" data-isbn="${esc(b.isbn)}" ${b.available ? '' : 'disabled'}>＋ Add to cart</button><button class="btn ghost small" data-action="book-detail" data-isbn="${esc(b.isbn)}">Details</button></div></div></article>`;
}
async function renderCatalog() {
  await loadBooks();
  return `${heading('Stories worth discovering.', 'Explore the collection and find your next favourite.', `<span class="pill gray">${state.books.length} titles</span>`)}
    <div class="toolbar"><div class="searchbox"><span>⌕</span><input id="catalogSearch" placeholder="Search by title, ISBN, author or publisher..."></div><select id="catalogCategory"><option value="">All categories</option>${categoryOptions()}</select><select id="catalogSort"><option value="title">Title A–Z</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select>${rangeFilters('catalog')}</div>
    <div class="book-grid" id="catalogGrid">${state.books.map(bookCard).join('')}</div>`;
}
function filterCatalog() {
  const sort = $('#catalogSort').value;
  const rows = matchingBooks('catalog', $('#catalogSearch').value, $('#catalogCategory').value);
  rows.sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : a.title.localeCompare(b.title));
  $('#catalogGrid').innerHTML = rows.map(bookCard).join('') || '<div class="empty-state">No books match your search.</div>';
}

async function renderCart() {
  await loadCart();
  const { items, total } = state.cart;
  const rows = items.map(i => `<tr><td><span class="book-title">${esc(i.title)}</span><small class="subtext">${esc(i.isbn)}</small></td><td>${money(i.price)}</td><td><input class="field cart-qty" style="width:65px;padding:7px" type="number" min="1" max="${i.stock}" value="${i.quantity}" data-isbn="${esc(i.isbn)}" aria-label="Quantity"></td><td>${money(i.lineTotal)}</td><td><button class="btn danger small" data-action="remove-cart" data-isbn="${esc(i.isbn)}">Remove</button></td></tr>`);
  return `${heading('Your reading list.', 'Review your items before checking out.', '<button class="btn ghost" data-page="catalog">← Continue shopping</button>')}
    <div class="cart-layout"><section class="panel"><div class="panel-head"><h3>Cart items <span class="pill gray">${items.length}</span></h3></div>
      ${items.length ? table(['BOOK', 'PRICE', 'QUANTITY', 'SUBTOTAL', ''], rows) : '<div class="empty-state"><div style="font-size:28px">▣</div><strong>Your cart is empty</strong><p>Find a book that interests you.</p><button class="btn primary" data-page="catalog">Browse books</button></div>'}</section>
    <aside class="panel"><div class="panel-head"><h3>Order summary</h3></div>${line('Subtotal', money(total))}${line('Shipping', 'Free')}${line('Total', money(total), 'total')}<button class="btn primary full" data-action="checkout-open" ${items.length ? '' : 'disabled'}>Proceed to checkout →</button><p class="subtext" style="line-height:1.6;margin-top:12px">Checkout is a project simulation. Do not enter real payment details.</p></aside></div>`;
}

async function renderOrders() {
  const orders = await Api.orders();
  const rows = orders.map(o => `<tr><td class="book-title">#${esc(o.order_id)}</td><td>${dateText(o.date)}</td><td>${o.items.map(i => `${esc(i.title)}<small class="subtext">ISBN ${esc(i.isbn)}</small><small class="subtext">${esc(i.quantity)} × ${money(i.unit_price)}</small>`).join('')}</td><td>${money(o.total)}</td></tr>`);
  return `${heading('Your orders', "A record of the books you've purchased.")}<div class="panel">${table(['ORDER', 'DATE', 'ITEMS', 'TOTAL'], rows, 'You have not placed any orders yet.')}</div>`;
}

async function renderProfile() {
  const p = await Api.profile();
  const u = toUser(p);
  const field = (label, name, value, attrs = '') => `<div class="form-field"><label>${label}</label><input name="${name}" value="${esc(value)}" ${attrs}></div>`;
  return `${heading('Personal details', 'Keep your account information up to date.')}
    <div class="profile-layout"><aside class="panel profile-aside"><div class="profile-avatar">${esc(initials(u))}</div><b>${esc(p.FirstName + ' ' + p.LastName)}</b><p class="muted">Customer account</p></aside>
    <section class="panel"><div class="panel-head"><h3>Account information</h3></div><form id="profileForm">
      ${field('Username', 'username', p.Username, 'required maxlength="50"')}
      <div class="form-grid-2">
        ${field('First name', 'first_name', p.FirstName, 'required maxlength="50"')}
        ${field('Last name', 'last_name', p.LastName, 'required maxlength="50"')}
        ${field('Email address', 'email', p.Email, 'type="email" required maxlength="100"')}
        ${field('Phone number', 'phone', p.PhoneNumber, 'type="tel" required pattern="\\+?[0-9]{7,15}" title="7 to 15 digits, optionally starting with +"')}
      </div>
      ${field('Shipping address', 'address', p.ShippingAddress, 'required maxlength="255"')}
      <div class="form-grid-2">
        ${field('Current password', 'current_password', '', 'type="password" autocomplete="current-password" placeholder="Only to change password"')}
        ${field('New password', 'new_password', '', 'type="password" autocomplete="new-password" minlength="8" maxlength="72" placeholder="Leave blank to keep it"')}
      </div>
      <div class="form-actions"><button class="btn primary">Save changes</button></div>
    </form></section></div>`;
}

// ---------- Dialogs ----------
function openModal(title, content) {
  $('#modalContent').innerHTML = `<div class="modal-inner"><div class="modal-head"><h3>${title}</h3><button type="button" class="close-btn" data-action="close-modal">×</button></div><div id="modalError" class="notice hidden" role="alert"></div>${content}</div>`;
  if (!$('#modal').open) $('#modal').showModal();
}
function closeModal() { if ($('#modal').open) $('#modal').close(); }

// New publishers and authors are added on the "Publishers & authors" page
async function openBookForm(isbn) {
  const b = isbn ? await Api.admin.getBook(isbn) : { ...(await Api.admin.bookOptions()), year: new Date().getFullYear(), quantity: 0, threshold: 5 };
  const input = (label, name, value, attrs) => `<div class="form-field"><label>${label}</label><input name="${name}" value="${esc(value ?? '')}" ${attrs}></div>`;
  const opts = list => list.map(o => `<option value="${esc(o.id)}" ${o.selected ? 'selected' : ''}>${esc(o.name)}</option>`).join('');
  openModal(isbn ? 'Edit book' : 'Add a new book', `<form id="bookForm" data-edit="${isbn ? '1' : ''}">
    ${input('ISBN', 'isbn', isbn, `${isbn ? 'readonly' : ''} required maxlength="20"`)}
    ${input('Book title', 'title', b.title, 'required maxlength="255"')}
    <div class="form-grid-2">
      <div class="form-field"><label>Publisher</label><select name="publisher" required>${opts(b.publishers)}</select></div>
      <div class="form-field"><label>Category</label><select name="category">${categoryOptions(b.category)}</select></div>
      ${input('Publication year', 'year', b.year, 'type="number" min="1000" max="2100" required')}
      ${input('Selling price (EGP)', 'price', b.price, 'type="number" min="0.01" step="0.01" required')}
      ${input('Quantity in stock', 'quantity', b.quantity, 'type="number" min="0" required')}
      ${input('Minimum stock threshold', 'threshold', b.threshold, 'type="number" min="0" required')}
    </div>
    <div class="form-field"><label>Author(s) <small class="subtext">Hold Ctrl or ⌘ to choose more than one.</small></label><select name="authors" multiple required size="6">${opts(b.authors)}</select></div>
    <div class="form-actions"><button type="button" class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary">${isbn ? 'Save changes' : 'Add book'}</button></div></form>`);
}
function openBookDetail(isbn) {
  const b = findBook(isbn);
  if (!b) return;
  openModal('Book details', `<div class="notice">${esc(b.category)} · Published ${esc(b.year)}</div><h2 style="font:600 25px 'Playfair Display';margin:0 0 8px">${esc(b.title)}</h2><p class="muted">By ${esc(b.authors)}</p>
    ${line('ISBN', esc(b.isbn))}${line('Publisher', esc(b.publisher))}${line('Availability', `${b.stock} copies`)}${line('Price', money(b.price), 'total')}
    <button class="btn primary full" data-action="add-cart" data-isbn="${esc(b.isbn)}" ${b.available ? '' : 'disabled'}>＋ Add to cart</button>`);
}
function openCheckout() {
  const { items, total } = state.cart;
  if (!items.length) return;
  openModal('Secure checkout', `<div class="notice"><b>Academic project simulation.</b> Use a test card number only, such as 4111 1111 1111 1111. No payment is processed.</div>
    ${line(`Items (${items.reduce((s, i) => s + i.quantity, 0)} copies)`, money(total))}
    <form id="checkoutForm"><div class="form-field"><label>Test card number</label><input name="card" inputmode="numeric" maxlength="23" placeholder="4111 1111 1111 1111" required></div>
    <div class="form-field"><label>Expiry date (MM/YY)</label><input name="expiry" placeholder="12/28" maxlength="5" required pattern="(0[1-9]|1[0-2])/[0-9]{2}"></div>
    <div class="form-actions"><button type="button" class="btn ghost" data-action="close-modal">Cancel</button><button class="btn primary">Place order · ${money(total)}</button></div></form>`);
}

// ---------- Events ----------
const actions = {
  'show-register': () => showAuth(true),
  'show-login': () => showAuth(false),
  logout: signOut,
  'close-modal': closeModal,
  'add-book': () => openBookForm(),
  'edit-book': el => openBookForm(el.dataset.isbn),
  'book-detail': el => openBookDetail(el.dataset.isbn),
  'checkout-open': openCheckout,
  async 'add-cart'(el) {
    await Api.addToCart(el.dataset.isbn, 1);
    closeModal();
    notify('Added to your cart.');
  },
  async 'remove-cart'(el) {
    await Api.removeFromCart(el.dataset.isbn);
    await navigate('cart');
    notify('Item removed.');
  },
  async 'confirm-order'(el) {
    await Api.admin.confirmOrder(el.dataset.id);
    await navigate('publisher-orders');
    notify('Publisher order confirmed and stock updated.');
  },
  ...reports
};

// Disable a button while its request runs, so a double click cannot send it twice
async function busy(button, task) {
  if (button) button.disabled = true;
  try { await task(); }
  catch (err) { showError(err); }
  finally { if (button) button.disabled = false; }
}

document.addEventListener('click', e => {
  const action = e.target.closest('[data-action]');
  if (action) { busy(action, async () => actions[action.dataset.action](action)); return; }
  const page = e.target.closest('[data-page]');
  if (page) navigate(page.dataset.page);
});
document.addEventListener('input', e => {
  if (['bookAdminSearch', 'adminCategory', 'adminYear', 'adminMin', 'adminMax'].includes(e.target.id)) filterAdminBooks();
  if (['catalogSearch', 'catalogCategory', 'catalogSort', 'catalogYear', 'catalogMin', 'catalogMax'].includes(e.target.id)) filterCatalog();
});
document.addEventListener('change', async e => {
  if (!e.target.classList.contains('cart-qty')) return;
  const quantity = Math.max(1, Math.floor(Number(e.target.value)) || 1);
  let error;
  try { await Api.updateCart(e.target.dataset.isbn, quantity); } catch (err) { error = err; }
  await navigate('cart'); // show what the server actually holds
  if (error) showError(error);
});

const submitters = {
  async loginForm(form, f) {
    await signIn(f.get('username').trim(), f.get('password'));
  },
  async registerForm(form, f) {
    await Api.register(Object.fromEntries(f));
    // registering does not log the customer in, so do it now
    await signIn(f.get('username').trim(), f.get('password'));
    form.reset();
    notify('Account created.');
  },
  async bookForm(form, f) {
    const fields = Object.fromEntries(f);
    delete fields.authors;
    fields['authors[]'] = f.getAll('authors');
    const edit = form.dataset.edit;
    await (edit ? Api.admin.updateBook(fields) : Api.admin.addBook(fields));
    closeModal();
    await navigate(currentPage);
    notify(edit ? 'Book updated.' : 'Book added.');
  },
  async publisherForm(form, f) {
    await Api.admin.addPublisher(Object.fromEntries(f));
    await navigate('partners');
    notify('Publisher added.');
  },
  async authorForm(form, f) {
    await Api.admin.addAuthor(Object.fromEntries(f));
    await navigate('partners');
    notify('Author added.');
  },
  async checkoutForm(form, f) {
    const order = await Api.checkout(f.get('card').trim(), f.get('expiry').trim());
    closeModal();
    await navigate('orders');
    notify(`Order #${order.order_id} placed: ${money(order.total)}.`);
  },
  async profileForm(form, f) {
    await Api.updateProfile(Object.fromEntries(f));
    currentUser = toUser(await Api.profile());
    showUser();
    await navigate('profile');
    notify('Profile updated.');
  }
};
document.addEventListener('submit', e => {
  const submit = submitters[e.target.id];
  if (!submit) return;
  e.preventDefault();
  $('#modalError')?.classList.add('hidden');
  busy(e.target.querySelector('button:not([type="button"])'), () => submit(e.target, new FormData(e.target)));
});

restoreSession();
