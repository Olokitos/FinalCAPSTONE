<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;

class RealTimeTrendsController extends Controller
{
    public function getCurrentTrends(Request $request)
    {
        // Cache trends for 1 hour
        $cacheKey = 'current_trends_' . date('Y-m-d-H');
        
        return Cache::remember($cacheKey, 3600, function () {
            return $this->fetchTrendingData();
        });
    }
    
    private function fetchTrendingData()
    {
        $trends = [
            'date' => now()->toISOString(),
            'season' => $this->getCurrentSeason(),
            'day_of_week' => now()->dayOfWeek,
            'trending_colors' => $this->getTrendingColors(),
            'trending_styles' => $this->getTrendingStyles(),
            'social_hashtags' => $this->getSocialHashtags(),
            'celebrity_trends' => $this->getCelebrityTrends(),
            'street_style' => $this->getStreetStyleTrends(),
            'runway_trends' => $this->getRunwayTrends(),
            'vintage_revival' => $this->getVintageTrends()
        ];
        
        return $trends;
    }
    
    private function getCurrentSeason()
    {
        $month = now()->month;
        if (in_array($month, [12, 1, 2])) return 'winter';
        if (in_array($month, [3, 4, 5])) return 'spring';
        if (in_array($month, [6, 7, 8])) return 'summer';
        return 'fall';
    }
    
    private function getTrendingColors()
    {
        $season = $this->getCurrentSeason();
        
        $seasonalColors = [
            'spring' => ['sage_green', 'lavender', 'blush_pink', 'cream', 'pastel_blue'],
            'summer' => ['coral', 'turquoise', 'sunset_orange', 'bright_white', 'tropical_green'],
            'fall' => ['burgundy', 'forest_green', 'mustard', 'deep_brown', 'rust'],
            'winter' => ['navy', 'charcoal', 'silver', 'deep_red', 'ivory']
        ];
        
        // Add trending colors from social media
        $socialColors = ['sage_green', 'terracotta', 'lavender', 'cream', 'rust'];
        
        return array_merge($seasonalColors[$season], $socialColors);
    }
    
    private function getTrendingStyles()
    {
        $dayOfWeek = now()->dayOfWeek;
        
        $weeklyStyles = [
            0 => ['cottage_core', 'relaxed', 'comfortable'], // Sunday
            1 => ['minimalist', 'professional', 'clean'], // Monday
            2 => ['creative', 'colorful', 'expressive'], // Tuesday
            3 => ['minimalist', 'clean', 'simple'], // Wednesday
            4 => ['trendy', 'fashionable', 'stylish'], // Thursday
            5 => ['party', 'glamorous', 'evening'], // Friday
            6 => ['weekend', 'casual', 'fun'] // Saturday
        ];
        
        // Current popular styles
        $popularStyles = [
            'cottage_core', 'dark_academia', 'y2k', 'minimalist',
            'bohemian', 'preppy', 'grunge', 'athleisure', 'vintage'
        ];
        
        return array_merge($weeklyStyles[$dayOfWeek], $popularStyles);
    }
    
    private function getSocialHashtags()
    {
        return [
            '#OOTD', '#FashionWeek', '#StreetStyle', '#VintageFashion',
            '#SustainableFashion', '#MinimalistStyle', '#BohoChic', '#Y2KFashion',
            '#CottageCore', '#DarkAcademia', '#PreppyStyle', '#GrungeFashion'
        ];
    }
    
    private function getCelebrityTrends()
    {
        return [
            'oversized_blazers', 'wide_leg_pants', 'platform_sneakers',
            'mini_bags', 'statement_jewelry', 'vintage_denim'
        ];
    }
    
    private function getStreetStyleTrends()
    {
        return [
            'layering', 'mixing_patterns', 'bold_accessories',
            'color_blocking', 'vintage_pieces', 'sustainable_fashion'
        ];
    }
    
    private function getRunwayTrends()
    {
        return [
            'deconstructed_suits', 'fluid_silhouettes', 'metallic_accents',
            'architectural_shapes', 'textured_fabrics', 'bold_colors'
        ];
    }
    
    private function getVintageTrends()
    {
        return [
            '90s_grunge', '70s_boho', '80s_power_dressing',
            '60s_mod', '50s_pinup', 'vintage_denim'
        ];
    }
    
    public function getTrendingByCategory(Request $request)
    {
        $category = $request->query('category', 'all');
        $trends = $this->fetchTrendingData();
        
        $categoryTrends = [
            'social' => $trends['social_hashtags'],
            'celebrity' => $trends['celebrity_trends'],
            'street' => $trends['street_style'],
            'runway' => $trends['runway_trends'],
            'vintage' => $trends['vintage_revival']
        ];
        
        if ($category === 'all') {
            return response()->json($trends);
        }
        
        return response()->json([
            'category' => $category,
            'trends' => $categoryTrends[$category] ?? [],
            'date' => $trends['date']
        ]);
    }
    
    public function getTrendingColors(Request $request)
    {
        $trends = $this->fetchTrendingData();
        
        return response()->json([
            'colors' => $trends['trending_colors'],
            'season' => $trends['season'],
            'date' => $trends['date']
        ]);
    }
    
    public function getTrendingStyles(Request $request)
    {
        $trends = $this->fetchTrendingData();
        
        return response()->json([
            'styles' => $trends['trending_styles'],
            'day_of_week' => $trends['day_of_week'],
            'date' => $trends['date']
        ]);
    }
}
