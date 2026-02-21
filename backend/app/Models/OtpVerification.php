<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class OtpVerification extends Model
{
    protected $fillable = [
        'phone',
        'otp',
        'purpose',
        'is_verified',
        'expires_at',
    ];

    protected $casts = [
        'is_verified' => 'boolean',
        'expires_at' => 'datetime',
    ];

    public function isExpired(): bool
    {
        return Carbon::now()->gt($this->expires_at);
    }

    public function isValid(string $otp): bool
    {
        return !$this->is_verified && !$this->isExpired() && $this->otp === $otp;
    }

    public static function generate(string $phone, string $purpose): self
    {
        // Delete old OTPs for this phone and purpose
        self::where('phone', $phone)->where('purpose', $purpose)->delete();

        return self::create([
            'phone' => $phone,
            'otp' => str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT),
            'purpose' => $purpose,
            'expires_at' => Carbon::now()->addMinutes(10),
        ]);
    }
}
