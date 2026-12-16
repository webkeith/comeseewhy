"use client";

import { Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { primaryNav, site, startHere } from "@/content/site";
import { SmartLink } from "./SmartLink";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let lastWidth = 0;
    let frame = 0;

    const sync = () => {
      const width = header.clientWidth;
      const collapsed = !header.classList.contains(styles.isWide);
      if (collapsed && width <= lastWidth) return;
      lastWidth = width;

      const wasOpen = menu.matches(":popover-open");
      header.classList.add(styles.isMeasuring, styles.isWide);
      menu.removeAttribute("popover");
      const fits = inner.scrollWidth <= inner.clientWidth;

      if (!fits) {
        header.classList.remove(styles.isWide);
        menu.setAttribute("popover", "auto");
        if (wasOpen) menu.showPopover();
      }

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => header.classList.remove(styles.isMeasuring));
    };

    const observer = new ResizeObserver(sync);
    observer.observe(header);
    observer.observe(menu);
    sync();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const closeMenu = () => {
    const menu = menuRef.current;
    if (menu?.matches(":popover-open")) menu.hidePopover();
  };

  return (
    <header ref={headerRef} className={styles.header}>
      <div className={styles.shell}>
        <div ref={innerRef} className={`container ${styles.inner}`}>
          <Link href="/" className={styles.brand} aria-current="page">
            <Image src={site.logo.light.src} alt="" width={44} height={44} priority className={styles.logo} />
            <span className={styles.wordmark}>Come See Why</span>
            <span className="visually-hidden">, home</span>
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            <button type="button" className={styles.menuButton} popoverTarget="site-menu" aria-controls="site-menu">
              <Menu size={20} strokeWidth={1.8} aria-hidden="true" focusable="false" />
              <span>Menu</span>
            </button>
            <ul ref={menuRef} id="site-menu" className={styles.menu} popover="auto">
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <SmartLink href={item.href} className={styles.navLink} onClick={closeMenu}>
                    {item.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>

          <SmartLink href={startHere.href} className={styles.start}>
            {startHere.label}
          </SmartLink>
        </div>
      </div>
    </header>
  );
}
