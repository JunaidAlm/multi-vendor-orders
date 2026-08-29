<?php

namespace App\Services\VendorServices;

interface VendorService
{
    public function create(array $data): array;

    public function list(array $data): array;

    public function show(array $data): array;

    public function update(array $data): array;

    public function delete(array $data): array;

    public function getActiveVendors(): array;
}