import { createElement } from 'react';
import { Instagram, Facebook, Youtube, Linkedin, Globe } from 'lucide-react';

const WhatsAppLogo = ({ size = 18 }) =>
  createElement(
    'svg',
    { width: size, height: size, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true' },
    createElement('path', {
      d: 'M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.641-3.094-1.328-5.109-4.453-5.266-4.656-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.609-.391.813-.391.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.781 1.281 1.672 2.078 1.156 1.016 2.125 1.328 2.422 1.484.297.156.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.406-.25.672-.156.266.094 1.719.813 2.016.953.297.156.5.219.578.344.078.125.078.734-.172 1.438z',
    })
  );

const XLogo = ({ size = 18 }) =>
  createElement(
    'svg',
    { width: size, height: size, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true' },
    createElement('path', {
      d: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
    })
  );

export const SOCIAL_PLATFORM_CONFIG = {
  whatsapp: {
    Icon: WhatsAppLogo,
    bgClass: 'bg-[#25D366] text-white',
  },
  instagram: {
    Icon: Instagram,
    bgClass: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white',
  },
  facebook: {
    Icon: Facebook,
    bgClass: 'bg-[#1877F2] text-white',
  },
  youtube: {
    Icon: Youtube,
    bgClass: 'bg-[#FF0000] text-white',
  },
  twitter: {
    Icon: XLogo,
    bgClass: 'bg-neutral-900 text-white',
  },
  linkedin: {
    Icon: Linkedin,
    bgClass: 'bg-[#0A66C2] text-white',
  },
  custom: {
    Icon: Globe,
    bgClass: 'bg-neutral-800 text-white',
  },
};

export const getSocialPlatformConfig = (platform) =>
  SOCIAL_PLATFORM_CONFIG[platform?.toLowerCase()] || SOCIAL_PLATFORM_CONFIG.custom;
