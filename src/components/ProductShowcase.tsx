import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import productImage from '../assets/shampoo-ph-balance.png.jpeg';

// Register ScrollTrigger plugin with GSAP
gsap.registerPlugin(ScrollTrigger);

const ProductShowcase = () => {
  // Refs for animation targets
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const benefitsRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Initial states for scroll animations
      gsap.set(imageRef.current, { opacity: 0, y: 50 });
      gsap.set([titleRef.current, subtitleRef.current], { opacity: 0, y: 30 });
      gsap.set('.benefit-item', { opacity: 0, x: -20 });

      // ScrollTrigger animation for product image - fade in and move up
      gsap.to(imageRef.current, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      });

      // ScrollTrigger animation for title and subtitle with stagger
      gsap.to([titleRef.current, subtitleRef.current], {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      });

      // ScrollTrigger animation for benefits list with stagger
      gsap.to('.benefit-item', {
        opacity: 1,
        x: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: benefitsRef.current,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      });

      // Infinite floating animation for product image - subtle and smooth
      gsap.to(imageRef.current, {
        y: '-=10',
        duration: 2.5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    }, sectionRef);

    // Cleanup GSAP context on unmount
    return () => ctx.revert();
  }, []);

  // Hover animation handlers for product image
  const handleImageMouseEnter = () => {
    gsap.to(imageRef.current, {
      scale: 1.05,
      boxShadow: '0 20px 60px rgba(34, 197, 94, 0.4)',
      duration: 0.4,
      ease: 'power2.out',
    });
  };

  const handleImageMouseLeave = () => {
    gsap.to(imageRef.current, {
      scale: 1,
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
      duration: 0.4,
      ease: 'power2.out',
    });
  };

  // Hover animation handlers for benefit items
  const handleBenefitMouseEnter = (e: React.MouseEvent<HTMLLIElement>) => {
    gsap.to(e.currentTarget, {
      x: 8,
      duration: 0.3,
      ease: 'power2.out',
    });
  };

  const handleBenefitMouseLeave = (e: React.MouseEvent<HTMLLIElement>) => {
    gsap.to(e.currentTarget, {
      x: 0,
      duration: 0.3,
      ease: 'power2.out',
    });
  };

  // Benefits data
  const benefits = [
    'Touchless foam cleaning',
    'pH 6–9, aman untuk cat kendaraan',
    '1 botol 5L untuk ±50 motor & 25 mobil',
  ];

  return (
    <section
      ref={sectionRef}
      className="bg-gradient-to-br from-gray-50 to-gray-100 py-16 md:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column - Product Image */}
          <div className="flex justify-center lg:justify-start order-1">
            <div
              ref={imageRef}
              onMouseEnter={handleImageMouseEnter}
              onMouseLeave={handleImageMouseLeave}
              className="relative cursor-pointer rounded-2xl bg-white p-6 md:p-8 shadow-lg transition-transform will-change-transform"
              style={{ boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)' }}
            >
              {/* Decorative background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl opacity-50" />
              
              <img
                src={productImage}
                alt="Shampoo Touchless pH Balance - 5 Litre Professional Daily Use"
                className="relative z-10 w-full max-w-xs md:max-w-sm lg:max-w-md h-auto object-contain"
              />
              
              {/* Subtle accent decoration */}
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-green-500/10 rounded-full blur-2xl" />
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl" />
            </div>
          </div>

          {/* Right Column - Text Content */}
          <div className="order-2 text-center lg:text-left">
            {/* Title */}
            <h2
              ref={titleRef}
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 leading-tight"
            >
              Shampoo Touchless{' '}
              <span className="text-green-600">pH Balance</span>
            </h2>

            {/* Subtitle */}
            <p
              ref={subtitleRef}
              className="text-lg md:text-xl text-gray-600 mb-8 font-medium"
            >
              5 Litre – Professional Daily Use
            </p>

            {/* Benefits List */}
            <ul ref={benefitsRef} className="space-y-4">
              {benefits.map((benefit, index) => (
                <li
                  key={index}
                  onMouseEnter={handleBenefitMouseEnter}
                  onMouseLeave={handleBenefitMouseLeave}
                  className="benefit-item flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100 cursor-pointer transition-colors hover:border-green-200 hover:bg-green-50/30"
                >
                  {/* Checkmark icon */}
                  <span className="flex-shrink-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center shadow-md shadow-green-500/30">
                    <svg
                      className="w-5 h-5 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </span>
                  
                  <span className="text-gray-700 font-medium text-base md:text-lg">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>

            {/* CTA Button */}
            <div className="mt-10">
              <button className="inline-flex items-center gap-2 px-8 py-4 bg-green-600 text-white font-semibold rounded-xl shadow-lg shadow-green-600/30 hover:bg-green-700 hover:shadow-green-700/40 transition-all duration-300 transform hover:scale-105">
                <span>Pesan Sekarang</span>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;
