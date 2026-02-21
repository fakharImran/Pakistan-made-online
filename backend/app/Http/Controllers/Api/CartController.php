<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index(Request $request)
    {
        $cartItems = $this->getCartItems($request);

        $subtotal = $cartItems->sum('subtotal');

        return response()->json([
            'items' => $cartItems,
            'subtotal' => $subtotal,
            'item_count' => $cartItems->sum('quantity'),
        ]);
    }

    public function add(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'integer|min:1|max:100',
        ]);

        $product = Product::active()->findOrFail($request->product_id);

        if ($product->stock_status !== 'in_stock') {
            return response()->json([
                'message' => 'Product is out of stock',
            ], 400);
        }

        $userId = $request->user()?->id;
        $sessionId = $request->header('X-Session-Id') ?? session()->getId();

        $cartItem = CartItem::where('product_id', $request->product_id)
            ->when($userId, fn($q) => $q->where('user_id', $userId))
            ->when(!$userId, fn($q) => $q->where('session_id', $sessionId))
            ->first();

        $quantity = $request->get('quantity', 1);

        if ($cartItem) {
            $cartItem->increment('quantity', $quantity);
        } else {
            $cartItem = CartItem::create([
                'user_id' => $userId,
                'session_id' => $userId ? null : $sessionId,
                'product_id' => $request->product_id,
                'quantity' => $quantity,
            ]);
        }

        return response()->json([
            'message' => 'Product added to cart',
            'cart_item' => $cartItem->load('product.images'),
        ]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1|max:100',
        ]);

        $cartItem = $this->findCartItem($request, $id);

        if (!$cartItem) {
            return response()->json(['message' => 'Cart item not found'], 404);
        }

        $cartItem->update(['quantity' => $request->quantity]);

        return response()->json([
            'message' => 'Cart updated',
            'cart_item' => $cartItem->load('product.images'),
        ]);
    }

    public function remove(Request $request, $id)
    {
        $cartItem = $this->findCartItem($request, $id);

        if (!$cartItem) {
            return response()->json(['message' => 'Cart item not found'], 404);
        }

        $cartItem->delete();

        return response()->json([
            'message' => 'Item removed from cart',
        ]);
    }

    public function clear(Request $request)
    {
        $userId = $request->user()?->id;
        $sessionId = $request->header('X-Session-Id') ?? session()->getId();

        CartItem::when($userId, fn($q) => $q->where('user_id', $userId))
            ->when(!$userId, fn($q) => $q->where('session_id', $sessionId))
            ->delete();

        return response()->json([
            'message' => 'Cart cleared',
        ]);
    }

    private function getCartItems(Request $request)
    {
        $userId = $request->user()?->id;
        $sessionId = $request->header('X-Session-Id') ?? session()->getId();

        return CartItem::with('product.images')
            ->when($userId, fn($q) => $q->where('user_id', $userId))
            ->when(!$userId, fn($q) => $q->where('session_id', $sessionId))
            ->get();
    }

    private function findCartItem(Request $request, $id)
    {
        $userId = $request->user()?->id;
        $sessionId = $request->header('X-Session-Id') ?? session()->getId();

        return CartItem::where('id', $id)
            ->when($userId, fn($q) => $q->where('user_id', $userId))
            ->when(!$userId, fn($q) => $q->where('session_id', $sessionId))
            ->first();
    }

    public function mergeGuestCart(Request $request)
    {
        $sessionId = $request->header('X-Session-Id');
        $userId = $request->user()->id;

        if (!$sessionId) {
            return response()->json(['message' => 'No session cart to merge']);
        }

        $guestItems = CartItem::where('session_id', $sessionId)->get();

        foreach ($guestItems as $guestItem) {
            $existingItem = CartItem::where('user_id', $userId)
                ->where('product_id', $guestItem->product_id)
                ->first();

            if ($existingItem) {
                $existingItem->increment('quantity', $guestItem->quantity);
                $guestItem->delete();
            } else {
                $guestItem->update([
                    'user_id' => $userId,
                    'session_id' => null,
                ]);
            }
        }

        return response()->json([
            'message' => 'Cart merged successfully',
        ]);
    }
}
