<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Message;
use App\Models\WardrobeItem;

class MessageController extends Controller
{
    public function send(Request $request)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $validator = $request->validate([
            'receiver_id' => 'required|exists:users,id',
            'item_id' => 'nullable|exists:wardrobe_items,id',
            'message' => 'required|string|max:1000'
        ]);

        // Prevent users from messaging themselves
        if ($user->id == $request->receiver_id) {
            return response()->json(['error' => 'You cannot message yourself'], 400);
        }

        try {
            $message = Message::create([
                'sender_id' => $user->id,
                'receiver_id' => $request->receiver_id,
                'item_id' => $request->item_id,
                'message' => $request->message
            ]);

            return response()->json([
                'message' => 'Message sent successfully',
                'data' => $message->load(['sender:id,name', 'receiver:id,name', 'item:id,name'])
            ]);
        } catch (\Exception $e) {
            \Log::error('Error sending message: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to send message'], 500);
        }
    }

    public function getConversations()
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Get all conversations for the user
        $conversations = Message::where('sender_id', $user->id)
            ->orWhere('receiver_id', $user->id)
            ->with(['sender:id,name', 'receiver:id,name', 'item:id,name'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->groupBy(function ($message) use ($user) {
                // Group by the other user in the conversation
                return $message->sender_id == $user->id ? $message->receiver_id : $message->sender_id;
            });

        $conversationList = [];
        foreach ($conversations as $otherUserId => $messages) {
            $latestMessage = $messages->first();
            $unreadCount = $messages->where('receiver_id', $user->id)->where('is_read', false)->count();
            
            $conversationList[] = [
                'other_user' => $latestMessage->sender_id == $user->id ? $latestMessage->receiver : $latestMessage->sender,
                'latest_message' => $latestMessage,
                'unread_count' => $unreadCount,
                'total_messages' => $messages->count()
            ];
        }

        return response()->json($conversationList);
    }

    public function getConversation($otherUserId)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $messages = Message::where(function($query) use ($user, $otherUserId) {
            $query->where('sender_id', $user->id)
                  ->where('receiver_id', $otherUserId);
        })->orWhere(function($query) use ($user, $otherUserId) {
            $query->where('sender_id', $otherUserId)
                  ->where('receiver_id', $user->id);
        })
        ->with(['sender:id,name', 'receiver:id,name', 'item:id,name'])
        ->orderBy('created_at', 'asc')
        ->get();

        // Mark messages as read
        Message::where('sender_id', $otherUserId)
            ->where('receiver_id', $user->id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json($messages);
    }

    public function markAsRead($messageId)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $message = Message::where('id', $messageId)
            ->where('receiver_id', $user->id)
            ->firstOrFail();

        $message->update(['is_read' => true]);

        return response()->json(['message' => 'Message marked as read']);
    }

    public function getUnreadCount()
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $unreadCount = Message::where('receiver_id', $user->id)
            ->where('is_read', false)
            ->count();

        return response()->json(['unread_count' => $unreadCount]);
    }
}