import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function UserPreferences() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState({
    style: 'casual',
    colors: [],
    occasions: [],
    bodyType: 'hourglass',
    preferredFit: 'regular',
    favoriteBrands: [],
    budget: 'medium',
    seasonalPreference: 'all',
    trendLevel: 'moderate'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const styleOptions = [
    { value: 'casual', label: 'Casual', icon: '👕' },
    { value: 'formal', label: 'Formal', icon: '👔' },
    { value: 'streetwear', label: 'Streetwear', icon: '🛹' },
    { value: 'vintage', label: 'Vintage', icon: '🕰️' },
    { value: 'minimalist', label: 'Minimalist', icon: '⚪' },
    { value: 'bohemian', label: 'Bohemian', icon: '🌸' },
    { value: 'sporty', label: 'Sporty', icon: '🏃' },
    { value: 'elegant', label: 'Elegant', icon: '💎' }
  ];

  const colorOptions = [
    { value: 'black', label: 'Black', color: '#000000' },
    { value: 'white', label: 'White', color: '#FFFFFF' },
    { value: 'gray', label: 'Gray', color: '#808080' },
    { value: 'navy', label: 'Navy', color: '#000080' },
    { value: 'red', label: 'Red', color: '#FF0000' },
    { value: 'blue', label: 'Blue', color: '#0000FF' },
    { value: 'green', label: 'Green', color: '#008000' },
    { value: 'yellow', label: 'Yellow', color: '#FFFF00' },
    { value: 'pink', label: 'Pink', color: '#FFC0CB' },
    { value: 'purple', label: 'Purple', color: '#800080' },
    { value: 'orange', label: 'Orange', color: '#FFA500' },
    { value: 'brown', label: 'Brown', color: '#A52A2A' }
  ];

  const occasionOptions = [
    { value: 'work', label: 'Work', icon: '💼' },
    { value: 'date', label: 'Date Night', icon: '💕' },
    { value: 'party', label: 'Party', icon: '🎉' },
    { value: 'gym', label: 'Gym', icon: '💪' },
    { value: 'travel', label: 'Travel', icon: '✈️' },
    { value: 'shopping', label: 'Shopping', icon: '🛍️' },
    { value: 'casual', label: 'Casual Outing', icon: '☕' },
    { value: 'formal', label: 'Formal Event', icon: '🎭' }
  ];

  const bodyTypeOptions = [
    { value: 'hourglass', label: 'Hourglass', description: 'Balanced shoulders and hips' },
    { value: 'pear', label: 'Pear', description: 'Wider hips than shoulders' },
    { value: 'apple', label: 'Apple', description: 'Wider shoulders than hips' },
    { value: 'rectangle', label: 'Rectangle', description: 'Similar shoulder and hip width' },
    { value: 'inverted-triangle', label: 'Inverted Triangle', description: 'Broad shoulders, narrow hips' }
  ];

  const fitOptions = [
    { value: 'loose', label: 'Loose Fit' },
    { value: 'regular', label: 'Regular Fit' },
    { value: 'fitted', label: 'Fitted' },
    { value: 'oversized', label: 'Oversized' }
  ];

  const budgetOptions = [
    { value: 'low', label: 'Budget Friendly' },
    { value: 'medium', label: 'Mid Range' },
    { value: 'high', label: 'Premium' },
    { value: 'luxury', label: 'Luxury' }
  ];

  const trendLevelOptions = [
    { value: 'conservative', label: 'Classic & Conservative' },
    { value: 'moderate', label: 'Trendy but Timeless' },
    { value: 'fashion-forward', label: 'Fashion Forward' },
    { value: 'experimental', label: 'Experimental & Bold' }
  ];

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const response = await fetch('/api/user/preferences', {
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        }
      });
      if (response.ok) {
        const data = await response.json();
        setPreferences(data);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const savePreferences = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/user/preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify(preferences)
      });

      if (response.ok) {
        setMessage('Preferences saved successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Error saving preferences. Please try again.');
      }
    } catch (error) {
      setMessage('Error saving preferences. Please try again.');
      console.error('Error saving preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleColorToggle = (color) => {
    setPreferences(prev => ({
      ...prev,
      colors: prev.colors.includes(color)
        ? prev.colors.filter(c => c !== color)
        : [...prev.colors, color]
    }));
  };

  const handleOccasionToggle = (occasion) => {
    setPreferences(prev => ({
      ...prev,
      occasions: prev.occasions.includes(occasion)
        ? prev.occasions.filter(o => o !== occasion)
        : [...prev.occasions, occasion]
    }));
  };

  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh', padding: '40px 20px' }}>
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        padding: '40px'
      }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          color: '#333',
          marginBottom: '10px',
          textAlign: 'center'
        }}>
          AI Style Preferences
        </h1>
        <p style={{
          fontSize: '16px',
          color: '#666',
          textAlign: 'center',
          marginBottom: '40px'
        }}>
          Help our AI understand your style to provide better outfit recommendations
        </p>

        {/* Style Preference */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
            Your Style
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '10px' }}>
            {styleOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setPreferences(prev => ({ ...prev, style: option.value }))}
                style={{
                  padding: '15px',
                  border: preferences.style === option.value ? '2px solid #ff4757' : '2px solid #e0e0e0',
                  borderRadius: '8px',
                  background: preferences.style === option.value ? '#fff5f5' : 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'all 0.3s ease'
                }}
              >
                <span style={{ fontSize: '24px' }}>{option.icon}</span>
                <span style={{ fontSize: '14px', fontWeight: '500' }}>{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Color Preferences */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
            Favorite Colors
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '10px' }}>
            {colorOptions.map(option => (
              <button
                key={option.value}
                onClick={() => handleColorToggle(option.value)}
                style={{
                  padding: '12px',
                  border: preferences.colors.includes(option.value) ? '2px solid #ff4757' : '2px solid #e0e0e0',
                  borderRadius: '8px',
                  background: preferences.colors.includes(option.value) ? '#fff5f5' : 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: option.color,
                  border: option.color === '#FFFFFF' ? '1px solid #ccc' : 'none'
                }} />
                <span style={{ fontSize: '14px', fontWeight: '500' }}>{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Occasions */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
            Common Occasions
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
            {occasionOptions.map(option => (
              <button
                key={option.value}
                onClick={() => handleOccasionToggle(option.value)}
                style={{
                  padding: '15px',
                  border: preferences.occasions.includes(option.value) ? '2px solid #ff4757' : '2px solid #e0e0e0',
                  borderRadius: '8px',
                  background: preferences.occasions.includes(option.value) ? '#fff5f5' : 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.3s ease'
                }}
              >
                <span style={{ fontSize: '20px' }}>{option.icon}</span>
                <span style={{ fontSize: '14px', fontWeight: '500' }}>{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Body Type */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
            Body Type
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
            {bodyTypeOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setPreferences(prev => ({ ...prev, bodyType: option.value }))}
                style={{
                  padding: '15px',
                  border: preferences.bodyType === option.value ? '2px solid #ff4757' : '2px solid #e0e0e0',
                  borderRadius: '8px',
                  background: preferences.bodyType === option.value ? '#fff5f5' : 'white',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{ fontWeight: '600', marginBottom: '5px' }}>{option.label}</div>
                <div style={{ fontSize: '12px', color: '#666' }}>{option.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Fit Preference */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
            Preferred Fit
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '10px' }}>
            {fitOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setPreferences(prev => ({ ...prev, preferredFit: option.value }))}
                style={{
                  padding: '15px',
                  border: preferences.preferredFit === option.value ? '2px solid #ff4757' : '2px solid #e0e0e0',
                  borderRadius: '8px',
                  background: preferences.preferredFit === option.value ? '#fff5f5' : 'white',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.3s ease'
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Budget */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
            Budget Range
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '10px' }}>
            {budgetOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setPreferences(prev => ({ ...prev, budget: option.value }))}
                style={{
                  padding: '15px',
                  border: preferences.budget === option.value ? '2px solid #ff4757' : '2px solid #e0e0e0',
                  borderRadius: '8px',
                  background: preferences.budget === option.value ? '#fff5f5' : 'white',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.3s ease'
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trend Level */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
            Fashion Trend Level
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
            {trendLevelOptions.map(option => (
              <button
                key={option.value}
                onClick={() => setPreferences(prev => ({ ...prev, trendLevel: option.value }))}
                style={{
                  padding: '15px',
                  border: preferences.trendLevel === option.value ? '2px solid #ff4757' : '2px solid #e0e0e0',
                  borderRadius: '8px',
                  background: preferences.trendLevel === option.value ? '#fff5f5' : 'white',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.3s ease'
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Save Button */}
        <div style={{ textAlign: 'center', marginTop: '40px' }}>
          <button
            onClick={savePreferences}
            disabled={loading}
            style={{
              padding: '15px 40px',
              background: '#ff4757',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              transition: 'all 0.3s ease'
            }}
          >
            {loading ? 'Saving...' : 'Save Preferences'}
          </button>
          
          {message && (
            <p style={{
              marginTop: '15px',
              color: message.includes('success') ? '#28a745' : '#dc3545',
              fontSize: '14px'
            }}>
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
