"use client";

import React from "react";
import Image from "next/image";
import { BRAND, SPICE_BY_ID, SPICE_CATEGORIES, spiceImg } from "@/data/spices";
import styles from "./ShopProductsBanner.module.css";
import { smoothScrollTo } from "./heroMotion";

interface BannerProduct {
  id: string;
  name: string;
  category: string;
  packImg: string;
  leftPercent: number; // percentage X position from left
  bottomPercent: number; // percentage Y position from bottom
  heightPercent: number; // percentage of banner frame height
  zIndex: number;
  floatClass: string;
  animationDelay: string;
}

// Name, collection and refill-pouch image for a spice, by catalogue id.
const bannerSpice = (id: string) => {
  const spice = SPICE_BY_ID[id];
  return { id, name: `${BRAND.name} ${spice.name}`, category: SPICE_CATEGORIES[spice.category].navName, packImg: spiceImg.pouch(id, "200g") };
};

const BANNER_PRODUCTS: BannerProduct[] = [
  {
    ...bannerSpice("m05"),
    leftPercent: 16.5,
    bottomPercent: 24.5,
    heightPercent: 32.5,
    zIndex: 14,
    floatClass: styles.float1,
    animationDelay: "0.6s",
  },
  {
    ...bannerSpice("m02"),
    leftPercent: 27.0,
    bottomPercent: 31.0,
    heightPercent: 38.0,
    zIndex: 12,
    floatClass: styles.float2,
    animationDelay: "1.4s",
  },
  {
    ...bannerSpice("m09"),
    leftPercent: 36.5,
    bottomPercent: 19.0,
    heightPercent: 40.0,
    zIndex: 22,
    floatClass: styles.float3,
    animationDelay: "0.8s",
  },
  {
    ...bannerSpice("m01"),
    leftPercent: 50.0,
    bottomPercent: 32.0,
    heightPercent: 46.5,
    zIndex: 16,
    floatClass: styles.float4,
    animationDelay: "0s",
  },
  {
    ...bannerSpice("m03"),
    leftPercent: 61.5,
    bottomPercent: 30.0,
    heightPercent: 38.5,
    zIndex: 13,
    floatClass: styles.float1,
    animationDelay: "1.8s",
  },
  {
    ...bannerSpice("w06"),
    leftPercent: 71.0,
    bottomPercent: 19.0,
    heightPercent: 38.5,
    zIndex: 22,
    floatClass: styles.float2,
    animationDelay: "1.0s",
  },
  {
    ...bannerSpice("m06"),
    leftPercent: 80.0,
    bottomPercent: 31.0,
    heightPercent: 34.5,
    zIndex: 12,
    floatClass: styles.float3,
    animationDelay: "1.6s",
  },
  {
    ...bannerSpice("w01"),
    leftPercent: 88.5,
    bottomPercent: 24.5,
    heightPercent: 34.0,
    zIndex: 14,
    floatClass: styles.float4,
    animationDelay: "0.4s",
  },
];

export default function ShopProductsBanner() {
  const scrollToProduct = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      smoothScrollTo(el, { offset: -Math.round(window.innerHeight * 0.22) });
    }
  };

  return (
    <section
      id="shop-hero-banner"
      className={`${styles.bannerOuter} pt-20 sm:pt-24 lg:pt-28`}
      aria-label="Monarch Flavor spices, The Regal Taste of Bharat"
    >
      <h1 className="sr-only">
        Monarch Flavor spices — The Regal Taste of Bharat
      </h1>

      <div className={styles.stageFrame}>
        {/* Spice stage background */}
        <Image
          src={spiceImg.plate("pack")}
          alt="Monarch Flavor glass jars of turmeric, red chilli, coriander, cumin and black pepper"
          fill
          priority
          sizes="(max-width: 1440px) 100vw, 1440px"
          className={styles.stageBackground}
        />

        {/* 8 refill pouches with floating motion and contact shadows */}
        {BANNER_PRODUCTS.map((product) => (
          <div
            key={product.id}
            onClick={() => scrollToProduct(product.id)}
            style={{
              left: `${product.leftPercent}%`,
              bottom: `${product.bottomPercent}%`,
              height: `${product.heightPercent}%`,
              zIndex: product.zIndex,
              animationDelay: product.animationDelay,
            }}
            className={`${styles.productWrapper} ${product.floatClass}`}
            title={`Click to view ${product.name} specifications`}
          >
            {/* Tooltip badge on hover */}
            <div className={styles.tooltipBadge}>
              <span>{product.name} ↓</span>
            </div>

            {/* Contact drop shadow */}
            <div className={styles.productShadow} />

            {/* High-res product pack cutout */}
            <div className={styles.productImgContainer}>
              <Image
                src={product.packImg}
                alt={product.name}
                width={240}
                height={320}
                unoptimized={Boolean(product.packImg?.startsWith("data:"))}
                className={styles.productImg}
                priority
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
