<?php

use Illuminate\Support\Facades\Route;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

Route::get('/', function () {
    return view('welcome');
});

// Debug route - remove after testing
Route::get('/debug-login', function () {
    $user = User::where('email', 'admin@pmo.pk')->first();

    if (!$user) {
        return response()->json([
            'status' => 'error',
            'message' => 'User not found. Please run: php artisan db:seed'
        ]);
    }

    $passwordCheck = Hash::check('password', $user->password);

    return response()->json([
        'status' => 'debug',
        'user_exists' => true,
        'user_email' => $user->email,
        'user_role' => $user->role,
        'is_active' => $user->is_active,
        'password_correct' => $passwordCheck,
        'password_hash_preview' => substr($user->password, 0, 20) . '...',
    ]);
});
