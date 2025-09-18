import React, { useState, useEffect } from 'react';
import { TrendingUp, Instagram, Twitter, Heart, Star, Calendar } from 'lucide-react';

export default function TrendingOutfits({ items, weatherData }) {
  const [trendingOutfits, setTrendingOutfits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trends, setTrends] = useState(null);
  const [selectedTrend, setSelectedTrend] = useState('all');

  const trendCategories = [
    { value: 'all', label: 'All Trends', icon: '🔥' },
    { value: 'social', label: 'Social Media', icon: '📱' },
    { value: 'celebrity', label: 'Celebrity Style', icon: '⭐' },
    { value: 'street', label: 'Street Style', icon: '🏙️' },
    { value: 'runway', label: 'Runway', icon: '👗' },
    { value: 'vintage', label: 'Vintage Revival', icon: '🕰️' }
  ];

  // Mock trending data - in production, this would come from real APIs
  const getTrendingData = () => {
    const currentDate = new Date();
    const dayOfWeek = currentDate.getDay();
    const month = currentDate.getMonth();
    
    // Seasonal trends
    const seasonalTrends = {
      spring: ['pastel_colors', 'floral_prints', 'light_fabrics', 'midi_dresses'],
      summer: ['bright_colors', 'tropical_prints', 'shorts', 'tank_tops'],
      fall: ['earth_tones', 'layering', 'boots', 'sweaters'],
      winter: ['dark_colors', 'coats', 'knitwear', 'boots']
    };

    // Day-specific trends
    const dayTrends = {
      0: ['casual', 'comfortable', 'relaxed'], // Sunday
      1: ['professional', 'structured', 'formal'], // Monday
      2: ['creative', 'colorful', 'expressive'], // Tuesday
      3: ['minimalist', 'clean', 'simple'], // Wednesday
      4: ['trendy', 'fashionable', 'stylish'], // Thursday
      5: ['party', 'glamorous', 'evening'], // Friday
      6: ['weekend', 'casual', 'fun'] // Saturday
    };

    // Social media trending hashtags
    const socialTrends = [
      '#OOTD', '#FashionWeek', '#StreetStyle', '#VintageFashion',
      '#SustainableFashion', '#MinimalistStyle', '#BohoChic', '#Y2KFashion'
    ];

    // Current popular colors
    const trendingColors = [
      'sage_green', 'lavender', 'terracotta', 'cream', 'navy',
      'rust', 'blush_pink', 'charcoal', 'coral', 'ivory'
    ];

    // Popular styles this week
    const trendingStyles = [
      'cottage_core', 'dark_academia', 'y2k', 'minimalist',
      'bohemian', 'preppy', 'grunge', 'athleisure'
    ];

    return {
      seasonal: seasonalTrends,
      daily: dayTrends[dayOfWeek],
      social: socialTrends,
      colors: trendingColors,
      styles: trendingStyles,
      date: currentDate.toISOString()
    };
  };

  useEffect(() => {
    loadTrends();
  }, []);

  const loadTrends = async () => {
    try {
      const response = await fetch('/api/trends/realtime');
      if (response.ok) {
        const trendData = await response.json();
        setTrends(trendData);
      } else {
        // Fallback to mock data if API fails
        const mockTrends = getTrendingData();
        setTrends(mockTrends);
      }
    } catch (error) {
      console.error('Error loading trends:', error);
      // Fallback to mock data
      const mockTrends = getTrendingData();
      setTrends(mockTrends);
    }
  };

  const generateTrendingOutfits = () => {
    if (!items || items.length === 0) {
      setTrendingOutfits([]);
      return;
    }

    setLoading(true);
    const trendData = getTrendingData();
    
    // Filter items based on current trends
    let trendingItems = items.filter(item => {
      const itemColor = item.color.toLowerCase();
      const itemCategory = item.category.toLowerCase();
      
      // Check if item matches trending colors
      const matchesTrendingColor = trendData.colors.some(trendColor => 
        itemColor.includes(trendColor.replace('_', ' '))
      );
      
      // Check if item matches trending styles
      const matchesTrendingStyle = trendData.styles.some(style => 
        item.style?.toLowerCase().includes(style) || 
        itemCategory.includes(style)
      );
      
      return matchesTrendingColor || matchesTrendingStyle;
    });

    // Generate trending outfit combinations
    const outfits = [];
    const categories = {
      tops: trendingItems.filter(item => ['shirts', 'polo', 'dresses', 'blouses', 'tanks', 'sweaters', 'hoodies', 'crop_tops', 'cardigans', 'vests', 'rompers', 'jumpsuits'].includes(item.category)),
      bottoms: trendingItems.filter(item => ['pants', 'shorts', 'skirts', 'jeans', 'trousers', 'cargo_pants', 'leggings', 'joggers', 'chinos'].includes(item.category)),
      outerwear: trendingItems.filter(item => ['jackets', 'sweaters', 'hoodies', 'blazers', 'coats', 'cardigans'].includes(item.category)),
      accessories: trendingItems.filter(item => ['accessories', 'bags', 'jewelry', 'hats', 'scarves', 'belts'].includes(item.category))
    };

    // Generate 5 trending outfits
    for (let i = 0; i < 5; i++) {
      if (categories.tops.length === 0 || categories.bottoms.length === 0) continue;

      const top = categories.tops[Math.floor(Math.random() * categories.tops.length)];
      const bottom = categories.bottoms[Math.floor(Math.random() * categories.bottoms.length)];
      
      // Add trending accessories
      const trendingAccessories = categories.accessories.filter(acc => {
        const accColor = acc.color.toLowerCase();
        return trendData.colors.some(trendColor => 
          accColor.includes(trendColor.replace('_', ' '))
        );
      });

      const selectedAccessories = trendingAccessories.slice(0, 2);

      // Calculate trend score
      const trendScore = calculateTrendScore(top, bottom, selectedAccessories, trendData);
      
      // Generate trend explanation
      const explanation = generateTrendExplanation(top, bottom, selectedAccessories, trendData);

      outfits.push({
        id: `trending-${i}`,
        top,
        bottom,
        accessories: selectedAccessories,
        trendScore,
        explanation,
        trendType: getTrendType(top, bottom, trendData),
        socialTags: getSocialTags(top, bottom, trendData)
      });
    }

    // Sort by trend score and take top 3
    const sortedOutfits = outfits
      .sort((a, b) => b.trendScore - a.trendScore)
      .slice(0, 3);

    setTrendingOutfits(sortedOutfits);
    setLoading(false);
  };

  const calculateTrendScore = (top, bottom, accessories, trendData) => {
    let score = 0;
    
    // Color trend score
    const topColor = top.color.toLowerCase();
    const bottomColor = bottom.color.toLowerCase();
    
    if (trendData.colors.some(color => topColor.includes(color.replace('_', ' ')))) score += 0.3;
    if (trendData.colors.some(color => bottomColor.includes(color.replace('_', ' ')))) score += 0.3;
    
    // Style trend score
    if (trendData.styles.some(style => top.style?.toLowerCase().includes(style))) score += 0.2;
    if (trendData.styles.some(style => bottom.style?.toLowerCase().includes(style))) score += 0.2;
    
    // Accessory trend score
    accessories.forEach(acc => {
      if (trendData.colors.some(color => acc.color.toLowerCase().includes(color.replace('_', ' ')))) {
        score += 0.1;
      }
    });
    
    return Math.min(score, 1.0);
  };

  const generateTrendExplanation = (top, bottom, accessories, trendData) => {
    const explanations = [];
    
    // Color trends
    const topColor = top.color.toLowerCase();
    const bottomColor = bottom.color.toLowerCase();
    
    if (trendData.colors.some(color => topColor.includes(color.replace('_', ' ')))) {
      explanations.push(`${top.color} is trending this season!`);
    }
    if (trendData.colors.some(color => bottomColor.includes(color.replace('_', ' ')))) {
      explanations.push(`${bottom.color} is a hot color right now!`);
    }
    
    // Style trends
    if (trendData.styles.some(style => top.style?.toLowerCase().includes(style))) {
      explanations.push(`${top.style} style is everywhere on social media!`);
    }
    
    // Social media trends
    if (explanations.length === 0) {
      explanations.push('Perfect for today\'s fashion scene!');
    }
    
    return explanations.join(' ');
  };

  const getTrendType = (top, bottom, trendData) => {
    if (trendData.styles.includes('cottage_core')) return 'Cottage Core';
    if (trendData.styles.includes('dark_academia')) return 'Dark Academia';
    if (trendData.styles.includes('y2k')) return 'Y2K Revival';
    if (trendData.styles.includes('minimalist')) return 'Minimalist';
    return 'Trending Now';
  };

  const getSocialTags = (top, bottom, trendData) => {
    const tags = ['#OOTD', '#FashionWeek'];
    
    if (trendData.styles.includes('cottage_core')) tags.push('#CottageCore');
    if (trendData.styles.includes('dark_academia')) tags.push('#DarkAcademia');
    if (trendData.styles.includes('y2k')) tags.push('#Y2KFashion');
    if (trendData.styles.includes('minimalist')) tags.push('#MinimalistStyle');
    
    return tags;
  };

  const getTrendingColors = () => {
    if (!trends) return [];
    return trends.trending_colors?.slice(0, 5) || trends.colors?.slice(0, 5) || [];
  };

  const getTrendingStyles = () => {
    if (!trends) return [];
    return trends.trending_styles?.slice(0, 4) || trends.styles?.slice(0, 4) || [];
  };

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '25px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      marginBottom: '30px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#333', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <TrendingUp size={24} style={{ color: '#ff4757' }} />
          Trending Today
        </h3>
        <button
          onClick={generateTrendingOutfits}
          disabled={loading || items.length === 0}
          style={{
            padding: '10px 20px',
            background: 'linear-gradient(135deg, #ff4757, #ff6b7a)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            fontSize: '14px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <TrendingUp size={16} />
          {loading ? 'Analyzing Trends...' : 'Get Trending Outfits'}
        </button>
      </div>

      {/* Trend Categories */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '15px' }}>
          {trendCategories.map(category => (
            <button
              key={category.value}
              onClick={() => setSelectedTrend(category.value)}
              style={{
                padding: '8px 16px',
                border: selectedTrend === category.value ? '2px solid #ff4757' : '2px solid #e0e0e0',
                borderRadius: '20px',
                background: selectedTrend === category.value ? '#fff5f5' : 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '14px',
                transition: 'all 0.3s ease'
              }}
            >
              <span>{category.icon}</span>
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Current Trends Info */}
      {trends && (
        <div style={{
          background: '#f8f9fa',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '20px',
          border: '1px solid #e0e0e0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <Calendar size={16} style={{ color: '#ff4757' }} />
            <span style={{ fontWeight: '600', color: '#333' }}>Today's Trends</span>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#666', marginBottom: '5px' }}>Trending Colors</div>
              <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                {getTrendingColors().map((color, index) => (
                  <span key={index} style={{
                    padding: '4px 8px',
                    background: '#ff4757',
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {color.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
            
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#666', marginBottom: '5px' }}>Popular Styles</div>
              <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                {getTrendingStyles().map((style, index) => (
                  <span key={index} style={{
                    padding: '4px 8px',
                    background: '#28a745',
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {style.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {items.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#666',
          fontSize: '16px'
        }}>
          Add some items to your wardrobe to see trending outfits!
        </div>
      )}

      {loading && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#666',
          fontSize: '16px'
        }}>
          <div style={{ marginBottom: '10px' }}>🔥 Analyzing current trends...</div>
          <div style={{ fontSize: '14px', color: '#999' }}>
            Checking social media, runways, and street style
          </div>
        </div>
      )}

      {trendingOutfits.length > 0 && (
        <div style={{ display: 'grid', gap: '20px' }}>
          {trendingOutfits.map((outfit, index) => (
            <div key={outfit.id} style={{
              border: '2px solid #ff4757',
              borderRadius: '12px',
              padding: '20px',
              background: 'linear-gradient(135deg, #fff5f5 0%, #ffffff 100%)',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: '#333', margin: 0 }}>
                  {outfit.trendType} #{index + 1}
                </h4>
                <div style={{
                  background: '#ff4757',
                  color: 'white',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <TrendingUp size={12} />
                  {Math.round(outfit.trendScore * 100)}% Trendy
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

              {/* Trend Analysis */}
              <div style={{
                background: '#f8f9fa',
                padding: '15px',
                borderRadius: '8px',
                border: '1px solid #e0e0e0'
              }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#333', marginBottom: '8px' }}>
                  🔥 Trend Analysis:
                </div>
                <div style={{ fontSize: '13px', color: '#666', lineHeight: '1.5', marginBottom: '10px' }}>
                  {outfit.explanation}
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {outfit.socialTags.map((tag, idx) => (
                    <span key={idx} style={{
                      padding: '4px 8px',
                      background: '#ff4757',
                      color: 'white',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: '500'
                    }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
