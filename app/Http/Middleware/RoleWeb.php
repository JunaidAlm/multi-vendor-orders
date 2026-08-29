<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleWeb
{
    public function handle(
        Request $request,
        Closure $next,
        string $role
    ): Response {

        $user = session('auth_user');

        if (
            !$user ||
            ($user['user_type'] ?? null) !== $role
        ) {
            abort(403, 'Unauthorized access.');
        }

        return $next($request);
    }
}