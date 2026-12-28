/*
 * Two backends, two styles:
 *  - customer_Backend speaks JSON.
 *  - admin_Backend returns HTML pages and accepts normal form posts, so this file
 *    submits the same fields those forms do and reads the data out of the HTML.
 *    If you change the markup or messages in a PHP page, update its parser here.
 */
const Api = (() => {
  const { customerApi, adminPages } = window.APP_CONFIG;

  class ApiError extends Error {
    constructor(message, status) { super(message); this.status = status; }
  }

  // ---------- Customer JSON API ----------
  async function json(path, body) {
    const options = { credentials: 'same-origin' };
    if (body !== undefined) {
      options.method = 'POST';
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(body);
    }
    const res = await fetch(`${customerApi}/${path}`, options);
    const data = await res.json().catch(() => null);
    if (!data) throw new ApiError(`The server did not return JSON (${res.status}). Check that PHP is running.`, res.status);
    if (!res.ok || !data.success) throw new ApiError(data.message || `Request failed (${res.status})`, res.status);
    return data;
  }

  // ---------- Admin PHP pages ----------
  async function page(name, fields) {
    const options = { credentials: 'same-origin', cache: 'no-store' };
    if (fields) {
      const form = new URLSearchParams();
      for (const [key, value] of Object.entries(fields)) {
        [].concat(value).forEach(v => form.append(key, v));
      }
      options.method = 'POST';
      options.body = form;
    }
    const res = await fetch(`${adminPages}/${name}`, options);
    const html = await res.text();
    if (!res.ok) throw new ApiError(`Admin page ${name} failed (${res.status})`, res.status);
    // Admin pages redirect to login.php when there is no admin session
    if (name !== 'login.php' && new URL(res.url).pathname.endsWith('/login.php')) {
      throw new ApiError('Please log in', 401);
    }
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.finalUrl = res.url;
    return doc;
  }

  const text = el => (el?.textContent || '').trim();
  const tableRows = root => [...root.querySelectorAll('table tr')]
    .map(tr => [...tr.querySelectorAll('td')].map(text))
    .filter(cells => cells.length);
  const options = (doc, name) => [...doc.querySelectorAll(`select[name="${name}"] option`)]
    .map(o => ({ id: o.value, name: text(o), selected: o.hasAttribute('selected') }));
  const requireMessage = (doc, success) => {
    const messages = [...doc.querySelectorAll('p')].map(text).filter(Boolean);
    if (!messages.includes(success)) throw new ApiError(messages[0] || 'The server rejected the change.', 400);
  };
  const labelled = (doc, label) => {
    const p = [...doc.querySelectorAll('p')].map(text).find(t => t.startsWith(label));
    if (p === undefined) throw new ApiError('Could not read the report from the server.', 500);
    return Number(p.slice(label.length).trim());
  };

  function parsePublisherOrders(doc) {
    return tableRows(doc).map(([id, isbn, title, quantity, date, status]) =>
      ({ id, isbn, title, quantity: Number(quantity), date, status }));
  }

  return {
    // session
    login: (username, password) => json('auth.php?action=login', { username, password }),
    register: data => json('auth.php?action=register', data),
    logout: () => json('auth.php?action=logout', {}),

    // customer
    books: async () => (await json('books.php')).books,
    cart: () => json('cart.php'),
    addToCart: (isbn, quantity) => json('cart.php?action=add', { isbn, quantity }),
    updateCart: (isbn, quantity) => json('cart.php?action=update', { isbn, quantity }),
    removeFromCart: isbn => json('cart.php?action=remove', { isbn }),
    checkout: (card_number, expiry) => json('checkout.php', { card_number, expiry }),
    orders: async () => (await json('orders.php')).orders,
    profile: async () => (await json('profile.php')).profile,
    updateProfile: data => json('profile.php', data),

    admin: {
      // admin pages need their own login: it sets $_SESSION['admin_id']
      async login(username, password) {
        const doc = await page('login.php', { username, password });
        if (!new URL(doc.finalUrl).pathname.endsWith('/dashboard.php')) {
          throw new ApiError('Admin login failed', 401);
        }
      },
      async currentUsername() {
        const doc = await page('dashboard.php');
        return text(doc.querySelector('h2')).replace(/^Welcome\s+/, '');
      },
      logout: () => page('logout.php'),

      async bookOptions() {
        const doc = await page('add_book.php');
        return { publishers: options(doc, 'publisher'), authors: options(doc, 'authors[]') };
      },
      async getBook(isbn) {
        const doc = await page('edit_book.php', { search: '1', isbn });
        const value = name => doc.querySelector(`input[name="${name}"]:not([type="hidden"])`)?.getAttribute('value');
        if (value('title') === undefined) throw new ApiError('Book not found', 404);
        const category = options(doc, 'category').find(o => o.selected)?.id;
        return {
          isbn, category,
          title: value('title'), year: value('year'), price: value('price'),
          quantity: value('quantity'), threshold: value('threshold'),
          publishers: options(doc, 'publisher'), authors: options(doc, 'authors[]')
        };
      },
      async addBook(fields) {
        requireMessage(await page('add_book.php', { ...fields, add: '1' }), 'Book added successfully!');
      },
      async updateBook(fields) {
        requireMessage(await page('edit_book.php', { ...fields, update: '1' }), 'Book updated successfully!');
      },

      async publishersAndAuthors() {
        const doc = await page('publishers_authors.php');
        const rows = id => tableRows(doc.getElementById(id));
        return {
          publishers: rows('publishers').map(([id, name, address, phone]) => ({ id, name, address, phone })),
          authors: rows('authors').map(([id, name]) => ({ id, name }))
        };
      },
      async addPublisher(fields) {
        requireMessage(await page('publishers_authors.php', { ...fields, add_publisher: '1' }), 'Publisher added successfully!');
      },
      async addAuthor(fields) {
        requireMessage(await page('publishers_authors.php', { ...fields, add_author: '1' }), 'Author added successfully!');
      },

      publisherOrders: async () => parsePublisherOrders(await page('publisher_orders.php')),
      async confirmOrder(id) {
        const doc = await page('publisher_orders.php', { order_id: id, confirm: '1' });
        // The page prints "success" even when nothing changed, so check the row itself
        const order = parsePublisherOrders(doc).find(o => o.id === String(id));
        if (order?.status !== 'Confirmed') throw new ApiError('The order was not confirmed.', 409);
      },

      async salesReport(start, end) {
        const doc = await page('reports.php', { sales: '1', start, end });
        return { books: labelled(doc, 'Total Books Sold:'), total: labelled(doc, 'Total Sales:') };
      },
      topCustomers: async () => tableRows(await page('reports.php', { customers: '1' }))
        .map(([username, total]) => ({ username, total: Number(total) })),
      topBooks: async category => tableRows(await page('reports.php', { books: '1', category }))
        .map(([isbn, title, sold]) => ({ isbn, title, sold: Number(sold) })),
      timesOrdered: async isbn => labelled(await page('reports.php', { ordered: '1', isbn }), 'Total Orders:'),
      pendingOrders: async () => tableRows(await page('reports.php', { pending: '1' }))
        .map(([id, isbn, quantity, date]) => ({ id, isbn, quantity: Number(quantity), date }))
    }
  };
})();
