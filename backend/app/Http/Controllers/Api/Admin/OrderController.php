<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with('user', 'items.product');

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhere('billing_name', 'like', "%{$search}%")
                    ->orWhere('billing_email', 'like', "%{$search}%")
                    ->orWhere('billing_phone', 'like', "%{$search}%");
            });
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        if ($request->has('payment_method')) {
            $query->where('payment_method', $request->payment_method);
        }

        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $orders = $query->latest()->paginate($request->get('per_page', 15));

        return response()->json($orders);
    }

    public function show($id)
    {
        $order = Order::with('user', 'items.product.images', 'payment')->findOrFail($id);
        return response()->json($order);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,confirmed,processing,shipped,delivered,cancelled,refunded',
        ]);

        $order = Order::findOrFail($id);
        $oldStatus = $order->status;
        $order->update(['status' => $request->status]);

        // If cancelled or refunded, restore stock
        if (in_array($request->status, ['cancelled', 'refunded']) && !in_array($oldStatus, ['cancelled', 'refunded'])) {
            foreach ($order->items as $item) {
                if ($item->product->manage_stock) {
                    $item->product->increment('stock_quantity', $item->quantity);
                    if ($item->product->stock_quantity > 0) {
                        $item->product->update(['stock_status' => 'in_stock']);
                    }
                }
            }
        }

        return response()->json([
            'message' => 'Order status updated',
            'order' => $order,
        ]);
    }

    public function updatePaymentStatus(Request $request, $id)
    {
        $request->validate([
            'payment_status' => 'required|in:pending,paid,failed,refunded',
        ]);

        $order = Order::findOrFail($id);
        $order->update(['payment_status' => $request->payment_status]);

        if ($order->payment) {
            $order->payment->update(['status' => $request->payment_status === 'paid' ? 'completed' : $request->payment_status]);
        }

        return response()->json([
            'message' => 'Payment status updated',
            'order' => $order,
        ]);
    }

    public function addNote(Request $request, $id)
    {
        $request->validate([
            'note' => 'required|string',
        ]);

        $order = Order::findOrFail($id);
        $order->update(['admin_notes' => $request->note]);

        return response()->json([
            'message' => 'Note added',
            'order' => $order,
        ]);
    }

    public function destroy($id)
    {
        $order = Order::findOrFail($id);

        // Only allow deleting cancelled orders
        if (!in_array($order->status, ['cancelled', 'refunded'])) {
            return response()->json([
                'message' => 'Can only delete cancelled or refunded orders',
            ], 400);
        }

        $order->delete();

        return response()->json([
            'message' => 'Order deleted',
        ]);
    }

    public function statistics(Request $request)
    {
        $dateFrom = $request->get('date_from', now()->subDays(30));
        $dateTo = $request->get('date_to', now());

        return response()->json([
            'total_orders' => Order::whereBetween('created_at', [$dateFrom, $dateTo])->count(),
            'total_revenue' => Order::whereBetween('created_at', [$dateFrom, $dateTo])
                ->where('payment_status', 'paid')->sum('total'),
            'average_order_value' => Order::whereBetween('created_at', [$dateFrom, $dateTo])
                ->where('payment_status', 'paid')->avg('total'),
            'orders_by_status' => Order::whereBetween('created_at', [$dateFrom, $dateTo])
                ->selectRaw('status, count(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status'),
            'orders_by_payment_method' => Order::whereBetween('created_at', [$dateFrom, $dateTo])
                ->selectRaw('payment_method, count(*) as count')
                ->groupBy('payment_method')
                ->pluck('count', 'payment_method'),
        ]);
    }
}
