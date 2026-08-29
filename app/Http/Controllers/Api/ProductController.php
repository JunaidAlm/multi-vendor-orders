<?php

namespace App\Http\Controllers\Api;

use App\DTOs\ProductDTO;
use App\Http\Controllers\Controller;
use App\Services\ProductServices\ProductService;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function __construct(
        private ProductService $productService
    ) {
    }

    public function create(Request $request)
    {
        $data = (new ProductDTO)->create($request);
        $data = $this->productService->create($data);
        return response()->json($data, 201);
    }

    public function list(Request $request)
    {
        $data = (new ProductDTO)->list($request);
        $data = $this->productService->list($data);

        return response()->json($data, 200);
    }

    public function show(Request $request, int $id)
    {
        $request->merge(['id' => $id]);
        $data = (new ProductDTO)->show($request);
        $data = $this->productService->show($data);
        return response()->json($data, 200);
    }

    public function update(Request $request, int $id)
    {
        $request->merge([
            'id' => $id,
        ]);

        $data = (new ProductDTO)->update($request);
        $data = $this->productService->update($data);

        return response()->json($data, 200);
    }

    public function delete(Request $request, int $id)
    {
        $request->merge([
            'id' => $id,
        ]);

        $data = (new ProductDTO)->delete($request);
        $data = $this->productService->delete($data);

        return response()->json($data, 200);
    }

    public function getByVendor(Request $request, int $vendor_id)
    {
        $request->merge(['vendor_id' => $vendor_id]);

        $data = (new ProductDTO)->getByVendor($request);
        $data = $this->productService->getByVendor($data);

        return response()->json($data, 200);
    }

    public function getActiveProducts(Request $request)
    {
        $data = (new ProductDTO)->getActiveProducts($request);
        $data = $this->productService->getActiveProducts($data);
        return response()->json($data);
    }
}