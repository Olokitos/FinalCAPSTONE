import React, { useState, useEffect } from 'react';

export default function OutfitRecommender({ items, weatherData }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getWeatherContext = () => {
    if (!weatherData || !weatherData.temp) return 'moderate';
    const temp = weatherData.temp;
    if (temp < 20) return 'cold';
    if (temp > 30) return 'hot';
    return 'moderate';
  };

  const getWeatherCondition = () => {
    if (!weatherData || !weatherData.code) return 'clear';
    const code = weatherData.code;
    if (code >= 45 && code <= 48) return 'foggy';
    if (code >= 51 && code <= 67) return 'rainy';
    if (code >= 71 && code <= 77) return 'snowy';
    if (code >= 80 && code <= 82) return 'rainy';
    if (code >= 95 && code <= 99) return 'stormy';
    return 'clear';
  };

  const generateRecommendations = async () => {
    if (!items || items.length === 0) {
      setError('No items in wardrobe to recommend from');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const weatherContext = getWeatherContext();
      const weatherCondition = getWeatherCondition();
      
      // Group items by category
      const categories = {
        tops: items.filter(item => ['shirts', 'dresses', 'blouses', 'tanks', 'sweaters', 'hoodies'].includes(item.category)),
        bottoms: items.filter(item => ['pants', 'shorts', 'skirts', 'jeans', 'trousers'].includes(item.category)),
        outerwear: items.filter(item => ['jackets', 'sweaters', 'hoodies'].includes(item.category)),
        shoes: items.filter(item => ['shoes', 'sneakers', 'boots', 'sandals', 'heels'].includes(item.category)),
        accessories: items.filter(item => ['accessories', 'bags', 'jewelry', 'hats', 'scarves', 'belts'].includes(item.category))
      };

      // Simple rule-based recommendations with AI enhancement
      const recommendations = [];

      // Get appropriate tops based on weather
      const suitableTops = categories.tops.filter(item => {
        if (weatherContext === 'hot') {
          return item.name.toLowerCase().includes('tank') || 
                 item.name.toLowerCase().includes('sleeveless') ||
                 item.name.toLowerCase().includes('short sleeve');
        } else if (weatherContext === 'cold') {
          return item.name.toLowerCase().includes('long sleeve') ||
                 item.name.toLowerCase().includes('sweater') ||
                 item.name.toLowerCase().includes('jacket');
        }
        return true; // moderate weather - any top
      });

      // Get appropriate bottoms
      const suitableBottoms = categories.bottoms.filter(item => {
        if (weatherContext === 'hot') {
          return item.category === 'shorts' || item.category === 'skirts';
        } else if (weatherContext === 'cold') {
          return item.category === 'pants';
        }
        return true; // moderate weather - any bottom
      });

      // Generate outfit combinations
      for (let i = 0; i < Math.min(3, suitableTops.length); i++) {
        for (let j = 0; j < Math.min(2, suitableBottoms.length); j++) {
          if (recommendations.length >= 3) break;
          
          const top = suitableTops[i];
          const bottom = suitableBottoms[j];
          
          // Color coordination logic
          const colorMatch = getColorCompatibility(top.color, bottom.color);
          
          recommendations.push({
            id: `outfit-${i}-${j}`,
            top,
            bottom,
            accessories: getMatchingAccessories(categories.accessories, top.color, bottom.color),
            confidence: colorMatch.score,
            reasoning: generateReasoning(top, bottom, weatherContext, weatherCondition, colorMatch)
          });
        }
      }

      // Sort by confidence and take top 3
      recommendations.sort((a, b) => b.confidence - a.confidence);
      setRecommendations(recommendations.slice(0, 3));

    } catch (err) {
      setError('Failed to generate recommendations');
      console.error('Recommendation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getColorCompatibility = (color1, color2) => {
    const colorMap = {
      'black': { group: 'neutral', warmth: 'cool' },
      'white': { group: 'neutral', warmth: 'cool' },
      'gray': { group: 'neutral', warmth: 'cool' },
      'navy': { group: 'neutral', warmth: 'cool' },
      'brown': { group: 'neutral', warmth: 'warm' },
      'beige': { group: 'neutral', warmth: 'warm' },
      'red': { group: 'warm', warmth: 'warm' },
      'orange': { group: 'warm', warmth: 'warm' },
      'yellow': { group: 'warm', warmth: 'warm' },
      'pink': { group: 'warm', warmth: 'warm' },
      'blue': { group: 'cool', warmth: 'cool' },
      'green': { group: 'cool', warmth: 'cool' },
      'purple': { group: 'cool', warmth: 'cool' }
    };

    const c1 = colorMap[color1?.toLowerCase()] || { group: 'neutral', warmth: 'neutral' };
    const c2 = colorMap[color2?.toLowerCase()] || { group: 'neutral', warmth: 'neutral' };

    let score = 0.5; // base score

    // Neutral colors go with everything
    if (c1.group === 'neutral' || c2.group === 'neutral') score += 0.3;
    
    // Same color group
    if (c1.group === c2.group) score += 0.2;
    
    // Complementary colors (basic)
    if ((c1.group === 'warm' && c2.group === 'cool') || (c1.group === 'cool' && c2.group === 'warm')) {
      score += 0.1;
    }

    return { score: Math.min(1, score), reasoning: `${color1} and ${color2}` };
  };

  const getMatchingAccessories = (accessories, topColor, bottomColor) => {
    if (!accessories || accessories.length === 0) return [];
    
    // Simple matching - prefer neutral accessories
    const neutralAccessories = accessories.filter(acc => 
      ['black', 'white', 'brown', 'beige', 'gray'].includes(acc.color?.toLowerCase())
    );
    
    return neutralAccessories.slice(0, 2);
  };

  const generateReasoning = (top, bottom, weatherContext, weatherCondition, colorMatch) => {
    const reasons = [];
    
    if (weatherContext === 'hot') {
      reasons.push('Perfect for warm weather');
    } else if (weatherContext === 'cold') {
      reasons.push('Great for cooler temperatures');
    } else {
      reasons.push('Ideal for moderate weather');
    }
    
    if (weatherCondition === 'rainy') {
      reasons.push('Consider adding a jacket or umbrella');
    }
    
    if (colorMatch.score > 0.7) {
      reasons.push('Excellent color coordination');
    } else if (colorMatch.score > 0.5) {
      reasons.push('Good color combination');
    }
    
    return reasons.join('. ');
  };

  useEffect(() => {
    if (items && items.length > 0) {
      generateRecommendations();
    }
  }, [items, weatherData]);

  if (!items || items.length < 2) {
    return (
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        textAlign: 'center'
      }}>
        <h3 style={{ margin: '0 0 12px 0', color: '#333' }}>Outfit Recommendations</h3>
        <p style={{ color: '#666', margin: 0 }}>
          Add more items to your wardrobe to get personalized outfit suggestions!
        </p>
      </div>
    );
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      marginBottom: '20px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <h3 style={{ margin: 0, color: '#333' }}>Today's Outfit Recommendations</h3>
        <button
          onClick={generateRecommendations}
          disabled={loading}
          style={{
            padding: '8px 16px',
            background: '#ff4757',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? 'Generating...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div style={{
          background: '#fee',
          color: '#c33',
          padding: '12px',
          borderRadius: '6px',
          marginBottom: '16px',
          fontSize: '14px'
        }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
          🤖 AI is analyzing your wardrobe and weather...
        </div>
      ) : recommendations.length > 0 ? (
        <div style={{ display: 'grid', gap: '16px' }}>
          {recommendations.map((rec, index) => (
            <div key={rec.id} style={{
              border: '1px solid #eee',
              borderRadius: '8px',
              padding: '16px',
              background: '#fafafa'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '12px'
              }}>
                <h4 style={{ margin: 0, color: '#333' }}>Outfit #{index + 1}</h4>
                <span style={{
                  background: '#e8f5e8',
                  color: '#2d5a2d',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {Math.round(rec.confidence * 100)}% match
                </span>
              </div>
              
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                {rec.top && (
                  <div style={{ flex: 1, minWidth: '0' }}>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: '600' }}>TOP</div>
                    <div style={{
                      width: '100%',
                      height: '180px',
                      background: '#f8f9fa',
                      borderRadius: '12px',
                      marginBottom: '12px',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #e9ecef',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}>
                      <img 
                        src={`/storage/${rec.top.image_path}`}
                        alt={rec.top.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          objectPosition: 'center'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                      <div style={{
                        display: 'none',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        height: '100%',
                        background: '#e9ecef',
                        color: '#6c757d',
                        fontSize: '14px',
                        fontWeight: '500'
                      }}>
                        No Image
                      </div>
                    </div>
                    <div style={{ fontWeight: 'bold', color: '#333', fontSize: '15px', marginBottom: '4px' }}>{rec.top.name}</div>
                    <div style={{ fontSize: '13px', color: '#666' }}>{rec.top.color} • {rec.top.category}</div>
                  </div>
                )}
                {rec.bottom && (
                  <div style={{ flex: 1, minWidth: '0' }}>
                    <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px', fontWeight: '600' }}>BOTTOM</div>
                    <div style={{
                      width: '100%',
                      height: '180px',
                      background: '#f8f9fa',
                      borderRadius: '12px',
                      marginBottom: '12px',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #e9ecef',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}>
                      <img 
                        src={`/storage/${rec.bottom.image_path}`}
                        alt={rec.bottom.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          objectPosition: 'center'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                      <div style={{
                        display: 'none',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        height: '100%',
                        background: '#e9ecef',
                        color: '#6c757d',
                        fontSize: '14px',
                        fontWeight: '500'
                      }}>
                        No Image
                      </div>
                    </div>
                    <div style={{ fontWeight: 'bold', color: '#333', fontSize: '15px', marginBottom: '4px' }}>{rec.bottom.name}</div>
                    <div style={{ fontSize: '13px', color: '#666' }}>{rec.bottom.color} • {rec.bottom.category}</div>
                  </div>
                )}
              </div>
              
              {rec.accessories && rec.accessories.length > 0 && (
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>ACCESSORIES</div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {rec.accessories.map((acc, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{
                          width: '80px',
                          height: '80px',
                          background: '#f8f9fa',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid #e9ecef',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.1)'
                        }}>
                          <img 
                            src={`/storage/${acc.image_path}`}
                            alt={acc.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'contain',
                              objectPosition: 'center'
                            }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                          <div style={{
                            display: 'none',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '100%',
                            height: '100%',
                            background: '#e9ecef',
                            color: '#6c757d',
                            fontSize: '10px'
                          }}>
                            No Image
                          </div>
                        </div>
                        <span style={{ fontSize: '12px', color: '#333' }}>{acc.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div style={{
                background: '#f0f8ff',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '13px',
                color: '#2c5aa0',
                fontStyle: 'italic'
              }}>
                💡 {rec.reasoning}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
          No suitable outfit combinations found. Try adding more items to your wardrobe!
        </div>
      )}
    </div>
  );
}
