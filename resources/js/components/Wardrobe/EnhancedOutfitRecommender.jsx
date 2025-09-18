import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function EnhancedOutfitRecommender({ items, weatherData }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userPreferences, setUserPreferences] = useState(null);
  const [trends, setTrends] = useState(null);
  const [selectedOccasion, setSelectedOccasion] = useState('casual');
  const { user } = useAuth();

  // Load user preferences and trends
  useEffect(() => {
    loadUserPreferences();
    loadTrends();
  }, []);

  const loadUserPreferences = async () => {
    try {
      const response = await fetch('/api/user/preferences', {
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        }
      });
      if (response.ok) {
        const prefs = await response.json();
        setUserPreferences(prefs);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const loadTrends = async () => {
    try {
      const response = await fetch('/api/trends/current');
      if (response.ok) {
        const trendData = await response.json();
        setTrends(trendData);
      }
    } catch (error) {
      console.error('Error loading trends:', error);
    }
  };

  const getWeatherContext = useCallback(() => {
    if (!weatherData || weatherData.error) {
      return { type: 'moderate', description: 'Unknown weather, assuming moderate.' };
    }

    const temp = weatherData.temp;
    const code = weatherData.code;

    if (temp >= 30) return { type: 'hot', description: `Hot (${temp}°C)` };
    if (temp >= 20 && temp < 30) return { type: 'warm', description: `Warm (${temp}°C)` };
    if (temp >= 10 && temp < 20) return { type: 'moderate', description: `Moderate (${temp}°C)` };
    if (temp < 10) return { type: 'cold', description: `Cold (${temp}°C)` };
    return { type: 'moderate', description: 'Unknown weather, assuming moderate.' };
  }, [weatherData]);

  const getBodyTypeRecommendations = (bodyType, item) => {
    const recommendations = {
      'hourglass': {
        'shirts': ['fitted', 'wrap', 'belted'],
        'dresses': ['wrap', 'belted', 'a-line'],
        'pants': ['high-waisted', 'straight-leg'],
        'skirts': ['a-line', 'pencil']
      },
      'pear': {
        'shirts': ['flowy', 'off-shoulder', 'statement-sleeves'],
        'dresses': ['a-line', 'wrap', 'empire-waist'],
        'pants': ['wide-leg', 'straight-leg'],
        'skirts': ['a-line', 'full-skirt']
      },
      'apple': {
        'shirts': ['v-neck', 'wrap', 'flowy'],
        'dresses': ['wrap', 'a-line', 'empire-waist'],
        'pants': ['high-waisted', 'wide-leg'],
        'skirts': ['a-line', 'wrap']
      },
      'rectangle': {
        'shirts': ['belted', 'wrap', 'peplum'],
        'dresses': ['belted', 'wrap', 'peplum'],
        'pants': ['high-waisted', 'wide-leg'],
        'skirts': ['a-line', 'full-skirt']
      },
      'inverted-triangle': {
        'shirts': ['v-neck', 'wrap', 'flowy'],
        'dresses': ['a-line', 'wrap', 'belted'],
        'pants': ['wide-leg', 'straight-leg'],
        'skirts': ['a-line', 'full-skirt']
      }
    };

    return recommendations[bodyType]?.[item.category] || [];
  };

  const calculateColorHarmony = (color1, color2) => {
    const colorWheel = {
      'red': 0, 'orange': 30, 'yellow': 60, 'green': 120, 
      'blue': 240, 'purple': 270, 'pink': 330
    };

    const getHue = (color) => {
      const baseColor = color.toLowerCase().split(' ')[0];
      return colorWheel[baseColor] || 0;
    };

    const hue1 = getHue(color1);
    const hue2 = getHue(color2);
    const diff = Math.abs(hue1 - hue2);
    const harmony = Math.min(diff, 360 - diff);

    // Complementary colors (120-180 degrees apart)
    if (harmony >= 120 && harmony <= 180) return 0.9;
    // Analogous colors (0-60 degrees apart)
    if (harmony <= 60) return 0.8;
    // Triadic colors (120 degrees apart)
    if (Math.abs(harmony - 120) <= 30) return 0.7;
    // Neutral combinations
    if (['black', 'white', 'gray', 'navy'].includes(color1.toLowerCase()) || 
        ['black', 'white', 'gray', 'navy'].includes(color2.toLowerCase())) return 0.6;
    
    return 0.4; // Default compatibility
  };

  const getTrendScore = (item) => {
    if (!trends) return 0.5;

    let score = 0.5; // Base score

    // Check if item color is trending
    const trendingColors = trends.trends?.colors || [];
    if (trendingColors.some(color => item.color.toLowerCase().includes(color.toLowerCase()))) {
      score += 0.3;
    }

    // Check if item style is trending
    const trendingStyles = trends.trends?.styles || [];
    if (trendingStyles.some(style => item.style?.toLowerCase().includes(style.toLowerCase()))) {
      score += 0.2;
    }

    return Math.min(score, 1.0);
  };

  const getPreferenceScore = (item) => {
    if (!userPreferences) return 0.5;

    let score = 0.5; // Base score

    // Style preference match
    if (userPreferences.style && item.style === userPreferences.style) {
      score += 0.2;
    }

    // Color preference match
    if (userPreferences.colors && userPreferences.colors.includes(item.color.toLowerCase())) {
      score += 0.3;
    }

    // Body type recommendations
    if (userPreferences.bodyType) {
      const bodyTypeRecs = getBodyTypeRecommendations(userPreferences.bodyType, item);
      if (bodyTypeRecs.length > 0) {
        score += 0.2;
      }
    }

    // Budget preference
    if (userPreferences.budget && item.price) {
      const priceRanges = {
        'low': [0, 50],
        'medium': [50, 150],
        'high': [150, 300],
        'luxury': [300, 1000]
      };
      const range = priceRanges[userPreferences.budget] || [0, 1000];
      if (item.price >= range[0] && item.price <= range[1]) {
        score += 0.1;
      }
    }

    return Math.min(score, 1.0);
  };

  const generateAIRecommendations = useCallback(() => {
    if (items.length === 0) {
      setRecommendations([]);
      return;
    }

    setLoading(true);
    const weatherContext = getWeatherContext();
    const weatherCondition = weatherContext.type;

    // Group items by category with enhanced filtering
    const categories = {
      tops: items.filter(item => ['shirts', 'polo', 'dresses', 'blouses', 'tanks', 'sweaters', 'hoodies', 'crop_tops', 'cardigans', 'vests', 'rompers', 'jumpsuits'].includes(item.category)),
      bottoms: items.filter(item => ['pants', 'shorts', 'skirts', 'jeans', 'trousers', 'cargo_pants', 'leggings', 'joggers', 'chinos'].includes(item.category)),
      outerwear: items.filter(item => ['jackets', 'sweaters', 'hoodies', 'blazers', 'coats', 'cardigans'].includes(item.category)),
      shoes: items.filter(item => ['shoes', 'sneakers', 'boots', 'sandals', 'heels'].includes(item.category)),
      accessories: items.filter(item => ['accessories', 'bags', 'jewelry', 'hats', 'scarves', 'belts'].includes(item.category))
    };

    const newRecommendations = [];

    // Generate 5 AI-powered outfit recommendations
    for (let i = 0; i < 5; i++) {
      if (categories.tops.length === 0 || categories.bottoms.length === 0) continue;

      // Weather-appropriate filtering
      let suitableTops = categories.tops;
      let suitableBottoms = categories.bottoms;

      if (weatherCondition === 'hot') {
        suitableTops = categories.tops.filter(item => ['shirts', 'polo', 'blouses', 'tanks', 'dresses', 'crop_tops', 'vests', 'rompers', 'jumpsuits'].includes(item.category));
        suitableBottoms = categories.bottoms.filter(item => ['shorts', 'skirts', 'leggings'].includes(item.category));
      } else if (weatherCondition === 'cold') {
        suitableTops = categories.tops.filter(item => ['sweaters', 'hoodies', 'jackets', 'blazers', 'coats', 'cardigans'].includes(item.category));
        suitableBottoms = categories.bottoms.filter(item => ['pants', 'jeans', 'trousers', 'cargo_pants', 'joggers', 'chinos'].includes(item.category));
      }

      if (suitableTops.length === 0 || suitableBottoms.length === 0) continue;

      // AI-powered item selection with scoring
      const topScores = suitableTops.map(top => ({
        item: top,
        score: (getPreferenceScore(top) * 0.4) + (getTrendScore(top) * 0.3) + (Math.random() * 0.3)
      })).sort((a, b) => b.score - a.score);

      const bottomScores = suitableBottoms.map(bottom => ({
        item: bottom,
        score: (getPreferenceScore(bottom) * 0.4) + (getTrendScore(bottom) * 0.3) + (Math.random() * 0.3)
      })).sort((a, b) => b.score - a.score);

      const top = topScores[0]?.item;
      const bottom = bottomScores[0]?.item;

      if (!top || !bottom) continue;

      // Calculate outfit compatibility score
      const colorHarmony = calculateColorHarmony(top.color, bottom.color);
      const topPreferenceScore = getPreferenceScore(top);
      const bottomPreferenceScore = getPreferenceScore(bottom);
      const topTrendScore = getTrendScore(top);
      const bottomTrendScore = getTrendScore(bottom);

      const outfitScore = (
        colorHarmony * 0.3 +
        (topPreferenceScore + bottomPreferenceScore) * 0.3 +
        (topTrendScore + bottomTrendScore) * 0.2 +
        Math.random() * 0.2
      );

      // Add outerwear for cold weather
      let outerwear = null;
      if (weatherCondition === 'cold' && categories.outerwear.length > 0) {
        const outerwearScores = categories.outerwear.map(item => ({
          item,
          score: getPreferenceScore(item) + getTrendScore(item) + Math.random()
        })).sort((a, b) => b.score - a.score);
        outerwear = outerwearScores[0]?.item;
      }

      // Add accessories
      const selectedAccessories = [];
      if (categories.accessories.length > 0) {
        const numAccessories = Math.min(Math.floor(Math.random() * 3), categories.accessories.length);
        for (let j = 0; j < numAccessories; j++) {
          const accScores = categories.accessories.map(item => ({
            item,
            score: getPreferenceScore(item) + getTrendScore(item) + Math.random()
          })).sort((a, b) => b.score - a.score);
          const accessory = accScores[0]?.item;
          if (accessory && !selectedAccessories.some(acc => acc.id === accessory.id)) {
            selectedAccessories.push(accessory);
          }
        }
      }

      // Generate AI reasoning
      let reasoning = `Perfect for ${weatherContext.description.toLowerCase()}. `;
      
      if (colorHarmony > 0.7) {
        reasoning += 'Excellent color coordination. ';
      } else if (colorHarmony > 0.5) {
        reasoning += 'Good color combination. ';
      }

      if (topPreferenceScore > 0.7 || bottomPreferenceScore > 0.7) {
        reasoning += 'Matches your style preferences. ';
      }

      if (topTrendScore > 0.7 || bottomTrendScore > 0.7) {
        reasoning += 'Trendy and fashionable. ';
      }

      if (userPreferences?.bodyType) {
        const bodyTypeRecs = getBodyTypeRecommendations(userPreferences.bodyType, top);
        if (bodyTypeRecs.length > 0) {
          reasoning += `Flatters your ${userPreferences.bodyType} figure. `;
        }
      }

      newRecommendations.push({
        id: `outfit-${i}`,
        top,
        bottom,
        outerwear,
        accessories: selectedAccessories,
        score: Math.round(outfitScore * 100),
        reasoning: reasoning.trim(),
        occasion: selectedOccasion,
        weather: weatherContext.description
      });
    }

    // Sort by score and take top 3
    const sortedRecommendations = newRecommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    setRecommendations(sortedRecommendations);
    setLoading(false);
  }, [items, weatherData, userPreferences, trends, selectedOccasion, getWeatherContext]);

  const occasionOptions = [
    { value: 'casual', label: 'Casual', icon: '☕' },
    { value: 'work', label: 'Work', icon: '💼' },
    { value: 'date', label: 'Date', icon: '💕' },
    { value: 'party', label: 'Party', icon: '🎉' },
    { value: 'formal', label: 'Formal', icon: '🎭' }
  ];

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '25px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      marginBottom: '30px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#333', margin: 0 }}>
          🤖 AI Outfit Recommendations
        </h3>
        <button
          onClick={generateAIRecommendations}
          disabled={loading || items.length === 0}
          style={{
            padding: '10px 20px',
            background: '#ff4757',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          {loading ? 'Generating...' : 'Get AI Recommendations'}
        </button>
      </div>

      {/* Occasion Selector */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: '#333' }}>
          Occasion:
        </label>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {occasionOptions.map(option => (
            <button
              key={option.value}
              onClick={() => setSelectedOccasion(option.value)}
              style={{
                padding: '8px 16px',
                border: selectedOccasion === option.value ? '2px solid #ff4757' : '2px solid #e0e0e0',
                borderRadius: '20px',
                background: selectedOccasion === option.value ? '#fff5f5' : 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '14px',
                transition: 'all 0.3s ease'
              }}
            >
              <span>{option.icon}</span>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#666',
          fontSize: '16px'
        }}>
          Add some items to your wardrobe to get AI recommendations!
        </div>
      )}

      {loading && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#666',
          fontSize: '16px'
        }}>
          <div style={{ marginBottom: '10px' }}>🤖 AI is analyzing your wardrobe...</div>
          <div style={{ fontSize: '14px', color: '#999' }}>
            Considering your preferences, trends, and body type
          </div>
        </div>
      )}

      {recommendations.length > 0 && (
        <div style={{ display: 'grid', gap: '20px' }}>
          {recommendations.map((outfit, index) => (
            <div key={outfit.id} style={{
              border: '2px solid #f0f0f0',
              borderRadius: '12px',
              padding: '20px',
              background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#333', margin: 0 }}>
                  Outfit #{index + 1}
                </h4>
                <div style={{
                  background: '#ff4757',
                  color: 'white',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {outfit.score}% Match
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '15px' }}>
                {/* Top */}
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#666', marginBottom: '8px' }}>Top</div>
                  <div style={{
                    width: '120px',
                    height: '120px',
                    margin: '0 auto',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    background: '#f8f9fa',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #e0e0e0'
                  }}>
                    {outfit.top.image ? (
                      <img
                        src={`/storage/${outfit.top.image}`}
                        alt={outfit.top.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                    ) : null}
                    <div style={{
                      display: outfit.top.image ? 'none' : 'block',
                      color: '#999',
                      fontSize: '12px'
                    }}>
                      No Image
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: '500', marginTop: '5px' }}>
                    {outfit.top.name}
                  </div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    {outfit.top.color} • {outfit.top.category}
                  </div>
                </div>

                {/* Bottom */}
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#666', marginBottom: '8px' }}>Bottom</div>
                  <div style={{
                    width: '120px',
                    height: '120px',
                    margin: '0 auto',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    background: '#f8f9fa',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #e0e0e0'
                  }}>
                    {outfit.bottom.image ? (
                      <img
                        src={`/storage/${outfit.bottom.image}`}
                        alt={outfit.bottom.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                    ) : null}
                    <div style={{
                      display: outfit.bottom.image ? 'none' : 'block',
                      color: '#999',
                      fontSize: '12px'
                    }}>
                      No Image
                    </div>
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: '500', marginTop: '5px' }}>
                    {outfit.bottom.name}
                  </div>
                  <div style={{ fontSize: '11px', color: '#666' }}>
                    {outfit.bottom.color} • {outfit.bottom.category}
                  </div>
                </div>

                {/* Outerwear */}
                {outfit.outerwear && (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#666', marginBottom: '8px' }}>Outerwear</div>
                    <div style={{
                      width: '120px',
                      height: '120px',
                      margin: '0 auto',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      background: '#f8f9fa',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #e0e0e0'
                    }}>
                      {outfit.outerwear.image ? (
                        <img
                          src={`/storage/${outfit.outerwear.image}`}
                          alt={outfit.outerwear.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain'
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                      ) : null}
                      <div style={{
                        display: outfit.outerwear.image ? 'none' : 'block',
                        color: '#999',
                        fontSize: '12px'
                      }}>
                        No Image
                      </div>
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: '500', marginTop: '5px' }}>
                      {outfit.outerwear.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#666' }}>
                      {outfit.outerwear.color} • {outfit.outerwear.category}
                    </div>
                  </div>
                )}

                {/* Accessories */}
                {outfit.accessories.length > 0 && (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#666', marginBottom: '8px' }}>Accessories</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', justifyContent: 'center' }}>
                      {outfit.accessories.map((accessory, idx) => (
                        <div key={idx} style={{
                          width: '50px',
                          height: '50px',
                          borderRadius: '6px',
                          overflow: 'hidden',
                          background: '#f8f9fa',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid #e0e0e0'
                        }}>
                          {accessory.image ? (
                            <img
                              src={`/storage/${accessory.image}`}
                              alt={accessory.name}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain'
                              }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'block';
                              }}
                            />
                          ) : null}
                          <div style={{
                            display: accessory.image ? 'none' : 'block',
                            color: '#999',
                            fontSize: '10px'
                          }}>
                            No Image
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{ fontSize: '11px', color: '#666', marginTop: '5px' }}>
                      {outfit.accessories.map(acc => acc.name).join(', ')}
                    </div>
                  </div>
                )}
              </div>

              {/* AI Reasoning */}
              <div style={{
                background: '#f8f9fa',
                padding: '15px',
                borderRadius: '8px',
                border: '1px solid #e0e0e0'
              }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#333', marginBottom: '8px' }}>
                  🤖 AI Analysis:
                </div>
                <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.5' }}>
                  {outfit.reasoning}
                </div>
                <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                  Perfect for: {outfit.occasion} • Weather: {outfit.weather}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
