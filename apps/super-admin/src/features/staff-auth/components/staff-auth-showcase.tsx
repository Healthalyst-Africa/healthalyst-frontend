import Image from "next/image";
import { RotatingPhotographPanel } from "@okrenahealth/ui/components/rotating-photograph-panel";
import { BrandMark } from "@okrenahealth/ui/components/brand-mark";
import {
  BRAND_MARK_INVERSE_SOURCE,
  BRAND_MARK_SOURCE,
  BRAND_NAME,
} from "~/config/brand";

const COMPANY_WORKSPACE_SLIDES = [
  {
    word: "organisation oversight",
    source: "/images/healthcare-collaboration.webp",
  },
  { word: "application reviews", source: "/images/clinical-team.webp" },
  { word: "access decisions", source: "/images/clinician-tablet.webp" },
] as const;

const photographSlides = COMPANY_WORKSPACE_SLIDES.map((slide, slideIndex) => ({
  word: slide.word,
  photograph: (
    <Image
      alt=""
      className="object-cover"
      fill
      preload={slideIndex === 0}
      sizes="50vw"
      src={slide.source}
    />
  ),
}));

export function StaffAuthBrand({
  tone = "default",
}: {
  tone?: "default" | "inverse";
}) {
  return (
    <BrandMark
      source={
        tone === "inverse" ? BRAND_MARK_INVERSE_SOURCE : BRAND_MARK_SOURCE
      }
      name={BRAND_NAME}
    />
  );
}

export function StaffAuthShowcase() {
  return (
    <RotatingPhotographPanel
      brand={<StaffAuthBrand tone="inverse" />}
      headingLead="Company workspace for"
      spokenEnding="organisation oversight, application reviews and access decisions"
      stillWord="organisation oversight"
      slides={photographSlides}
      lede={
        <p>
          {BRAND_NAME} staff review organisation registrations, follow
          application status and record access decisions.
        </p>
      }
      wordClassName="text-gold-subtle"
    />
  );
}
