<?php

namespace App\Services\OrderService;

interface OrderService
{
    public function create(array $data);

    public function list(array $data): array;

    public function cancel(array $data): array;

    public function availableOrders(array $data): array;

    public function assignedOrders(array $data): array;

    public function acceptOrder(array $data): array;

    public function updateStatus(array $data): array;
}