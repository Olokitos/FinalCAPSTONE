<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Review;
use App\Models\WardrobeItem;
use App\Models\Purchase;

class ReviewController extends Controller
{
    public function store(Request $request)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $validator = $request->validate([
            'item_id' => 'required|exists:wardrobe_items,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000'
        ]);

        $item = WardrobeItem::findOrFail($request->item_id);
        
        // Check if user has purchased this item
        $hasPurchased = Purchase::where('buyer_id', $user->id)
            ->where('item_id', $item->id)
            ->where('status', 'completed')
            ->exists();

        // Check if user has already reviewed this item
        $existingReview = Review::where('user_id', $user->id)
            ->where('item_id', $item->id)
            ->exists();

        if ($existingReview) {
            return response()->json(['error' => 'You have already reviewed this item'], 400);
        }

        try {
            $review = Review::create([
                'user_id' => $user->id,
                'seller_id' => $item->user_id,
                'item_id' => $item->id,
                'rating' => $request->rating,
                'comment' => $request->comment,
                'is_verified_purchase' => $hasPurchased
            ]);

            return response()->json([
                'message' => 'Review submitted successfully',
                'review' => $review->load('user:id,name')
            ]);
        } catch (\Exception $e) {
            \Log::error('Error creating review: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to submit review'], 500);
        }
    }

    public function getItemReviews($itemId)
    {
        $reviews = Review::where('item_id', $itemId)
            ->with('user:id,name')
            ->orderBy('created_at', 'desc')
            ->get();

        $averageRating = $reviews->avg('rating');
        $totalReviews = $reviews->count();

        return response()->json([
            'reviews' => $reviews,
            'average_rating' => round($averageRating, 1),
            'total_reviews' => $totalReviews
        ]);
    }

    public function getSellerReviews($sellerId)
    {
        $reviews = Review::where('seller_id', $sellerId)
            ->with(['user:id,name', 'item:id,name'])
            ->orderBy('created_at', 'desc')
            ->get();

        $averageRating = $reviews->avg('rating');
        $totalReviews = $reviews->count();

        return response()->json([
            'reviews' => $reviews,
            'average_rating' => round($averageRating, 1),
            'total_reviews' => $totalReviews
        ]);
    }

    public function update(Request $request, $id)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $review = Review::where('id', $id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        $validator = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000'
        ]);

        try {
            $review->update([
                'rating' => $request->rating,
                'comment' => $request->comment
            ]);

            return response()->json([
                'message' => 'Review updated successfully',
                'review' => $review->load('user:id,name')
            ]);
        } catch (\Exception $e) {
            \Log::error('Error updating review: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to update review'], 500);
        }
    }

    public function destroy($id)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $review = Review::where('id', $id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        try {
            $review->delete();
            return response()->json(['message' => 'Review deleted successfully']);
        } catch (\Exception $e) {
            \Log::error('Error deleting review: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to delete review'], 500);
        }
    }
}