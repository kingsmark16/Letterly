import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { templateCatalogPageResponseSchema } from "@letterly/contracts/catalog";

async function waitForSettledPreviewReveal(
  page: Page,
  sheetSelector: string,
): Promise<void> {
  await expect(
    page.locator('[data-opened="true"][data-revealed="true"]'),
  ).toHaveCount(1);
  const sheet = page.locator(sheetSelector);
  await sheet.scrollIntoViewIfNeeded();
  await expect
    .poll(async () =>
      sheet.evaluate((element) => {
        let current: HTMLElement | null = element as HTMLElement;
        while (current) {
          if (Number.parseFloat(getComputedStyle(current).opacity) < 0.99) {
            return false;
          }
          current = current.parentElement;
        }
        return true;
      }),
    )
    .toBe(true);
}

const templates = [
  {
    category: "confession",
    key: "secret-letter",
    name: "Secret Letter",
    id: "22222222-2222-4222-8222-222222222222",
    sample: "A few things I never want to forget",
  },
  {
    category: "confession",
    key: "choose-your-heart",
    name: "Choose Your Heart",
    id: "44444444-4444-4444-8444-444444444444",
    sample: "Which little moment with us makes you smile every time?",
  },
  {
    category: "birthday",
    key: "birthday-wish",
    name: "Birthday Wish",
    id: "66666666-6666-4666-8666-666666666666",
    sample: "Blow out the candle",
  },
  {
    category: "anniversary",
    key: "anniversary-keepsake",
    name: "Anniversary Keepsake",
    id: "88888888-8888-4888-8888-888888888888",
    sample: "Untie the ribbon",
  },
  {
    category: "monthsary",
    key: "month-by-month",
    name: "Month by Month",
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    sample: "Turn the calendar page",
  },
  {
    category: "thank-you",
    key: "pressed-note",
    name: "Pressed Note",
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    sample: "Thank you for being here",
  },
  {
    category: "appreciation",
    key: "golden-tribute",
    name: "Golden Tribute",
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    sample: "How much you truly mean to us",
  },
];

test("legacy and full identity preview routes render their registered samples", async ({
  page,
  request,
}) => {
  for (const template of templates) {
    await page.goto(`/preview/${template.key}`);
    await expect(
      page.getByRole("heading", { name: template.name, exact: true }).first(),
    ).toBeVisible();
    await expect(
      page.getByText(template.sample, { exact: true }).first(),
    ).toBeVisible();
    const start = `/create?templateVersionId=${template.id}`;
    const query = new URLSearchParams({
      category: template.category,
      version: "1",
      start,
    });
    await page.goto(`/preview/${template.key}?${query}`);
    await expect(
      page.getByRole("button", { name: /^Use this template/ }),
    ).toBeVisible();
    const html = await (
      await request.get(`/preview/${template.key}?${query}`)
    ).text();
    expect(html).toContain(template.sample);
  }
});

test("unknown and invalid explicit preview identities are unavailable", async ({
  page,
}) => {
  for (const path of [
    "unknown",
    "__proto__",
    "secret-letter?category=other&version=1",
    "secret-letter?category=confession&version=999",
    "secret-letter?version=",
    "secret-letter?version=1.5",
  ]) {
    await page.goto(`/preview/${path}`);
    await expect(
      page.getByRole("heading", {
        name: "We could not load this design preview.",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Use this template/ }),
    ).toHaveCount(0);
    await expect(
      page.getByText("A few things I never want to forget", { exact: true }),
    ).toHaveCount(0);
  }
});

test("catalog links carry full identity and lazy dialog previews retain focus", async ({
  page,
}) => {
  for (const template of templates) {
    await page.goto(`/templates/${template.category}`);
    const card = page.getByRole("article").filter({
      has: page.getByRole("heading", { name: template.name, exact: true }),
    });
    const trigger = card.getByRole("link", { name: "Preview", exact: true });
    const href = await trigger.getAttribute("href");
    const url = new URL(href!, "http://127.0.0.1:3100");
    expect(url.searchParams.get("category")).toBe(template.category);
    expect(url.searchParams.get("version")).toBe("1");
    await expect(page.getByText(template.sample, { exact: true })).toHaveCount(
      0,
    );
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByText(template.sample, { exact: true }).first(),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
  }
});

test("AC-7 category template pages retain search across forward and backward navigation", async ({
  page,
}) => {
  await page.goto("/templates/confession?q=synthetic");

  const templateGrid = page.locator("[data-template-count]");
  await expect(templateGrid).toHaveAttribute("data-template-count", "20");
  await expect(
    page.getByRole("link", { name: "Previous designs" }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Next designs" })).toBeVisible();

  const nextLink = page.getByRole("link", { name: "Next designs" });
  const nextHref = await nextLink.getAttribute("href");
  expect(nextHref).toContain("q=synthetic");
  expect(nextHref).toContain("direction=after");
  await nextLink.click();
  await expect(page).toHaveURL(/\/templates\/confession\?q=synthetic&cursor=/u);
  await expect(templateGrid).toHaveAttribute("data-template-count", "5");
  await expect(page.getByRole("link", { name: "Next designs" })).toHaveCount(0);

  const previousLink = page.getByRole("link", { name: "Previous designs" });
  const previousHref = await previousLink.getAttribute("href");
  expect(previousHref).toContain("q=synthetic");
  expect(previousHref).toContain("direction=before");
  await previousLink.click();
  await expect(page).toHaveURL(/\/templates\/confession\?q=synthetic&cursor=/u);
  await expect(templateGrid).toHaveAttribute("data-template-count", "20");
  await expect(page.getByRole("link", { name: "Next designs" })).toBeVisible();
});

test("AC-7, AC-9, and AC-10 global catalog remains bounded from first through final growth page", async ({
  page,
  request,
}, testInfo) => {
  await page.goto("/templates?q=synthetic");
  const templateGrid = page.locator("[data-template-count]");
  const measurements: Array<{
    page: string;
    items: number;
    jsonBytes: number;
    ids: string[];
  }> = [];

  async function measureCurrentPage(label: string) {
    await expect(templateGrid).toHaveAttribute("data-template-count", "20");
    const currentUrl = new URL(page.url());
    const apiParams = new URLSearchParams({ size: "20" });
    for (const key of ["q", "cursor", "direction"] as const) {
      const value = currentUrl.searchParams.get(key);
      if (value) apiParams.set(key, value);
    }
    const apiOrigin = process.env.API_ORIGIN ?? "http://127.0.0.1:3002";
    const response = await request.get(
      new URL("/api/v1/catalog/templates?" + apiParams, apiOrigin).toString(),
    );
    expect(response.ok()).toBe(true);
    const body = await response.body();
    const result = templateCatalogPageResponseSchema.parse(
      JSON.parse(body.toString("utf8")) as unknown,
    );
    expect(result.items).toHaveLength(20);
    measurements.push({
      page: label,
      items: result.items.length,
      jsonBytes: body.byteLength,
      ids: result.items.map((item) => item.id),
    });
  }

  async function advanceToNextPage() {
    const nextLink = page.getByRole("link", { name: "Next designs" });
    const targetPath = await nextLink.getAttribute("href");
    expect(targetPath).toBeTruthy();
    await Promise.all([
      page.waitForURL((url) => url.pathname + url.search === targetPath),
      nextLink.click(),
    ]);
    await expect(templateGrid).toHaveAttribute("data-template-count", "20");
  }

  await expect(
    page.getByRole("link", { name: "Previous designs" }),
  ).toHaveCount(0);
  await measureCurrentPage("first");
  for (let step = 0; step < 2; step += 1) {
    await advanceToNextPage();
  }
  await expect(page).toHaveURL(/\/templates\?q=synthetic&cursor=/u);
  await expect(
    page.getByRole("link", { name: "Previous designs" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Next designs" })).toBeVisible();
  await measureCurrentPage("middle");

  for (let step = 0; step < 2; step += 1) {
    await advanceToNextPage();
  }
  await expect(page).toHaveURL(/\/templates\?q=synthetic&cursor=/u);
  await expect(page.getByRole("link", { name: "Next designs" })).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Previous designs" }),
  ).toBeVisible();
  await measureCurrentPage("final");

  const firstIds = new Set(measurements[0]?.ids ?? []);
  expect(measurements[1]?.ids.some((id) => firstIds.has(id))).toBe(false);
  expect(measurements[2]?.ids.some((id) => firstIds.has(id))).toBe(false);
  expect(
    measurements[2]?.ids.some((id) => measurements[1]?.ids.includes(id)),
  ).toBe(false);
  await testInfo.attach("catalog-growth-measurements.json", {
    body: Buffer.from(JSON.stringify(measurements, null, 2)),
    contentType: "application/json",
  });
});

test("public metadata uses the pinned registration and unsupported versions stay unavailable", async ({
  page,
}) => {
  await page.goto("/p/fixture-heart-disabled");
  await expect(page).toHaveTitle(/Choose Your Heart/);
  await expect(page.locator('meta[name="letterly-template"]')).toHaveAttribute(
    "content",
    "choose-your-heart",
  );
  await page
    .getByRole("button", {
      name: "Continue to Questions",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", { name: "The happy moments", exact: true }),
  ).toBeVisible();
  await page.goto("/p/fixture-heart-unsupported");
  await expect(
    page.getByRole("heading", { name: "This letter is not available." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "The happy moments", exact: true }),
  ).toHaveCount(0);
  await expect(page).toHaveTitle(/Letter unavailable/);
});

test("public Secret Letter rendering preserves content and the locked boundary", async ({
  page,
  request,
}) => {
  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.goto("/p/fixture-letter?opening=1");
  await expect(page).toHaveTitle(/A Secret Letter on Letterly/);
  await expect(
    page.getByText("Dear Fixture Reader,", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByText("These words belong to the published letter.", {
        exact: false,
      })
      .first(),
  ).toBeVisible();
  await page.goto("/p/fixture-letter-locked");
  await page
    .getByRole("button", { name: "Open your protected letter", exact: true })
    .click();
  await expect(
    page.getByText("This letter is protected.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Unlock letter", exact: true }),
  ).toBeVisible();
  await expect(page.locator("[data-password-input]")).toBeFocused();
  await expect(
    page.getByText("These words belong to the published letter.", {
      exact: false,
    }),
  ).toHaveCount(0);
  const html = await (await request.get("/p/fixture-letter-locked")).text();
  expect(html).not.toContain("These words belong to the published letter.");
});

test("public YouTube preload recovers after the visitor chooses Play", async ({
  page,
}) => {
  let iframeApiRequests = 0;
  await page.route("https://www.youtube.com/iframe_api", async (route) => {
    iframeApiRequests += 1;
    await route.abort();
  });

  await page.goto("/p/fixture-letter-youtube?opening=1");
  await expect(
    page.locator('[data-opened="true"][data-revealed="true"]'),
  ).toHaveCount(1);

  const player = page.getByRole("region", {
    name: "Audio player: Fixture YouTube song",
  });
  await expect(player).toBeVisible();
  await expect(
    player.getByRole("button", {
      name: "Play Fixture YouTube song on YouTube",
    }),
  ).toBeVisible();
  await expect.poll(() => iframeApiRequests).toBe(1);
  await expect(player.getByRole("alert")).toHaveText(
    "The YouTube player could not be loaded.",
  );

  await player
    .getByRole("button", { name: "Play Fixture YouTube song on YouTube" })
    .click();
  await expect.poll(() => iframeApiRequests).toBe(2);
  await expect(player.getByRole("alert")).toHaveText(
    "The YouTube player could not be loaded.",
  );
});

test("public Secret Letter paginates a measured message with working controls", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/p/fixture-letter-paginated?opening=1");

  const reader = page.locator("[data-message-reader]");
  await reader.scrollIntoViewIfNeeded();
  const pagination = page.getByRole("navigation", { name: "Message pages" });
  await expect(pagination).toBeVisible();
  const indicator = pagination.locator('span[aria-live="polite"]');
  const paginationHearts = indicator.locator('span[aria-hidden="true"]');
  await expect(paginationHearts).toHaveCount(2);
  await expect(paginationHearts).toHaveText(["♡", "♡"]);
  await expect(indicator).toContainText(/Page 1 of/u);
  const totalPages = Number(
    (await indicator.textContent())?.match(/Page 1 of (\d+)/u)?.[1],
  );
  expect(totalPages).toBeGreaterThan(1);

  const firstPage = await reader.locator("[data-message-full]").textContent();
  expect(firstPage).toContain("Memory 1 stays close");
  await pagination.getByRole("button", { name: "Next message page" }).click();
  await expect(indicator).toContainText("Page 2 of");
  await expect(
    pagination.getByRole("button", { name: "Previous message page" }),
  ).toBeEnabled();
  expect(await reader.locator("[data-message-full]").textContent()).not.toBe(
    firstPage,
  );
});

test("public Secret Letter gallery keeps lazy images and failed-image fallback", async ({
  page,
}) => {
  const gallerySlug = "fixture-letter-gallery";
  const unavailableImageId = "40000000-0000-4000-8000-000000000001";

  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.route(`**/p/${gallerySlug}/media/${unavailableImageId}`, (route) =>
    route.fulfill({ status: 503, body: "unavailable" }),
  );
  await page.route(
    `**/p/${gallerySlug}/media/40000000-0000-4000-8000-000000000002`,
    (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480"><rect width="720" height="480" fill="#f2e6dc"/></svg>',
      }),
  );

  await page.goto(`/p/${gallerySlug}?opening=1`);

  const gallery = page.getByRole("region", {
    name: /Every version of life is better with you in it/u,
  });
  const memoryList = gallery.getByRole("list", { name: "Letter memories" });
  await expect(gallery).toBeVisible();

  const availableMemory = memoryList.getByRole("img", {
    name: "Second saved memory",
  });
  await expect(availableMemory).toHaveAttribute("loading", "lazy");
  await availableMemory.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      availableMemory.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);

  await expect(memoryList.getByRole("status")).toContainText(
    "This image is unavailable right now.",
  );
});

test("public registry mismatch and unknown identity are unavailable while legacy identity stays compatible", async ({
  page,
}) => {
  for (const slug of ["fixture-letter-mismatched", "fixture-letter-unknown"]) {
    await page.goto(`/p/${slug}?opening=1`);
    await expect(
      page.getByRole("heading", { name: "This letter is not available." }),
    ).toBeVisible();
    await expect(page).toHaveTitle(/Letter unavailable/);
    await expect(
      page.getByText("These words belong to the published letter.", {
        exact: false,
      }),
    ).toHaveCount(0);
  }
  await page.goto("/p/fixture-letter-legacy?opening=1");
  await expect(page).toHaveTitle(/A Secret Letter on Letterly/);
  await expect(
    page.getByText("Dear Fixture Reader,", { exact: true }),
  ).toBeVisible();
});

test("public Birthday Wish candle ritual unfolds keepsake card and preserves locked boundary", async ({
  page,
  request,
}) => {
  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/p/fixture-birthday");
  await expect(page).toHaveTitle(/A Birthday Wish on Letterly/);
  await expect(page.locator('meta[name="letterly-template"]')).toHaveAttribute(
    "content",
    "birthday-wish",
  );
  const candleButton = page.getByRole("button", {
    name: "Blow out the candle and open your birthday wish",
    exact: true,
  });
  await expect(candleButton).toBeVisible();
  await candleButton.focus();
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Happy Birthday, Birthday Reader",
      exact: true,
    }),
  ).toBeFocused();
  await expect(
    page.getByText("Dear Birthday Reader,", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByText("Wishing you the brightest birthday and a year full of joy.", {
        exact: false,
      })
      .first(),
  ).toBeVisible();

  await page.goto("/p/fixture-birthday-locked");
  await expect(
    page.getByText("This letter is protected.", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("[data-password-input]")).toBeFocused();
  const lockedHtml = await (
    await request.get("/p/fixture-birthday-locked")
  ).text();
  expect(lockedHtml).not.toContain(
    "Wishing you the brightest birthday and a year full of joy.",
  );
});

test("public Anniversary Keepsake ribbon ritual unfolds keepsake card and preserves locked boundary", async ({
  page,
  request,
}) => {
  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/p/fixture-anniversary");
  await expect(page).toHaveTitle(/An Anniversary Keepsake on Letterly/);
  await expect(page.locator('meta[name="letterly-template"]')).toHaveAttribute(
    "content",
    "anniversary-keepsake",
  );
  const ribbonButton = page.getByRole("button", {
    name: "Untie the ribbon and open your anniversary keepsake",
    exact: true,
  });
  await expect(ribbonButton).toBeVisible();
  const ribbonBox = await ribbonButton.boundingBox();
  expect(ribbonBox).not.toBeNull();
  expect(ribbonBox!.width).toBeGreaterThanOrEqual(44);
  expect(ribbonBox!.height).toBeGreaterThanOrEqual(44);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await ribbonButton.focus();
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Happy Anniversary, Anniversary Reader",
      exact: true,
    }),
  ).toBeFocused();
  await expect(
    page.getByText("Dear Anniversary Reader,", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByText(
        "Thank you for every quiet evening and shared milestone together.",
        { exact: false },
      )
      .first(),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const retieButton = page.getByRole("button", {
    name: "Re-tie ribbon",
    exact: true,
  });
  await retieButton.click();
  await expect(ribbonButton).toBeVisible();
  await expect(ribbonButton).toBeFocused();

  await page.goto("/p/fixture-anniversary-locked");
  await expect(
    page.getByText("This letter is protected.", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("[data-password-input]")).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const lockedHtml = await (
    await request.get("/p/fixture-anniversary-locked")
  ).text();
  expect(lockedHtml).not.toContain(
    "Thank you for every quiet evening and shared milestone together.",
  );
});

test("public Month by Month calendar ritual unfolds keepsake card and preserves locked boundary", async ({
  page,
  request,
}) => {
  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/p/fixture-monthsary");
  await expect(page).toHaveTitle(/A Month by Month Keepsake on Letterly/);
  await expect(page.locator('meta[name="letterly-template"]')).toHaveAttribute(
    "content",
    "month-by-month",
  );
  const calendarButton = page.getByRole("button", {
    name: "Turn the calendar page and open your monthsary letter",
    exact: true,
  });
  await expect(calendarButton).toBeVisible();
  const calendarBox = await calendarButton.boundingBox();
  expect(calendarBox).not.toBeNull();
  expect(calendarBox!.width).toBeGreaterThanOrEqual(44);
  expect(calendarBox!.height).toBeGreaterThanOrEqual(44);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await calendarButton.focus();
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Happy Monthsary, Monthsary Reader",
      exact: true,
    }),
  ).toBeFocused();
  await expect(
    page.getByText("Dear Monthsary Reader,", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByText(
        "Thank you for turning every ordinary week into my favorite page.",
        { exact: false },
      )
      .first(),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const turnBackButton = page.getByRole("button", {
    name: "Turn back calendar",
    exact: true,
  });
  await turnBackButton.click();
  await expect(calendarButton).toBeVisible();
  await expect(calendarButton).toBeFocused();

  await page.goto("/p/fixture-monthsary-locked");
  await expect(
    page.getByText("This letter is protected.", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("[data-password-input]")).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const lockedHtml = await (
    await request.get("/p/fixture-monthsary-locked")
  ).text();
  expect(lockedHtml).not.toContain(
    "Thank you for turning every ordinary week into my favorite page.",
  );
});

test("Month by Month preview and rich public page cover motion, gallery, pagination, and eucalyptus audio", async ({
  page,
}) => {
  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.route("https://www.youtube.com/iframe_api", (route) =>
    route.abort(),
  );
  await page.route(
    "**/p/fixture-monthsary-rich/media/40000000-0000-4000-8000-000000000301",
    (route) => route.fulfill({ status: 503, body: "unavailable" }),
  );
  await page.route(
    "**/p/fixture-monthsary-rich/media/40000000-0000-4000-8000-000000000302",
    (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480"><rect width="720" height="480" fill="#0f322e"/></svg>',
      }),
  );

  // 1. Opened /preview/month-by-month must avoid nested <main> or duplicate <h1>
  await page.goto("/preview/month-by-month");
  const previewTurnButton = page.getByRole("button", {
    name: "Turn the calendar page and open your monthsary letter",
    exact: true,
  });
  await expect(previewTurnButton).toBeVisible();
  await previewTurnButton.click();
  await expect(page.getByText("Dear Nadia,", { exact: true })).toBeVisible();
  await expect(page.locator("main")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveCount(1);
  await waitForSettledPreviewReveal(page, "[data-mbm-letter-sheet]");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  // 2. Default-motion rich public page: corner peel, gallery, pagination, cool eucalyptus audio
  await page.goto("/p/fixture-monthsary-rich");
  const cornerButton = page.getByRole("button", {
    name: "Peel the curled calendar corner to open your monthsary letter",
    exact: true,
  });
  await expect(cornerButton).toBeVisible();
  await cornerButton.click();

  await expect(
    page.locator('[data-opened="true"][data-revealed="true"]'),
  ).toHaveCount(1);

  const memoryList = page.getByRole("list", { name: "Monthsary memories" });
  await expect(memoryList).toBeVisible();
  await expect(memoryList.getByText("FRAME 1", { exact: true })).toBeVisible();
  await expect(memoryList.getByText("FRAME 2", { exact: true })).toBeVisible();
  const availablePhoto = memoryList.getByRole("img", {
    name: "Saved eucalyptus walk frame",
  });
  await availablePhoto.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      availablePhoto.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(memoryList.getByRole("status")).toContainText(
    "This image is unavailable right now.",
  );

  const pagination = page.getByRole("navigation", {
    name: "Monthsary letter pages",
  });
  await pagination.scrollIntoViewIfNeeded();
  await expect(pagination).toBeVisible();
  await expect(pagination).toContainText(/Page 1 of/u);
  await pagination
    .getByRole("button", { name: "Go to next letter page" })
    .click();
  await expect(pagination).toContainText(/Page 2 of/u);

  const audioPlayer = page.getByRole("region", {
    name: "Audio player: Fixture Monthsary song",
  });
  await audioPlayer.scrollIntoViewIfNeeded();
  await audioPlayer
    .getByRole("button", { name: "Play Fixture Monthsary song on YouTube" })
    .click();
  await expect(audioPlayer).toHaveAttribute("data-tone", "eucalyptus");
  const noteBadgeColors = await audioPlayer
    .locator("[data-audio-note]")
    .evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
      };
    });
  expect(noteBadgeColors.backgroundColor).toBe("rgb(15, 118, 110)");
  expect(noteBadgeColors.color).toBe("rgb(240, 253, 250)");
  const progressBg = await audioPlayer
    .getByRole("slider", { name: "Song progress" })
    .evaluate((el) => window.getComputedStyle(el).backgroundImage);
  expect(progressBg).not.toContain("229, 0, 61");

  const muteButton = audioPlayer.getByRole("button", {
    name: "Mute song",
    exact: true,
  });
  await expect(muteButton).toBeVisible();
  await expect(muteButton).toHaveAttribute("aria-pressed", "false");
  await expect
    .poll(async () => (await muteButton.boundingBox())?.width ?? 0)
    .toBeGreaterThanOrEqual(44);
  await expect
    .poll(async () => (await muteButton.boundingBox())?.height ?? 0)
    .toBeGreaterThanOrEqual(44);
  const muteIconBox = await muteButton.locator("svg").boundingBox();
  expect(muteIconBox).not.toBeNull();
  expect(muteIconBox!.width).toBeGreaterThan(0);
  expect(muteIconBox!.height).toBeGreaterThan(0);
  await muteButton.click();
  const unmuteButton = audioPlayer.getByRole("button", {
    name: "Unmute song",
    exact: true,
  });
  await expect(unmuteButton).toHaveAttribute("aria-pressed", "true");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("public Pressed Note seal ritual unfolds keepsake card and preserves locked boundary", async ({
  page,
  request,
}) => {
  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/p/fixture-thank-you");
  await expect(page).toHaveTitle(/A Pressed Note on Letterly/);
  await expect(page.locator('meta[name="letterly-template"]')).toHaveAttribute(
    "content",
    "pressed-note",
  );
  const openNoteButton = page.getByRole("button", {
    name: "Break the seal and open your thank you note",
    exact: true,
  });
  await expect(openNoteButton).toBeVisible();
  const buttonBox = await openNoteButton.boundingBox();
  expect(buttonBox).not.toBeNull();
  expect(buttonBox!.width).toBeGreaterThanOrEqual(44);
  expect(buttonBox!.height).toBeGreaterThanOrEqual(44);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await openNoteButton.focus();
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Thank You, Grateful Reader",
      exact: true,
    }),
  ).toBeFocused();
  await expect(
    page.getByText("Dear Grateful Reader,", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByText(
        "Thank you for showing up with such steady kindness whenever it mattered most.",
        { exact: false },
      )
      .first(),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const noteCardTwo = page.getByRole("button", { name: /NOTE 2/u });
  await expect(noteCardTwo).toHaveAttribute("aria-pressed", "false");
  await noteCardTwo.click();
  await expect(noteCardTwo).toHaveAttribute("aria-pressed", "true");

  const pressLeafButton = page.getByRole("button", {
    name: "Press a leaf on this note",
    exact: true,
  });
  await expect(pressLeafButton).toHaveAttribute("aria-pressed", "false");
  await pressLeafButton.click();
  await expect(
    page.getByRole("button", {
      name: "Leaf pressed in thanks",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");

  const reportTrigger = page.getByRole("link", {
    name: "Report this letter",
    exact: true,
  });
  await reportTrigger.scrollIntoViewIfNeeded();
  await reportTrigger.click();
  const reportDialog = page.getByRole("dialog", { name: "Report this page" });
  await expect(reportDialog).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await reportDialog
    .getByRole("button", { name: "Close report dialog", exact: true })
    .click();
  await expect(reportDialog).toBeHidden();

  const tuckBackButton = page.getByRole("button", {
    name: "Tuck note back in",
    exact: true,
  });
  await tuckBackButton.click();
  await expect(openNoteButton).toBeVisible();
  await expect(openNoteButton).toBeFocused();
  await openNoteButton.click();
  await expect(
    page.getByText("Dear Grateful Reader,", { exact: true }),
  ).toBeVisible();

  await page.goto("/p/fixture-thank-you-locked");
  await expect(
    page.getByText("This letter is protected.", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("[data-password-input]")).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const lockedHtml = await (
    await request.get("/p/fixture-thank-you-locked")
  ).text();
  expect(lockedHtml).not.toContain(
    "Thank you for showing up with such steady kindness whenever it mattered most.",
  );
});

test("Pressed Note preview and rich public page cover motion, gallery, pagination, and sage audio", async ({
  page,
}) => {
  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.route("https://www.youtube.com/iframe_api", (route) =>
    route.abort(),
  );
  await page.route(
    "**/p/fixture-thank-you-rich/media/40000000-0000-4000-8000-000000000401",
    (route) => route.fulfill({ status: 503, body: "unavailable" }),
  );
  await page.route(
    "**/p/fixture-thank-you-rich/media/40000000-0000-4000-8000-000000000402",
    (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480"><rect width="720" height="480" fill="#ebf2ed"/></svg>',
      }),
  );

  // 1. Opened /preview/pressed-note must avoid nested <main> or duplicate <h1>
  await page.goto("/preview/pressed-note");
  const previewOpenButton = page.getByRole("button", {
    name: "Break the seal and open your thank you note",
    exact: true,
  });
  await expect(previewOpenButton).toBeVisible();
  await previewOpenButton.click();
  await expect(page.getByText("Dear Hannah,", { exact: true })).toBeVisible();
  await expect(page.locator("main")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveCount(1);
  await waitForSettledPreviewReveal(page, "[data-pn-letter-sheet]");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  // 2. Default-motion rich public page: embossed seal click, gallery, pagination, sage audio
  await page.goto("/p/fixture-thank-you-rich");
  const sealButton = page.getByRole("button", {
    name: "Break the embossed botanical seal to open your thank you note",
    exact: true,
  });
  await expect(sealButton).toBeVisible();
  await sealButton.click();

  await expect(
    page.locator('[data-opened="true"][data-revealed="true"]'),
  ).toHaveCount(1);

  const memoryList = page.getByRole("list", { name: "Thank you memories" });
  await expect(memoryList).toBeVisible();
  await expect(memoryList.getByText("FRAME 1", { exact: true })).toBeVisible();
  await expect(memoryList.getByText("FRAME 2", { exact: true })).toBeVisible();
  const availablePhoto = memoryList.getByRole("img", {
    name: "Saved sunlit sage walk frame",
  });
  await availablePhoto.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      availablePhoto.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(memoryList.getByRole("status")).toContainText(
    "This image is unavailable right now.",
  );

  const pagination = page.getByRole("navigation", {
    name: "Thank you letter pages",
  });
  await pagination.scrollIntoViewIfNeeded();
  await expect(pagination).toBeVisible();
  await expect(pagination).toContainText(/Page 1 of/u);
  await pagination
    .getByRole("button", { name: "Go to next letter page" })
    .click();
  await expect(pagination).toContainText(/Page 2 of/u);

  const audioPlayer = page.getByRole("region", {
    name: "Audio player: Fixture Gratitude song",
  });
  await audioPlayer.scrollIntoViewIfNeeded();
  await audioPlayer
    .getByRole("button", { name: "Play Fixture Gratitude song on YouTube" })
    .click();
  await expect(audioPlayer).toHaveAttribute("data-tone", "sage");
  const noteBadgeColors = await audioPlayer
    .locator("[data-audio-note]")
    .evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
      };
    });
  expect(noteBadgeColors.backgroundColor).toBe("rgb(43, 83, 66)");
  expect(noteBadgeColors.color).toBe("rgb(250, 248, 244)");
  const progressBg = await audioPlayer
    .getByRole("slider", { name: "Song progress" })
    .evaluate((el) => window.getComputedStyle(el).backgroundImage);
  expect(progressBg).not.toContain("229, 0, 61");

  const muteButton = audioPlayer.getByRole("button", {
    name: "Mute song",
    exact: true,
  });
  await expect(muteButton).toBeVisible();
  await expect(muteButton).toHaveAttribute("aria-pressed", "false");
  await expect
    .poll(async () => (await muteButton.boundingBox())?.width ?? 0)
    .toBeGreaterThanOrEqual(44);
  await expect
    .poll(async () => (await muteButton.boundingBox())?.height ?? 0)
    .toBeGreaterThanOrEqual(44);
  const muteIconBox = await muteButton.locator("svg").boundingBox();
  expect(muteIconBox).not.toBeNull();
  expect(muteIconBox!.width).toBeGreaterThan(0);
  expect(muteIconBox!.height).toBeGreaterThan(0);
  await muteButton.click();
  const unmuteButton = audioPlayer.getByRole("button", {
    name: "Unmute song",
    exact: true,
  });
  await expect(unmuteButton).toHaveAttribute("aria-pressed", "true");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("public Golden Tribute clasp ritual unfolds keepsake card and preserves locked boundary", async ({
  page,
  request,
}) => {
  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/p/fixture-appreciation");
  await expect(page).toHaveTitle(/A Golden Tribute on Letterly/);
  await expect(page.locator('meta[name="letterly-template"]')).toHaveAttribute(
    "content",
    "golden-tribute",
  );
  const openFolioButton = page.getByRole("button", {
    name: "Unclasp the brass bookmark and open your appreciation folio",
    exact: true,
  });
  await expect(openFolioButton).toBeVisible();
  const buttonBox = await openFolioButton.boundingBox();
  expect(buttonBox).not.toBeNull();
  expect(buttonBox!.width).toBeGreaterThanOrEqual(44);
  expect(buttonBox!.height).toBeGreaterThanOrEqual(44);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await openFolioButton.focus();
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Appreciation for Valued Reader",
      exact: true,
    }),
  ).toBeFocused();
  await expect(
    page.getByText("Dear Valued Reader,", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByText(
        "You bring rare steadiness and warmth to everything you touch, and we are grateful for you.",
        { exact: false },
      )
      .first(),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const pillarTwo = page.getByRole("button", { name: /PILLAR 2/u });
  await expect(pillarTwo).toHaveAttribute("aria-pressed", "false");
  await pillarTwo.click();
  await expect(pillarTwo).toHaveAttribute("aria-pressed", "true");

  const bookmarkButton = page.getByRole("button", {
    name: "Place a golden bookmark",
    exact: true,
  });
  await expect(bookmarkButton).toHaveAttribute("aria-pressed", "false");
  await bookmarkButton.click();
  await expect(
    page.getByRole("button", {
      name: "Bookmarked in gold",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");

  const reportTrigger = page.getByRole("link", {
    name: "Report this letter",
    exact: true,
  });
  await reportTrigger.scrollIntoViewIfNeeded();
  await reportTrigger.click();
  const reportDialog = page.getByRole("dialog", { name: "Report this page" });
  await expect(reportDialog).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await reportDialog
    .getByRole("button", { name: "Close report dialog", exact: true })
    .click();
  await expect(reportDialog).toBeHidden();

  const closeFolioButton = page.getByRole("button", {
    name: "Close folio cover",
    exact: true,
  });
  await closeFolioButton.click();
  await expect(openFolioButton).toBeVisible();
  await expect(openFolioButton).toBeFocused();
  await openFolioButton.click();
  await expect(
    page.getByText("Dear Valued Reader,", { exact: true }),
  ).toBeVisible();

  await page.goto("/p/fixture-appreciation-locked");
  await expect(
    page.getByText("This letter is protected.", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("[data-password-input]")).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const lockedHtml = await (
    await request.get("/p/fixture-appreciation-locked")
  ).text();
  expect(lockedHtml).not.toContain(
    "You bring rare steadiness and warmth to everything you touch, and we are grateful for you.",
  );
});

test("Golden Tribute preview and rich public page cover motion, gallery, pagination, and amber audio", async ({
  page,
}) => {
  await page.route("**/p/*/visit**", (route) =>
    route.fulfill({ json: { viewId: null } }),
  );
  await page.route("https://www.youtube.com/iframe_api", (route) =>
    route.abort(),
  );
  await page.route(
    "**/p/fixture-appreciation-rich/media/40000000-0000-4000-8000-000000000501",
    (route) => route.fulfill({ status: 503, body: "unavailable" }),
  );
  await page.route(
    "**/p/fixture-appreciation-rich/media/40000000-0000-4000-8000-000000000502",
    (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480"><rect width="720" height="480" fill="#f7eedb"/></svg>',
      }),
  );

  // 1. Opened /preview/golden-tribute must avoid nested <main> or duplicate <h1>
  await page.goto("/preview/golden-tribute");
  const previewOpenButton = page.getByRole("button", {
    name: "Unclasp the brass bookmark and open your appreciation folio",
    exact: true,
  });
  await expect(previewOpenButton).toBeVisible();
  await previewOpenButton.click();
  await expect(page.getByText("Dear Marcus,", { exact: true })).toBeVisible();
  await expect(page.locator("main")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveCount(1);
  await waitForSettledPreviewReveal(page, "[data-gt-letter-sheet]");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  // 2. Default-motion rich public page: brass bookmark clasp click, gallery, pagination, amber audio
  await page.goto("/p/fixture-appreciation-rich");
  const claspButton = page.getByRole("button", {
    name: "Unclasp the engraved brass bookmark to open your appreciation folio",
    exact: true,
  });
  await expect(claspButton).toBeVisible();
  await claspButton.click();

  await expect(
    page.locator('[data-opened="true"][data-revealed="true"]'),
  ).toHaveCount(1);

  const memoryList = page.getByRole("list", { name: "Appreciation memories" });
  await expect(memoryList).toBeVisible();
  await expect(memoryList.getByText("FRAME 1", { exact: true })).toBeVisible();
  await expect(memoryList.getByText("FRAME 2", { exact: true })).toBeVisible();
  const availablePhoto = memoryList.getByRole("img", {
    name: "Saved gilded amber walk frame",
  });
  await availablePhoto.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      availablePhoto.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(memoryList.getByRole("status")).toContainText(
    "This image is unavailable right now.",
  );

  const pagination = page.getByRole("navigation", {
    name: "Appreciation letter pages",
  });
  await pagination.scrollIntoViewIfNeeded();
  await expect(pagination).toBeVisible();
  await expect(pagination).toContainText(/Page 1 of/u);
  await pagination
    .getByRole("button", { name: "Go to next letter page" })
    .click();
  await expect(pagination).toContainText(/Page 2 of/u);

  const audioPlayer = page.getByRole("region", {
    name: "Audio player: Fixture Appreciation song",
  });
  await audioPlayer.scrollIntoViewIfNeeded();
  await audioPlayer
    .getByRole("button", {
      name: "Play Fixture Appreciation song on YouTube",
    })
    .click();
  await expect(audioPlayer).toHaveAttribute("data-tone", "amber");
  const noteBadgeColors = await audioPlayer
    .locator("[data-audio-note]")
    .evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
      };
    });
  expect(noteBadgeColors.backgroundColor).toBe("rgb(120, 75, 17)");
  expect(noteBadgeColors.color).toBe("rgb(255, 253, 250)");
  const progressBg = await audioPlayer
    .getByRole("slider", { name: "Song progress" })
    .evaluate((el) => window.getComputedStyle(el).backgroundImage);
  expect(progressBg).not.toContain("229, 0, 61");

  const muteButton = audioPlayer.getByRole("button", {
    name: "Mute song",
    exact: true,
  });
  await expect(muteButton).toBeVisible();
  await expect(muteButton).toHaveAttribute("aria-pressed", "false");
  await expect
    .poll(async () => (await muteButton.boundingBox())?.width ?? 0)
    .toBeGreaterThanOrEqual(44);
  await expect
    .poll(async () => (await muteButton.boundingBox())?.height ?? 0)
    .toBeGreaterThanOrEqual(44);
  const muteIconBox = await muteButton.locator("svg").boundingBox();
  expect(muteIconBox).not.toBeNull();
  expect(muteIconBox!.width).toBeGreaterThan(0);
  expect(muteIconBox!.height).toBeGreaterThan(0);
  await muteButton.click();
  const unmuteButton = audioPlayer.getByRole("button", {
    name: "Unmute song",
    exact: true,
  });
  await expect(unmuteButton).toHaveAttribute("aria-pressed", "true");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
