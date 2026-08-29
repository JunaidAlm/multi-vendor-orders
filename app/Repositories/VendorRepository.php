<?php

namespace App\Repositories;

use App\Models\Vendor;
use Illuminate\Database\Eloquent\Collection;

class VendorRepository
{
    public function getByUserId(int $userId): Collection
    {
        return Vendor::where('user_id', $userId)
            ->latest()
            ->get();
    }

    public function findByIdAndUserId(int $id, int $userId) {
        return Vendor::where('id', $id)->where('user_id', $userId)->first();
    }

    public function create(array $data): Vendor
    {
        return Vendor::create($data);
    }

    public function update(
        Vendor $vendor,
        array $data
    ): Vendor {
        $vendor->update($data);

        return $vendor->refresh();
    }

    public function delete(Vendor $vendor): bool
    {
        return $vendor->delete();
    }

    public function getActiveVendors(): array
    {
        return Vendor::query()->where('status', 'active')->whereHas('products', function ($query) {
                $query->where('status', 'active');
            })->get()->toArray();
    }

    public function findActiveVendor(int $vendorId)
    {
        return Vendor::where('id', $vendorId)->where('status', 'active')->first();
    }
}