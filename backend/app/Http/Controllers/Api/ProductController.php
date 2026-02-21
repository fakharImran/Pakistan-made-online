<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::active()->with('images', 'category');

        // Search
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        // Category filter
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Featured filter
        if ($request->has('featured') && $request->featured) {
            $query->featured();
        }

        // On sale filter
        if ($request->has('on_sale') && $request->on_sale) {
            $query->onSale();
        }

        // Price range
        if ($request->has('min_price')) {
            $query->whereRaw('COALESCE(sale_price, price) >= ?', [$request->min_price]);
        }
        if ($request->has('max_price')) {
            $query->whereRaw('COALESCE(sale_price, price) <= ?', [$request->max_price]);
        }

        // Stock filter
        if ($request->has('in_stock') && $request->in_stock) {
            $query->inStock();
        }

        // Brand filter
        if ($request->has('brand')) {
            $query->where('brand', $request->brand);
        }

        // Sorting
        $sortBy = $request->get('sort', 'latest');
        switch ($sortBy) {
            case 'price_low':
                $query->orderByRaw('COALESCE(sale_price, price) ASC');
                break;
            case 'price_high':
                $query->orderByRaw('COALESCE(sale_price, price) DESC');
                break;
            case 'name':
                $query->orderBy('name');
                break;
            case 'popular':
                $query->orderBy('views_count', 'desc');
                break;
            default:
                $query->latest();
        }

        $products = $query->paginate($request->get('per_page', 12));

        return response()->json($products);
    }

    public function show($slug)
    {
        $product = Product::where('slug', $slug)
            ->active()
            ->with(['images', 'category', 'approvedReviews.user'])
            ->firstOrFail();

        // Increment views
        $product->increment('views_count');

        return response()->json($product);
    }

    public function featured()
    {
        $products = Product::active()
            ->featured()
            ->with('images', 'category')
            ->take(8)
            ->get();

        return response()->json($products);
    }

    public function latest()
    {
        $products = Product::active()
            ->with('images', 'category')
            ->latest()
            ->take(8)
            ->get();

        return response()->json($products);
    }

    public function onSale()
    {
        $products = Product::active()
            ->onSale()
            ->with('images', 'category')
            ->latest()
            ->take(8)
            ->get();

        return response()->json($products);
    }

    public function related($slug)
    {
        $product = Product::where('slug', $slug)->firstOrFail();

        $related = Product::active()
            ->where('id', '!=', $product->id)
            ->where('category_id', $product->category_id)
            ->with('images')
            ->take(4)
            ->get();

        return response()->json($related);
    }

    public function compare(Request $request)
    {
        $request->validate([
            'product_ids' => 'required|array|max:4',
            'product_ids.*' => 'exists:products,id',
        ]);

        $products = Product::whereIn('id', $request->product_ids)
            ->active()
            ->with('images', 'category')
            ->get();

        return response()->json($products);
    }
}
