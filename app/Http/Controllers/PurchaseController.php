<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Purchase;
use App\Models\WardrobeItem;
use App\Models\Message;

class PurchaseController extends Controller
{
    public function create(Request $request)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $validator = $request->validate([
            'item_id' => 'required|exists:wardrobe_items,id',
            'notes' => 'nullable|string|max:500'
        ]);

        $item = WardrobeItem::findOrFail($request->item_id);

        // Check if item is for sale
        if (!$item->is_for_sale) {
            return response()->json(['error' => 'This item is not for sale'], 400);
        }

        // Check if user is trying to buy their own item
        if ($item->user_id == $user->id) {
            return response()->json(['error' => 'You cannot buy your own item'], 400);
        }

        // Check if item is already sold
        $existingPurchase = Purchase::where('item_id', $item->id)
            ->where('status', '!=', 'cancelled')
            ->exists();

        if ($existingPurchase) {
            return response()->json(['error' => 'This item has already been sold'], 400);
        }

        try {
            $purchase = Purchase::create([
                'buyer_id' => $user->id,
                'seller_id' => $item->user_id,
                'item_id' => $item->id,
                'price' => $item->price,
                'notes' => $request->notes,
                'status' => 'pending'
            ]);

            // Send notification message to seller
            Message::create([
                'sender_id' => $user->id,
                'receiver_id' => $item->user_id,
                'item_id' => $item->id,
                'message' => "I'm interested in buying your {$item->name}. Please let me know if it's still available!"
            ]);

            return response()->json([
                'message' => 'Purchase request created successfully',
                'purchase' => $purchase->load(['buyer:id,name', 'seller:id,name', 'item:id,name'])
            ]);
        } catch (\Exception $e) {
            \Log::error('Error creating purchase: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to create purchase request'], 500);
        }
    }

    public function getMyPurchases()
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $purchases = Purchase::where('buyer_id', $user->id)
            ->with(['seller:id,name', 'item:id,name,image_path'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($purchases);
    }

    public function getMySales()
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $sales = Purchase::where('seller_id', $user->id)
            ->with(['buyer:id,name', 'item:id,name,image_path'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($sales);
    }

    public function updateStatus(Request $request, $id)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $validator = $request->validate([
            'status' => 'required|in:pending,completed,cancelled'
        ]);

        $purchase = Purchase::where('id', $id)
            ->where(function($query) use ($user) {
                $query->where('buyer_id', $user->id)
                      ->orWhere('seller_id', $user->id);
            })
            ->firstOrFail();

        // Only seller can complete the sale
        if ($request->status === 'completed' && $purchase->seller_id != $user->id) {
            return response()->json(['error' => 'Only the seller can complete the sale'], 400);
        }

        try {
            $purchase->update([
                'status' => $request->status,
                'purchased_at' => $request->status === 'completed' ? now() : null
            ]);

            // If completed, mark item as not for sale
            if ($request->status === 'completed') {
                $purchase->item->update(['is_for_sale' => false]);
            }

            return response()->json([
                'message' => 'Purchase status updated successfully',
                'purchase' => $purchase->load(['buyer:id,name', 'seller:id,name', 'item:id,name'])
            ]);
        } catch (\Exception $e) {
            \Log::error('Error updating purchase status: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to update purchase status'], 500);
        }
    }

    public function show($id)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $purchase = Purchase::where('id', $id)
            ->where(function($query) use ($user) {
                $query->where('buyer_id', $user->id)
                      ->orWhere('seller_id', $user->id);
            })
            ->with(['buyer:id,name', 'seller:id,name', 'item:id,name,image_path,price'])
            ->firstOrFail();

        return response()->json($purchase);
    }
}