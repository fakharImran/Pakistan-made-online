<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request)
    {
        $query = User::customers()->withCount('orders');

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($request->has('status')) {
            $query->where('is_active', $request->status === 'active');
        }

        $customers = $query->latest()->paginate($request->get('per_page', 15));

        return response()->json($customers);
    }

    public function show($id)
    {
        $customer = User::customers()
            ->with(['orders' => function ($q) {
                $q->latest()->take(10);
            }])
            ->withCount('orders')
            ->withSum(['orders' => function ($q) {
                $q->where('payment_status', 'paid');
            }], 'total')
            ->findOrFail($id);

        return response()->json($customer);
    }

    public function update(Request $request, $id)
    {
        $customer = User::customers()->findOrFail($id);

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $id,
            'phone' => 'sometimes|string|unique:users,phone,' . $id,
            'is_active' => 'boolean',
        ]);

        $customer->update($request->only(['name', 'email', 'phone', 'is_active']));

        return response()->json([
            'message' => 'Customer updated',
            'customer' => $customer,
        ]);
    }

    public function toggleStatus($id)
    {
        $customer = User::customers()->findOrFail($id);
        $customer->update(['is_active' => !$customer->is_active]);

        return response()->json([
            'message' => $customer->is_active ? 'Customer activated' : 'Customer deactivated',
            'customer' => $customer,
        ]);
    }

    public function orders($id)
    {
        $customer = User::customers()->findOrFail($id);
        $orders = $customer->orders()->with('items.product')->latest()->paginate(10);

        return response()->json($orders);
    }
}
