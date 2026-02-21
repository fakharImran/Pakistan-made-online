<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\OtpVerification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'phone' => 'required|string|unique:users,phone',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'password' => $request->password,
            'role' => 'customer',
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Registration successful',
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if (!$user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['Your account has been deactivated.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    }

    public function user(Request $request)
    {
        return response()->json($request->user());
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'phone' => 'sometimes|string|unique:users,phone,' . $user->id,
            'address' => 'sometimes|string',
            'city' => 'sometimes|string',
            'state' => 'sometimes|string',
            'zip' => 'sometimes|string',
        ]);

        $user->update($request->only([
            'name', 'phone', 'address', 'city', 'state', 'zip'
        ]));

        return response()->json([
            'message' => 'Profile updated successfully',
            'user' => $user,
        ]);
    }

    public function changePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Current password is incorrect.'],
            ]);
        }

        $user->update(['password' => $request->password]);

        return response()->json([
            'message' => 'Password changed successfully',
        ]);
    }

    // OTP Methods
    public function sendOtp(Request $request)
    {
        $request->validate([
            'phone' => 'required|string',
            'purpose' => 'required|in:registration,login,password_reset',
        ]);

        $otp = OtpVerification::generate($request->phone, $request->purpose);

        // In production, send SMS via JazzCash/Easypaisa SMS API or other SMS service
        // For now, we'll return the OTP for testing
        return response()->json([
            'message' => 'OTP sent successfully',
            'otp' => config('app.debug') ? $otp->otp : null, // Only in debug mode
        ]);
    }

    public function verifyOtp(Request $request)
    {
        $request->validate([
            'phone' => 'required|string',
            'otp' => 'required|string|size:6',
            'purpose' => 'required|in:registration,login,password_reset',
        ]);

        $otpRecord = OtpVerification::where('phone', $request->phone)
            ->where('purpose', $request->purpose)
            ->latest()
            ->first();

        if (!$otpRecord || !$otpRecord->isValid($request->otp)) {
            throw ValidationException::withMessages([
                'otp' => ['Invalid or expired OTP.'],
            ]);
        }

        $otpRecord->update(['is_verified' => true]);

        // If login purpose, log the user in
        if ($request->purpose === 'login') {
            $user = User::where('phone', $request->phone)->first();
            if ($user) {
                $token = $user->createToken('auth_token')->plainTextToken;
                return response()->json([
                    'message' => 'OTP verified successfully',
                    'user' => $user,
                    'token' => $token,
                ]);
            }
        }

        return response()->json([
            'message' => 'OTP verified successfully',
            'verified' => true,
        ]);
    }
}
