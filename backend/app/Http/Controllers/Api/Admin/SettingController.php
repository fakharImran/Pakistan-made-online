<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class SettingController extends Controller
{
    public function index()
    {
        $settings = Setting::all()->groupBy('group');
        return response()->json($settings);
    }

    public function getByGroup($group)
    {
        $settings = Setting::getByGroup($group);
        return response()->json($settings);
    }

    public function update(Request $request)
    {
        $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'nullable',
            'settings.*.group' => 'required|string',
        ]);

        foreach ($request->settings as $setting) {
            Setting::set($setting['key'], $setting['value'], $setting['group']);
        }

        // Clear all settings cache
        Cache::flush();

        return response()->json([
            'message' => 'Settings updated successfully',
        ]);
    }

    public function getPaymentSettings()
    {
        return response()->json([
            'jazzcash' => [
                'enabled' => Setting::get('jazzcash_enabled', false),
                'merchant_id' => Setting::get('jazzcash_merchant_id'),
                'sandbox' => Setting::get('jazzcash_sandbox', true),
            ],
            'easypaisa' => [
                'enabled' => Setting::get('easypaisa_enabled', false),
                'store_id' => Setting::get('easypaisa_store_id'),
                'sandbox' => Setting::get('easypaisa_sandbox', true),
            ],
            'cod' => [
                'enabled' => Setting::get('cod_enabled', true),
            ],
            'bank_transfer' => [
                'enabled' => Setting::get('bank_transfer_enabled', false),
                'bank_name' => Setting::get('bank_name'),
                'account_title' => Setting::get('bank_account_title'),
                'account_number' => Setting::get('bank_account_number'),
                'iban' => Setting::get('bank_iban'),
            ],
        ]);
    }

    public function updatePaymentSettings(Request $request)
    {
        $settings = [
            ['key' => 'jazzcash_enabled', 'value' => $request->jazzcash['enabled'] ?? false, 'group' => 'payment'],
            ['key' => 'jazzcash_merchant_id', 'value' => $request->jazzcash['merchant_id'] ?? '', 'group' => 'payment'],
            ['key' => 'jazzcash_sandbox', 'value' => $request->jazzcash['sandbox'] ?? true, 'group' => 'payment'],
            ['key' => 'easypaisa_enabled', 'value' => $request->easypaisa['enabled'] ?? false, 'group' => 'payment'],
            ['key' => 'easypaisa_store_id', 'value' => $request->easypaisa['store_id'] ?? '', 'group' => 'payment'],
            ['key' => 'easypaisa_sandbox', 'value' => $request->easypaisa['sandbox'] ?? true, 'group' => 'payment'],
            ['key' => 'cod_enabled', 'value' => $request->cod['enabled'] ?? true, 'group' => 'payment'],
            ['key' => 'bank_transfer_enabled', 'value' => $request->bank_transfer['enabled'] ?? false, 'group' => 'payment'],
            ['key' => 'bank_name', 'value' => $request->bank_transfer['bank_name'] ?? '', 'group' => 'payment'],
            ['key' => 'bank_account_title', 'value' => $request->bank_transfer['account_title'] ?? '', 'group' => 'payment'],
            ['key' => 'bank_account_number', 'value' => $request->bank_transfer['account_number'] ?? '', 'group' => 'payment'],
            ['key' => 'bank_iban', 'value' => $request->bank_transfer['iban'] ?? '', 'group' => 'payment'],
        ];

        foreach ($settings as $setting) {
            Setting::set($setting['key'], $setting['value'], $setting['group']);
        }

        return response()->json([
            'message' => 'Payment settings updated',
        ]);
    }

    public function getStoreSettings()
    {
        return response()->json([
            'store_name' => Setting::get('store_name', 'PMO - Pakistan Made Online'),
            'store_email' => Setting::get('store_email'),
            'store_phone' => Setting::get('store_phone'),
            'store_address' => Setting::get('store_address'),
            'store_city' => Setting::get('store_city'),
            'currency' => Setting::get('currency', 'PKR'),
            'currency_symbol' => Setting::get('currency_symbol', 'Rs.'),
            'tax_rate' => Setting::get('tax_rate', 0),
            'shipping_cost' => Setting::get('shipping_cost', 0),
            'free_shipping_threshold' => Setting::get('free_shipping_threshold', 0),
        ]);
    }

    public function updateStoreSettings(Request $request)
    {
        $settings = [
            ['key' => 'store_name', 'value' => $request->store_name, 'group' => 'store'],
            ['key' => 'store_email', 'value' => $request->store_email, 'group' => 'store'],
            ['key' => 'store_phone', 'value' => $request->store_phone, 'group' => 'store'],
            ['key' => 'store_address', 'value' => $request->store_address, 'group' => 'store'],
            ['key' => 'store_city', 'value' => $request->store_city, 'group' => 'store'],
            ['key' => 'currency', 'value' => $request->currency ?? 'PKR', 'group' => 'store'],
            ['key' => 'currency_symbol', 'value' => $request->currency_symbol ?? 'Rs.', 'group' => 'store'],
            ['key' => 'tax_rate', 'value' => $request->tax_rate ?? 0, 'group' => 'store'],
            ['key' => 'shipping_cost', 'value' => $request->shipping_cost ?? 0, 'group' => 'store'],
            ['key' => 'free_shipping_threshold', 'value' => $request->free_shipping_threshold ?? 0, 'group' => 'store'],
        ];

        foreach ($settings as $setting) {
            Setting::set($setting['key'], $setting['value'], $setting['group']);
        }

        return response()->json([
            'message' => 'Store settings updated',
        ]);
    }
}
