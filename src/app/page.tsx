"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import sahelyLogo from "@/public/logos/sahelyLogo.png";
import styles from "./SplashScreen.module.css";

export default function SplashPage() {
  const router = useRouter();
  const splashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      splashRef.current?.classList.add(styles.fadeOut);
    }, 1800);
    const navigateTimer = setTimeout(() => {
      router.push("/login");
    }, 2000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(navigateTimer);
    };
  }, [router]);

  return (
    <div ref={splashRef} className={styles.splash}>

      <div className={`${styles.item} ${styles.delay1}`}>
        <Image src={sahelyLogo} width={150} height={150} alt="Sahely logo" />
      </div>

      <div className={`${styles.item} ${styles.delay2}`}>
        <h1 className={styles.brandName}>SAHELY</h1>
                <div className={styles.dividerSmall} />
        <p className={styles.brandSub}>LUXURY NORTH COAST</p>
      </div>


<div className={styles.bottom}>
  <div className={`${styles.item} ${styles.delay4}`}>
    <p className={styles.arabicTagline}>
      تجربة الرفاهية في الساحل الشمالي
    </p>
  </div>
                <div className={styles.dividerLarge} />

  <div className={`${styles.item} ${styles.delay5}`}>
    <p className={styles.est}>EST. 2026</p>
  </div>
</div>

    </div>
  );
}