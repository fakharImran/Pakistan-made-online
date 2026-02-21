<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $query = Category::active()->with('children');

        if ($request->has('parent_only') && $request->parent_only) {
            $query->parentCategories();
        }

        $categories = $query->orderBy('sort_order')->get();

        return response()->json($categories);
    }

    public function show($slug)
    {
        $category = Category::where('slug', $slug)
            ->active()
            ->with(['children', 'products' => function ($query) {
                $query->active()->with('images');
            }])
            ->firstOrFail();

        return response()->json($category);
    }

    public function products($slug, Request $request)
    {
        $category = Category::where('slug', $slug)->active()->firstOrFail();

        $query = $category->products()->active()->with('images', 'category');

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

        // Price filter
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

        $products = $query->paginate($request->get('per_page', 12));

        return response()->json($products);
    }
}
