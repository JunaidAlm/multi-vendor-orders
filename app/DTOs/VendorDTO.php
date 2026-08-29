<?php

namespace App\DTOs;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;

class VendorDTO
{
    public function create(Request $request): array
    {
        $currentUser = Auth::user();
        $data = ['store_name' => $request->store_name, 'status' => $request->status];
        $validator = Validator::make($data, $this->createRules(), $this->createMessages());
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
        $data = ['id' => $request->id, 'store_name' => $request->store_name, 'status' => $request->status];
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

    private function createRules(): array
    {
        return ['store_name' => ['required', 'string', 'max:255'], 'status' => ['nullable', 'in:active,inactive']];
    }

    private function createMessages(): array
    {
        return ['store_name.required' => 'Store name is required.', 'store_name.string' => 'Store name must be a string.', 'store_name.max' => 'Store name may not be greater than 255 characters.', 'status.in' => 'Status must be either active or inactive.'];
    }

    private function idRules($currentUser): array
    {
        return ['id' => ['required', 'integer', Rule::exists('vendors', 'id')->where('user_id', $currentUser->id)]];
    }

    private function idMessages(): array
    {
        return ['id.required' => 'Vendor ID is required.', 'id.integer' => 'Vendor ID must be an integer.', 'id.exists' => "User isn't authorized with this record."];
    }

    private function updateRules($currentUser): array
    {
        return ['id' => ['required', 'integer', Rule::exists('vendors', 'id')->where('user_id', $currentUser->id)], 'store_name' => ['sometimes', 'required', 'string', 'max:255'], 'status' => ['sometimes', 'required', 'in:active,inactive']];
    }

    private function updateMessages(): array
    {
        return ['id.required' => 'Vendor ID is required.', 'id.integer' => 'Vendor ID must be an integer.', 'id.exists' => "User isn't authorized with this record.", 'store_name.required' => 'Store name is required.', 'store_name.string' => 'Store name must be a string.', 'store_name.max' => 'Store name may not be greater than 255 characters.', 'status.required' => 'Status is required.', 'status.in' => 'Status must be either active or inactive.'];
    }
}