import React from 'react';

export default function AboutUs() {
  return (
    <section id="about" style={{
      background: 'white',
      padding: '60px 20px',
      borderTop: '1px solid #eee'
    }}>
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto'
      }}>
        <h2 style={{
          fontSize: '32px',
          marginBottom: '15px',
          color: '#2c3e50'
        }}>
          About Us
        </h2>
        <p style={{
          fontSize: '18px',
          lineHeight: 1.7,
          color: '#555',
          marginBottom: '10px'
        }}>
          We are students of University of Lapu-Lapu and Mandaue City, the makers of Restyle.
        </p>
        <p style={{
          fontSize: '16px',
          lineHeight: 1.7,
          color: '#666'
        }}>
          Restyle is our capstone project focused on sustainable fashion and smart wardrobe management. 
          Our mission is to help people rediscover, organize, and trade pre-loved items with ease—
          promoting circular fashion and reducing waste. We believe great style doesn’t have to come 
          at the expense of the planet.
        </p>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          marginTop: '20px'
        }}>
          <div style={{
            flex: '1 1 240px',
            background: '#f8f9fa',
            border: '1px solid #eee',
            borderRadius: '8px',
            padding: '16px'
          }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#34495e' }}>What we do</h3>
            <p style={{ margin: 0, color: '#666' }}>Build tools to catalog outfits, sell items, and get recommendations.</p>
          </div>
          <div style={{
            flex: '1 1 240px',
            background: '#f8f9fa',
            border: '1px solid #eee',
            borderRadius: '8px',
            padding: '16px'
          }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#34495e' }}>Our vision</h3>
            <p style={{ margin: 0, color: '#666' }}>Make sustainable fashion accessible and fun for everyone.</p>
          </div>
          <div style={{
            flex: '1 1 240px',
            background: '#f8f9fa',
            border: '1px solid #eee',
            borderRadius: '8px',
            padding: '16px'
          }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#34495e' }}>Get involved</h3>
            <p style={{ margin: 0, color: '#666' }}>Join our early community, share feedback, and help us grow.</p>
          </div>
        </div>
      </div>
    </section>
  );
}





