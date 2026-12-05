import Image from "next/image";
import { BRAND } from "@/data/spices";

/** Official FSSAI logo, kept in its original colours. */
export const FSSAI_LOGO = "/brand/fssai-logo.png";

/**
 * The FSSAI logo, optionally on a white chip so it reads on dark backgrounds.
 * FSSAI asks for the licence number to be shown with the logo: set
 * BRAND.fssaiLicence and pass `showLicence` where there is room for it.
 */
export default function FssaiMark({
  height = 20,
  chip = false,
  showLicence = false,
  licenceClassName = "",
  className = "",
}: {
  height?: number;
  chip?: boolean;
  showLicence?: boolean;
  licenceClassName?: string;
  className?: string;
}) {
  const licence = BRAND.fssaiLicence;
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className={`inline-flex shrink-0 items-center ${chip ? "bg-white px-1.5 py-[3px] shadow-[0_1px_0_rgba(0,0,0,0.08)]" : ""}`}>
        <Image src={FSSAI_LOGO} alt="FSSAI" width={450} height={221} style={{ height, width: "auto" }} />
      </span>
      {showLicence && licence && <span className={licenceClassName}>Lic. No. {licence}</span>}
    </span>
  );
}
