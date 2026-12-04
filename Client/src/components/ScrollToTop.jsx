import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Globe } from 'lucide-react';
import api from '../services/api';
import { getImageUrl } from '../utils/imageUrl';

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
    <>
      {/* Floating Custom Social Buttons */}
      {socialLinks.map((item, idx) => (
        <motion.a
          key={`float-social-${idx}`}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: (isVisible ? -48 : 0) - (idx + 1) * 44,
          }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-10 h-10 sm:w-11 sm:h-11 bg-white border border-black/15 text-black shadow-lg hover:shadow-xl transition-all duration-300 rounded-full overflow-hidden active:scale-95 flex items-center justify-center"
          aria-label={item.label || item.name || item.platform || 'Social media'}
          title={item.label || item.name || item.platform || 'Social media'}
        >
          {item.logoUrl ? (
            <img src={getImageUrl(item.logoUrl)} alt={item.label || item.name || item.platform || 'Social media'} className="h-full w-full object-contain" />
          ) : (
            <Globe size={18} />
          )}
        </motion.a>
      ))}

      {/* Scroll to Top Button */}
      <AnimatePresence>
        {isVisible && (
          <motion.button
            onClick={scrollToTop}
            initial={{ opacity: 0, y: 30, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.8 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 p-2.5 sm:p-3 bg-brand-gold hover:bg-neutral-900 text-white shadow-lg hover:shadow-xl transition-colors rounded-full focus-visible:outline-2 focus-visible:outline-brand-gold active:scale-95"
            aria-label="Scroll to top"
            id="scroll-to-top-btn"
          >
            <ArrowUp size={18} className="sm:w-5 sm:h-5" strokeWidth={2} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export default ScrollToTop;
