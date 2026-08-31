<?php

namespace App\Services\VendorServices;

use App\Repositories\VendorRepository;
use App\Repositories\OrderRepository;
use Illuminate\Validation\ValidationException;

class VendorServiceImpl implements VendorService
{
    public function __construct(
        private VendorRepository $vendorRepository,
        private OrderRepository $orderRepository
    ) {
    }

    public function create(array $data): array
    {
        $user = $data['current_user'];

        $vendor = $this->vendorRepository->create([
            'user_id' => $user->id,
            'store_name' => $data['store_name'],
            'status' => $data['status'] ?? 'active',
        ]);

        return [
            'message' => 'Vendor created successfully.',
            'data' => $vendor,
        ];
    }

    public function list(array $data): array
    {
        $user = $data['current_user'];

        $vendors = $this->vendorRepository
            ->getByUserId($user->id);

        return [
            'message' => 'Vendors fetched successfully.',
            'data' => $vendors,
        ];
    }

    public function show(array $data): array
    {
        $user = $data['current_user'];

        $vendor = $this->vendorRepository
            ->findByIdAndUserId(
                $data['id'],
                $user->id
            );

        return [
            'message' => 'Vendor fetched successfully.',
            'data' => $vendor,
        ];
    }

    public function update(array $data): array
    {
        $user = $data['current_user'];

        $vendor = $this->vendorRepository
            ->findByIdAndUserId(
                $data['id'],
                $user->id
            );

        unset(
            $data['id'],
            $data['user_id'],
            $data['current_user']
        );

        $vendor = $this->vendorRepository
            ->update($vendor, $data);

        return [
            'message' => 'Vendor updated successfully.',
            'data' => $vendor,
        ];
    }

    public function delete(array $data): array
    {
        $user = $data['current_user'];
        if ($this->orderRepository->hasActiveOrderForVendor($data['id'])) {
            throw ValidationException::withMessages(['vendor_id' => 'An active order already exists for this vendor.']);
        }
        $vendor = $this->vendorRepository->findByIdAndUserId($data['id'], $user->id);
        $this->vendorRepository->delete($vendor);
        return ['message' => 'Vendor deleted successfully.', 'data' => []];
    }

    public function getActiveVendors(): array
    {
        return ['message' => 'Vendors fetched successfully.', 'data' => $this->vendorRepository->getActiveVendors()];
    }
}