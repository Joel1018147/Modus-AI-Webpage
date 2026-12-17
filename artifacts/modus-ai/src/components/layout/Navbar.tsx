import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Menu, X, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLang, LANGUAGES, type Lang } from "@/contexts/LanguageContext";

// Served from public/ (not bundled) so the same file backs og:image and the
// Organization schema logo at a stable, un-hashed URL.
const modusLogo = `${import.meta.env.BASE_URL}modus-logo.png`;

type NavLink = { label: string; hash: string };

const NAV_LINKS: Record<Lang, { links: NavLink[]; cta: string }> = {
  en: {
    links: [
      { label: "About Us", hash: "about" },
      { label: "Why Choose Us", hash: "why-choose-us" },
      { label: "Our Services", hash: "services" },
      { label: "Our Courses", hash: "courses" },
      { label: "Our Systems", hash: "systems" },
      { label: "Our Activities", hash: "activities" },
      { label: "Our Socials", hash: "socials" },
    ],
    cta: "Get Started",
  },
  bm: {
    links: [
      { label: "Tentang Kami", hash: "about" },
      { label: "Mengapa Pilih Kami", hash: "why-choose-us" },
      { label: "Perkhidmatan", hash: "services" },
      { label: "Kursus Kami", hash: "courses" },
      { label: "Sistem Kami", hash: "systems" },
      { label: "Aktiviti Kami", hash: "activities" },
      { label: "Sosial Kami", hash: "socials" },
    ],
    cta: "Mulakan",
  },
  cn: {
    links: [
      { label: "关于我们", hash: "about" },
      { label: "为何选择我们", hash: "why-choose-us" },
      { label: "我们的服务", hash: "services" },
      { label: "我们的课程", hash: "courses" },
      { label: "我们的系统", hash: "systems" },
      { label: "我们的活动", hash: "activities" },
      { label: "社交媒体", hash: "socials" },
    ],
    cta: "立即开始",
  },
  id: {
    links: [
      { label: "Tentang Kami", hash: "about" },
      { label: "Mengapa Memilih Kami", hash: "why-choose-us" },
      { label: "Layanan Kami", hash: "services" },
      { label: "Kursus Kami", hash: "courses" },
      { label: "Sistem Kami", hash: "systems" },
      { label: "Aktivitas Kami", hash: "activities" },
      { label: "Media Sosial", hash: "socials" },
    ],
    cta: "Mulai Sekarang",
  },
  vn: {
    links: [
      { label: "Về Chúng Tôi", hash: "about" },
      { label: "Tại Sao Chọn Chúng Tôi", hash: "why-choose-us" },
      { label: "Dịch Vụ", hash: "services" },
      { label: "Khóa Học", hash: "courses" },
      { label: "Hệ Thống", hash: "systems" },
      { label: "Hoạt Động", hash: "activities" },
      { label: "Mạng Xã Hội", hash: "socials" },
    ],
    cta: "Bắt Đầu",
  },
  ar: {
    links: [
      { label: "من نحن", hash: "about" },
      { label: "لماذا تختارنا", hash: "why-choose-us" },
      { label: "خدماتنا", hash: "services" },
      { label: "دوراتنا", hash: "courses" },
      { label: "أنظمتنا", hash: "systems" },
      { label: "أنشطتنا", hash: "activities" },
      { label: "وسائل التواصل", hash: "socials" },
    ],
    cta: "ابدأ الآن",
  },
  th: {
    links: [
      { label: "เกี่ยวกับเรา", hash: "about" },
      { label: "ทำไมต้องเลือกเรา", hash: "why-choose-us" },
      { label: "บริการของเรา", hash: "services" },
      { label: "หลักสูตรของเรา", hash: "courses" },
      { label: "ระบบของเรา", hash: "systems" },
      { label: "กิจกรรมของเรา", hash: "activities" },
      { label: "โซเชียลของเรา", hash: "socials" },
    ],
    cta: "เริ่มต้นใช้งาน",
  },
};

type LangDropdownProps = {
  mobile?: boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  langOpen: boolean;
  setLangOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function LangDropdown({ mobile, lang, setLang, langOpen, setLangOpen }: LangDropdownProps) {
  const ref = useRef<HTMLDivElement>(null);
  const currentLang = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    if (!langOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [langOpen, setLangOpen]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setLangOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={langOpen}
        aria-label={`${currentLang.label} ${currentLang.native}`}
        className={cn(
          "flex items-center gap-1.5 rounded-lg border border-umber/20 bg-white/50 font-semibold text-foreground hover:border-umber/50 hover:bg-white/90 transition-colors",
          mobile ? "min-h-11 px-3 text-xs" : "px-3 py-2 text-xs tracking-wider"
        )}
        data-testid={mobile ? "lang-toggle-mobile" : "lang-toggle"}
      >
        <span>{currentLang.label}</span>
        <ChevronDown aria-hidden="true" className={cn("w-3 h-3 text-muted-foreground transition-transform", langOpen && "rotate-180")} />
      </button>
      <AnimatePresence>
        {langOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute end-0 mt-2 w-48 rounded-xl bg-card border border-border shadow-xl overflow-hidden z-50 p-1"
          >
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                onMouseDown={(e) => {
                  e.preventDefault();
                  setLang(l.code);
                  setLangOpen(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-start transition-colors",
                  l.code === lang
                    ? "bg-muted text-primary"
                    : "text-foreground hover:bg-muted/70"
                )}
                data-testid={`lang-option-${l.code}`}
              >
                <span className="flex items-center gap-2">
                  <span className="font-bold w-7">{l.label}</span>
                  <span className={cn("text-xs text-muted-foreground", l.rtl && "font-arabic")}>{l.native}</span>
                </span>
                {l.code === lang && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Navbar() {
  const [location, setLocation] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { lang, setLang } = useLang();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    if (location !== "/details") {
      setLocation("/details");
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const { links: navLinks, cta: ctaLabel } = NAV_LINKS[lang];

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      {/* A floating pane of glass: translucent from the first pixel, a little
          more solid once the page has scrolled under it. */}
      <div
        className={cn(
          "glass mx-auto max-w-[1360px] rounded-2xl transition-shadow duration-300",
          isMobileMenuOpen && "glass-solid",
          !isScrolled && "shadow-none"
        )}
      >
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 md:px-6">
          <Link href="/" className="flex shrink-0 items-center rounded-md" aria-label="Modus AI Associates">
            <img
              src={modusLogo}
              alt="Modus AI Associates Logo"
              width={1497}
              height={234}
              className="h-6 w-auto object-contain md:h-7"
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.hash}
                href={`/details#${link.hash}`}
                onClick={(e) => handleNavClick(e, link.hash)}
                className="whitespace-nowrap rounded-lg px-1.5 py-2 text-xs min-[1536px]:px-3 min-[1536px]:text-sm font-medium text-foreground/75 hover:bg-umber/[0.06] hover:text-foreground transition-colors duration-200"
                data-testid={`nav-link-${link.hash}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden xl:flex shrink-0 items-center gap-3">
            <LangDropdown lang={lang} setLang={setLang} langOpen={langOpen} setLangOpen={setLangOpen} />
            <a
              href="/details#get-started"
              onClick={(e) => handleNavClick(e, "get-started")}
              className="btn btn-md btn-primary whitespace-nowrap"
              data-testid="nav-cta-get-started"
            >
              {ctaLabel}
            </a>
          </div>

          {/* Mobile: language dropdown + hamburger */}
          <div className="xl:hidden flex items-center gap-2">
            <LangDropdown mobile lang={lang} setLang={setLang} langOpen={langOpen} setLangOpen={setLangOpen} />
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-foreground hover:bg-umber/[0.06] transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Menu"
              aria-expanded={isMobileMenuOpen}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="xl:hidden overflow-hidden border-t border-umber/10"
            >
              <div className="flex max-h-[calc(100dvh-7rem)] flex-col gap-1 overflow-y-auto p-3">
                {navLinks.map((link) => (
                  <a
                    key={link.hash}
                    href={`/details#${link.hash}`}
                    onClick={(e) => handleNavClick(e, link.hash)}
                    className="rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-umber/[0.06]"
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href="/details#get-started"
                  onClick={(e) => handleNavClick(e, "get-started")}
                  className="btn btn-lg btn-primary mt-2"
                >
                  {ctaLabel}
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
