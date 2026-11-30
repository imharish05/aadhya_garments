import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { StaggeredText } from "./animations";
import SectionHeading from "./SectionHeading";

const Arrow = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-[12px] w-[12px]"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

const Chevron = ({ flip = false }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={flip ? { transform: "scaleX(-1)" } : undefined}
  >
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export default function CategoryGridExpand({ categories = [], allHref = "/products" }) {
  const trackRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const scrollByCards = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const showArrows = categories.length > 3;

  const arrowBtn =
    "hidden md:grid absolute top-1/2 -translate-y-1/2 z-20 h-9 w-9 place-items-center rounded-full border border-neutral-300 bg-white text-neutral-900 shadow-sm hover:bg-brand-gold hover:text-black hover:border-brand-gold transition-colors active:scale-95";

  return (
    <div className="relative bg-white">
      <div className="mx-auto flex max-w-5xl flex-col px-4 py-10 md:px-5 md:py-12">
        {/* Header: centered with luxury line decoration */}
        <div className="mb-6 text-center">
          <SectionHeading
            eyebrow="Curated"
            title="Shop by category"
            align="center"
          />
          <StaggeredText
            as="p"
            text="Six collections, each curated by our stylists."
            segmentBy="words"
            blur={false}
            duration={0.4}
            startDelay={0.25}
            className="mx-auto mt-3 hidden max-w-md text-sm sm:text-base text-neutral-600 sm:block font-montserrat"
          />
        </div>

        <div className={`relative ${showArrows ? "md:px-12" : ""}`}>
          {showArrows && (
            <>
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                aria-label="Previous categories"
                className={`${arrowBtn} left-0`}
              >
                <Chevron flip />
              </button>
              <button
                type="button"
                onClick={() => scrollByCards(1)}
                aria-label="Next categories"
                className={`${arrowBtn} right-0`}
              >
                <Chevron />
              </button>
            </>
          )}

          <div
            ref={trackRef}
            className={`relative flex gap-2.5 sm:gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth px-1 -mx-1 py-1 ${categories.length <= 3 ? "md:justify-center" : ""}`}
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {categories.map((cat, idx) => {
              const centerOffset = idx - Math.min(categories.length - 1, 2) / 2;
              const initialRotate = Math.max(-6, Math.min(6, centerOffset * 3.5));
              const initialX = -centerOffset * 28;
              return (
                <motion.div
                  key={cat.id}
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: 36, x: initialX, rotate: initialRotate, scale: 0.9 }
                  }
                  whileInView={{ opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.75,
                    delay: reduceMotion ? 0 : Math.min(idx, 5) * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="w-[36vw] min-w-[125px] max-w-[155px] sm:w-[32vw] md:w-[calc((100%-24px)/3)] md:max-w-none shrink-0 snap-start"
                >
                  <Link
                    to={cat.href}
                    aria-label={cat.name}
                    className="group relative isolate block aspect-[4/5] sm:aspect-[5/6] w-full overflow-hidden rounded-[14px] sm:rounded-[18px] bg-transparent text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-neutral-900"
                  >
                    <div className="absolute inset-0 -z-20">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        onError={(e) => {
                          if (cat.fallbackImage && e.currentTarget.src !== cat.fallbackImage) {
                            e.currentTarget.src = cat.fallbackImage;
                          }
                        }}
                        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                      />
                    </div>
                    <div
                      className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/95 py-1 pl-2.5 pr-1 sm:py-[5px] sm:pl-3 sm:pr-[5px] text-[11px] sm:text-[13px] font-medium text-neutral-900 shadow-sm max-w-[calc(100%-16px)]"
                    >
                      <span className="truncate max-w-[80px] sm:max-w-none">
                        {cat.name}
                      </span>
                      <span className="grid h-5 w-5 sm:h-6 sm:w-6 shrink-0 place-items-center rounded-full bg-neutral-900 text-white transition-all duration-300 group-hover:bg-brand-gold group-hover:text-black group-hover:rotate-45">
                        <Arrow />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}