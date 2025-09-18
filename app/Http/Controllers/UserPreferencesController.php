<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class UserPreferencesController extends Controller
{
    public function get(Request $request)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Get user preferences from database or return defaults
        $preferences = DB::table('user_preferences')
            ->where('user_id', $user->id)
            ->first();

        if ($preferences) {
            return response()->json(json_decode($preferences->preferences, true));
        }

        // Return default preferences
        return response()->json([
            'style' => 'casual',
            'colors' => [],
            'occasions' => [],
            'bodyType' => 'hourglass',
            'preferredFit' => 'regular',
            'favoriteBrands' => [],
            'budget' => 'medium',
            'seasonalPreference' => 'all',
            'trendLevel' => 'moderate'
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        
        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $validator = $request->validate([
            'style' => 'required|string|in:casual,formal,streetwear,vintage,minimalist,bohemian,sporty,elegant',
            'colors' => 'array',
            'colors.*' => 'string|in:black,white,gray,navy,red,blue,green,yellow,pink,purple,orange,brown',
            'occasions' => 'array',
            'occasions.*' => 'string|in:work,date,party,gym,travel,shopping,casual,formal',
            'bodyType' => 'required|string|in:hourglass,pear,apple,rectangle,inverted-triangle',
            'preferredFit' => 'required|string|in:loose,regular,fitted,oversized',
            'favoriteBrands' => 'array',
            'budget' => 'required|string|in:low,medium,high,luxury',
            'seasonalPreference' => 'string|in:spring,summer,fall,winter,all',
            'trendLevel' => 'required|string|in:conservative,moderate,fashion-forward,experimental'
        ]);

        try {
            DB::table('user_preferences')->updateOrInsert(
                ['user_id' => $user->id],
                [
                    'preferences' => json_encode($validator),
                    'updated_at' => now()
                ]
            );

            return response()->json(['message' => 'Preferences saved successfully']);
        } catch (\Exception $e) {
            \Log::error('Error saving user preferences: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to save preferences'], 500);
        }
    }
}
