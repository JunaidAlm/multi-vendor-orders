<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class WebGuest
{
    public function handle(
        Request $request,
        Closure $next
    ): Response {

        if (session()->has('auth_token')) {
            return redirect()->route('dashboard');
        }

        return $next($request);
    }
}