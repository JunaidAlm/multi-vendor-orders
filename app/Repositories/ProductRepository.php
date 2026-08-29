<?php

namespace App\Repositories;

use App\Models\Product;
use Illuminate\Support\Facades\DB;

class ProductRepository
{
    public function getByUserId(int $userId)
    {
        return Product::whereHas('vendor', function ($query) use ($userId) {
            $query->where('user_id', $userId);
        })->latest()->get();
    }

    public function findByIdAndUserId(int $id, int $userId){
        return Product::where('id', $id)->whereHas('vendor', function ($query) use ($userId) {
                $query->where('user_id', $userId);
            })->first();
    }

    public function create(array $data)
    {
        return Product::create($data);
    }

    public function update(Product $product, array $data) {
        $product->update($data);

        return $product->refresh();
    }

    public function delete(Product $product): bool
    {
        return $product->delete();
    }

    public function getByVendorId(int $vendorId)
    {
        return Product::where('vendor_id', $vendorId)->latest()->get();
    }

    public function getActiveProducts(int $vendorId): array
    {
        return Product::where('vendor_id', $vendorId)->where('status', 'active')->get()->toArray();
    }

    public function getProductsForUpdate(array $productIds)
    {
        return Product::query()->whereIn('id', $productIds)->lockForUpdate()->get()->keyBy('id');
    }

    public function decreaseStocks(array $items): void
    {
        if (empty($items)) {
            return;
        }
        $cases = [];
        $ids = [];
        $bindings = [];

        foreach ($items as $item) {
            $cases[] = 'WHEN ? THEN ?';
            $bindings[] = $item['product_id'];
            $bindings[] = $item['quantity'];
            $ids[] = $item['product_id'];
        }

        $idPlaceholders = implode(',', array_fill(0, count($ids), '?'));

        $bindings = array_merge($bindings, $ids);

        DB::update('UPDATE products 
            SET stock = stock - CASE id ' . implode(' ', $cases) . ' END
            WHERE id IN (' . $idPlaceholders . ')',
            $bindings
        );
    }

    public function lockProducts(array $productIds): void
    {
        Product::whereIn('id', $productIds)->lockForUpdate()->get();
    }

    public function restockProducts($items): void
    {
        $bindings = [];
        $selects = $items->map(function ($item) use (&$bindings) {
            $bindings[] = $item->product_id;
            $bindings[] = $item->quantity;
            return 'SELECT ? AS product_id, ? AS quantity';
        })->implode(' UNION ALL ');
        DB::statement(
            "UPDATE products p
            JOIN (
                SELECT product_id, SUM(quantity) AS quantity
                FROM ($selects) AS items
                GROUP BY product_id
            ) i ON i.product_id = p.id
            SET p.stock = p.stock + i.quantity",
            $bindings
        );
    }
}