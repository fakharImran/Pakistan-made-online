<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Product;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index($productSlug)
    {
        $product = Product::where('slug', $productSlug)->firstOrFail();

        $reviews = $product->approvedReviews()
            ->with('user:id,name')
            ->latest()
            ->paginate(10);

        $stats = [
            'average_rating' => round($product->approvedReviews()->avg('rating'), 1) ?? 0,
            'total_reviews' => $product->approvedReviews()->count(),
            'rating_breakdown' => [
                5 => $product->approvedReviews()->where('rating', 5)->count(),
                4 => $product->approvedReviews()->where('rating', 4)->count(),
                3 => $product->approvedReviews()->where('rating', 3)->count(),
                2 => $product->approvedReviews()->where('rating', 2)->count(),
                1 => $product->approvedReviews()->where('rating', 1)->count(),
            ],
        ];

        return response()->json([
            'reviews' => $reviews,
            'stats' => $stats,
        ]);
    }

    public function store(Request $request, $productSlug)
    {
        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'title' => 'nullable|string|max:255',
            'comment' => 'nullable|string|max:1000',
        ]);

        $product = Product::where('slug', $productSlug)->firstOrFail();
        $user = $request->user();

        // Check if user already reviewed this product
        $existingReview = Review::where('user_id', $user->id)
            ->where('product_id', $product->id)
            ->first();

        if ($existingReview) {
            return response()->json([
                'message' => 'You have already reviewed this product',
            ], 400);
        }

        $review = Review::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'rating' => $request->rating,
            'title' => $request->title,
            'comment' => $request->comment,
            'is_approved' => false, // Requires admin approval
        ]);

        return response()->json([
            'message' => 'Review submitted successfully. It will be visible after approval.',
            'review' => $review,
        ], 201);
    }

    public function userReview(Request $request, $productSlug)
    {
        $product = Product::where('slug', $productSlug)->firstOrFail();

        $review = Review::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->first();

        return response()->json($review);
    }
}
