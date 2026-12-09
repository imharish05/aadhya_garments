import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import api from '../services/api';
import { getImageUrl } from '../utils/imageUrl';
import { getSocialPlatformConfig } from '../utils/socialMedia';

const ScrollToTop = () => {
  const { pathname, search } = useLocation();
  const [isVisible, setIsVisible] = useState(false);
  const [socialLinks, setSocialLinks] = useState([]);

  useEffect(() => {
    api.get('/site-settings/about')
      .then((res) => {
        const sm = res.data?.data?.socialMedia;
        if (Array.isArray(sm?.links)) {
          setSocialLinks(sm.links.filter((link) => link.isActive !== false && link.url));
        } else {
          const legacyLinks = [
            { platform: 'whatsapp', label: 'WhatsApp', url: sm?.whatsapp },
            { platform: 'instagram', label: 'Instagram', url: sm?.instagram },
            { platform: 'facebook', label: 'Facebook', url: sm?.facebook },
            { platform: 'youtube', label: 'YouTube', url: sm?.youtube },
            { platform: 'twitter', label: 'Twitter', url: sm?.twitter },
            ...(Array.isArray(sm?.custom) ? sm.custom : []),
          ].filter((link) => link.url);
          setSocialLinks(legacyLinks);
        }
      })
      .catch(() => {});
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  // Toggle visibility of the floating button on scroll
  useEffect(() => {
    let ticking = false;
    const toggleVisibility = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          // 500px is approximately the height of the home banner/hero section
          const shouldShow = window.scrollY > 500;
          setIsVisible(prev => (prev !== shouldShow ? shouldShow : prev));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-center gap-3 pointer-events-none">
      {/* Floating Custom Social Buttons */}
      <div className="flex flex-col-reverse items-center gap-3 pointer-events-auto">
        {socialLinks.map((item, idx) => {
          const { Icon, bgClass } = getSocialPlatformConfig(item.platform);
          return (
            <motion.a
              key={item.id || `float-social-${idx}`}
              layout
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={`w-10 h-10 sm:w-11 sm:h-11 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 rounded-full overflow-hidden active:scale-95 flex items-center justify-center ${
                item.logoUrl ? 'bg-white' : bgClass
              }`}
              aria-label={item.label || item.name || item.platform || 'Social media'}
              title={item.label || item.name || item.platform || 'Social media'}
            >
              {item.logoUrl ? (
                <img
                  src={getImageUrl(item.logoUrl)}
                  alt={item.label || item.name || item.platform || 'Social media'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Icon size={18} />
              )}
            </motion.a>
          );
        })}
      </div>

      {/* Scroll to Top Button */}
      <AnimatePresence>
        {isVisible && (
          <motion.button
            layout
            onClick={scrollToTop}
            initial={{ opacity: 0, y: 16, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.8 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="pointer-events-auto w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center bg-brand-gold hover:bg-neutral-900 text-white shadow-lg hover:shadow-xl transition-colors rounded-full focus-visible:outline-2 focus-visible:outline-brand-gold active:scale-95"
            aria-label="Scroll to top"
            id="scroll-to-top-btn"
          >
            <ArrowUp size={18} className="sm:w-5 sm:h-5" strokeWidth={2} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ScrollToTop;
