import { Locator, Page } from "@playwright/test";

export type SocialLink = "x" | "facebook" | "linkedin";

export class SauceFooter {
    private readonly xLink: Locator;
    private readonly facebookLink: Locator;
    private readonly linkedinLink: Locator;

    constructor(page: Page) {
        this.xLink = page.locator('[data-test="social-x"]');
        this.facebookLink = page.locator('[data-test="social-facebook"]');
        this.linkedinLink = page.locator('[data-test="social-linkedin"]');
    }


getLink(network: SocialLink): Locator {
    switch (network) {
      case "x":
        return this.xLink;
      case "facebook":
        return this.facebookLink;
      case "linkedin":
        return this.linkedinLink;
    }
  }
}