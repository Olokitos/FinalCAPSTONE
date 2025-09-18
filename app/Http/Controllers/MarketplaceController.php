<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\WardrobeItem;

class MarketplaceController extends Controller
{
    public function index(Request $request)
    {
        $query = WardrobeItem::where('is_for_sale', true)
            ->with('user:id,name')
            ->orderBy('created_at', 'desc');


        // Search functionality
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('color', 'like', "%{$search}%")
                  ->orWhere('brand', 'like', "%{$search}%");
            });
        }

        // Category filter
        if ($request->has('category') && $request->category) {
            $query->where('category', $request->category);
        }

        // Color filter
        if ($request->has('color') && $request->color) {
            $query->where('color', 'like', "%{$request->color}%");
        }

        // Price range filter
        if ($request->has('min_price') && $request->min_price) {
            $query->where('price', '>=', $request->min_price);
        }
        if ($request->has('max_price') && $request->max_price) {
            $query->where('price', '<=', $request->max_price);
        }

        // Size filter
        if ($request->has('size') && $request->size) {
            $query->where('size', $request->size);
        }

        // Sort options
        $sort = $request->get('sort', 'newest');
        switch ($sort) {
            case 'price_low':
                $query->orderBy('price', 'asc');
                break;
            case 'price_high':
                $query->orderBy('price', 'desc');
                break;
            case 'oldest':
                $query->orderBy('created_at', 'asc');
                break;
            case 'newest':
            default:
                $query->orderBy('created_at', 'desc');
                break;
        }

        $items = $query->paginate(12);


        return response()->json($items);
    }

    public function show($id)
    {
        $item = WardrobeItem::where('id', $id)
            ->where('is_for_sale', true)
            ->with('user:id,name,email')
            ->first();

        if (!$item) {
            return response()->json(['error' => 'Item not found or not for sale'], 404);
        }

        return response()->json($item);
    }

    public function getCategories()
    {
        $categories = WardrobeItem::where('is_for_sale', true)
            ->select('category')
            ->distinct()
            ->pluck('category')
            ->filter()
            ->values();

        return response()->json($categories);
    }

    public function getColors()
    {
        $colors = WardrobeItem::where('is_for_sale', true)
            ->select('color')
            ->distinct()
            ->pluck('color')
            ->filter()
            ->values();

        return response()->json($colors);
    }

    public function getSizes()
    {
        $sizes = WardrobeItem::where('is_for_sale', true)
            ->select('size')
            ->distinct()
            ->pluck('size')
            ->filter()
            ->values();

        return response()->json($sizes);
    }

    public function getPriceRange()
    {
        $priceRange = WardrobeItem::where('is_for_sale', true)
            ->selectRaw('MIN(price) as min_price, MAX(price) as max_price')
            ->first();

        return response()->json([
            'min' => $priceRange->min_price ?? 0,
            'max' => $priceRange->max_price ?? 1000
        ]);
    }

    public function getFeaturedItems()
    {
        $featured = WardrobeItem::where('is_for_sale', true)
            ->with('user:id,name')
            ->orderBy('created_at', 'desc')
            ->limit(6)
            ->get();

        return response()->json($featured);
    }

    public function debugItems()
    {
        $allItems = WardrobeItem::with('user:id,name')->get();
        $forSaleItems = WardrobeItem::where('is_for_sale', true)->with('user:id,name')->get();
        
        return response()->json([
            'total_items' => $allItems->count(),
            'for_sale_items' => $forSaleItems->count(),
            'all_items' => $allItems,
            'for_sale_items' => $forSaleItems
        ]);
    }
}
