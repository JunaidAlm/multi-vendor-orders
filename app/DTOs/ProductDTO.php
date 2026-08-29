<?php

namespace App\DTOs;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class ProductDTO
{
    public function create(Request $request): array
    {
        $currentUser = Auth::user();
        $data = ['vendor_id' => $request->vendor_id, 'name' => $request->name, 'price' => $request->price, 'stock' => $request->stock, 'status' => $request->status];
        $validator = Validator::make($data, $this->createRules($currentUser), $this->createMessages());
        if ($validator->fails()) throw new ValidationException($validator);
        $data = $validator->validated();
        $data['current_user'] = $currentUser;
        return $data;
    }

    public function list(Request $request): array
    {
        $data = ['current_user' => Auth::user()];
        return $data;
    }

    public function show(Request $request): array
    {
        $currentUser = Auth::user();
        $data = ['id' => $request->id];
        $validator = Validator::make($data, $this->idRules($currentUser), $this->idMessages());
        if ($validator->fails()) throw new ValidationException($validator);
        $data = $validator->validated();
        $data['current_user'] = $currentUser;
        return $data;
    }

    public function update(Request $request): array
    {
        $currentUser = Auth::user();
        $data = ['id' => $request->id, 'name' => $request->name, 'price' => $request->price, 'stock' => $request->stock, 'status' => $request->status];
        $validator = Validator::make($data, $this->updateRules($currentUser), $this->updateMessages());
        if ($validator->fails()) throw new ValidationException($validator);
        $data = $validator->validated();
        $data['current_user'] = $currentUser;
        return $data;
    }

    public function delete(Request $request): array
    {
        $currentUser = Auth::user();
        $data = ['id' => $request->id];
        $validator = Validator::make($data, $this->idRules($currentUser), $this->idMessages());
        if ($validator->fails()) throw new ValidationException($validator);
        $data = $validator->validated();
        $data['current_user'] = $currentUser;
        return $data;
    }

    public function getByVendor(Request $request): array
    {
        $currentUser = Auth::user();
        $data = ['vendor_id' => $request->vendor_id];
        $validator = Validator::make($data, $this->vendorRules($currentUser), $this->vendorMessages());
        if ($validator->fails()) throw new ValidationException($validator);
        $data = $validator->validated();
        $data['current_user'] = $currentUser;
        return $data;
    }

    private function createRules($currentUser): array
    {
        return ['vendor_id' => ['required', 'integer', Rule::exists('vendors', 'id')->where('user_id', $currentUser->id)], 'name' => ['required', 'string', 'max:255'], 'price' => ['required', 'numeric', 'min:0'], 'stock' => ['required', 'integer', 'min:0'], 'status' => ['nullable', 'in:active,inactive']];
    }

    private function createMessages(): array
    {
        return ['vendor_id.required' => 'Vendor ID is required.', 'vendor_id.integer' => 'Vendor ID must be an integer.', 'vendor_id.exists' => "User isn't authorized with this vendor.", 'name.required' => 'Product name is required.', 'name.string' => 'Product name must be a string.', 'name.max' => 'Product name may not be greater than 255 characters.', 'price.required' => 'Price is required.', 'price.numeric' => 'Price must be a number.', 'price.min' => 'Price must be at least 0.', 'stock.required' => 'Stock is required.', 'stock.integer' => 'Stock must be an integer.', 'stock.min' => 'Stock must be at least 0.', 'status.in' => 'Status must be either active or inactive.'];
    }

    private function idRules($currentUser): array
    {
        return ['id' => ['required', 'integer', Rule::exists('products', 'id')->where(function ($query) use ($currentUser) { $query->whereExists(function ($query) use ($currentUser) { $query->selectRaw('1')->from('vendors')->whereColumn('vendors.id', 'products.vendor_id')->where('vendors.user_id', $currentUser->id); }); })]];
    }

    private function idMessages(): array
    {
        return ['id.required' => 'Product ID is required.', 'id.integer' => 'Product ID must be an integer.', 'id.exists' => "User isn't authorized with this record."];
    }

    private function updateRules($currentUser): array
    {
        return ['id' => ['required', 'integer', Rule::exists('products', 'id')->where(function ($query) use ($currentUser) { $query->whereExists(function ($query) use ($currentUser) { $query->selectRaw('1')->from('vendors')->whereColumn('vendors.id', 'products.vendor_id')->where('vendors.user_id', $currentUser->id); }); })], 'name' => ['sometimes', 'required', 'string', 'max:255'], 'price' => ['sometimes', 'required', 'numeric', 'min:0'], 'stock' => ['sometimes', 'required', 'integer', 'min:0'], 'status' => ['sometimes', 'required', 'in:active,inactive']];
    }

    private function updateMessages(): array
    {
        return ['id.required' => 'Product ID is required.', 'id.integer' => 'Product ID must be an integer.', 'id.exists' => "User isn't authorized with this record.", 'name.required' => 'Product name is required.', 'name.string' => 'Product name must be a string.', 'name.max' => 'Product name may not be greater than 255 characters.', 'price.required' => 'Price is required.', 'price.numeric' => 'Price must be a number.', 'price.min' => 'Price must be at least 0.', 'stock.required' => 'Stock is required.', 'stock.integer' => 'Stock must be an integer.', 'stock.min' => 'Stock must be at least 0.', 'status.required' => 'Status is required.', 'status.in' => 'Status must be either active or inactive.'];
    }

    private function vendorRules($currentUser): array
    {
        return ['vendor_id' => ['required', 'integer', Rule::exists('vendors', 'id')->where('user_id', $currentUser->id)]];
    }

    private function vendorMessages(): array
    {
        return ['vendor_id.required' => 'Vendor ID is required.', 'vendor_id.integer' => 'Vendor ID must be an integer.', 'vendor_id.exists' => "User isn't authorized with this vendor."];
    }

    public function getActiveProducts(Request $request): array
    {
        $data = ['vendor_id' => $request->route('vendor_id')];
        $validator = validator($data, ['vendor_id' => ['required', 'integer', 'exists:vendors,id']]);
        if ($validator->fails()) {
            throw new ValidationException($validator);
        }
        return $validator->validated();
    }
}