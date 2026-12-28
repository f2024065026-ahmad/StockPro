# StockPro
Inventory and stock management website using Firebase Authentication and Cloud Firestore.

## Run
Open the folder in VS Code and start `login.html` with Live Server (double-clicking the file does not work).

## Database
- `users/{uid}`: profile
- `users/{uid}/products/{id}`: one document per product
- `users/{uid}/data/{name}`: suppliers, sales, orders and other lists

Rules are in `firestore.rules`.
