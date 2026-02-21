<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\CartItem;
use App\Models\Coupon;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $orders = $request->user()
            ->orders()
            ->with('items.product')
            ->latest()
            ->paginate(10);

        return response()->json($orders);
    }

    public function show(Request $request, $orderNumber)
    {
        $order = Order::where('order_number', $orderNumber)
            ->where('user_id', $request->user()->id)
            ->with('items.product.images', 'payment')
            ->firstOrFail();

        return response()->json($order);
    }

    public function store(Request $request)
    {
        $request->validate([
            'billing_name' => 'required|string|max:255',
            'billing_email' => 'required|email',
            'billing_phone' => 'required|string',
            'billing_address' => 'required|string',
            'billing_city' => 'required|string',
            'payment_method' => 'required|in:cod,jazzcash,easypaisa,bank_transfer',
            'coupon_code' => 'nullable|string',
            'notes' => 'nullable|string',
            'same_as_billing' => 'boolean',
            'shipping_name' => 'required_if:same_as_billing,false|nullable|string',
            'shipping_phone' => 'required_if:same_as_billing,false|nullable|string',
            'shipping_address' => 'required_if:same_as_billing,false|nullable|string',
            'shipping_city' => 'required_if:same_as_billing,false|nullable|string',
        ]);

        $user = $request->user();
        $sessionId = $request->header('X-Session-Id') ?? session()->getId();

        // Get cart items
        $cartItems = CartItem::with('product')
            ->when($user, fn($q) => $q->where('user_id', $user->id))
            ->when(!$user, fn($q) => $q->where('session_id', $sessionId))
            ->get();

        if ($cartItems->isEmpty()) {
            return response()->json(['message' => 'Cart is empty'], 400);
        }

        // Calculate totals
        $subtotal = $cartItems->sum(fn($item) => $item->quantity * $item->product->current_price);
        $shippingCost = 0; // Can be calculated based on location
        $discountAmount = 0;

        // Apply coupon if provided
        if ($request->coupon_code) {
            $coupon = Coupon::where('code', $request->coupon_code)->valid()->first();
            if ($coupon) {
                $discountAmount = $coupon->calculateDiscount($subtotal);
                $coupon->increment('usage_count');
            }
        }

        $total = $subtotal - $discountAmount + $shippingCost;

        DB::beginTransaction();

        try {
            // Create order
            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'user_id' => $user?->id,
                'status' => 'pending',
                'subtotal' => $subtotal,
                'discount_amount' => $discountAmount,
                'shipping_cost' => $shippingCost,
                'total' => $total,
                'coupon_code' => $request->coupon_code,
                'billing_name' => $request->billing_name,
                'billing_email' => $request->billing_email,
                'billing_phone' => $request->billing_phone,
                'billing_address' => $request->billing_address,
                'billing_city' => $request->billing_city,
                'billing_state' => $request->billing_state,
                'billing_zip' => $request->billing_zip,
                'shipping_name' => $request->same_as_billing ? $request->billing_name : $request->shipping_name,
                'shipping_phone' => $request->same_as_billing ? $request->billing_phone : $request->shipping_phone,
                'shipping_address' => $request->same_as_billing ? $request->billing_address : $request->shipping_address,
                'shipping_city' => $request->same_as_billing ? $request->billing_city : $request->shipping_city,
                'shipping_state' => $request->same_as_billing ? $request->billing_state : $request->shipping_state,
                'shipping_zip' => $request->same_as_billing ? $request->billing_zip : $request->shipping_zip,
                'payment_method' => $request->payment_method,
                'payment_status' => 'pending',
                'notes' => $request->notes,
            ]);

            // Create order items
            foreach ($cartItems as $cartItem) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $cartItem->product_id,
                    'product_name' => $cartItem->product->name,
                    'price' => $cartItem->product->current_price,
                    'quantity' => $cartItem->quantity,
                    'total' => $cartItem->quantity * $cartItem->product->current_price,
                ]);

                // Update stock
                if ($cartItem->product->manage_stock) {
                    $cartItem->product->decrement('stock_quantity', $cartItem->quantity);
                    if ($cartItem->product->stock_quantity <= 0) {
                        $cartItem->product->update(['stock_status' => 'out_of_stock']);
                    }
                }
            }

            // Create payment record
            Payment::create([
                'order_id' => $order->id,
                'payment_method' => $request->payment_method,
                'amount' => $total,
                'status' => $request->payment_method === 'cod' ? 'pending' : 'pending',
            ]);

            // Clear cart
            CartItem::when($user, fn($q) => $q->where('user_id', $user->id))
                ->when(!$user, fn($q) => $q->where('session_id', $sessionId))
                ->delete();

            DB::commit();

            return response()->json([
                'message' => 'Order placed successfully',
                'order' => $order->load('items'),
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to create order',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function applyCoupon(Request $request)
    {
        $request->validate([
            'code' => 'required|string',
            'subtotal' => 'required|numeric|min:0',
        ]);

        $coupon = Coupon::where('code', $request->code)->first();

        if (!$coupon) {
            return response()->json(['message' => 'Invalid coupon code'], 404);
        }

        if (!$coupon->isValid()) {
            return response()->json(['message' => 'Coupon is expired or no longer valid'], 400);
        }

        if ($coupon->min_order_amount && $request->subtotal < $coupon->min_order_amount) {
            return response()->json([
                'message' => "Minimum order amount is Rs. {$coupon->min_order_amount}",
            ], 400);
        }

        $discount = $coupon->calculateDiscount($request->subtotal);

        return response()->json([
            'message' => 'Coupon applied successfully',
            'coupon' => $coupon,
            'discount' => $discount,
        ]);
    }
}
