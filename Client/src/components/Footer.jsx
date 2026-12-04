import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Youtube, Twitter, Mail, Phone, Globe, MessageCircle } from 'lucide-react';
import Logo from './Logo';
import api from '../services/api';
import { getImageUrl } from '../utils/imageUrl';
import { StaggeredText } from './animations';

const Footer = () => {
  const [categories, setCategories] = useState([]);
  const [socialMedia, setSocialMedia] = useState({});

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const [catRes, settingsRes] = await Promise.all([
          api.get('/categories'),
          api.get('/site-settings/about').catch(() => null),
        ]);
        if (catRes.data?.success && catRes.data.categories?.length > 0) {
          const activeCategories = catRes.data.categories.filter(c => c.isActive);
          setCategories(activeCategories);
        }
        if (settingsRes?.data?.success && settingsRes.data?.data?.socialMedia) {
          setSocialMedia(settingsRes.data.data.socialMedia);
        }
      } catch (err) {
        console.error('Error fetching footer categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const displayCategories = categories.length > 0 
    ? categories.slice(0, 7).map(c => ({ name: c.name, to: `/category/${c.slug}` }))
    : [
        { name: 'Party Wear', to: '/category/party-wear' },
        { name: 'Jewelry', to: '/category/jewelry' },
        { name: 'Perfumes', to: '/category/perfumes' },
        { name: 'Accessories', to: '/category/accessories' },
        { name: 'Footwear', to: '/category/footwear' },
        { name: 'New Arrivals', to: '/category/new-arrivals' },
        { name: 'Best Sellers', to: '/category/best-sellers' }
      ];

  return (
    <footer className="bg-black text-white" role="contentinfo">
      {/* Main Footer Grid */}
      <div className="max-w-site mx-auto px-4 sm:px-6 md:px-8 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <Logo size="lg" className="mb-4" />
          <StaggeredText
            as="p"
            text="Curating India's finest luxury fashion, jewelry, perfumes and accessories since 2019. Where heritage meets modernity."
            segmentBy="words"
            blur={false}
            duration={0.4}
            startDelay={0.1}
            className="text-white text-sm leading-relaxed mb-6"
          />
          <div className="flex flex-wrap gap-3">
            {(socialMedia?.links?.length
              ? socialMedia.links.filter((l) => l.isActive !== false)
              : [
                  { platform: 'instagram', label: 'Instagram', url: socialMedia?.instagram },
                  { platform: 'facebook', label: 'Facebook', url: socialMedia?.facebook },
                  { platform: 'youtube', label: 'YouTube', url: socialMedia?.youtube },
                  { platform: 'twitter', label: 'Twitter', url: socialMedia?.twitter },
                ].filter((l) => Boolean(l.url))
            ).map((item, i) => {
              const IconMap = { whatsapp: MessageCircle, instagram: Instagram, facebook: Facebook, youtube: Youtube, twitter: Twitter };
              const Icon = IconMap[item.platform] || Globe;
              return (
                <a
                  key={item.id || i}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 border border-white/40 text-white rounded-lg flex items-center justify-center overflow-hidden hover:border-brand-gold hover:text-brand-gold transition-all duration-200 focus-visible:outline-white"
                  aria-label={item.label || item.platform}
                  title={item.label || item.platform}
                >
                  {item.logoUrl ? (
                    <img src={getImageUrl(item.logoUrl)} alt={item.label || item.platform} className="w-full h-full object-contain p-0.5" />
                  ) : (
                    <Icon size={16} />
                  )}
                </a>
              );
            })}
          </div>
        </div>

        {/* Categories */}
        <div>
          <StaggeredText
            as="h3"
            text="Categories"
            segmentBy="chars"
            startDelay={0.15}
            className="font-playfair text-lg font-semibold text-white mb-5"
          />
          <ul className="space-y-3">
            {displayCategories.map(cat => (
              <li key={cat.name}>
                <Link to={cat.to} className="text-white text-sm hover:text-brand-gold transition-colors focus-visible:outline-brand-gold">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Service */}
        <div>
          <StaggeredText
            as="h3"
            text="Help & Info"
            segmentBy="chars"
            startDelay={0.2}
            className="font-playfair text-lg font-semibold text-white mb-5"
          />
          <ul className="space-y-3">
            {[
              { label: 'About', to: '/about' },
              { label: 'Privacy', to: '/privacy' },
              { label: 'Terms & Conditions', to: '/terms' },
              { label: 'Shipping', to: '/shipping' },
              { label: 'Cancellation & Refund', to: '/cancellation-policy' },
              { label: 'Contact Us', to: '/contact' }
            ].map(link => (
              <li key={link.label}>
                <Link to={link.to} className="text-white text-sm hover:text-brand-gold transition-colors focus-visible:outline-brand-gold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <StaggeredText
            as="h3"
            text="Contact Us"
            segmentBy="chars"
            startDelay={0.25}
            className="font-playfair text-lg font-semibold text-white mb-5"
          />
          <ul className="space-y-3">
            <li className="flex gap-2.5 text-white text-sm">
              <Phone size={15} className="text-brand-gold mt-0.5 flex-shrink-0" />
              <a href="tel:+919999999999" className="hover:text-brand-gold transition-colors">+91 99999 99999</a>
            </li>
            <li className="flex gap-2.5 text-white text-sm">
              <Mail size={15} className="text-brand-gold mt-0.5 flex-shrink-0" />
              <a href="mailto:hello@twinapparels.com" className="hover:text-brand-gold transition-colors">hello@twinapparels.com</a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-site mx-auto px-4 sm:px-6 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-white/90 text-xs text-center sm:text-left">
          <p>© {new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
          <p>
            Developed by{' '}
            <a
              href="https://saitechnosolutions.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-brand-gold transition-colors underline underline-offset-2"
            >
              Sai Techno Solutions Private Limited
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
