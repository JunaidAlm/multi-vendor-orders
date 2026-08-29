<?php

namespace App\Http\Controllers\Api;

use App\DTOs\VendorDTO;
use App\Http\Controllers\Controller;
use App\Services\VendorServices\VendorService;
use Illuminate\Http\Request;

class VendorController extends Controller
{
    public function __construct(
        private VendorService $vendorService
    ) {
    }

    public function create(Request $request)
    {
        $data = (new VendorDTO)->create($request);
        $data = $this->vendorService->create($data);
        return response()->json($data, 201);
    }

    public function list(Request $request)
    {
        $data = (new VendorDTO)->list($request);
        $data = $this->vendorService->list($data);
        return response()->json($data, 200);
    }

    public function show(Request $request, int $id)
    {
        $request->merge([
            'id' => $id,
        ]);

        $data = (new VendorDTO)->show($request);
        $data = $this->vendorService->show($data);

        return response()->json($data, 200);
    }

    public function update(Request $request, int $id)
    {
        $request->merge([
            'id' => $id,
        ]);

        $data = (new VendorDTO)->update($request);
        $data = $this->vendorService->update($data);

        return response()->json($data, 200);
    }

    public function delete(Request $request, int $id)
    {
        $request->merge([
            'id' => $id,
        ]);

        $data = (new VendorDTO)->delete($request);
        $data = $this->vendorService->delete($data);

        return response()->json($data, 200);
    }

    public function activeVendors()
    {
        $data = $this->vendorService->getActiveVendors();
        return response()->json($data);
    }
}