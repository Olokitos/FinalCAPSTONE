import React from 'react';

export default function Accessibility() {
  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      <section style={{ background: 'white', padding: '40px 20px', borderBottom: '1px solid #e9ecef' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#333', margin: 0 }}>Accessibility Statement</h1>
          <p style={{ color: '#666', marginTop: '8px' }}>Our commitment to inclusive access</p>
        </div>
      </section>

      <section style={{ padding: '30px 20px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gap: '24px' }}>
          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Our goal</h2>
            <p style={{ color: '#666' }}>We aim to make Restyle usable for everyone by following accessibility best practices and improving over time.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>What we’re doing</h2>
            <ul style={{ color: '#666', paddingLeft: '18px' }}>
              <li>Consistent headings, labels, and keyboard navigability.</li>
              <li>Sufficient color contrast and scalable text.</li>
              <li>Descriptive alt text for important images.</li>
            </ul>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Feedback</h2>
            <p style={{ color: '#666' }}>If you encounter accessibility barriers, contact us at <strong>ReStyle@gmail.com</strong> or call <strong>09761083939</strong>. We will work to address your concerns.</p>
          </div>
        </div>
      </section>
    </div>
  );
}





