<?php

namespace App\Services\ProductServices;

use App\Repositories\ProductRepository;
use App\Repositories\OrderRepository;
use Illuminate\Validation\ValidationException;

class ProductServiceImpl implements ProductService
{
    public function __construct(
        private ProductRepository $productRepository,
        private OrderRepository $orderRepository
    ) {
    }

    public function create(array $data): array
    {
        $product = $this->productRepository->create([
            'vendor_id' => $data['vendor_id'],
            'name' => $data['name'],
            'price' => $data['price'],
            'stock' => $data['stock'],
            'status' => $data['status'] ?? 'active',
        ]);

        return [
            'message' => 'Product created successfully.',
            'data' => $product,
        ];
    }

    public function list(array $data): array
    {
        $user = $data['current_user'];

        $products = $this->productRepository
            ->getByUserId($user->id);

        return [
            'message' => 'Products fetched successfully.',
            'data' => $products,
        ];
    }

    public function show(array $data): array
    {
        $user = $data['current_user'];

        $product = $this->productRepository
            ->findByIdAndUserId(
                $data['id'],
                $user->id
            );

        return [
            'message' => 'Product fetched successfully.',
            'data' => $product,
        ];
    }

    public function update(array $data): array
    {
        $user = $data['current_user'];

        $product = $this->productRepository
            ->findByIdAndUserId(
                $data['id'],
                $user->id
            );

        unset(
            $data['id'],
            $data['user_id'],
            $data['current_user']
        );

        $product = $this->productRepository
            ->update($product, $data);

        return [
            'message' => 'Product updated successfully.',
            'data' => $product,
        ];
    }

    public function delete(array $data): array
    {
        $user = $data['current_user'];
        if ($this->orderRepository->hasActiveOrderForProduct($data['id'])) {
            throw ValidationException::withMessages(['product' => 'An active order already exists for this product.']);
        }
        $product = $this->productRepository->findByIdAndUserId($data['id'], $user->id);
        $this->productRepository->delete($product);
        return ['message' => 'Product deleted successfully.', 'data' => []];
    }

    public function getByVendor(array $data): array
    {
        $products = $this->productRepository->getByVendorId($data['vendor_id']);
        return ['message' => 'Products fetched successfully.', 'data' => $products];
    }

    public function getActiveProducts(array $data): array
    {
        $products = $this->productRepository->getActiveProducts($data['vendor_id']);
        return ['message' => 'Products fetched successfully.', 'data' => $products];
    }
}