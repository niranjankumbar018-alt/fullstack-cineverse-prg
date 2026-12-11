import { Film } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span className="brand-icon" style={{ width: 30, height: 30 }}>
            <Film size={16} />
          </span>
          <strong style={{ color: '#fff' }}>CineVerse</strong>
          <span>— Movie Discovery & Recommendation Engine</span>
        </div>

        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
          <Link to="/">Home</Link>
          <Link to="/discover">Discover</Link>
          <Link to="/recommendations">Recommendations</Link>
          <Link to="/profile">Watchlist</Link>
        </div>

        <p>© {new Date().getFullYear()} CineVerse. Built with React, Express & MongoDB Atlas.</p>
      </div>
    </footer>
  );
};

export default Footer;
