// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import ContentContainer from "../Atoms/ContentContainer";
import Image from "next/image";
import Electron from "../Atoms/Electron";
import { cn } from "../../utils/cn";
import { motion, AnimatePresence } from "framer-motion";

const eCashFeatures = [
  {
    name: "Avalanche",
    text: "Avalanche is a breakthrough consensus algorithm integrated with eCash's Proof-of-Work, enabling instant transaction finality, greater flexibility, and unmatched security.",
  },
  {
    name: "Staking",
    text: "Staking rewards incentivize running eCash Avalanche nodes to improve the security and performance of the network. Anyone can now earn while holding their XEC.",
  },
  {
    name: "Subnets",
    text: "Subnets enable customized networks such as EVM or Zero-Knowledge privacy. Build faster with permissionless subnets powered by eCash Avalanche technology.",
  },
  {
    name: "Chronik",
    text: "Chronik is a high-speed, reliable indexer built into the node, giving developers easy, scalable access to all native eCash network features.",
  },
  {
    name: "Tokens",
    text: "eCash supports tokens that anyone can create in a few clicks. Instantly mint tokens or NFT collections and trade them within your wallet's integrated DEX.",
  },
  {
    name: "CashFusion",
    text: "Privacy is fundamental to sound money. CashFusion offers anonymity comparable to the top privacy coins while maintaining an auditable supply cap.",
  },
];

// eCash icon outline (public/logos/ecash-icon-white.svg, 226x253 viewBox)
const LOGO_FILL =
  "M58.13,86.51c15.69-9.09,31.51-18.18,47.2-27.26a14.92,14.92,0,0,1,15.24,0l23.3,13.33a2.06,2.06,0,0,1,0,3.52l-57,32.83A4.68,4.68,0,0,0,84.51,113v27.55a4.45,4.45,0,0,0,2.35,4l23.89,13.78a4.23,4.23,0,0,0,4.54,0l98.5-56.73c16.71-9.67,16.71-37.52,0-47.19l-88.53-51a23.7,23.7,0,0,0-24.48,0l-88.52,51A24.19,24.19,0,0,0,0,75.66c0,34.15.14,68.16,0,102.16a24.19,24.19,0,0,0,12.31,21.25l88.52,51.15a24.35,24.35,0,0,0,24.48,0l88.53-51.15A23.88,23.88,0,0,0,226,177.82V133.41l-105.38,61a14.92,14.92,0,0,1-15.24,0l-47-27.26a14.89,14.89,0,0,1-7.62-13.19V99.55a15,15,0,0,1,7.47-13Z";

export default function PoweringPayments() {
  const [lit, setLit] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  // The fork electrons only run right after the bottom vertical run finishes,
  // and stop as soon as that run is no longer active (scrolled away)
  const [forkPlay, setForkPlay] = useState(false);
  // Electrons wait until the graphic has finished fading in and is in place
  const [revealed, setRevealed] = useState(false);
  const topScrollY = useRef(0);
  const bottomActive = useRef(false);
  // The logo switches off when scrolling back up past the top rail, not when
  // scrolling down past it (the bottom rail handles that case)
  const handleTopActive = useCallback((active: boolean) => {
    if (active) topScrollY.current = window.scrollY;
    else if (window.scrollY < topScrollY.current) setLit(false);
  }, []);
  // A fast scroll can finish the top run after the electron has moved on
  const handleTopComplete = useCallback(() => {
    if (!bottomActive.current) setLit(true);
  }, []);
  const handleBottomActive = useCallback((active: boolean) => {
    bottomActive.current = active;
    if (!active) setForkPlay(false);
    // The electron has moved on below the logo, so the logo goes dark
    else setLit(false);
  }, []);

  type FeatureCardProps = {
    name: string;
    index: number;
    text: string;
    onHover: (index: number | null) => void;
  };

  const FeatureCard = ({ name, index, text, onHover }: FeatureCardProps) => {
    const isHovered = hoveredIndex === index;

    return (
      <div
        onMouseEnter={() => onHover(index)}
        onMouseLeave={() => onHover(null)}
        className="custom-box relative flex h-[160px] w-full max-w-[270px] cursor-pointer items-center rounded-xl bg-gradient-to-br from-[#0E0E21] to-[#19193B] p-8"
      >
        {/* Connection lines */}
        {isHovered && index === 2 && (
          <div className="absolute left-[270px] z-0 h-[3px] w-2/3 bg-[#a77ba8]" />
        )}
        {isHovered && index === 5 && (
          <div className="absolute right-[270px] z-0 h-[3px] w-2/3 bg-[#a77ba8]" />
        )}

        <div className="flex flex-col items-start">
          <span className="text-secondaryText text-sm">0{index}</span>
          <h4 className="text-lg leading-snug font-bold">{name}</h4>
        </div>

        <div className="absolute right-0 bottom-0 h-full w-[60%]">
          <Image
            src={`/${name.toLowerCase()}.png`}
            alt={name}
            fill
            className="object-contain object-bottom"
            sizes="60vw"
          />
        </div>

        <motion.div
          className="absolute inset-0 flex items-center rounded-xl bg-gradient-to-br from-[#130D3F] to-[#7316d1] p-4 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {text}
        </motion.div>
      </div>
    );
  };

  // Memoized scroll handler to prevent unnecessary re-renders
  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const child = el.children[0] as HTMLElement;
    const cardWidth = child.offsetWidth + 16; // gap-4 = 1rem = 16px
    const index = Math.round(el.scrollLeft / cardWidth);
    setActiveIndex(index);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const scrollToIndex = useCallback((index: number) => {
    const el = containerRef.current;
    if (!el) return;

    const child = el.children[index] as HTMLElement;
    if (child) {
      child.scrollIntoView({
        behavior: "smooth",
        inline: "start",
        block: "nearest",
      });
    }
  }, []);

  return (
    <ContentContainer className="mb-30 max-w-[1400px]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        viewport={{ once: true, amount: 0.75 }}
        onAnimationComplete={() => setRevealed(true)}
        className="flex flex-col items-center justify-center lg:flex-row"
      >
        <div className="hidden grow basis-0 flex-col items-end justify-center gap-2 self-stretch lg:flex [&>*:nth-child(2)]:self-start">
          {eCashFeatures.slice(0, 3).map((feature, index) => (
            <FeatureCard
              key={index}
              index={index + 1}
              name={feature.name}
              text={feature.text}
              onHover={setHoveredIndex}
            />
          ))}
        </div>

        <div className="relative z-10 aspect-[550/721] w-full lg:h-[721px] lg:w-[550px] lg:shrink-0">
          <Image
            src="/powering-payments-bg.jpg"
            alt="Powering Internet-Scale Payments"
            fill
            className="object-contain"
            sizes="(max-width: 1024px) 100vw, 550px"
          />
          {/* Neon-style flicker of the logo fill, then a faint steady glow */}
          <motion.svg
            aria-hidden
            viewBox="0 0 1233 1617"
            className="pointer-events-none absolute inset-0 h-full w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: lit ? [0, 1, 0, 1, 0.45] : 0 }}
            transition={{
              duration: 0.7,
              times: [0, 0.15, 0.35, 0.55, 1],
              ease: "linear",
            }}
          >
            <defs>
              <filter
                id="logo-glow"
                x="-20%"
                y="-20%"
                width="140%"
                height="140%"
              >
                <feGaussianBlur stdDeviation="14" />
              </filter>
            </defs>
            <g transform="translate(268 415) scale(3.08)" fill="#bfdcff">
              <path d={LOGO_FILL} fillRule="evenodd" fillOpacity="0.12" />
              <path
                d={LOGO_FILL}
                fillRule="evenodd"
                fillOpacity="0.35"
                filter="url(#logo-glow)"
              />
            </g>
          </motion.svg>

          {/* Electron running down the rails above and below the hexagon */}
          <Electron
            from={3}
            to={25}
            duration={0.2}
            ready={revealed}
            onComplete={handleTopComplete}
            onActiveChange={handleTopActive}
            style={{ left: "50%", marginLeft: -1.5 }}
          />
          <Electron
            from={74}
            to={100}
            duration={0.2}
            ready={revealed}
            onComplete={() => setForkPlay(true)}
            onActiveChange={handleBottomActive}
            style={{ left: "50%", marginLeft: -1.5 }}
          />

          {/* Overlay image with smooth transitions */}

          {hoveredIndex !== null && (
            <div key={`overlay-${hoveredIndex}`} className="absolute inset-0">
              <Image
                src={`/overlay-${hoveredIndex}.png`}
                alt="Powering Internet-Scale Payments"
                fill
                className="hidden object-contain lg:inline-block"
                sizes="(max-width: 1024px) 0vw, 550px"
              />
            </div>
          )}

          <div className="absolute inset-0 flex items-center justify-center">
            <div>
              <h2 className="max-w-[330px] text-center">
                Powering{" "}
                <span className="pink-gradient-text">Internet-Scale</span>{" "}
                Payments
              </h2>
            </div>
          </div>
        </div>

        <div className="hidden grow basis-0 flex-col items-start justify-center gap-2 self-stretch lg:flex [&>*:nth-child(2)]:self-end">
          {eCashFeatures.slice(3, 6).map((feature, index) => (
            <FeatureCard
              key={index}
              index={index + 4}
              name={feature.name}
              text={feature.text}
              onHover={setHoveredIndex}
            />
          ))}
        </div>
      </motion.div>

      <div className="bg-background relative z-20 m-auto mt-[-50px] h-[20px] w-full max-w-[750px] rounded border border-b-0 border-x-[#211a36] border-t-[#211a36] lg:mt-0">
        {/* The rail forks here: one electron goes each way along the bar */}
        <Electron
          play={forkPlay}
          axis="x"
          from={50}
          to={0}
          duration={0.4}
          style={{ top: -2.5, marginLeft: -1.5 }}
        />
        <Electron
          play={forkPlay}
          axis="x"
          from={50}
          to={100}
          duration={0.4}
          style={{ top: -2.5, marginLeft: -1.5 }}
        />
      </div>

      <div className="bg-background relative z-20 flex w-full items-center justify-between gap-4 px-2 lg:hidden">
        {eCashFeatures.map((feature, index) => (
          <div
            key={index}
            className="flex w-1/6 cursor-pointer flex-col items-center justify-center text-center"
            onClick={() => {
              setActiveIndex(index);
              scrollToIndex(index);
            }}
          >
            <div className="relative aspect-square w-full max-w-[50px]">
              <Image
                src={`/${feature.name.toLowerCase()}-m.png`}
                alt={feature.name}
                fill
                className="object-contain"
                sizes="50px"
              />
            </div>
            <span
              className={cn(
                "text-sm transition-opacity duration-200",
                activeIndex === index ? "opacity-100" : "opacity-40",
              )}
            >
              0{index + 1}
            </span>

            <div className="relative mt-2 aspect-square w-[15px]">
              <AnimatePresence>
                {activeIndex === index && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src="/arrow-up.png"
                      alt="arrow"
                      fill
                      className="object-contain"
                      sizes="15px"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>

      <div
        className="scrollx-container m-auto mt-3 flex w-[95%] snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 lg:hidden"
        ref={containerRef}
      >
        {eCashFeatures.map((feature, index) => (
          <div
            key={index}
            className={cn(
              "w-[85%] shrink-0 snap-start transition-all duration-300 ease-out",
              activeIndex === index ? "opacity-100" : "opacity-40",
            )}
          >
            <h4 className="text-lg font-bold">{feature.name}</h4>
            <p>{feature.text}</p>
          </div>
        ))}
      </div>
    </ContentContainer>
  );
}
