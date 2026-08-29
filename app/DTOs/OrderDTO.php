<?php

namespace App\DTOs;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Auth;

class OrderDTO
{
    public function create(Request $request): array
    {
        $validator = Validator::make($request->all(), [
            'vendor_id' => [
                'required',
                'integer',
                'exists:vendors,id',
            ],

            'items' => [
                'required',
                'array',
                'min:1',
            ],

            'items.*.product_id' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('products', 'id')
                    ->where(function ($query) use ($request) {
                        $query
                            ->where('vendor_id', $request->vendor_id)
                            ->where('status', 'active');
                    }),
            ],

            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
            ],
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return [
            'customer_id' => $request->user()->id,
            'vendor_id' => (int) $request->vendor_id,
            'items' => collect($request->items)
                ->map(fn ($item) => [
                    'product_id' => (int) $item['product_id'],
                    'quantity' => (int) $item['quantity'],
                ])
                ->values()
                ->toArray(),
        ];
    }

    public function list(Request $request): array
    {
        return ['current_user' => $request->user()->id];
    }

    public function cancel(Request $request): array
    {
        $currentUser = Auth::user();
        $orderId = $request->route('order_id');
        $validator = Validator::make(['order_id' => $orderId], ['order_id' => ['required', 'integer', Rule::exists('orders', 'id')->where('customer_id', $currentUser->id)->where('status', 'pending')]],['order_id.required' => 'Order ID is required.','order_id.integer' => 'Order ID must be a valid integer.','order_id.exists' => 'Order not found or is no longer in Pending status.']);
        $validator->validate();
        return ['current_user' => $currentUser, 'order_id' => $orderId];
    }

    public function availableOrders(): array
    {
        return ['current_user' => Auth::user()];
    }

    public function assignedOrders(): array
    {
        return ['current_user' => Auth::user()];
    }

    public function acceptOrder(Request $request): array
    {
        $data = ['order_id' => $request->route('order_id')];
        Validator::make($data, ['order_id' => ['required', 'integer', 'exists:orders,id']],
            [
                'order_id.required' => 'Order ID is required.',
                'order_id.integer' => 'Order ID must be an integer.',
                'order_id.exists' => 'The selected order does not exist.',
            ])->validate();
        $data['current_user'] = Auth::user();
        return $data;
    }

    public function updateStatus(Request $request): array
    {
        $data = ['order_id' => $request->route('order_id'), 'status' => $request->input('status')];
        Validator::make($data, ['order_id' => ['required', 'integer', 'exists:orders,id'],
                'status' => ['required', 'string', Rule::in(['preparing', 'ready', 'picked_up', 'delivered'])]],
            [
                'order_id.required' => 'Order ID is required.',
                'order_id.integer' => 'Order ID must be an integer.',
                'order_id.exists' => 'The selected order does not exist.',
                'status.required' => 'Order status is required.',
                'status.string' => 'Order status must be a string.',
                'status.in' => 'The selected order status is invalid.',
            ])->validate();
        $data['current_user'] = Auth::user();
        return $data;
    }
}