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

# Sample Data

For sample data execute multi-vendor-orders.sql

# Role based credentials

Customer -
email: john@example.com
password: example123

Vendor -
email: jyfaxyme@mailinator.com
password: example123

Delivery Partner -
email: dp@example.com
password: example123

# API's

Postman collection is present at root folder named 'multi vendor order.postman_collection.json'

# UI Interface

Frontend/index.html — Main frontend entry point located in the root directory.