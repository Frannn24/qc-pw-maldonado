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

            test(`el enlace de ${network} abre una pestaña nueva y permite volver`, async ({
                context,
                page,
                authenticatedInventoryPage,
            }) => {
                await context.route(href, (route) =>
                    route.fulfill({ body: "respuesta simulada" }),
                );

                const footer = new SauceFooter(page);
                const popupPromise = page.waitForEvent("popup");

                await footer.getLink(network).click();
                const popup = await popupPromise;
                await expect(popup).toHaveURL(href);

                await popup.close();
                await expect(page).toHaveURL("inventory.html");
            });

        }
    },
);