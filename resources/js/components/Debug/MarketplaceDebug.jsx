import React, { useState, useEffect } from 'react';

export default function MarketplaceDebug() {
  const [debugData, setDebugData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDebugData();
  }, []);

  const loadDebugData = async () => {
    try {
      const response = await fetch('/api/marketplace/debug');
      if (response.ok) {
        const data = await response.json();
        setDebugData(data);
      }
    } catch (error) {
      console.error('Error loading debug data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading debug data...</div>;
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Marketplace Debug Information</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <h2>Summary</h2>
        <p>Total items in database: {debugData?.total_items}</p>
        <p>Items marked for sale: {debugData?.for_sale_items}</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h2>All Items</h2>
        <div style={{ display: 'grid', gap: '10px' }}>
          {debugData?.all_items?.map(item => (
            <div key={item.id} style={{
              padding: '15px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              background: item.is_for_sale ? '#d4edda' : '#f8f9fa'
            }}>
              <div style={{ fontWeight: 'bold' }}>{item.name}</div>
              <div>Category: {item.category}</div>
              <div>Color: {item.color}</div>
              <div>For Sale: {item.is_for_sale ? 'YES' : 'NO'}</div>
              <div>Price: {item.price || 'N/A'}</div>
              <div>User: {item.user?.name || 'Unknown'}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2>Items For Sale</h2>
        <div style={{ display: 'grid', gap: '10px' }}>
          {debugData?.for_sale_items?.map(item => (
            <div key={item.id} style={{
              padding: '15px',
              border: '1px solid #28a745',
              borderRadius: '8px',
              background: '#d4edda'
            }}>
              <div style={{ fontWeight: 'bold' }}>{item.name}</div>
              <div>Category: {item.category}</div>
              <div>Color: {item.color}</div>
              <div>Price: {item.price}</div>
              <div>User: {item.user?.name || 'Unknown'}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
