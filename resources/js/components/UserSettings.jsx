import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Settings, Palette, Heart, Shield, Bell, Trash2, Save, Eye, EyeOff } from 'lucide-react';

export default function UserSettings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Profile state
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: ''
  });

  // Password change state
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // AI Preferences state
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

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User size={20} /> },
    { id: 'security', label: 'Security', icon: <Shield size={20} /> },
    { id: 'preferences', label: 'AI Preferences', icon: <Palette size={20} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> }
  ];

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
    loadUserData();
    loadPreferences();
  }, []);

  const loadUserData = async () => {
    try {
      const response = await fetch('/api/user', {
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        }
      });
      if (response.ok) {
        const userData = await response.json();
        setProfileData({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          bio: userData.bio || ''
        });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadPreferences = async () => {
    try {
      const response = await fetch('/api/user/preferences', {
        headers: {
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        }
      });
      if (response.ok) {
        const prefs = await response.json();
        setPreferences(prefs);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const updateProfile = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify(profileData)
      });

      if (response.ok) {
        setMessage('Profile updated successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to update profile');
      }
    } catch (error) {
      setError('Error updating profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    if (passwordData.new_password !== passwordData.confirm_password) {
      setError('New passwords do not match');
      setLoading(false);
      return;
    }

    if (passwordData.new_password.length < 8) {
      setError('Password must be at least 8 characters long');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/user/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify(passwordData)
      });

      if (response.ok) {
        setMessage('Password changed successfully!');
        setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
        setTimeout(() => setMessage(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to change password');
      }
    } catch (error) {
      setError('Error changing password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async () => {
    setLoading(true);
    setError('');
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
        setError('Error saving preferences. Please try again.');
      }
    } catch (error) {
      setError('Error saving preferences. Please try again.');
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

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const renderProfileTab = () => (
    <div>
      <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>
        Profile Information
      </h3>
      
      <div style={{ display: 'grid', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
            Full Name
          </label>
          <input
            type="text"
            value={profileData.name}
            onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '16px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
            Email Address
          </label>
          <input
            type="email"
            value={profileData.email}
            onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '16px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
            Phone Number
          </label>
          <input
            type="tel"
            value={profileData.phone}
            onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '16px'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
            Bio
          </label>
          <textarea
            value={profileData.bio}
            onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
            rows="4"
            placeholder="Tell us about yourself..."
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '16px',
              resize: 'vertical'
            }}
          />
        </div>
      </div>

      <button
        onClick={updateProfile}
        disabled={loading}
        style={{
          marginTop: '20px',
          padding: '12px 24px',
          background: '#ff4757',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.7 : 1,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <Save size={20} />
        {loading ? 'Saving...' : 'Save Profile'}
      </button>
    </div>
  );

  const renderSecurityTab = () => (
    <div>
      <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>
        Security Settings
      </h3>
      
      <div style={{ display: 'grid', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
            Current Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPasswords.current ? 'text' : 'password'}
              value={passwordData.current_password}
              onChange={(e) => setPasswordData(prev => ({ ...prev, current_password: e.target.value }))}
              style={{
                width: '100%',
                padding: '12px 45px 12px 12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility('current')}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#666'
              }}
            >
              {showPasswords.current ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
            New Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPasswords.new ? 'text' : 'password'}
              value={passwordData.new_password}
              onChange={(e) => setPasswordData(prev => ({ ...prev, new_password: e.target.value }))}
              style={{
                width: '100%',
                padding: '12px 45px 12px 12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility('new')}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#666'
              }}
            >
              {showPasswords.new ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
            Confirm New Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPasswords.confirm ? 'text' : 'password'}
              value={passwordData.confirm_password}
              onChange={(e) => setPasswordData(prev => ({ ...prev, confirm_password: e.target.value }))}
              style={{
                width: '100%',
                padding: '12px 45px 12px 12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility('confirm')}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#666'
              }}
            >
              {showPasswords.confirm ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
      </div>

      <button
        onClick={changePassword}
        disabled={loading}
        style={{
          marginTop: '20px',
          padding: '12px 24px',
          background: '#ff4757',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.7 : 1,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <Shield size={20} />
        {loading ? 'Changing...' : 'Change Password'}
      </button>
    </div>
  );

  const renderPreferencesTab = () => (
    <div>
      <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>
        AI Style Preferences
      </h3>
      
      {/* Style Preference */}
      <div style={{ marginBottom: '30px' }}>
        <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
          Your Style
        </h4>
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
      <div style={{ marginBottom: '30px' }}>
        <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
          Favorite Colors
        </h4>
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

      {/* Body Type */}
      <div style={{ marginBottom: '30px' }}>
        <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
          Body Type
        </h4>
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

      {/* Budget */}
      <div style={{ marginBottom: '30px' }}>
        <h4 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#333' }}>
          Budget Range
        </h4>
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

      <button
        onClick={savePreferences}
        disabled={loading}
        style={{
          marginTop: '20px',
          padding: '12px 24px',
          background: '#ff4757',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.7 : 1,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <Palette size={20} />
        {loading ? 'Saving...' : 'Save Preferences'}
      </button>
    </div>
  );

  const renderNotificationsTab = () => (
    <div>
      <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>
        Notification Settings
      </h3>
      
      <div style={{ display: 'grid', gap: '20px' }}>
        <div style={{
          padding: '20px',
          border: '1px solid #e0e0e0',
          borderRadius: '8px',
          background: '#f8f9fa'
        }}>
          <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#333' }}>
            Email Notifications
          </h4>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
            Receive updates about your account and recommendations
          </p>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" defaultChecked style={{ transform: 'scale(1.2)' }} />
            <span style={{ fontSize: '14px' }}>Email notifications enabled</span>
          </label>
        </div>

        <div style={{
          padding: '20px',
          border: '1px solid #e0e0e0',
          borderRadius: '8px',
          background: '#f8f9fa'
        }}>
          <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#333' }}>
            AI Recommendations
          </h4>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
            Get notified when new outfit recommendations are available
          </p>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input type="checkbox" defaultChecked style={{ transform: 'scale(1.2)' }} />
            <span style={{ fontSize: '14px' }}>Recommendation alerts enabled</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh', padding: '40px 20px' }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #ff4757, #ff6b7a)',
          color: 'white',
          padding: '30px',
          textAlign: 'center'
        }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '10px' }}>
            Account Settings
          </h1>
          <p style={{ fontSize: '16px', opacity: '0.9' }}>
            Manage your profile, security, and AI preferences
          </p>
        </div>

        <div style={{ display: 'flex', minHeight: '600px' }}>
          {/* Sidebar */}
          <div style={{
            width: '250px',
            background: '#f8f9fa',
            borderRight: '1px solid #e0e0e0',
            padding: '20px 0'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '15px 20px',
                    border: 'none',
                    background: activeTab === tab.id ? '#fff5f5' : 'transparent',
                    color: activeTab === tab.id ? '#ff4757' : '#333',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '16px',
                    fontWeight: activeTab === tab.id ? '600' : '500',
                    transition: 'all 0.3s ease',
                    borderRight: activeTab === tab.id ? '3px solid #ff4757' : '3px solid transparent'
                  }}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div style={{ flex: 1, padding: '40px' }}>
            {activeTab === 'profile' && renderProfileTab()}
            {activeTab === 'security' && renderSecurityTab()}
            {activeTab === 'preferences' && renderPreferencesTab()}
            {activeTab === 'notifications' && renderNotificationsTab()}

            {/* Messages */}
            {message && (
              <div style={{
                marginTop: '20px',
                padding: '12px',
                background: '#d4edda',
                color: '#155724',
                borderRadius: '8px',
                border: '1px solid #c3e6cb'
              }}>
                {message}
              </div>
            )}

            {error && (
              <div style={{
                marginTop: '20px',
                padding: '12px',
                background: '#f8d7da',
                color: '#721c24',
                borderRadius: '8px',
                border: '1px solid #f5c6cb'
              }}>
                {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
