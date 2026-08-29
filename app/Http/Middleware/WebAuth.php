<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class WebAuth
{
    public function handle(
        Request $request,
        Closure $next
    ): Response {

        if (!session()->has('auth_token')) {
            return redirect()
                ->route('login')
                ->withErrors([
                    'email' => 'Please login to continue.'
                ]);
        }

        return $next($request);
    }
}