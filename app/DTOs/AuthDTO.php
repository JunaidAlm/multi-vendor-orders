<?php

namespace App\DTOs;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Auth;

class AuthDTO
{
    public function signup(Request $request): array
    {
        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'same:confirm_password'],
            'confirm_password' => ['required', 'string', 'min:8'],
            'user_type' => ['required', 'string', Rule::in(['customer', 'vendor', 'delivery_partner'])],
        ];
        $validator = Validator::make($request->all(), $rules);
        if ($validator->fails()) {
            throw new ValidationException($validator);
        }
        $validated = $validator->validated();
        $data = [];
        $data['name'] = $validated['name'];
        $data['email'] = $validated['email'];
        $data['password'] = $validated['password'];
        $data['user_type'] = $validated['user_type'];
        return $data;
    }

    public function login(Request $request): array
    {
        $rules = [
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ];
        $validator = Validator::make($request->all(), $rules);
        if ($validator->fails()) {
            throw new ValidationException($validator);
        }
        $validated = $validator->validated();
        $data = [];
        $data['email'] = $validated['email'];
        $data['password'] = $validated['password'];
        return $data;
    }

    public function logout(){
        $data = [];
        $data['current_user'] = Auth::user();
        return $data;
    }

    public function fetchData(){
        $data = [];
        $data['current_user'] = Auth::user();
        return $data;
    }
}