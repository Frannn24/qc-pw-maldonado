import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceFooter, SocialLink } from "../../pages/saucedemo/SauceFooter";

const socialLinks: { network: SocialLink; href: string }[] = [
  { network: "x", href: "https://x.com/saucelabs" },
  { network: "facebook", href: "https://www.facebook.com/saucelabs" },
  { network: "linkedin", href: "https://www.linkedin.com/company/sauce-labs/" },
];

test.describe(
  "SauceDemo - Redes sociales",
  { tag: ["@saucedemo", "@social"] },
  () => {
    for (const { network, href } of socialLinks) {
      test(`el enlace de ${network} apunta al destino esperado`, async ({
        page,
        authenticatedInventoryPage,
      }) => {
        const footer = new SauceFooter(page);
        const link = footer.getLink(network);

        await expect(link).toHaveAttribute("href", href);
        await expect(link).toHaveAttribute("target", "_blank");
      });
    }
  },
);