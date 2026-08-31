<?php

namespace App\Repositories;

use App\Models\Order;
use App\Models\OrderItem;

class OrderRepository
{
    public function createOrder(array $data): Order
    {
        return Order::create($data);
    }

    public function createOrderItems(array $items): void
    {
        OrderItem::insert($items);
    }

    public function getOrder(int $orderId): Order
    {
        return Order::query()->with(['items.product', 'vendor', 'customer', 'deliveryPartner'])->findOrFail($orderId);
    }

    public function getOrdersByCustomer(int $customerId): array
    {
        return Order::where('customer_id', $customerId)->with('items.product', 'vendor')->latest()->get()->toArray();
    }

    public function findOrderForUpdate(int $orderId, int $customerId)
    {
        return Order::where('id', $orderId)
            ->where('customer_id', $customerId)
            ->with('items:id,order_id,product_id,quantity')
            ->lockForUpdate()
            ->firstOrFail();
    }

    public function cancelOrder(int $orderId) {
        Order::where('id', $orderId)->update(['status' => 'cancelled']);
    }

    public function getAvailableOrders()
    {
        return Order::where('status', 'pending')->whereNull('delivery_partner_id')->with('items.product', 'vendor')->orderBy('id')->get()->toArray();
    }

    public function getAssignedOrders(int $deliveryPartnerId)
    {
        return Order::where('delivery_partner_id', $deliveryPartnerId)->with('items.product', 'vendor')->orderByDesc('id')->get();
    }

    public function findOrderForUpdateStatus(int $orderId)
    {
        return Order::where('id', $orderId)->lockForUpdate()->first();
    }

    public function assignDeliveryPartner(int $orderId, int $deliveryPartnerId) {
        Order::where('id', $orderId)->update(['delivery_partner_id' => $deliveryPartnerId, 'status' => 'accepted']);
    }

    public function updateStatus(int $orderId, string $status) {
        Order::where('id', $orderId)->update(['status' => $status]);
    }

    public function hasActiveOrderForVendor(int $vendorId): bool
    {
        return Order::where('vendor_id', $vendorId)->whereNotIn('status', ['delivered', 'cancelled'])->exists();
    }

    public function hasActiveOrderForProduct(int $productId): bool
    {
        return OrderItem::where('product_id', $productId)->whereHas('order', function ($query) {
                $query->whereNotIn('status', ['delivered', 'cancelled']);
            })->exists();
    }
}