import { expect, test } from "@playwright/test";

const MOBILE_WIDTHS = [320, 360, 375, 390, 414, 430];

test("le titre de la démonstration ne passe pas sous la croix de fermeture", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Viewport mobile uniquement");

  await page.goto("/");
  await page.locator('[data-slot="dialog-trigger"]').click();
  const dialog = page.getByRole("dialog", { name: /Démonstration/ });
  await expect(dialog).toBeVisible();

  for (const width of MOBILE_WIDTHS) {
    await page.setViewportSize({ width, height: 812 });

    // The title's box spans the dialog either way: only its lines of text say
    // whether something is hidden under the button.
    const overlaps = await dialog.evaluate((element) => {
      const title = element.querySelector('[data-slot="dialog-title"]');
      const close = element.querySelector('[data-slot="dialog-close"]');
      if (!title || !close) throw new Error("Titre ou croix introuvable");

      const text = document.createRange();
      text.selectNodeContents(title);
      const button = close.getBoundingClientRect();
      return [...text.getClientRects()].some(
        (line) =>
          line.right > button.left &&
          line.left < button.right &&
          line.bottom > button.top &&
          line.top < button.bottom,
      );
    });

    expect.soft(overlaps, `titre sous la croix à ${width}px`).toBe(false);
  }
});
