# Holiday Shopping Budget Planner

A web system that helps a person plan holiday spending. The user sets a budget, adds the products they buy, and sees how much money is left, with a color remark and a receipt. Made for the DBMS course (ITPC 103).

## Features

- **Login, register or guest.** Passwords are hashed (bcrypt). A guest can shop without an account.
- **Budget first.** A holiday name and an amount must be saved before shopping.
- **Shopping.** Add products with a category, price and quantity. A progress bar and a remark show how much of the budget is used:
  - Within budget (under 80%)
  - Almost used up (80% to 100%)
  - Over budget (above 100%)
- **Receipt.** Items bought, total spent, and money left.
- **History** (registered users). Every saved budget, with a summary and a View receipt button.
- **Search, Edit, Update and Delete.** Search products by name, category or holiday, then edit, update or delete the results.
- **Sortable tables.** Click a column header to sort. A No. column keeps row numbers in order.
- **Admin dashboard and CRUD** (separate admin account):
  - **Read:** number of registered users, guest budgets, total budgets, total spent, recent budgets, spending per category, and the list of accounts with a View button for each account's budgets and products.
  - **Create:** add a new user account.
  - **Update:** edit a username, reset a password, and edit any product.
  - **Delete:** delete a user account (its budgets and products go with it), a budget, or a product.

Registered users see only their own data. Guests have no history or search. The admin is not counted as a user, and admin accounts cannot be edited or deleted from the Accounts screen.

## Technologies

| Layer | Tool |
| --- | --- |
| Frontend | React (Vite), plain CSS |
| Backend | Node.js and Express (REST API) |
| Database | MySQL (XAMPP and phpMyAdmin) |
| Security | bcryptjs (password hashing), JSON Web Token (login), parameterized queries |

## How it works

```
React (port 5173)  -->  Express server.js (port 5000)  -->  MySQL holiday_budget
   screens                 checks input and login              5 tables
```

React cannot talk to MySQL directly, so every save or read goes through `server.js`.

## Folder structure

```
System_DBMS/
  Backend/
    server.js        the API (all routes)
    make_admin.js    creates the admin account (run once)
  Frontend/
    src/App.jsx      all screens
    src/App.css      the design
  Database/
    holiday_budget.sql   the database design
```

## Database (5 tables)

| Table | Holds |
| --- | --- |
| users | Registered accounts: username, password hash, role (admin or user) |
| categories | Gifts, Food, Decorations, Clothing, Travel, Other |
| budgets | Holiday name and amount. user_id is NULL for guests |
| shopping_items | Products: name, price, quantity, category |
| purchase_records | The purchase of each product with its total cost |

Totals and percentages are calculated when needed, never stored. Deleting a product also deletes its purchase record (ON DELETE CASCADE).

## How to run

1. **Database.** Start MySQL in XAMPP. In phpMyAdmin, click Import and choose `Database/holiday_budget.sql`.
2. **Backend.** In a terminal:
   ```
   cd Backend
   npm install express cors mysql2 bcryptjs jsonwebtoken
   node server.js
   ```
   It should print `API running on http://localhost:5000`. If your XAMPP MySQL uses port 3307, change the port in `server.js`.
3. **Admin account** (once):
   ```
   node make_admin.js cj_admin admin123
   ```
4. **Frontend.** In a second terminal:
   ```
   cd Frontend
   npm install
   npm run dev
   ```
5. Open **http://localhost:5173**.

After changing `server.js`, stop it with Ctrl+C and run `node server.js` again. The frontend reloads by itself.

## API routes

| Method and route | Who | What it does |
| --- | --- | --- |
| POST /api/register | anyone | Create an account |
| POST /api/login | anyone | Log in and get a token |
| GET /api/categories | anyone | List the categories |
| POST /api/budgets | user or guest | Save a holiday budget |
| GET /api/budgets/:id | user | The receipt of a saved budget |
| POST /api/budgets/:id/items | user or guest | Add a product |
| GET /api/tables/budgets | user | History of the user's budgets |
| GET /api/search?q= | user | Search the user's products |
| PUT /api/items/:id | user (admin: any product) | Update a product |
| DELETE /api/items/:id | user or guest (admin: any product) | Delete a product |
| GET /api/dashboard | admin | Numbers about the whole system |
| GET /api/admin/account/:id | admin | Budgets and products of one account |
| POST /api/admin/users | admin | Create a user account |
| PUT /api/admin/users/:id | admin | Edit a username or reset a password |
| DELETE /api/admin/users/:id | admin | Delete a user account and its data |
| DELETE /api/admin/budgets/:id | admin | Delete one budget and its products |

## Author

Cyrel Jade Losala, BSIT 2A