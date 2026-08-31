<?php

namespace App\Services\AuthServices;

use App\Models\User;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthServiceImpl implements AuthService
{
    public function __construct(
        protected UserRepository $userRepository
    ) {
    }

    public function signup(array $data): array
    {
        $data['password'] = Hash::make(
            $data['password']
        );

        $user = $this->userRepository->create($data);

        $token = $user->createToken('auth_token')->plainTextToken;

        $data = [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'user_type' => $user->user_type,
            ],

            'token' => $token,
        ];
        return ['message' => 'User registered successfully.','data' => $data];
    }

    public function login(array $data): array
    {
        $user = $this->userRepository->findByEmail(
            $data['email']
        );

        if (
            !$user ||
            !Hash::check(
                $data['password'],
                $user->password
            )
        ) {
            throw ValidationException::withMessages([
                'email' => [
                    'Invalid email or password.',
                ],
            ]);
        }

        $token = $user
            ->createToken('auth_token')
            ->plainTextToken;

        $data = [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'user_type' => $user->user_type,
            ],

            'token' => $token,
        ];

        return ['message' => 'Login successful.', 'data' => $data];
    }

    public function logout(array $data)
    {
        $user = $data['current_user'];
        $user->currentAccessToken()->delete();
        return ['message' => 'Logout successful.', 'data' => []];
    }

    public function getProfile(array $data): array
    {
        $user = $data['current_user'];
        return ['message' => 'User profile fetched successfully.', 'data' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'user_type' => $user->user_type]];
    }
}