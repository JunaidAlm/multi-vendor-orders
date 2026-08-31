# Installation & Setup

## Requirements

* PHP 8.2+
* Composer
* MySQL
* Git

## Setup

Clone the repository:

```bash
git clone https://github.com/JunaidAlm/multi-vendor-orders.git
cd multi-vendor-orders
```

Install dependencies:

```bash
composer install
```

Create the environment file:

```bash
cp .env.example .env
```

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

Create database

```
Create database multi-vendor-orders
```
Configure your database credentials in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=multi-vendor-orders
DB_USERNAME=root
DB_PASSWORD=
```

Run migrations:

```bash
php artisan migrate
```

Clear/cache configuration:

```bash
php artisan optimize:clear
```

Start the development server:

```bash
php artisan serve
```

The API will be available at:

```text
http://127.0.0.1:8000/api
```

## Authentication

The project uses **Laravel Sanctum**. After login, pass the returned token in protected API requests:

```http
Authorization: Bearer <your-token>
```

## Sample Data

To populate the database with sample data, execute the following SQL file:

`multi-vendor-orders.sql`

## Role-Based Credentials

Use the following credentials to log in with different user roles.

### Customer

* **Email:** `john@example.com`
* **Password:** `example123`

### Vendor

* **Email:** `jyfaxyme@mailinator.com`
* **Password:** `example123`

### Delivery Partner

* **Email:** `dp@example.com`
* **Password:** `example123`

## APIs

The Postman collection is available in the root directory:

`multi vendor order.postman_collection.json`

Import this collection into Postman to test the available APIs.

## UI Interface

The main frontend entry point is located at:

`Frontend/index.html`

Open this file in a browser to access the frontend interface.