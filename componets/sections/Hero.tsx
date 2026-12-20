import Image from "next/image";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import styles from "@/app/home.module.css";

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.heroImage}>
        <Image src="/image/5.png" alt="" fill preload sizes="(max-width: 700px) 160vh, 100vw" />
      </div>
      <div className={`${styles.shell} ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          <h1 id="home-title" className="sr-only">مساكن الرفاهية للتطوير العقاري</h1>
          <Link href="#home-projects" className={styles.heroButton}>
            استكشف مشاريعنا <ArrowDown size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
