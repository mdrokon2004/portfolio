import { PERSONAL_INFO, SITE_CONFIG } from "@/data/portfolio";

export function buildPublicVCardString(): string {
  const portfolioUrl = SITE_CONFIG.isProductionConfigured
    ? SITE_CONFIG.productionUrl
    : SITE_CONFIG.proposedUrl;

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Rokon;MD. Rokonuzzaman;;;",
    `FN:${PERSONAL_INFO.fullName}`,
    `ORG:${PERSONAL_INFO.university}`,
    `TITLE:${PERSONAL_INFO.title}`,
    `EMAIL;TYPE=INTERNET:${PERSONAL_INFO.email}`,
    `URL:${portfolioUrl}`,
    `URL;TYPE=GitHub:${PERSONAL_INFO.github}`,
    `URL;TYPE=LinkedIn:${PERSONAL_INFO.linkedin}`,
    `ADR;TYPE=WORK:;;Dhaka;;Bangladesh`,
    "END:VCARD",
  ];

  return lines.join("\r\n");
}

export function downloadPublicVCard(): void {
  const content = buildPublicVCardString();
  const blob = new Blob([content], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "MD-Rokonuzzaman-Rokon.vcf";
  a.click();
  URL.revokeObjectURL(url);
}
