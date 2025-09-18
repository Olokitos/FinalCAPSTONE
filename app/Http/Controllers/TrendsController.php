<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;

class TrendsController extends Controller
{
    private $trendsApiUrl = 'https://api.trends.com/v1'; // Placeholder - would use real trends API
    
    public function getCurrentTrends(Request $request)
    {
        $season = $request->query('season', 'current');
        $category = $request->query('category', 'all');
        
        // Cache trends for 24 hours
        $cacheKey = "trends_{$season}_{$category}";
        
        return Cache::remember($cacheKey, 86400, function () use ($season, $category) {
            // For demo purposes, return mock trend data
            // In production, this would call a real trends API
            return $this->getMockTrends($season, $category);
        });
    }
    
    private function getMockTrends($season, $category)
    {
        $trends = [
            'spring' => [
                'colors' => ['pastel_pink', 'mint_green', 'lavender', 'cream'],
                'styles' => ['cottage_core', 'y2k', 'minimalist', 'vintage'],
                'patterns' => ['floral', 'stripes', 'polka_dots'],
                'materials' => ['linen', 'cotton', 'silk'],
                'items' => ['midi_dresses', 'wide_leg_pants', 'cropped_jackets', 'platform_sneakers']
            ],
            'summer' => [
                'colors' => ['bright_white', 'coral', 'turquoise', 'sunset_orange'],
                'styles' => ['beach_core', 'tropical', 'athleisure', 'bohemian'],
                'patterns' => ['tropical_prints', 'solid_colors', 'geometric'],
                'materials' => ['cotton', 'linen', 'breathable_fabrics'],
                'items' => ['maxi_dresses', 'shorts', 'tank_tops', 'sandals']
            ],
            'fall' => [
                'colors' => ['burgundy', 'forest_green', 'mustard', 'deep_brown'],
                'styles' => ['dark_academia', 'grunge', 'cottage_core', 'preppy'],
                'patterns' => ['plaid', 'stripes', 'animal_print'],
                'materials' => ['wool', 'knit', 'leather', 'denim'],
                'items' => ['oversized_sweaters', 'boots', 'blazers', 'scarves']
            ],
            'winter' => [
                'colors' => ['navy', 'black', 'silver', 'deep_red'],
                'styles' => ['minimalist', 'luxury', 'streetwear', 'classic'],
                'patterns' => ['solid_colors', 'subtle_textures', 'metallics'],
                'materials' => ['cashmere', 'wool', 'faux_fur', 'leather'],
                'items' => ['coats', 'sweaters', 'boots', 'accessories']
            ]
        ];
        
        $currentTrends = $trends[$season] ?? $trends['spring'];
        
        // Add trend scores and popularity
        $trendData = [
            'season' => $season,
            'trends' => $currentTrends,
            'popularity_scores' => [
                'colors' => $this->generatePopularityScores($currentTrends['colors']),
                'styles' => $this->generatePopularityScores($currentTrends['styles']),
                'items' => $this->generatePopularityScores($currentTrends['items'])
            ],
            'trend_level' => 'high', // high, medium, low
            'last_updated' => now()->toISOString()
        ];
        
        return $trendData;
    }
    
    private function generatePopularityScores($items)
    {
        $scores = [];
        foreach ($items as $item) {
            $scores[$item] = rand(60, 100); // Random popularity score 60-100
        }
        arsort($scores); // Sort by popularity
        return $scores;
    }
    
    public function getTrendingColors(Request $request)
    {
        $trends = $this->getCurrentTrends($request);
        return response()->json([
            'colors' => $trends['trends']['colors'],
            'popularity' => $trends['popularity_scores']['colors']
        ]);
    }
    
    public function getTrendingStyles(Request $request)
    {
        $trends = $this->getCurrentTrends($request);
        return response()->json([
            'styles' => $trends['trends']['styles'],
            'popularity' => $trends['popularity_scores']['styles']
        ]);
    }
}
