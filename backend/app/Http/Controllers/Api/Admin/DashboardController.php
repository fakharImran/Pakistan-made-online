<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Category;
use Illuminate\Http\Request;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        $today = Carbon::today();
        $thisMonth = Carbon::now()->startOfMonth();

        return response()->json([
            'stats' => [
                'total_orders' => Order::count(),
                'pending_orders' => Order::pending()->count(),
                'today_orders' => Order::whereDate('created_at', $today)->count(),
                'total_revenue' => Order::where('payment_status', 'paid')->sum('total'),
                'today_revenue' => Order::where('payment_status', 'paid')
                    ->whereDate('created_at', $today)->sum('total'),
                'month_revenue' => Order::where('payment_status', 'paid')
                    ->where('created_at', '>=', $thisMonth)->sum('total'),
                'total_products' => Product::count(),
                'active_products' => Product::active()->count(),
                'out_of_stock' => Product::where('stock_status', 'out_of_stock')->count(),
                'total_customers' => User::customers()->count(),
                'total_categories' => Category::count(),
            ],
            'recent_orders' => Order::with('user')
                ->latest()
                ->take(10)
                ->get(),
            'top_products' => Product::withCount('reviews')
                ->orderBy('views_count', 'desc')
                ->take(5)
                ->get(),
            'sales_chart' => $this->getSalesChart(),
        ]);
    }

    private function getSalesChart()
    {
        $data = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i);
            $data[] = [
                'date' => $date->format('M d'),
                'orders' => Order::whereDate('created_at', $date)->count(),
                'revenue' => Order::where('payment_status', 'paid')
                    ->whereDate('created_at', $date)
                    ->sum('total'),
            ];
        }
        return $data;
    }
}
