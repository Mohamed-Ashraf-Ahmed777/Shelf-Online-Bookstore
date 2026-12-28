// Folder locations, relative to Frontend/index.html.
// The frontend and both backends must be served by the same web server,
// because the login session is a cookie and the backends send no CORS headers.
window.APP_CONFIG = {
  customerApi: "../customer_Backend", // JSON API
  adminPages: "../admin_Backend",     // server-rendered PHP pages
  categories: ["Science", "Art", "Religion", "History", "Geography"] // Book.Category ENUM
};
