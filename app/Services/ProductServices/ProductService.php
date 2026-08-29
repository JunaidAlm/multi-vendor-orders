<?php

namespace App\Services\ProductServices;

interface ProductService
{
    public function create(array $data): array;

    public function list(array $data): array;

    public function show(array $data): array;

    public function update(array $data): array;

    public function delete(array $data): array;

    public function getByVendor(array $data): array;

    public function getActiveProducts(array $data): array;
}