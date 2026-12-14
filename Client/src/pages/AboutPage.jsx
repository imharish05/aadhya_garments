import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Footer from '../components/Footer';
import { FadeUp, EyebrowReveal, StaggeredText } from '../components/animations';
import api from '../services/api';
import { getImageUrl } from '../utils/imageUrl';

import twoWayLycraImg from '../assets/fabrics/2-way Lycra.png';
import loopknitImg from '../assets/fabrics/Loopknit.png';
import nsFabricImg from '../assets/fabrics/NS Fabric.png';
import pureCottonImg from '../assets/fabrics/Pure Cotton.png';
import muslinImg from '../assets/fabrics/Muslin.png';

/* ────────────────────────────────────────────────────────────────────────────
   Twin A Apparels — About page
   Copy comes from site settings API (backed by the company profile sheet).
   Palette: logo black + gold. Fonts: font-playfair + font-inter only.
──────────────────────────────────────────────────────────────────────────── */
const DEFAULT_ABOUT = {
  hero: {
    eyebrow: 'About Twin A Apparels',
    title: 'Founded with a passion for style and comfort',
    text: "We are manufacturers and wholesale distributors of high-quality men's wear, kid's wear, shorts, cargo pants, 3/4ths and stylish T-shirts, based in Coimbatore.",
    tags: [
      { kicker: 'We are', title: 'Manufacturers', foot: 'High-quality clothing' },
      { kicker: 'We are', title: 'Wholesale distributors', foot: "Men's, kid's & more" },
      { kicker: 'Based in', title: 'Coimbatore', foot: 'Style · Comfort' },
    ],
  },
  who: {
    eyebrow: 'Who We Are',
    title: 'Manufacturers and wholesale distributors',
    text: "High-quality men's wear, kid's wear, shorts, cargo pants, 3/4ths and stylish T-shirts, made and supplied from Coimbatore.",
    imageUrl: '',
  },
  values: ['Style', 'Comfort', 'Quality', 'Affordability', 'Durability', 'Modern fashion', 'Latest trends'],
  fabrics: {
    eyebrow: 'Superior Materials',
    title: 'Superior fabrics, chosen with care',
    text: 'We use superior fabrics to ensure durability, comfort, and the latest trends for our customers.',
    list: ['2-way Lycra', 'NS Fabric', 'Loopknit', 'Pure Cotton', 'Muslin'],
  },
  mission:
    'To deliver exceptional clothing that combines **modern fashion** with **unmatched comfort**, while maintaining the **highest standards** of quality and affordability.',
  missionTitle: 'Our mission',
  valuesTitle: 'What we stand for',
  missionImages: {
    main: '',
    accent: '',
  },
  contact: {
    eyebrow: 'Wholesale & Retail Inquiries',
    title: 'Get in touch',
    text: "Men's wear, kid's wear and ladies' wear, all in one place. We welcome wholesale partners, distributors, and bulk custom inquiries.",
    button: 'Contact us',
    to: '/contact',
  },
  office: {
    label: 'Manufacturing & Office',
    address: [
      '6/154, 2nd Street, Radhithya Avenue,',
      'Checkpost, Kinathukadavu - Pollachi Main Road,',
      'Coimbatore - 642109',
    ],
    phone: '+91 98765 43210',
    email: 'info@twinaapparels.com',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=6%2F154%2C+2nd+Street%2C+Radhithya+Avenue%2C+Checkpost%2C+Kinathukadavu+-+Pollachi+Main+Road%2C+Coimbatore+-+642109',
  },
};

// Fabric photos by name. While null, a drawn weave swatch is shown instead.
const FABRIC_IMAGES = {
  '2-way Lycra': twoWayLycraImg,
  'NS Fabric': nsFabricImg,
  Loopknit: loopknitImg,
  'Pure Cotton': pureCottonImg,
  Muslin: muslinImg,
};

/* ── Hero hang tags ──────────────────────────────────────────────────────── */
const THREAD = ['#BEA266', '#FBF7EE'];
const TAG_THEMES = ['bg-[#FBF7EE] text-black', 'bg-[#BEA266] text-white'];

const HangTagItem = ({ tag, i, colorIndex = i, reduce, className = '', ariaHidden = false }) => {
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const threadHeight = useTransform([dragX, dragY], ([x, y]) => Math.max(24, Math.hypot(x, 62 + y)));
  const threadRotate = useTransform([dragX, dragY], ([x, y]) => -Math.atan2(x, Math.max(24, 62 + y)) * (180 / Math.PI));
  const isGold = colorIndex % 2 === 1;

  return (
    <li aria-hidden={ariaHidden || undefined} className={`relative w-[240px] sm:w-[250px] md:w-[280px] shrink-0 sm:snap-center ${className}`}>
      <span
        className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full sm:hidden"
        style={{ backgroundColor: THREAD[colorIndex % THREAD.length] }}
        aria-hidden="true"
      />
      {/* Elastic thread anchored to the top bar */}
      <motion.span
        className="pointer-events-none absolute left-1/2 z-10 top-1 w-[2px] -translate-x-1/2 rounded-full origin-top"
        style={{
          backgroundColor: THREAD[colorIndex % THREAD.length],
          height: threadHeight,
          rotate: threadRotate,
        }}
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, y: -40, rotate: i % 2 ? 7 : -7 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 11, delay: 0.5 + i * 0.15 }}
        style={{ transformOrigin: 'top center', x: dragX, y: dragY }}
        whileHover={{ scale: 1.04 }}
        drag
        dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
        dragElastic={{ top: 0.08, bottom: 0.65, left: 0.35, right: 0.35 }}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 9 }}
        whileDrag={{ scale: 1.05, zIndex: 20 }}
        className="relative cursor-grab active:cursor-grabbing select-none"
      >
        <motion.div
          style={{ transformOrigin: 'top center' }}
          animate={reduce ? undefined : { rotate: [-2.2, 2.2] }}
          transition={reduce ? undefined : { duration: 3.4 + i * 0.5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
          className="relative flow-root"
        >
          <div className={`relative mt-11 rounded-[1.5rem] sm:rounded-[1.75rem] px-5 pb-5 pt-8 sm:px-4 sm:pb-5 sm:pt-9 md:px-6 md:pb-6 md:pt-10 text-center shadow-[0_18px_40px_rgba(0,0,0,0.35)] ${TAG_THEMES[colorIndex % TAG_THEMES.length]}`}>
            <span className="absolute left-1/2 top-3 h-3 w-3 md:h-3.5 md:w-3.5 -translate-x-1/2 rounded-full bg-black" aria-hidden="true" />
            <p className={`font-inter text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.2em] ${isGold ? 'text-white' : 'text-black/55'}`}>{tag.kicker}</p>
            <h3 className="font-playfair mt-2 text-xl sm:text-lg md:text-2xl lg:text-3xl font-medium leading-tight">{tag.title}</h3>
            <div className={`my-3 md:my-4 border-t border-dashed ${isGold ? 'border-white/40' : 'border-black/30'}`} />
            <p className={`font-inter text-[11px] sm:text-[10px] md:text-xs font-semibold uppercase tracking-[0.14em] ${isGold ? 'text-white' : ''}`}>{tag.foot}</p>
          </div>
        </motion.div>
      </motion.div>
    </li>
  );
};

const HangTags = ({ tags = [], reduce }) => {
  const displayTags = tags.length ? tags : DEFAULT_ABOUT.hero.tags;
  const isSlider = displayTags.length > 3;
  const listRef = useRef(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const scrollPosRef = useRef(0);

  useEffect(() => {
    const el = listRef.current;
    if (!el || reduce || displayTags.length <= 1) return;

    const mq = window.matchMedia('(max-width: 639px)');
    let rafId = null;
    let lastTime = 0;
    const speedPxPerSec = 32; // Gentle, readable pace on mobile

    const tick = (now) => {
      if (mq.matches && !pausedRef.current) {
        if (lastTime) {
          const dt = Math.min(now - lastTime, 64);
          const firstEl = el.children[0];
          const dupEl = el.children[displayTags.length];
          const loopWidth = dupEl && firstEl ? dupEl.offsetLeft - firstEl.offsetLeft : el.scrollWidth / 2;
          if (loopWidth > 0 && el.scrollWidth > el.clientWidth) {
            scrollPosRef.current += (speedPxPerSec * dt) / 1000;
            if (scrollPosRef.current >= loopWidth) {
              scrollPosRef.current -= loopWidth;
            }
            el.scrollLeft = scrollPosRef.current;
          }
        }
        lastTime = now;
      } else {
        lastTime = 0;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const handleChange = () => {
      if (!mq.matches) {
        scrollPosRef.current = 0;
        el.scrollLeft = 0;
      }
    };
    mq.addEventListener?.('change', handleChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      mq.removeEventListener?.('change', handleChange);
    };
  }, [displayTags.length, reduce]);

  const pauseAutoScroll = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    pausedRef.current = true;
  };

  const resumeAutoScroll = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    if (listRef.current) {
      scrollPosRef.current = listRef.current.scrollLeft;
    }
    resumeTimerRef.current = setTimeout(() => {
      if (listRef.current) {
        scrollPosRef.current = listRef.current.scrollLeft;
      }
      pausedRef.current = false;
    }, 1200);
  };

  return (
    <div className="relative mx-auto mt-14 md:mt-20 max-w-7xl px-2 sm:px-6">
      <div className="absolute left-2 right-2 sm:left-0 sm:right-0 top-0 flex items-center" aria-hidden="true">
        <span className="h-3 w-3 rounded-full bg-[#DFC481]" />
        <span className="h-[3px] flex-1 rounded-full bg-[#DFC481]" />
        <span className="h-3 w-3 rounded-full bg-[#DFC481]" />
      </div>

      <ul
        ref={listRef}
        onTouchStart={pauseAutoScroll}
        onTouchEnd={resumeAutoScroll}
        onMouseEnter={pauseAutoScroll}
        onMouseLeave={resumeAutoScroll}
        className={`flex flex-nowrap items-stretch gap-4 sm:gap-6 md:gap-8 overflow-x-auto pb-32 -mb-28 px-4 sm:px-6 pt-1.5 md:px-10 sm:snap-x sm:snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          isSlider ? 'justify-start' : 'sm:justify-center'
        }`}
      >
        {displayTags.map((tag, i) => (
          <HangTagItem key={tag.title || i} tag={tag} i={i} reduce={reduce} />
        ))}
        {displayTags.length > 1 && displayTags.map((tag, i) => (
          <HangTagItem
            key={`dup-${tag.title || i}`}
            tag={tag}
            i={i}
            colorIndex={i + displayTags.length}
            reduce={reduce}
            className="sm:hidden"
            ariaHidden
          />
        ))}
      </ul>
    </div>
  );
};

/* ────────────────────────────────────────────────────────────────────────────
   2. WHO WE ARE
──────────────────────────────────────────────────────────────────────────── */
const Who = ({ who = {} }) => {
  const photo = who.imageUrl ? getImageUrl(who.imageUrl) : null;
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#FBF7EE]/60 to-white px-6 py-16 md:px-12 md:py-24" aria-label="Who we are">
      {/* Subtle abstract background accents */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#BEA266]/10 blur-3xl" />
        <div className="absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#DFC481]/15 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: 'radial-gradient(#BEA266 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <span className="hidden md:block absolute left-1/4 bottom-10 h-2.5 w-2.5 rounded-full bg-[#BEA266]/30" />
        <span className="hidden md:block absolute right-1/4 top-10 h-2.5 w-2.5 rounded-full bg-black/10" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        {photo ? (
          <div className="grid items-center gap-12 md:gap-16 md:grid-cols-12">
            {/* Left: Offset Luxury Gold Frame */}
            <FadeUp className="md:col-span-5">
              <div className="relative mx-auto max-w-md">
                {/* Offset gold backing frame */}
                <div
                  className="pointer-events-none absolute -bottom-3 -right-3 inset-0 translate-x-2 translate-y-2 rounded-2xl border border-[#BEA266]/60 bg-[#FBF7EE]"
                  aria-hidden="true"
                />
                {/* Main image card */}
                <div className="relative overflow-hidden rounded-2xl border border-[#BEA266]/45 bg-white p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-100">
                    <img
                      src={photo}
                      alt={who.title || 'Twin A Apparels'}
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                </div>
                {/* Corner signature badge */}
                <div className="absolute -bottom-4 left-6 inline-flex items-center gap-2 rounded-full border border-[#BEA266]/50 bg-[#121212] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFC481] shadow-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#BEA266]" />
                  Coimbatore · India
                </div>
              </div>
            </FadeUp>

            {/* Right: Editorial Content + Highlights */}
            <FadeUp delay={0.1} className="md:col-span-7 space-y-6 pt-2 md:pt-0">
              <div>
                <span className="mb-3 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#7A5F28]">
                  <span className="h-px w-8 bg-[#BEA266]" />
                  {who.eyebrow || DEFAULT_ABOUT.who.eyebrow}
                </span>
                <h2 className="font-playfair text-2xl font-medium leading-snug text-black sm:text-3xl lg:text-[2.35rem]">
                  {who.title || DEFAULT_ABOUT.who.title}
                </h2>
              </div>

              <p className="border-l-2 border-[#BEA266] pl-5 text-base leading-[1.85] text-black/75 md:pl-7 md:text-lg md:leading-[1.85]">
                {who.text || DEFAULT_ABOUT.who.text}
              </p>

              {/* Minimal Luxury Pillars */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { label: 'Craft', value: 'In-House' },
                  { label: 'Supply', value: 'Wholesale & Retail' },
                  { label: 'Standard', value: 'Export Quality' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#BEA266]/35 bg-white/85 px-3.5 py-3 shadow-2xs"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7A5F28]">
                      {item.label}
                    </p>
                    <p className="mt-1 font-playfair text-sm font-medium text-neutral-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </FadeUp>
          </div>
        ) : (
          <div className="grid items-center gap-10 md:gap-16 md:grid-cols-12">
            <FadeUp className="md:col-span-5">
              <span className="mb-3 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#7A5F28]">
                <span className="h-px w-8 bg-[#BEA266]" />
                {who.eyebrow || DEFAULT_ABOUT.who.eyebrow}
              </span>
              <h2 className="font-playfair text-2xl font-medium leading-snug text-black sm:text-3xl lg:text-[2.2rem]">
                {who.title || DEFAULT_ABOUT.who.title}
              </h2>
            </FadeUp>

            <FadeUp delay={0.1} className="md:col-span-7">
              <p className="border-l-2 border-[#BEA266] pl-6 text-base leading-[1.85] text-black/75 md:pl-10 md:text-lg md:leading-[1.85]">
                {who.text || DEFAULT_ABOUT.who.text}
              </p>
            </FadeUp>
          </div>
        )}
      </div>
    </section>
  );
};

/* ────────────────────────────────────────────────────────────────────────────
   3. FABRICS — cream
──────────────────────────────────────────────────────────────────────────── */
const INK = 'rgba(0,0,0,0.35)';
const WEAVES = [
  {
    backgroundImage: `repeating-linear-gradient(0deg, ${INK} 0 1px, transparent 1px 6px), repeating-linear-gradient(90deg, ${INK} 0 1px, transparent 1px 6px)`,
  },
  {
    backgroundImage: `radial-gradient(circle, ${INK} 1px, transparent 1.5px)`,
    backgroundSize: '7px 7px',
  },
  {
    backgroundImage: `radial-gradient(circle at 50% 0%, transparent 4px, ${INK} 4.5px, ${INK} 5.5px, transparent 6px)`,
    backgroundSize: '11px 8px',
  },
  {
    backgroundImage: `repeating-linear-gradient(45deg, ${INK} 0 1px, transparent 1px 5px), repeating-linear-gradient(-45deg, ${INK} 0 1px, transparent 1px 5px)`,
  },
  {
    backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.2) 0 1px, transparent 1px 3px)`,
  },
];

const Fabrics = ({ fabrics = {} }) => {
  const fabricList = fabrics.list?.length ? fabrics.list : DEFAULT_ABOUT.fabrics.list;
  const trackRef = useRef(null);
  const showArrows = fabricList.length > 5;

  const scrollByCards = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' });
  };

  return (
    <section className="bg-[#FBF7EE] px-6 py-16 md:px-12 md:py-24" aria-label="Our fabrics">
      <div className="mx-auto max-w-site">
        <FadeUp className="mx-auto max-w-xl text-center">
          <span className="mb-4 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#7A5F28]">
            <span className="h-px w-8 bg-[#BEA266]" />
            {fabrics.eyebrow || DEFAULT_ABOUT.fabrics.eyebrow}
            <span className="h-px w-8 bg-[#BEA266]" />
          </span>
          <h2 className="font-playfair text-2xl font-medium leading-snug text-black sm:text-3xl lg:text-[2rem]">
            {fabrics.title || DEFAULT_ABOUT.fabrics.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#5A4D38]">
            {fabrics.text || DEFAULT_ABOUT.fabrics.text}
          </p>
        </FadeUp>

        <FadeUp delay={0.1}>
          <div className={`relative mt-14 md:mt-20 ${showArrows ? 'md:px-12' : ''}`}>
            {showArrows && (
              <>
                <button
                  type="button"
                  onClick={() => scrollByCards(-1)}
                  aria-label="Previous fabrics"
                  className="hidden md:grid absolute left-0 top-1/2 -translate-y-1/2 z-20 h-10 w-10 place-items-center rounded-full border border-[#BEA266]/60 bg-white text-neutral-900 shadow-sm hover:bg-[#BEA266] hover:text-black transition-colors cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCards(1)}
                  aria-label="Next fabrics"
                  className="hidden md:grid absolute right-0 top-1/2 -translate-y-1/2 z-20 h-10 w-10 place-items-center rounded-full border border-[#BEA266]/60 bg-white text-neutral-900 shadow-sm hover:bg-[#BEA266] hover:text-black transition-colors cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}

            <ul
              ref={trackRef}
              className={`flex gap-5 md:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-8 ${
                !showArrows ? 'lg:justify-center' : ''
              }`}
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {fabricList.map((name, i) => {
                const customSrc = fabrics.images?.[name] ? getImageUrl(fabrics.images[name]) : null;
                const src = customSrc || FABRIC_IMAGES[name];
                const staggered = i % 2 === 1;
                return (
                  <li
                    key={`${name}-${i}`}
                    className={`group w-[62vw] max-w-[230px] sm:w-[40vw] md:w-[calc((100%-48px)/3)] lg:w-[calc((100%-96px)/5)] lg:max-w-none shrink-0 snap-start ${
                      staggered ? 'lg:translate-y-5' : ''
                    }`}
                  >
                  <div
                    className="relative aspect-[3/4] overflow-hidden border-2 border-dashed border-[#BEA266]/70 bg-white p-1.5 transition-colors duration-300 group-hover:border-[#BEA266]"
                    style={{ borderRadius: '9999px 9999px 1.25rem 1.25rem' }}
                  >
                    <div
                      className="relative h-full w-full overflow-hidden bg-[#F4EEDD]"
                      style={{ borderRadius: '9999px 9999px 0.95rem 0.95rem' }}
                    >
                      {src ? (
                        <img
                          src={src}
                          alt={name}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transition-none"
                          loading="lazy"
                        />
                      ) : (
                        <span className="absolute inset-0" style={WEAVES[i % WEAVES.length]} aria-hidden="true" />
                      )}
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                    </div>
                  </div>

                  <div className="pt-4 text-center">
                    <p className="font-playfair text-lg font-medium leading-tight text-black">{name}</p>
                    <span className="mx-auto mt-2.5 block h-px w-6 border-b border-dashed border-[#BEA266]" aria-hidden="true" />
                  </div>
                </li>
              );
            })}
            </ul>
          </div>
        </FadeUp>
      </div>
    </section>
  );
};

/* ────────────────────────────────────────────────────────────────────────────
   4. MISSION & CORE VALUES
──────────────────────────────────────────────────────────────────────────── */
const Mission = ({ mission = '', missionTitle = '', valuesTitle = '', values = [], images = {} }) => {
  const missionText = mission || DEFAULT_ABOUT.mission;
  const valuesList = values.length ? values : DEFAULT_ABOUT.values;
  const parts = missionText.split('**');

  const mainSrc = images.main ? getImageUrl(images.main) : loopknitImg;
  const accentSrc = images.accent ? getImageUrl(images.accent) : pureCottonImg;

  return (
    <section className="bg-white px-6 py-16 md:px-12 md:py-28" aria-label="Our mission and values">
      <div className="mx-auto max-w-site">
        <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          {/* Image collage */}
          <FadeUp>
            <div className="relative pb-14 pr-0 sm:pb-16 lg:pb-20">
              <div className="aspect-[4/3] w-[92%] overflow-hidden rounded-3xl bg-[#F4EEDD] shadow-[0_20px_50px_rgba(0,0,0,0.12)] lg:w-[88%]">
                <img
                  src={mainSrc}
                  alt="Twin A Apparels craftsmanship"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="absolute bottom-0 right-0 w-[42%] max-w-[18rem] rounded-[1.75rem] bg-white p-2.5 shadow-[0_18px_45px_rgba(0,0,0,0.18)] sm:p-3">
                <div className="aspect-square overflow-hidden rounded-[1.25rem] bg-[#F4EEDD]">
                  <img
                    src={accentSrc}
                    alt="Fabric detail"
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </FadeUp>

          {/* Mission words */}
          <FadeUp delay={0.1}>
            <h2 className="font-playfair text-2xl font-medium text-black sm:text-3xl">
              {missionTitle || DEFAULT_ABOUT.missionTitle}
            </h2>

            <p className="font-playfair mt-6 text-2xl font-normal leading-[1.4] text-black/85 sm:text-3xl lg:text-[2.1rem]">
              {parts.map((part, i) =>
                i % 2 === 1 ? (
                  <span key={i} className="italic font-medium text-[#7A5F28]">
                    {part}
                  </span>
                ) : (
                  <span key={i}>{part}</span>
                )
              )}
            </p>

            <div className="my-9 h-px w-full bg-gradient-to-r from-[#BEA266] to-transparent" />

            <p className="text-sm font-semibold text-black/60">
              {valuesTitle || DEFAULT_ABOUT.valuesTitle}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {valuesList.map((val) => (
                <li
                  key={val}
                  className="rounded-full border border-[#BEA266]/60 bg-[#FBF7EE] px-5 py-2 text-sm font-medium text-black transition-colors hover:border-[#BEA266] hover:bg-[#BEA266]"
                >
                  {val}
                </li>
              ))}
            </ul>
          </FadeUp>
        </div>
      </div>
    </section>
  );
};

/* ────────────────────────────────────────────────────────────────────────────
   5. CONTACT CTA BANNER — Clean, prominent responsive call to action
   Left: Eyebrow, Heading & Narrative
   Right (In place of former address): Prominent Contact Us Action button
──────────────────────────────────────────────────────────────────────────── */
const Contact = ({ contact = {} }) => {
  const title = contact.title || DEFAULT_ABOUT.contact.title;
  const text = contact.text || DEFAULT_ABOUT.contact.text;
  const button = contact.button || DEFAULT_ABOUT.contact.button;
  const to = contact.to || DEFAULT_ABOUT.contact.to;
  const contactEyebrow = contact.eyebrow || DEFAULT_ABOUT.contact.eyebrow;

  return (
    <section className="bg-[#FBF7EE] px-6 py-16 md:px-12 md:py-24" aria-label="Contact">
      <div className="mx-auto max-w-site">
        <FadeUp>
          <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-[#0E0C09] px-7 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20 text-[#FBF7EE] shadow-[0_24px_60px_rgba(0,0,0,0.18)] border border-[#BEA266]/35">
            {/* Ambient luxury lighting */}
            <span
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#BEA266]/15 blur-3xl"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#BEA266]/10 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-8 md:gap-12 lg:gap-16">
              {/* Left Column: Heading & Narrative */}
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DFC481]">
                  <span className="h-px w-6 bg-[#BEA266]" />
                  {contactEyebrow}
                </span>

                <h2 className="font-playfair mt-4 text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.15] text-[#FBF7EE]">
                  {title}
                </h2>

                <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#FBF7EE]/70">
                  {text}
                </p>
              </div>

              {/* Right Column (In place of address): Prominent Contact Action Button */}
              <div className="shrink-0 flex items-center md:justify-end">
                <Link
                  to={to}
                  className="group w-full sm:w-auto inline-flex items-center justify-between sm:justify-start gap-5 rounded-full bg-[#BEA266] pl-7 pr-2.5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-black transition-all duration-300 hover:bg-[#DFC481] hover:shadow-[0_12px_30px_rgba(190,162,102,0.35)] hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC481]"
                >
                  <span>{button}</span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-[#DFC481] transition-transform duration-300 group-hover:translate-x-1">
                    <ArrowUpRight size={18} />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  );
};

const AboutPage = () => {
  const reduce = useReducedMotion();
  const [about, setAbout] = useState(DEFAULT_ABOUT);

  useEffect(() => {
    document.title = 'About — Twin A Apparels';
    window.scrollTo(0, 0);

    // Fetch dynamic site settings from backend
    api.get('/site-settings/about')
      .then(res => {
        if (res.data?.success && res.data?.data) {
          const d = res.data.data;
          setAbout(prev => ({
            ...prev,
            ...d,
            hero: { ...prev.hero, ...(d.hero || {}) },
            who: { ...prev.who, ...(d.who || {}) },
            fabrics: { ...prev.fabrics, ...(d.fabrics || {}) },
            mission: d.mission || prev.mission,
            missionTitle: d.missionTitle || prev.missionTitle,
            valuesTitle: d.valuesTitle || prev.valuesTitle,
            values: d.values?.length ? d.values : prev.values,
            missionImages: { ...prev.missionImages, ...(d.missionImages || {}) },
            contact: { ...prev.contact, ...(d.contact || {}) },
            office: { ...prev.office, ...(d.office || {}) },
          }));
        }
      })
      .catch(err => {
        console.warn('Failed to fetch site settings for About page:', err.message);
      });
  }, []);

  return (
    <main id="main-content" className="min-h-screen overflow-x-hidden bg-[#FBF7EE] font-inter text-black">
      {/* 1. Hero */}
      <section className="bg-black text-[#FBF7EE]" aria-label="About Twin A Apparels">
        <div className="mx-auto max-w-site px-6 md:px-12 pt-14 sm:pt-16 md:pt-24 pb-16 sm:pb-20 md:pb-28 text-center">
          <EyebrowReveal className="mb-6 block font-inter text-[11px] font-semibold uppercase tracking-[0.28em] text-[#DFC481]">
            {about.hero.eyebrow}
          </EyebrowReveal>
          <StaggeredText
            as="h1"
            text={about.hero.title}
            segmentBy="words"
            startDelay={0.1}
            className="font-playfair mx-auto max-w-4xl text-[2rem] sm:text-5xl lg:text-7xl font-medium leading-[1.12] sm:leading-[1.08] text-[#FBF7EE]"
          />
          <StaggeredText
            as="p"
            text={about.hero.text}
            segmentBy="words"
            blur={false}
            duration={0.4}
            startDelay={0.25}
            className="mx-auto mt-7 max-w-2xl text-[15px] md:text-base leading-relaxed text-[#FBF7EE]/70"
          />
          <HangTags tags={about.hero.tags} reduce={reduce} />
        </div>
      </section>

      {/* 2. Who We Are */}
      <Who who={about.who} />

      {/* 3. Fabrics */}
      <Fabrics fabrics={about.fabrics} />

      {/* 4. Mission & Values */}
      <Mission
        mission={about.mission}
        missionTitle={about.missionTitle}
        valuesTitle={about.valuesTitle}
        values={about.values}
        images={about.missionImages}
      />

      {/* 5. Contact CTA */}
      <Contact contact={about.contact} />

      <Footer />
    </main>
  );
};

export default AboutPage;
