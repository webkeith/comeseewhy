"use client";

import { ArrowRight, ChevronDown, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { navItems, type NavItem } from "@/content/megaMenu";
import { site, startHere } from "@/content/site";
import { SmartLink } from "./SmartLink";
import styles from "./SiteHeader.module.css";

type MegaItem = Extract<NavItem, { kind: "mega" }>;

const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const wideRef = useRef(false);
  const previewRef = useRef<string | null>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const [openId, setOpenId] = useState<string | null>(null);
  const pathname = usePathname();

  const panel = (id: string) => document.getElementById(id) as HTMLElement | null;
  const trigger = (id: string) => document.querySelector<HTMLButtonElement>(`[aria-controls="${id}"]`);

  const applyMode = useCallback((isWide: boolean) => {
    for (const item of navItems) {
      if (item.kind !== "mega") continue;
      const p = panel(item.id);
      const t = trigger(item.id);
      if (!p || !t) continue;
      if (isWide) {
        p.hidden = false;
        p.setAttribute("popover", "auto");
        t.setAttribute("popovertarget", item.id);
      } else {
        p.removeAttribute("popover");
        t.removeAttribute("popovertarget");
        p.hidden = true;
      }
      t.setAttribute("aria-expanded", "false");
    }
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let lastWidth = 0;
    let frame = 0;
    let initialized = false;

    const sync = () => {
      const width = header.clientWidth;
      if (!wideRef.current && width <= lastWidth) return;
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
      if (!initialized || fits !== wideRef.current) {
        initialized = true;
        wideRef.current = fits;
        applyMode(fits);
        setOpenId(null);
      }

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => header.classList.remove(styles.isMeasuring));
    };

    const onToggle = (event: Event) => {
      const target = event.target as HTMLElement;
      if (!target.id?.startsWith("mega-")) return;
      const open = (event as Event & { newState?: string }).newState === "open";
      trigger(target.id)?.setAttribute("aria-expanded", String(open));
      if (!open && previewRef.current === target.id) previewRef.current = null;
    };

    const observer = new ResizeObserver(sync);
    observer.observe(header);
    observer.observe(menu);
    header.addEventListener("toggle", onToggle, true);
    sync();

    return () => {
      observer.disconnect();
      header.removeEventListener("toggle", onToggle, true);
      cancelAnimationFrame(frame);
    };
  }, [applyMode]);

  useEffect(() => {
    for (const item of navItems) if (item.kind === "mega") panel(item.id)?.matches(":popover-open") && panel(item.id)?.hidePopover();
    const menu = menuRef.current;
    if (menu?.matches(":popover-open")) menu.hidePopover();
    setOpenId(null);
  }, [pathname]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const sectionCurrent = (item: NavItem) =>
    item.kind === "mega"
      ? isCurrent(item.href) || item.groups.some((g) => g.links.some((l) => pathname === l.href.split("#")[0]))
      : isCurrent(item.href) || (item.href === "/blog" && pathname.startsWith("/blogs/"));

  const onTriggerClick = (item: MegaItem, event: React.MouseEvent<HTMLButtonElement>) => {
    if (wideRef.current) {
      if (previewRef.current === item.id) {
        previewRef.current = null;
        event.preventDefault();
      }
      return;
    }
    const next = openId === item.id ? null : item.id;
    setOpenId(next);
    for (const other of navItems) {
      if (other.kind !== "mega") continue;
      const p = panel(other.id);
      if (p) p.hidden = other.id !== next;
      trigger(other.id)?.setAttribute("aria-expanded", String(other.id === next));
    }
  };

  const onEnter = (item: MegaItem, event: React.PointerEvent) => {
    if (!wideRef.current || event.pointerType === "touch" || !canHover()) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => {
      const p = panel(item.id);
      if (p && !p.matches(":popover-open")) {
        previewRef.current = item.id;
        p.showPopover();
      }
    }, 120);
  };

  const onLeave = (item: MegaItem) => {
    window.clearTimeout(hoverTimer.current);
    if (previewRef.current !== item.id) return;
    hoverTimer.current = window.setTimeout(() => {
      const p = panel(item.id);
      if (previewRef.current === item.id && p?.matches(":popover-open")) p.hidePopover();
    }, 180);
  };

  const onFocusOut = (item: MegaItem, event: React.FocusEvent<HTMLLIElement>) => {
    if (!wideRef.current) return;
    const next = event.relatedTarget as Node | null;
    if (next && !event.currentTarget.contains(next)) {
      const p = panel(item.id);
      if (p?.matches(":popover-open")) p.hidePopover();
    }
  };

  return (
    <header ref={headerRef} className={styles.header}>
      <div className={styles.shell}>
        <div ref={innerRef} className={`container ${styles.inner}`}>
          <Link href="/" className={styles.brand} aria-current={pathname === "/" ? "page" : undefined}>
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
              {navItems.map((item) =>
                item.kind === "link" ? (
                  <li key={item.href}>
                    <SmartLink href={item.href} className={styles.navLink} aria-current={sectionCurrent(item) ? "page" : undefined}>
                      {item.label}
                    </SmartLink>
                  </li>
                ) : (
                  <li
                    key={item.id}
                    className={styles.megaItem}
                    onPointerEnter={(e) => onEnter(item, e)}
                    onPointerLeave={() => onLeave(item)}
                    onBlur={(e) => onFocusOut(item, e)}
                  >
                    <button
                      type="button"
                      className={`${styles.navLink} ${styles.trigger}`}
                      aria-expanded="false"
                      aria-controls={item.id}
                      data-current={sectionCurrent(item) ? "" : undefined}
                      onClick={(e) => onTriggerClick(item, e)}
                    >
                      {item.label}
                      <ChevronDown size={16} strokeWidth={1.8} aria-hidden="true" focusable="false" className={styles.chevron} />
                    </button>
                    <div id={item.id} className={styles.mega} hidden>
                      <div className={styles.megaInner}>
                        <div className={styles.megaGroups} data-count={item.groups.length}>
                          {item.groups.map((group) => (
                            <div key={group.title} className={styles.megaGroup}>
                              <p className={styles.megaGroupTitle}>
                                {group.href ? <SmartLink href={group.href}>{group.title}</SmartLink> : group.title}
                              </p>
                              <ul>
                                {group.links.map((link) => (
                                  <li key={link.href + link.label}>
                                    <SmartLink
                                      href={link.href}
                                      className={styles.megaLink}
                                      aria-current={pathname === link.href ? "page" : undefined}
                                    >
                                      {link.label}
                                    </SmartLink>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                        <SmartLink href={item.feature.href} className={styles.megaFeature}>
                          <span className={styles.megaFeatureTitle}>{item.feature.title}</span>
                          <span className={styles.megaFeatureBody}>{item.feature.body}</span>
                          <span className={styles.megaFeatureCta}>
                            {item.feature.cta}
                            <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" focusable="false" />
                          </span>
                        </SmartLink>
                      </div>
                    </div>
                  </li>
                ),
              )}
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
