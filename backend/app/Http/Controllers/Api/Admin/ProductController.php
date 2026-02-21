<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('images', 'category');

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->has('status')) {
            if ($request->status === 'active') {
                $query->active();
            } elseif ($request->status === 'inactive') {
                $query->where('is_active', false);
            }
        }

        if ($request->has('stock')) {
            $query->where('stock_status', $request->stock);
        }

        $products = $query->latest()->paginate($request->get('per_page', 15));

        return response()->json($products);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'price' => 'required|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0|lt:price',
            'stock_quantity' => 'nullable|integer|min:0',
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'sku' => 'nullable|string|unique:products,sku',
            'brand' => 'nullable|string',
            'weight' => 'nullable|numeric',
            'dimensions' => 'nullable|string',
            'sort_order' => 'nullable|integer|min:0',
            'is_featured' => 'nullable',
            'is_active' => 'nullable',
            'images' => 'array',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $slug = Str::slug($request->name);
        $originalSlug = $slug;
        $count = 1;
        while (Product::where('slug', $slug)->exists()) {
            $slug = $originalSlug . '-' . $count++;
        }

        // Handle boolean values that may come as strings
        $isFeatured = filter_var($request->is_featured, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? false;
        $isActive = filter_var($request->is_active, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? true;

        $product = Product::create([
            'name' => $request->name,
            'slug' => $slug,
            'sku' => $request->sku,
            'category_id' => $request->category_id,
            'price' => $request->price,
            'sale_price' => $request->sale_price,
            'stock_quantity' => $request->stock_quantity ?? 0,
            'stock_status' => ($request->stock_quantity ?? 0) > 0 ? 'in_stock' : 'out_of_stock',
            'short_description' => $request->short_description,
            'description' => $request->description,
            'brand' => $request->brand,
            'weight' => $request->weight,
            'dimensions' => $request->dimensions,
            'sort_order' => $request->sort_order ?? 0,
            'is_featured' => $isFeatured,
            'is_active' => $isActive,
        ]);

        // Handle images
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store('products', 'public');
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => $path,
                    'is_primary' => $index === 0,
                    'sort_order' => $index,
                ]);
            }
        }

        return response()->json([
            'message' => 'Product created successfully',
            'product' => $product->load('images', 'category'),
        ], 201);
    }

    public function show($id)
    {
        $product = Product::with('images', 'category', 'reviews.user')->findOrFail($id);
        return response()->json($product);
    }

    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'category_id' => 'sometimes|exists:categories,id',
            'price' => 'sometimes|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0',
            'stock_quantity' => 'nullable|integer|min:0',
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'sku' => 'nullable|string|unique:products,sku,' . $id,
            'brand' => 'nullable|string',
            'weight' => 'nullable|numeric',
            'dimensions' => 'nullable|string',
            'sort_order' => 'nullable|integer|min:0',
            'is_featured' => 'nullable',
            'is_active' => 'nullable',
        ]);

        // Update slug if name changed
        if ($request->has('name') && $request->name !== $product->name) {
            $slug = Str::slug($request->name);
            $originalSlug = $slug;
            $count = 1;
            while (Product::where('slug', $slug)->where('id', '!=', $id)->exists()) {
                $slug = $originalSlug . '-' . $count++;
            }
            $request->merge(['slug' => $slug]);
        }

        // Update stock status
        if ($request->has('stock_quantity')) {
            $request->merge([
                'stock_status' => $request->stock_quantity > 0 ? 'in_stock' : 'out_of_stock'
            ]);
        }

        // Prepare data for update
        $updateData = $request->except(['is_featured', 'is_active']);

        // Handle boolean values that may come as strings
        if ($request->has('is_featured')) {
            $updateData['is_featured'] = filter_var($request->is_featured, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? false;
        }
        if ($request->has('is_active')) {
            $updateData['is_active'] = filter_var($request->is_active, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? true;
        }

        $product->update($updateData);

        return response()->json([
            'message' => 'Product updated successfully',
            'product' => $product->load('images', 'category'),
        ]);
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        // Delete images from storage
        foreach ($product->images as $image) {
            Storage::disk('public')->delete($image->image_path);
        }

        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully',
        ]);
    }

    public function uploadImages(Request $request, $id)
    {
        $request->validate([
            'images' => 'required|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $product = Product::findOrFail($id);
        $maxOrder = $product->images()->max('sort_order') ?? -1;

        $uploadedImages = [];
        foreach ($request->file('images') as $image) {
            $path = $image->store('products', 'public');
            $uploadedImages[] = ProductImage::create([
                'product_id' => $product->id,
                'image_path' => $path,
                'is_primary' => false,
                'sort_order' => ++$maxOrder,
            ]);
        }

        return response()->json([
            'message' => 'Images uploaded successfully',
            'images' => $uploadedImages,
        ]);
    }

    public function deleteImage($id, $imageId)
    {
        $image = ProductImage::where('product_id', $id)->findOrFail($imageId);
        Storage::disk('public')->delete($image->image_path);
        $image->delete();

        return response()->json([
            'message' => 'Image deleted successfully',
        ]);
    }

    public function setPrimaryImage($id, $imageId)
    {
        ProductImage::where('product_id', $id)->update(['is_primary' => false]);
        ProductImage::where('product_id', $id)->where('id', $imageId)->update(['is_primary' => true]);

        return response()->json([
            'message' => 'Primary image updated',
        ]);
    }
}
