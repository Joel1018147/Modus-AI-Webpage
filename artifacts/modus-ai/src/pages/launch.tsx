import { useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { rise, risen, settle } from "@/lib/motion";
import { Tilt } from "@/components/visual/Tilt";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { useLang } from "@/contexts/LanguageContext";
import { trackViewContent, trackButtonClick } from "@/lib/tiktok";
import {
  useSeo,
  breadcrumbSchema,
  imageObjectSchema,
  CEREMONY_IMAGE_URL,
  SIGNING_IMAGE_URL,
} from "@/lib/seo";
import {
  LAUNCH_I18N,
  LAUNCH_PATH,
  ceremonyImageSrc,
  signingImageSrc,
  launchFeatureImageSrc,
  launchVideoSrc,
  CEREMONY_IMAGE_W,
  CEREMONY_IMAGE_H,
  LAUNCH_FEATURE_IMAGE_W,
  LAUNCH_FEATURE_IMAGE_H,
} from "@/data/launch";

const fadeUp = {
  hidden: rise(30),
  visible: { ...risen, transition: settle },
};

export default function Launch() {
  const { lang } = useLang();
  const li = LAUNCH_I18N[lang];
  const p = li.page;

  useSeo({
    title: p.metaTitle,
    description: p.metaDescription,
    path: LAUNCH_PATH,
    image: CEREMONY_IMAGE_URL,
    imageAlt: li.imageAlt,
    type: "article",
    jsonLd: [
      breadcrumbSchema([
        { name: p.breadcrumbHome, path: "/" },
        { name: p.breadcrumbCurrent, path: LAUNCH_PATH },
      ]),
      imageObjectSchema({
        url: CEREMONY_IMAGE_URL,
        caption: li.imageCaption,
        width: CEREMONY_IMAGE_W,
        height: CEREMONY_IMAGE_H,
      }),
      imageObjectSchema({
        url: SIGNING_IMAGE_URL,
        caption: li.signingCaption,
      }),
    ],
  });

  useEffect(() => {
    trackViewContent({
      contentId: "official-launch",
      contentName: "Official Launch — 8th Governor of Penang",
      contentType: "service",
    });
  }, []);

  return (
    <div className="text-foreground min-h-screen overflow-x-clip">
      <Navbar />
      <main id="main">

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-16 md:pt-40 md:pb-20 overflow-hidden">
        {/* The ribbon-cutting photograph stays as the hero backdrop, as it was;
            in bright mode it sits under an ivory wash instead of a dark one. */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={ceremonyImageSrc()}
            alt={li.imageAlt}
            title={li.imageTitle}
            width={CEREMONY_IMAGE_W}
            height={CEREMONY_IMAGE_H}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(252,250,247,0.92)_0%,rgba(252,250,247,0.95)_55%,#fcfaf7_100%)] md:bg-[linear-gradient(180deg,rgba(252,250,247,0.84)_0%,rgba(252,250,247,0.9)_55%,#fcfaf7_100%)]" />
          <div className="absolute inset-0 bg-grid mask-radial" />
        </div>

        <div className="container relative z-10 mx-auto px-4 md:px-8">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 text-sm font-medium text-foreground flex-wrap">
              <li>
                <Link
                  href="/"
                  className="hover:text-primary transition-colors"
                  data-testid="breadcrumb-home"
                >
                  {p.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-4 h-4" />
              </li>
              <li className="text-primary font-medium" aria-current="page">
                {p.breadcrumbCurrent}
              </li>
            </ol>
          </nav>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="max-w-4xl mx-auto text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-bronze/60 bg-ivory px-4 py-1.5 eyebrow">
              <Award className="w-4 h-4" />
              {p.breadcrumbCurrent}
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-[3.5rem] font-display font-semibold leading-[1.1] text-foreground mb-5">
              {p.title}
            </h1>
            <p className="text-primary text-lg md:text-xl font-semibold mb-5">
              {p.subtitle}
            </p>
            <p className="text-foreground text-lg font-medium leading-relaxed max-w-3xl mx-auto">
              {p.intro}
            </p>

            <motion.div
              initial={rise(30)}
              whileInView={risen}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-10 rounded-2xl overflow-hidden surface p-2 shadow-xl"
            >
              <video
                key={lang}
                src={launchVideoSrc(lang)}
                poster={launchFeatureImageSrc()}
                controls
                playsInline
                preload="metadata"
                aria-label={li.imageTitle}
                className="w-full h-auto aspect-video rounded-xl bg-ink"
                data-testid="launch-hero-video"
              >
                {li.imageAlt}
              </video>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Featured image ── */}
      <section className="relative z-10 pb-4">
        <div className="container mx-auto px-4 md:px-8">
          <Tilt max={4}>
          <motion.figure
            initial={rise(30)}
            whileInView={risen}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl overflow-hidden border border-bronze/40 bg-card shadow-2xl m-0"
          >
            <img
              src={launchFeatureImageSrc()}
              alt={li.signingAlt}
              title={li.imageTitle}
              width={LAUNCH_FEATURE_IMAGE_W}
              height={LAUNCH_FEATURE_IMAGE_H}
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-cover"
            />
            <figcaption className="px-6 py-4 text-center text-sm md:text-base text-muted-foreground border-t border-bronze/40 bg-card">
              {li.imageCaption}
            </figcaption>
          </motion.figure>
          </Tilt>
        </div>
      </section>

      {/* ── Overview ── */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <div className="flex items-center gap-3 mb-5">
              <span className="h-px w-10 bg-bronze" />
              <h2 className="text-2xl md:text-3xl font-display font-semibold text-foreground">
                {p.overviewTitle}
              </h2>
            </div>
            <p className="text-muted-foreground text-lg leading-relaxed">
              {p.overviewBody}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Highlights ── */}
      <section className="band relative py-16 md:py-20 border-y border-border">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <h2 className="text-2xl md:text-3xl font-display font-semibold text-foreground mb-8">
            {p.highlightsTitle}
          </h2>
          <ul className="grid sm:grid-cols-2 gap-4">
            {p.highlights.map((item, i) => (
              <motion.li
                key={i}
                initial={rise(16)}
                whileInView={risen}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="flex items-start gap-3 p-5 rounded-xl bg-background border border-border"
              >
                <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{item}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Gallery ── */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-8">
          <h2 className="text-2xl md:text-3xl font-display font-semibold text-foreground mb-8">
            {p.galleryTitle}
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Tilt className="grid">
            <figure className="rounded-2xl overflow-hidden border border-border bg-card m-0">
              <img
                src={ceremonyImageSrc()}
                alt={li.imageAlt}
                title={li.imageTitle}
                width={CEREMONY_IMAGE_W}
                height={CEREMONY_IMAGE_H}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover"
              />
              <figcaption className="px-4 py-3 text-sm text-muted-foreground border-t border-border">
                {li.imageCaption}
              </figcaption>
            </figure>
            </Tilt>
            <Tilt className="grid">
            <figure className="rounded-2xl overflow-hidden border border-border bg-card m-0">
              <img
                src={signingImageSrc()}
                alt={li.signingAlt}
                title={li.signingCaption}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover"
              />
              <figcaption className="px-4 py-3 text-sm text-muted-foreground border-t border-border">
                {li.signingCaption}
              </figcaption>
            </figure>
            </Tilt>
          </div>
        </div>
      </section>

      {/* ── Partnership significance ── */}
      <section className="band relative py-16 md:py-20 border-y border-border">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <div className="flex items-center gap-3 mb-5">
            <span className="h-px w-10 bg-bronze" />
            <h2 className="text-2xl md:text-3xl font-display font-semibold text-foreground">
              {p.partnershipTitle}
            </h2>
          </div>
          <p className="text-muted-foreground text-lg leading-relaxed">
            {p.partnershipBody}
          </p>
        </div>
      </section>

      {/* ── About ── */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <div className="flex items-center gap-3 mb-5">
            <span className="h-px w-10 bg-bronze" />
            <h2 className="text-2xl md:text-3xl font-display font-semibold text-foreground">
              {p.aboutTitle}
            </h2>
          </div>
          <p className="text-muted-foreground text-lg leading-relaxed mb-6">
            {p.aboutBody}
          </p>
          <Link
            href="/details"
            onClick={() =>
              trackButtonClick({
                contentId: "launch-explore-programmes",
                contentName: "Explore Our Programmes",
                contentType: "service",
              })
            }
            className="inline-flex items-center gap-2 text-primary font-semibold hover:underline"
            data-testid="launch-explore-link"
          >
            {p.exploreCta}
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="band-champagne relative py-20 md:py-28 border-t border-bronze/40">
        <div className="container mx-auto px-4 md:px-8 max-w-3xl text-center">
          <h2 className="text-3xl md:text-4xl font-display font-semibold text-foreground mb-4">
            {p.ctaTitle}
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-8">
            {p.ctaBody}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/details"
              onClick={() =>
                trackButtonClick({
                  contentId: "launch-cta-start",
                  contentName: "Start Your AI Transformation",
                  contentType: "lead",
                })
              }
              className="btn btn-lg btn-primary"
              data-testid="launch-cta-start"
            >
              {p.ctaButton}
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/"
              className="btn btn-lg btn-glass"
              data-testid="launch-back-home"
            >
              <ArrowLeft className="w-5 h-5" />
              {p.backHome}
            </Link>
          </div>
        </div>
      </section>
      </main>
    </div>
  );
}
