<?php

namespace App\Http\Controllers\Api;

use App\DTOs\OrderDTO;
use App\Http\Controllers\Controller;
use App\Services\OrderService\OrderService;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(
        private OrderService $orderService
    ) {}

    public function createOrder(Request $request)
    {
        $data = (new OrderDTO)->create($request);
        $order = $this->orderService->create($data);
        return response()->json(['message'=> 'Order is created successfully', 'data' => $order], 201);
    }

    public function getOrders(Request $request)
    {
        $data = (new OrderDTO)->list($request);
        $data = $this->orderService->list($data);
        return response()->json(['message'=> 'Order is fetched successfully', 'data' => $data], 200);
    }

    public function cancelOrder(Request $request)
    {
        $data = (new OrderDTO)->cancel($request);
        $data = $this->orderService->cancel($data);
        return response()->json($data, 200);
    }

    public function availableOrders(Request $request)
    {
        $data = (new OrderDTO)->availableOrders($request);
        $data = $this->orderService->availableOrders($data);
        return response()->json($data);
    }

    public function assignedOrders(Request $request)
    {
        $data = (new OrderDTO)->assignedOrders($request);
        $data = $this->orderService->assignedOrders($data);
        return response()->json($data);
    }

    public function acceptOrder(Request $request)
    {
        $data = (new OrderDTO)->acceptOrder($request);
        $data = $this->orderService->acceptOrder($data);
        return response()->json($data);
    }

    public function updateStatus(Request $request)
    {
        $data = (new OrderDTO)->updateStatus($request);
        $data = $this->orderService->updateStatus($data);
        return response()->json($data);
    }
}