<?php

namespace App\Http\Controllers\Api;

use App\DTOs\AuthDTO;
use App\Http\Controllers\Controller;
use App\Services\AuthServices\AuthService;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    protected AuthService $authService;

    public function __construct(AuthService $authService) {
        $this->authService = $authService;
    }

    public function signup(Request $request) {
        $data = (new AuthDTO)->signup($request);
        $data = $this->authService->signup($data);
        return response()->json($data, 200);
    }

    public function login(Request $request) {
        $data = (new AuthDTO)->login($request);
        $data = $this->authService->login($data);
        return response()->json($data, 200);
    }

    public function logout()
    {
        $data = (new AuthDTO)->logout();
        $data = $this->authService->logout($data);
        return response()->json($data, 200);
    }

    public function getProfile()
    {
        $data = (new AuthDTO)->fetchData();
        $data = $this->authService->getProfile($data);
        return response()->json($data, 200);
    }
}