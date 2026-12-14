// Copyright (c) 2025 The Bitcoin developers
// Distributed under the MIT software license, see the accompanying
// file COPYING or http://www.opensource.org/licenses/mit-license.php.

import Hero from "./components/Home/Hero";
import TrustedBy from "./components/Home/TrustedBy";
import WhatWeDo from "./components/Home/WhatWeDo";
import DigitalPaymentLandscape from "./components/Home/DigitalPaymentLandscape";
import PoweringPayments from "./components/Home/PoweringPayments";
import BentoGrid from "./components/Home/BentoGrid";
import AvalancheEnhanced from "./components/Home/AvalancheEnhanced";
import Developers from "./components/Home/Developers";
import CardCarousel from "./components/Home/CardCarousel";
import Quotes from "./components/Home/Quotes";
import FeaturedArticles from "./components/Home/FeaturedArticles";
import GettingStarted from "./components/Home/GettingStarted";
import FAQ from "./components/Home/FAQ";
import TeamList from "./components/Home/TeamList";
import HeroRails from "./components/Home/HeroRails";
import MergeFork from "./components/Home/MergeFork";
import HorizontalDivider from "./components/Atoms/HorizontalDivider";
import SectionDivider from "./components/Atoms/SectionDivider";
import { faqs } from "./data/faqs";

export default function Home() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)"),
      },
    })),
  };

  return (
    <main>
      <div className="relative">
        <Hero />
        <TrustedBy />
        <WhatWeDo />
        <HeroRails />
      </div>
      <SectionDivider
        offset={11}
        length={80}
        // Centre of the gap between the two "What we do" cards: the cards fill
        // the right half of the 1200px container (px-4 padding)
        left="calc(16px + (100% - 32px) * 0.75)"
      />
      <DigitalPaymentLandscape />
      <PoweringPayments />
      <BentoGrid />
      <SectionDivider offset={-80} length={100} />
      <AvalancheEnhanced />
      <div className="bg-[linear-gradient(-135deg,_#1F1428,_#090916,_#0F1528,_#090916)] pb-30">
        <div className="relative">
          <Developers />
          <CardCarousel />
          <MergeFork />
        </div>
        <SectionDivider offset={60} length={70} />
        <Quotes />
        <TeamList />
      </div>
      <HorizontalDivider offset={-60} margin="-8%" />
      <GettingStarted />
      <SectionDivider offset={40} length={44} margin="-70%" />
      <FeaturedArticles />
      <SectionDivider offset={-40} length={44} />
      <FAQ />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      ></script>
    </main>
  );
}
