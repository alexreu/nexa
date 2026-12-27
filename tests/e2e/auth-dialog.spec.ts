import { expect, test } from "@playwright/test";

const MOBILE_WIDTHS = [320, 360, 375, 390, 414, 430];
const SHORT_VIEWPORTS = [
  { width: 375, height: 667 },
  { width: 320, height: 568 },
];

async function openSignIn(
  page: import("@playwright/test").Page,
  isMobile: boolean,
) {
  if (isMobile) {
    await page.locator('button[data-slot="sheet-trigger"]').click();
    await expect(
      page.getByRole("dialog", { name: "Menu principal" }),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "Connexion" }).click();
  await expect(
    page.getByRole("dialog", { name: /Connexion à Nexa/ }),
  ).toBeVisible();
  // Switching to registration renames the dialog, so hold a stable handle.
  return page.locator('[data-slot="dialog-content"]');
}

test("le formulaire de connexion s'ouvre, valide sa saisie et n'envoie rien", async ({
  page,
}, testInfo) => {
  const isMobile = testInfo.project.name === "mobile";

  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") requests.push(request.url());
  });

  await page.goto("/");

  const dialog = await openSignIn(page, isMobile);

  // Submitting an empty form surfaces per-field errors and focuses the first.
  await dialog.getByRole("button", { name: "Se connecter" }).click();
  await expect(
    dialog.getByText("Saisissez une adresse e-mail valide."),
  ).toBeVisible();
  await expect(dialog.getByText("Saisissez votre mot de passe.")).toBeVisible();
  await expect(dialog.getByLabel("Adresse e-mail")).toBeFocused();
  await expect(dialog.getByLabel("Adresse e-mail")).toHaveAttribute(
    "aria-invalid",
    "true",
  );

  // A valid submission says plainly that nothing was sent.
  await dialog.getByLabel("Adresse e-mail").fill("camille@entreprise.fr");
  await dialog.getByLabel("Mot de passe").fill("motdepasse123");
  await dialog.getByRole("button", { name: "Se connecter" }).click();
  await expect(dialog.getByText(/Aucune donnée n'a été envoyée/)).toBeVisible();

  // The password policy belongs to registration, not to sign-in.
  await expect(dialog.getByPlaceholder("8 caractères minimum")).toHaveCount(0);

  // Switching to registration adds the name field.
  await dialog.getByRole("button", { name: "Créer un compte" }).click();
  await expect(
    page.getByRole("dialog", { name: /Créer un compte Nexa/ }),
  ).toBeVisible();
  await expect(dialog.getByLabel("Nom complet")).toBeVisible();
  await expect(dialog.getByPlaceholder("8 caractères minimum")).toBeVisible();

  // Fields are checked as the visitor leaves them, and the error clears as
  // soon as the value becomes valid.
  await dialog.getByLabel("Nom complet").fill("C");
  await dialog.getByLabel("Adresse e-mail").focus();
  await expect(dialog.getByText("Indiquez votre nom.")).toBeVisible();
  await dialog.getByLabel("Nom complet").fill("Camille");
  await expect(dialog.getByText("Indiquez votre nom.")).toBeHidden();

  // Single sign-on is not pretended to work.
  await dialog.getByRole("button", { name: /Continuer avec le SSO/ }).click();
  await expect(dialog.getByText(/Le SSO n'est pas disponible/)).toBeVisible();
  await expect(dialog.getByText(/Formulaire valide/)).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  // The form is a mockup: it must never talk to a server.
  expect(requests).toEqual([]);
});

test("la modale de compte ne déborde pas sur mobile, dans les deux modes", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Viewport mobile uniquement");

  await page.goto("/");
  const dialog = await openSignIn(page, true);

  // The dialog is fixed, so it never widens the document: the overflow has to
  // be measured on the dialog itself, and on the buttons whose label could
  // spill out of them.
  async function expectNoOverflow(mode: string) {
    for (const width of MOBILE_WIDTHS) {
      await page.setViewportSize({ width, height: 812 });

      const overflowing = await dialog.evaluate((element) =>
        [element, ...element.querySelectorAll("button")]
          .filter((node) => node.scrollWidth > node.clientWidth)
          .map(
            (node) =>
              `${node === element ? "modale" : node.textContent?.trim()} : ${node.scrollWidth} > ${node.clientWidth}`,
          ),
      );

      expect
        .soft(overflowing, `débordement à ${width}px (${mode})`)
        .toEqual([]);
    }
  }

  await expectNoOverflow("connexion");

  await dialog.getByRole("button", { name: "Créer un compte" }).click();
  await expect(dialog.getByLabel("Nom complet")).toBeVisible();
  await expectNoOverflow("inscription");
});

test("la modale de compte défile sur un écran court, dans les deux modes", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Viewport mobile uniquement");

  await page.goto("/");
  const dialog = await openSignIn(page, true);

  // The page behind is locked, so whatever does not fit has to be reachable by
  // scrolling the dialog itself.
  async function expectReachable() {
    for (const viewport of SHORT_VIEWPORTS) {
      await page.setViewportSize(viewport);
      await dialog.hover();

      await page.mouse.wheel(0, -2000);
      await expect(dialog.getByRole("heading")).toBeInViewport({ ratio: 1 });
      await expect(
        dialog.getByRole("button", { name: "Fermer" }),
      ).toBeInViewport({ ratio: 1 });

      await page.mouse.wheel(0, 2000);
      await expect(dialog.getByText(/^Démonstration/)).toBeInViewport({
        ratio: 1,
      });
    }
  }

  await expectReachable();

  await dialog.getByRole("button", { name: "Créer un compte" }).click();
  await expect(dialog.getByLabel("Nom complet")).toBeVisible();
  await expectReachable();
});
