import React, { useState, useEffect } from 'react';
import { Search, Filter, Heart, ShoppingCart, MapPin, User, Star, ChevronDown, MessageCircle, ThumbsUp, ThumbsDown } from 'lucide-react';

export default function BrowseLocal() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    color: '',
    size: '',
    min_price: '',
    max_price: ''
  });
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [selectedItem, setSelectedItem] = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [purchaseNotes, setPurchaseNotes] = useState('');
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  useEffect(() => {
    loadItems();
    loadFilters();
  }, []);

  useEffect(() => {
    loadItems();
  }, [searchTerm, filters, sortBy]);

  const loadItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filters.category) params.append('category', filters.category);
      if (filters.color) params.append('color', filters.color);
      if (filters.size) params.append('size', filters.size);
      if (filters.min_price) params.append('min_price', filters.min_price);
      if (filters.max_price) params.append('max_price', filters.max_price);
      params.append('sort', sortBy);

      const response = await fetch(`/api/marketplace?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setItems(data.data || []);
      }
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFilters = async () => {
    try {
      const [categoriesRes, colorsRes, sizesRes, priceRes] = await Promise.all([
        fetch('/api/marketplace/categories'),
        fetch('/api/marketplace/colors'),
        fetch('/api/marketplace/sizes'),
        fetch('/api/marketplace/price-range')
      ]);

      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json();
        setCategories(categoriesData);
      }
      if (colorsRes.ok) {
        const colorsData = await colorsRes.json();
        setColors(colorsData);
      }
      if (sizesRes.ok) {
        const sizesData = await sizesRes.json();
        setSizes(sizesData);
      }
      if (priceRes.ok) {
        const priceData = await priceRes.json();
        setPriceRange(priceData);
      }
    } catch (error) {
      console.error('Error loading filters:', error);
    }
  };

  const handleItemClick = async (itemId) => {
    try {
      const response = await fetch(`/api/marketplace/${itemId}`);
      if (response.ok) {
        const item = await response.json();
        setSelectedItem(item);
        setShowItemModal(true);
        loadItemReviews(itemId);
      }
    } catch (error) {
      console.error('Error loading item details:', error);
    }
  };

  const loadItemReviews = async (itemId) => {
    try {
      const response = await fetch(`/api/reviews/item/${itemId}`);
      if (response.ok) {
        const data = await response.json();
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  const loadChatMessages = async (sellerId) => {
    try {
      const response = await fetch(`/api/messages/conversation/${sellerId}`);
      if (response.ok) {
        const messages = await response.json();
        setChatMessages(messages);
      }
    } catch (error) {
      console.error('Error loading chat messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedItem) return;

    try {
      const response = await fetch('/api/messages/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          receiver_id: selectedItem.user.id,
          item_id: selectedItem.id,
          message: newMessage
        })
      });

      if (response.ok) {
        setNewMessage('');
        loadChatMessages(selectedItem.user.id);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handlePurchase = async () => {
    if (!selectedItem) return;

    try {
      const response = await fetch('/api/purchases/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          item_id: selectedItem.id,
          notes: purchaseNotes
        })
      });

      if (response.ok) {
        setShowPurchaseModal(false);
        setPurchaseNotes('');
        alert('Purchase request sent! The seller will be notified.');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to create purchase request');
      }
    } catch (error) {
      console.error('Error creating purchase:', error);
      alert('Error creating purchase request');
    }
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      color: '',
      size: '',
      min_price: '',
      max_price: ''
    });
    setSearchTerm('');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP'
    }).format(price);
  };

  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh', padding: '20px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #ff4757, #ff6b7a)',
          color: 'white',
          padding: '30px',
          borderRadius: '12px',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '10px' }}>
            Browse Local
          </h1>
          <p style={{ fontSize: '16px', opacity: '0.9' }}>
            Discover unique items from your local community
          </p>
        </div>

        {/* Search and Filters */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '30px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
        }}>
          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
            {/* Search Bar */}
            <div style={{ flex: '1', minWidth: '300px' }}>
              <div style={{ position: 'relative' }}>
                <Search size={20} style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#666'
                }} />
                <input
                  type="text"
                  placeholder="Search items, brands, colors..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 12px 12px 45px',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                />
              </div>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              style={{
                padding: '12px 20px',
                background: showFilters ? '#ff4757' : 'white',
                color: showFilters ? 'white' : '#333',
                border: '1px solid #ddd',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: '600'
              }}
            >
              <Filter size={20} />
              Filters
              <ChevronDown size={16} style={{
                transform: showFilters ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s ease'
              }} />
            </button>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '16px',
                background: 'white',
                cursor: 'pointer'
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div style={{
              border: '1px solid #e0e0e0',
              borderRadius: '8px',
              padding: '20px',
              background: '#f8f9fa'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                {/* Category Filter */}
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="">All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Color Filter */}
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>
                    Color
                  </label>
                  <select
                    value={filters.color}
                    onChange={(e) => setFilters(prev => ({ ...prev, color: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="">All Colors</option>
                    {colors.map(color => (
                      <option key={color} value={color}>
                        {color.charAt(0).toUpperCase() + color.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Size Filter */}
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>
                    Size
                  </label>
                  <select
                    value={filters.size}
                    onChange={(e) => setFilters(prev => ({ ...prev, size: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="">All Sizes</option>
                    {sizes.map(size => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', color: '#333' }}>
                    Price Range
                  </label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.min_price}
                      onChange={(e) => setFilters(prev => ({ ...prev, min_price: e.target.value }))}
                      style={{
                        flex: 1,
                        padding: '8px',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.max_price}
                      onChange={(e) => setFilters(prev => ({ ...prev, max_price: e.target.value }))}
                      style={{
                        flex: 1,
                        padding: '8px',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                <button
                  onClick={clearFilters}
                  style={{
                    padding: '8px 16px',
                    background: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Items Grid */}
        {loading ? (
          <div style={{
            textAlign: 'center',
            padding: '60px',
            color: '#666',
            fontSize: '18px'
          }}>
            Loading items...
          </div>
        ) : items.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px',
            color: '#666',
            fontSize: '18px'
          }}>
            No items found. Try adjusting your filters.
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '20px'
          }}>
            {items.map(item => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  cursor: 'pointer',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-5px)';
                  e.target.style.boxShadow = '0 8px 30px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
                }}
              >
                {/* Item Image */}
                <div style={{
                  width: '100%',
                  height: '250px',
                  background: '#f8f9fa',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  {item.image ? (
                    <img
                      src={`/storage/${item.image}`}
                      alt={item.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div style={{
                    display: item.image ? 'none' : 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#999',
                    fontSize: '16px',
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    <div style={{ fontSize: '48px' }}>👕</div>
                    <div>No Image</div>
                  </div>
                  
                  {/* Price Badge */}
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: '#ff4757',
                    color: 'white',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}>
                    {formatPrice(item.price)}
                  </div>
                </div>

                {/* Item Details */}
                <div style={{ padding: '20px' }}>
                  <h3 style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#333',
                    marginBottom: '8px',
                    lineHeight: '1.3'
                  }}>
                    {item.name}
                  </h3>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      color: '#666',
                      fontSize: '14px'
                    }}>
                      <User size={16} />
                      {item.user?.name || 'Anonymous'}
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      color: '#666',
                      fontSize: '14px'
                    }}>
                      <MapPin size={16} />
                      Local
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                    <span style={{
                      padding: '4px 8px',
                      background: '#e9ecef',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#666'
                    }}>
                      {item.category}
                    </span>
                    <span style={{
                      padding: '4px 8px',
                      background: '#e9ecef',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#666'
                    }}>
                      {item.color}
                    </span>
                    {item.size && (
                      <span style={{
                        padding: '4px 8px',
                        background: '#e9ecef',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#666'
                      }}>
                        {item.size}
                      </span>
                    )}
                  </div>

                  {item.description && (
                    <p style={{
                      fontSize: '14px',
                      color: '#666',
                      lineHeight: '1.4',
                      marginBottom: '15px',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {item.description}
                    </p>
                  )}

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      color: '#ff4757'
                    }}>
                      {formatPrice(item.price)}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle contact seller
                      }}
                      style={{
                        padding: '8px 16px',
                        background: '#ff4757',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '600'
                      }}
                    >
                      Contact Seller
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Item Detail Modal */}
        {showItemModal && selectedItem && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              maxWidth: '600px',
              width: '100%',
              maxHeight: '90vh',
              overflow: 'auto',
              position: 'relative'
            }}>
              <button
                onClick={() => setShowItemModal(false)}
                style={{
                  position: 'absolute',
                  top: '15px',
                  right: '15px',
                  background: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '30px',
                  height: '30px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1001
                }}
              >
                ×
              </button>

              <div style={{ padding: '30px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '20px' }}>
                  <div>
                    <div style={{
                      width: '100%',
                      height: '300px',
                      background: '#f8f9fa',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden'
                    }}>
                      {selectedItem.image ? (
                        <img
                          src={`/storage/${selectedItem.image}`}
                          alt={selectedItem.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                      ) : (
                        <div style={{ textAlign: 'center', color: '#999' }}>
                          <div style={{ fontSize: '48px', marginBottom: '10px' }}>👕</div>
                          <div>No Image Available</div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px', color: '#333' }}>
                      {selectedItem.name}
                    </h2>
                    
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ff4757', marginBottom: '20px' }}>
                      {formatPrice(selectedItem.price)}
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#333' }}>
                        Seller Information
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                        <User size={16} style={{ color: '#666' }} />
                        <span style={{ color: '#666' }}>{selectedItem.user?.name || 'Anonymous'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <MapPin size={16} style={{ color: '#666' }} />
                        <span style={{ color: '#666' }}>Local Seller</span>
                      </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#333' }}>
                        Item Details
                      </h3>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        <span style={{
                          padding: '6px 12px',
                          background: '#e9ecef',
                          borderRadius: '12px',
                          fontSize: '14px',
                          color: '#666'
                        }}>
                          {selectedItem.category}
                        </span>
                        <span style={{
                          padding: '6px 12px',
                          background: '#e9ecef',
                          borderRadius: '12px',
                          fontSize: '14px',
                          color: '#666'
                        }}>
                          {selectedItem.color}
                        </span>
                        {selectedItem.size && (
                          <span style={{
                            padding: '6px 12px',
                            background: '#e9ecef',
                            borderRadius: '12px',
                            fontSize: '14px',
                            color: '#666'
                          }}>
                            Size: {selectedItem.size}
                          </span>
                        )}
                        {selectedItem.brand && (
                          <span style={{
                            padding: '6px 12px',
                            background: '#e9ecef',
                            borderRadius: '12px',
                            fontSize: '14px',
                            color: '#666'
                          }}>
                            {selectedItem.brand}
                          </span>
                        )}
                      </div>
                    </div>

                    {selectedItem.description && (
                      <div style={{ marginBottom: '20px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#333' }}>
                          Description
                        </h3>
                        <p style={{ color: '#666', lineHeight: '1.5' }}>
                          {selectedItem.description}
                        </p>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                      <button
                        onClick={() => setShowPurchaseModal(true)}
                        style={{
                          flex: 1,
                          padding: '15px',
                          background: '#ff4757',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '16px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px'
                        }}
                      >
                        <ShoppingCart size={20} />
                        Buy Now
                      </button>
                      <button
                        onClick={() => {
                          setShowChat(true);
                          loadChatMessages(selectedItem.user.id);
                        }}
                        style={{
                          flex: 1,
                          padding: '15px',
                          background: '#28a745',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '16px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px'
                        }}
                      >
                        <MessageCircle size={20} />
                        Chat
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => setShowReviews(true)}
                        style={{
                          flex: 1,
                          padding: '12px',
                          background: '#6c757d',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px'
                        }}
                      >
                        <Star size={16} />
                        Reviews ({reviews.length})
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reviews Modal */}
        {showReviews && selectedItem && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              maxWidth: '600px',
              width: '100%',
              maxHeight: '80vh',
              overflow: 'auto',
              position: 'relative'
            }}>
              <button
                onClick={() => setShowReviews(false)}
                style={{
                  position: 'absolute',
                  top: '15px',
                  right: '15px',
                  background: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '30px',
                  height: '30px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1001
                }}
              >
                ×
              </button>

              <div style={{ padding: '30px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>
                  Reviews for {selectedItem.name}
                </h2>
                
                {reviews.length === 0 ? (
                  <p style={{ textAlign: 'center', color: '#666', padding: '40px' }}>
                    No reviews yet. Be the first to review this item!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {reviews.map(review => (
                      <div key={review.id} style={{
                        padding: '15px',
                        border: '1px solid #e0e0e0',
                        borderRadius: '8px',
                        background: '#f8f9fa'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <div style={{ fontWeight: '600', color: '#333' }}>
                            {review.user?.name || 'Anonymous'}
                          </div>
                          <div style={{ display: 'flex', gap: '5px' }}>
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={16}
                                style={{ color: i < review.rating ? '#ffc107' : '#ddd' }}
                                fill={i < review.rating ? '#ffc107' : 'none'}
                              />
                            ))}
                          </div>
                        </div>
                        {review.comment && (
                          <p style={{ color: '#666', lineHeight: '1.5' }}>
                            {review.comment}
                          </p>
                        )}
                        {review.is_verified_purchase && (
                          <span style={{
                            fontSize: '12px',
                            color: '#28a745',
                            fontWeight: '600'
                          }}>
                            ✓ Verified Purchase
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Chat Modal */}
        {showChat && selectedItem && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '100%',
              maxHeight: '80vh',
              overflow: 'hidden',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <div style={{
                padding: '20px',
                borderBottom: '1px solid #e0e0e0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#333', margin: 0 }}>
                  Chat with {selectedItem.user?.name}
                </h3>
                <button
                  onClick={() => setShowChat(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: '#666'
                  }}
                >
                  ×
                </button>
              </div>

              <div style={{
                flex: 1,
                padding: '20px',
                overflowY: 'auto',
                maxHeight: '400px'
              }}>
                {chatMessages.length === 0 ? (
                  <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
                    No messages yet. Start the conversation!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {chatMessages.map(message => (
                      <div key={message.id} style={{
                        padding: '10px 15px',
                        borderRadius: '12px',
                        maxWidth: '80%',
                        alignSelf: message.sender_id === selectedItem.user.id ? 'flex-start' : 'flex-end',
                        background: message.sender_id === selectedItem.user.id ? '#f8f9fa' : '#007bff',
                        color: message.sender_id === selectedItem.user.id ? '#333' : 'white'
                      }}>
                        <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
                          {message.message}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          opacity: 0.7,
                          marginTop: '5px'
                        }}>
                          {new Date(message.created_at).toLocaleTimeString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{
                padding: '20px',
                borderTop: '1px solid #e0e0e0',
                display: 'flex',
                gap: '10px'
              }}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  style={{
                    flex: 1,
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '20px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  style={{
                    padding: '10px 20px',
                    background: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '20px',
                    cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
                    opacity: newMessage.trim() ? 1 : 0.5
                  }}
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Purchase Modal */}
        {showPurchaseModal && selectedItem && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '100%',
              padding: '30px',
              position: 'relative'
            }}>
              <button
                onClick={() => setShowPurchaseModal(false)}
                style={{
                  position: 'absolute',
                  top: '15px',
                  right: '15px',
                  background: 'rgba(0,0,0,0.5)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '30px',
                  height: '30px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ×
              </button>

              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#333' }}>
                Purchase {selectedItem.name}
              </h2>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ fontWeight: '600' }}>Price:</span>
                  <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#ff4757' }}>
                    {formatPrice(selectedItem.price)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ fontWeight: '600' }}>Seller:</span>
                  <span>{selectedItem.user?.name}</span>
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
                  Additional Notes (Optional)
                </label>
                <textarea
                  value={purchaseNotes}
                  onChange={(e) => setPurchaseNotes(e.target.value)}
                  placeholder="Any special requests or questions..."
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setShowPurchaseModal(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handlePurchase}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: '#ff4757',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Confirm Purchase
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
