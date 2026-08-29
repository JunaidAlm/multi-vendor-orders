<?php

namespace App\Services\OrderService;

use App\Repositories\OrderRepository;
use App\Repositories\ProductRepository;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderServiceImpl implements OrderService
{
    public function __construct(
        private OrderRepository $orderRepository,
        private ProductRepository $productRepository
    ) {}

    public function create(array $data)
    {
        return DB::transaction(function () use ($data) {
            $productIds = array_column($data['items'], 'product_id');
            $products = $this->productRepository->getProductsForUpdate($productIds);
            $totalAmount = 0;
            $orderItems = [];
            $stockUpdates = [];
            foreach ($data['items'] as $item) {
                $product = $products[$item['product_id']];
                $quantity = $item['quantity'];
                if ($product->stock < $quantity) {
                    throw ValidationException::withMessages(['items' => ["Insufficient stock for {$product->name}."]]);
                }
                $totalAmount += $product->price * $quantity;
                $orderItems[] = ['product_id' => $product->id, 'quantity' => $quantity, 'price' => $product->price];
                $stockUpdates[] = ['product_id' => $product->id, 'quantity' => $quantity];
            }
            $order = $this->orderRepository->createOrder(['customer_id' => $data['customer_id'], 'vendor_id' => $data['vendor_id'], 'delivery_partner_id' => null, 'total_amount' => $totalAmount, 'status' => 'pending']);
            $now = now();
            $orderItems = array_map(fn ($item) => ['order_id' => $order->id, 'product_id' => $item['product_id'], 'quantity' => $item['quantity'], 'price' => $item['price'], 'created_at' => $now, 'updated_at' => $now], $orderItems);
            $this->orderRepository->createOrderItems($orderItems);
            $this->productRepository->decreaseStocks($stockUpdates);
            return $this->orderRepository->getOrder($order->id);
        });
    }

    public function list(array $data): array
    {
        $customerId = $data['current_user'];
        return $this->orderRepository->getOrdersByCustomer($customerId);
    }

    public function cancel(array $data): array
    {
        return DB::transaction(function () use ($data) {
            $order = $this->orderRepository->findOrderForUpdate($data['order_id'], $data['current_user']->id);
            $productIds = $order->items->pluck('product_id')->all();
            $this->productRepository->lockProducts($productIds);
            $this->productRepository->restockProducts($order->items);
            $this->orderRepository->cancelOrder($order->id);
            return ['message' => 'Order cancelled and product stock restored successfully.'];
        });
    }

    public function availableOrders(array $data): array
    {
        return ['message' => 'Available orders fetched successfully.', 'data' => $this->orderRepository->getAvailableOrders()];
    }

    public function assignedOrders(array $data): array
    {
        return ['message' => 'Assigned orders fetched successfully.', 'data' => $this->orderRepository->getAssignedOrders($data['current_user']->id)];
    }

    public function acceptOrder(array $data): array
    {
        return DB::transaction(function () use ($data) {
            $order = $this->orderRepository->findOrderForUpdateStatus($data['order_id']);
            $this->validateOrderForAcceptance($order);
            $this->orderRepository->assignDeliveryPartner($order->id, $data['current_user']->id);
            $order->status = 'accepted';
            return ['message' => 'Order accepted successfully.', 'order' => $order];
        });
    }

    public function updateStatus(array $data): array
    {
        return DB::transaction(function () use ($data) {
            $order = $this->orderRepository->findOrderForUpdateStatus($data['order_id']);
            $this->validateStatusUpdate($order, $data['current_user']->id, $data['status']);
            $this->orderRepository->updateStatus($order->id, $data['status']);
            $order->status = $data['status'];
            return ['message' => 'Order status updated successfully.', 'order' => $order];
        });
    }

    private function validateOrderForAcceptance($order): void
    {
        if (!$order) {
            throw ValidationException::withMessages(['order_id' => ['Order not found.']]);
        }

        if ($order->status !== 'pending') {
            throw ValidationException::withMessages(['order_id' => ['Only pending orders can be accepted.']]);
        }

        if ($order->delivery_partner_id !== null) {
            throw ValidationException::withMessages(['order_id' => ['This order has already been assigned to another delivery partner.']]);
        }
    }

    private function validateStatusUpdate($order, int $deliveryPartnerId, string $newStatus) {
        if (!$order) {
            throw ValidationException::withMessages(['order_id' => ['Order not found.']]);
        }

        if ((int) $order->delivery_partner_id !== $deliveryPartnerId) {
            throw ValidationException::withMessages(['order_id' => ['You are not assigned to this order.']]);
        }

        $allowedTransitions = ['accepted' => ['preparing'], 'preparing' => ['ready'], 'ready' => ['picked_up'], 'picked_up' => ['delivered']];
        $currentStatus = $order->status;
        if (!isset($allowedTransitions[$currentStatus]) || !in_array($newStatus, $allowedTransitions[$currentStatus], true)) {
            throw ValidationException::withMessages(['status' => ["Invalid status transition from {$currentStatus} to {$newStatus}."]]);
        }
    }
}