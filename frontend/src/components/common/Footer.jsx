import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin, 
  Youtube
} from 'lucide-react';

const Footer = () => {
  const [legal] = useState([
    { name: 'Privacy Policy', path: '/legal/privacy' },
    { name: 'Terms of Service', path: '/legal/terms' },
    { name: 'Cookie Policy', path: '/legal/cookies' },
    { name: 'GDPR Compliance', path: '/legal/gdpr' },
    { name: 'Disclaimer', path: '/legal/disclaimer' },
    { name: 'Fraud Prevention', path: '/legal/fraud' },
  ]);

  const socialLinks = [
    { name: 'Facebook', icon: <Facebook className="h-5 w-5" />, url: 'https://facebook.com/jengahomes' },
    { name: 'Twitter', icon: <Twitter className="h-5 w-5" />, url: 'https://twitter.com/jengahomes' },
    { name: 'Instagram', icon: <Instagram className="h-5 w-5" />, url: 'https://instagram.com/jengahomes' },
    { name: 'LinkedIn', icon: <Linkedin className="h-5 w-5" />, url: 'https://linkedin.com/company/jengahomes' },
    { name: 'YouTube', icon: <Youtube className="h-5 w-5" />, url: 'https://youtube.com/jengahomes' },
  ];

  return (
    <footer className="bg-[#41644A] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        {/* Copyright */}
        <div className="text-center md:text-left">
          <div className="text-sm">
            © {new Date().getFullYear()} Jenga Homes AI. All rights reserved.
          </div>
          <div className="text-xs mt-1">
            Revolutionizing real estate in East Africa through AI technology.
          </div>
        </div>

        {/* Legal Links */}
        <div className="flex flex-wrap justify-center gap-4">
          {legal.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="text-white hover:text-gray-200 text-xs transition"
            >
              {item.name}
            </Link>
          ))}
        </div>

        {/* Social Links */}
        <div className="flex justify-center space-x-4">
          {socialLinks.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-gray-200 transition p-2 hover:bg-red-700 rounded-lg"
              title={social.name}
            >
              {social.icon}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;

