<?php

namespace App\Services\AuthServices;

interface AuthService
{
    public function signup(array $data): array;

    public function login(array $data): array;

    public function logout(array $data);

    public function getProfile(array $data): array;
}