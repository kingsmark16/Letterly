import { expect, test } from "@playwright/test";
import { ownerPage, pageId } from "./fixtures/owner-page";
import { installOwnerEditorRoutes } from "./support/owner-editor";
import { verifyAudioPlayerMotion } from "./audio-player-motion-check";

test("uploaded audio motion waits for playing and retains its angle on pause and resume", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const owner = {
    ...ownerPage(
      1,
      "Avery",
      "A message worth keeping.",
      "2026-08-20T00:05:00.000Z",
    ),
    audio: {
      audioId: "88888888-8888-4888-8888-888888888888",
      state: "READY",
      mediaUrl: `/api/v1/pages/${pageId}/audio`,
      title: "Our song",
      sourceMimeType: "audio/mpeg",
      sourceByteSize: 3,
      durationMilliseconds: 180000,
      failureCode: null,
    },
  };
  await installOwnerEditorRoutes(page, owner);
  await page.goto(`/dashboard/pages/${pageId}/edit?section=content`);
  await page.getByRole("tab", { name: "Music", exact: true }).click();
  await verifyAudioPlayerMotion(
    page.getByRole("region", { name: "Audio player: Our song" }),
  );
});

test.beforeEach(async ({ page }) => {
  await installOwnerEditorRoutes(page);
});

test("owner error recovery uses the canonical button and opens saved content after retry", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let allowRead = false;
  await page.route(`**/api/v1/pages/${pageId}`, (route) =>
    allowRead
      ? route.fulfill({
          status: 200,
          json: ownerPage(
            1,
            "Avery",
            "A message worth keeping.",
            "2026-08-20T00:05:00.000Z",
          ),
        })
      : route.fulfill({
          status: 503,
          json: {
            statusCode: 503,
            code: "SERVICE_UNAVAILABLE",
            message:
              "The saved letter is temporarily unavailable. Please try again.",
            requestId: "44444444-4444-4444-8444-444444444444",
          },
        }),
  );
  await page.goto(`/dashboard/pages/${pageId}/edit?section=content`);
  const alert = page
    .getByRole("alert")
    .filter({ hasText: "We could not open this letter." });
  await expect(alert).toContainText(
    "The saved letter is temporarily unavailable.",
  );
  await expect(alert).toContainText("44444444-4444-4444-8444-444444444444");
  const retry = alert.getByRole("button", { name: "Try again", exact: true });
  await expect(retry).toHaveAttribute("data-variant", "primary");
  await expect(retry).toHaveCSS("background-color", "rgb(139, 41, 70)");
  await expect(retry).toHaveCSS("color", "rgb(255, 253, 253)");
  await expect(retry).toHaveCSS("padding", "12px 24px");
  await expect(retry).toHaveCSS("border-radius", "12px");
  expect((await retry.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press("Tab");
  await retry.focus();
  await expect(retry).toHaveCSS("outline-style", "solid");
  await expect(retry).toHaveCSS("outline-width", "2px");
  allowRead = true;
  await retry.press("Enter");
  await expect(alert).toHaveCount(0);
  await expect(page.getByLabel("Your message")).toHaveValue(
    "A message worth keeping.",
  );
  await expect(page.getByLabel("To (required)")).toHaveValue("Avery");
  expect(errors).toEqual([]);
});

for (const status of ["DRAFT", "PUBLISHED"] as const) {
  test(`${status} review controls preserve compact geometry and checklist navigation`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route(`**/api/v1/pages/${pageId}`, (route) =>
      route.fulfill({
        status: 200,
        json: {
          ...ownerPage(
            1,
            "Avery",
            "A message worth keeping.",
            "2026-08-20T00:05:00.000Z",
          ),
          status,
          canonicalUrl:
            status === "PUBLISHED"
              ? "http://127.0.0.1:3100/p/draft-test"
              : null,
        },
      }),
    );
    await page.goto(`/dashboard/pages/${pageId}/edit?section=overview`);
    const review = page.getByRole("region", {
      name: "Review and share",
      exact: true,
    });
    const card = review.locator('section[data-slot="card"]');
    await expect(card).toBeVisible();
    for (const [width, height, paddingBlock, paddingInline] of [
      [320, 640, 8, 8],
      [639, 900, 8, 8],
      [640, 900, 12, 12],
      [1023, 900, 12, 12],
      [1024, 900, 16, 16],
      [1151, 900, 16, 16],
      [1152, 639, 16, 16],
      [1152, 640, 6, 16],
      [1440, 900, 6, 16],
    ] as const) {
      await page.setViewportSize({ width, height });
      await expect(card).toHaveCSS("padding-top", `${paddingBlock}px`);
      await expect(card).toHaveCSS("padding-bottom", `${paddingBlock}px`);
      await expect(card).toHaveCSS("padding-left", `${paddingInline}px`);
      await expect(card).toHaveCSS("border-radius", "16px");
      await expect(card).toHaveCSS("border-top-width", "0px");
      await expect(card).toHaveCSS("flex", "1 1 auto");
      await expect(card).toHaveCSS("align-self", "stretch");
      const edit = review.getByRole("button", {
        name: "Edit letter",
        exact: true,
      });
      await expect(edit).toHaveCSS("min-height", "44px");
      expect((await edit.boundingBox())?.height).toBeCloseTo(44, 2);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await review
      .getByRole("button", { name: "Edit letter", exact: true })
      .click();
    await expect(page).toHaveURL(/section=content/u);
    await expect(page.getByLabel("Your message")).toHaveValue(
      "A message worth keeping.",
    );
    expect(errors).toEqual([]);
  });
}

test("Birthday Wish draft editor shows Words, Photos, and Music without Questions (AC-5)", async ({
  page,
}) => {
  await page.route(`**/api/v1/pages/${pageId}`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        ...ownerPage(
          1,
          "Elena",
          "Happy birthday to someone unforgettable.",
          "2026-08-20T00:05:00.000Z",
        ),
        template: {
          id: "55555555-5555-4555-8555-555555555555",
          key: "birthday-wish",
          name: "Birthday Wish",
          templateVersionId: "66666666-6666-4666-8666-666666666666",
          version: 1,
          registryKey: "birthday.birthday-wish",
        },
      },
    }),
  );

  await page.goto(`/dashboard/pages/${pageId}/edit?section=content`);
  const tablist = page.getByRole("tablist", { name: "Letter content areas" });
  await expect(
    tablist.getByRole("tab", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Questions", exact: true }),
  ).toHaveCount(0);

  await tablist.getByRole("tab", { name: "Music", exact: true }).click();
  await page
    .getByRole("group", { name: "Content navigation" })
    .getByRole("button", { name: "Finish", exact: true })
    .click();

  await expect(page).toHaveURL(/section=overview/u);
  const checklist = page.getByRole("region", {
    name: "Field checklist",
    exact: true,
  });
  await expect(
    checklist.getByRole("region", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Questions", exact: true }),
  ).toHaveCount(0);
});

test("Anniversary Keepsake draft editor shows Words, Photos, and Music without Questions (AC-5)", async ({
  page,
}) => {
  await page.route(`**/api/v1/pages/${pageId}`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        ...ownerPage(
          1,
          "Clara",
          "Happy anniversary to my favorite chapter.",
          "2026-08-20T00:05:00.000Z",
        ),
        template: {
          id: "77777777-7777-4777-8777-777777777777",
          key: "anniversary-keepsake",
          name: "Anniversary Keepsake",
          templateVersionId: "88888888-8888-4888-8888-888888888888",
          version: 1,
          registryKey: "anniversary.anniversary-keepsake",
        },
      },
    }),
  );

  await page.goto(`/dashboard/pages/${pageId}/edit?section=content`);
  const tablist = page.getByRole("tablist", { name: "Letter content areas" });
  await expect(
    tablist.getByRole("tab", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Questions", exact: true }),
  ).toHaveCount(0);

  await tablist.getByRole("tab", { name: "Music", exact: true }).click();
  await page
    .getByRole("group", { name: "Content navigation" })
    .getByRole("button", { name: "Finish", exact: true })
    .click();

  await expect(page).toHaveURL(/section=overview/u);
  const checklist = page.getByRole("region", {
    name: "Field checklist",
    exact: true,
  });
  await expect(
    checklist.getByRole("region", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Questions", exact: true }),
  ).toHaveCount(0);
});

test("Published Anniversary Keepsake Analytics hides Responses and inbox links (AC-5)", async ({
  page,
}) => {
  let submissionsRequested = false;
  await page.route(`**/api/v1/pages/${pageId}`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        ...ownerPage(
          2,
          "Clara",
          "Happy anniversary to my favorite chapter.",
          "2026-08-20T00:05:00.000Z",
        ),
        status: "PUBLISHED",
        template: {
          id: "77777777-7777-4777-8777-777777777777",
          key: "anniversary-keepsake",
          name: "Anniversary Keepsake",
          templateVersionId: "88888888-8888-4888-8888-888888888888",
          version: 1,
          registryKey: "anniversary.anniversary-keepsake",
        },
      },
    }),
  );
  await page.route(`**/api/v1/pages/${pageId}/analytics**`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        visitorDays: 30,
        views: 12,
        visitors: 5,
        totalResponses: 0,
        unreadResponses: 0,
        averageActiveSeconds: 42,
        measuredViews: 12,
        activity: [
          {
            date: "2026-08-20",
            views: 12,
            visitors: 5,
            responses: 0,
            averageActiveSeconds: 42,
            measuredViews: 12,
          },
        ],
      },
    }),
  );
  await page.route(`**/api/v1/pages/${pageId}/submissions**`, (route) => {
    submissionsRequested = true;
    return route.fulfill({
      status: 200,
      json: { items: [], nextCursor: null },
    });
  });

  await page.goto(`/dashboard/pages/${pageId}/edit?section=analytics`);
  await expect(page.getByText("Letter opens · last 30 days")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Recent responses" }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: /See all/u })).toHaveCount(0);
  await expect(page.getByText("Unread", { exact: true })).toHaveCount(0);
  expect(submissionsRequested).toBe(false);
});

test("Month by Month editor exposes Words, Photos, and Music without Questions (AC-5)", async ({
  page,
}) => {
  await page.route(`**/api/v1/pages/${pageId}`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        ...ownerPage(
          1,
          "Nadia",
          "Happy monthsary to my favorite person.",
          "2026-08-20T00:05:00.000Z",
        ),
        template: {
          id: "99999999-9999-4999-8999-999999999999",
          key: "month-by-month",
          name: "Month by Month",
          templateVersionId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          version: 1,
          registryKey: "monthsary.month-by-month",
        },
      },
    }),
  );

  await page.goto(`/dashboard/pages/${pageId}/edit?section=content`);
  const tablist = page.getByRole("tablist", { name: "Letter content areas" });
  await expect(
    tablist.getByRole("tab", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Questions", exact: true }),
  ).toHaveCount(0);

  await tablist.getByRole("tab", { name: "Music", exact: true }).click();
  await page
    .getByRole("group", { name: "Content navigation" })
    .getByRole("button", { name: "Finish", exact: true })
    .click();

  await expect(page).toHaveURL(/section=overview/u);
  const checklist = page.getByRole("region", {
    name: "Field checklist",
    exact: true,
  });
  await expect(
    checklist.getByRole("region", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Questions", exact: true }),
  ).toHaveCount(0);
});

test("Published Month by Month Analytics hides Responses and inbox links (AC-5)", async ({
  page,
}) => {
  let submissionsRequested = false;
  await page.route(`**/api/v1/pages/${pageId}`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        ...ownerPage(
          2,
          "Nadia",
          "Happy monthsary to my favorite person.",
          "2026-08-20T00:05:00.000Z",
        ),
        status: "PUBLISHED",
        template: {
          id: "99999999-9999-4999-8999-999999999999",
          key: "month-by-month",
          name: "Month by Month",
          templateVersionId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          version: 1,
          registryKey: "monthsary.month-by-month",
        },
      },
    }),
  );
  await page.route(`**/api/v1/pages/${pageId}/analytics**`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        visitorDays: 30,
        views: 9,
        visitors: 4,
        totalResponses: 0,
        unreadResponses: 0,
        averageActiveSeconds: 36,
        measuredViews: 9,
        activity: [
          {
            date: "2026-08-20",
            views: 9,
            visitors: 4,
            responses: 0,
            averageActiveSeconds: 36,
            measuredViews: 9,
          },
        ],
      },
    }),
  );
  await page.route(`**/api/v1/pages/${pageId}/submissions**`, (route) => {
    submissionsRequested = true;
    return route.fulfill({
      status: 200,
      json: { items: [], nextCursor: null },
    });
  });

  await page.goto(`/dashboard/pages/${pageId}/edit?section=analytics`);
  await expect(page.getByText("Letter opens · last 30 days")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Recent responses" }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: /See all/u })).toHaveCount(0);
  await expect(page.getByText("Unread", { exact: true })).toHaveCount(0);
  expect(submissionsRequested).toBe(false);
});

test("Pressed Note editor exposes Words, Photos, and Music without Questions and updates preview live (AC-5)", async ({
  page,
}) => {
  let savedRecipient = "Hannah";
  let version = 1;
  await page.route(`**/api/v1/pages/${pageId}`, async (route) => {
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON() as {
        recipientName?: string;
      };
      if (typeof body.recipientName === "string") {
        savedRecipient = body.recipientName;
      }
      version += 1;
    }
    await route.fulfill({
      status: 200,
      json: {
        ...ownerPage(
          version,
          savedRecipient,
          "Thank you for everything you do.",
          "2026-08-20T00:05:00.000Z",
        ),
        template: {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          key: "pressed-note",
          name: "Pressed Note",
          templateVersionId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
          version: 1,
          registryKey: "thank-you.pressed-note",
        },
      },
    });
  });

  await page.goto(`/dashboard/pages/${pageId}/edit?section=content`);
  const tablist = page.getByRole("tablist", { name: "Letter content areas" });
  await expect(
    tablist.getByRole("tab", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Questions", exact: true }),
  ).toHaveCount(0);

  await page.locator("#recipientName").fill("Elena");
  const previewTab = page.getByRole("tab", { name: "Preview", exact: true });
  if (await previewTab.isVisible()) {
    await previewTab.click();
  } else {
    await page.getByRole("button", { name: "Open editor sections" }).click();
    await page.getByRole("menuitem", { name: "Preview" }).click();
  }
  const previewFrame = page.frameLocator(
    'iframe[src="/editor-preview/pressed-note"]',
  );
  await expect(
    previewFrame.getByText("Elena", { exact: true }).first(),
  ).toBeVisible();

  const writeTab = page.getByRole("tab", { name: "Write", exact: true });
  if (await writeTab.isVisible()) {
    await writeTab.click();
  } else {
    await page.getByRole("button", { name: "Open editor sections" }).click();
    await page.getByRole("menuitem", { name: "Write" }).click();
  }

  await tablist.getByRole("tab", { name: "Music", exact: true }).click();
  await page
    .getByRole("group", { name: "Content navigation" })
    .getByRole("button", { name: "Finish", exact: true })
    .click();

  await expect(page).toHaveURL(/section=overview/u);
  const checklist = page.getByRole("region", {
    name: "Field checklist",
    exact: true,
  });
  await expect(
    checklist.getByRole("region", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Questions", exact: true }),
  ).toHaveCount(0);
});

test("Published Pressed Note Analytics and Settings hide Responses and reply copy (AC-5)", async ({
  page,
}) => {
  let submissionsRequested = false;
  await page.route(`**/api/v1/pages/${pageId}`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        ...ownerPage(
          2,
          "Hannah",
          "Thank you for everything you do.",
          "2026-08-20T00:05:00.000Z",
        ),
        status: "PUBLISHED",
        template: {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          key: "pressed-note",
          name: "Pressed Note",
          templateVersionId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
          version: 1,
          registryKey: "thank-you.pressed-note",
        },
      },
    }),
  );
  await page.route(`**/api/v1/pages/${pageId}/analytics**`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        visitorDays: 30,
        views: 7,
        visitors: 3,
        totalResponses: 0,
        unreadResponses: 0,
        averageActiveSeconds: 31,
        measuredViews: 7,
        activity: [
          {
            date: "2026-08-20",
            views: 7,
            visitors: 3,
            responses: 0,
            averageActiveSeconds: 31,
            measuredViews: 7,
          },
        ],
      },
    }),
  );
  await page.route(`**/api/v1/pages/${pageId}/submissions**`, (route) => {
    submissionsRequested = true;
    return route.fulfill({
      status: 200,
      json: { items: [], nextCursor: null },
    });
  });

  await page.goto(`/dashboard/pages/${pageId}/edit?section=analytics`);
  await expect(page.getByText("Letter opens · last 30 days")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Recent responses" }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: /See all/u })).toHaveCount(0);
  await expect(page.getByText("Unread", { exact: true })).toHaveCount(0);
  expect(submissionsRequested).toBe(false);

  await page.goto(`/dashboard/pages/${pageId}/edit?section=settings`);
  await expect(
    page.getByText(
      "Stop visits through the public link. Your letter stays saved.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Stop visits through the public link. Your letter and replies stay saved.",
      { exact: true },
    ),
  ).toHaveCount(0);
});

test("Golden Tribute editor exposes Words, Photos, and Music without Questions and updates preview live (AC-5)", async ({
  page,
}) => {
  let savedRecipient = "Marcus";
  let version = 1;
  await page.route(`**/api/v1/pages/${pageId}`, async (route) => {
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON() as {
        recipientName?: string;
      };
      if (typeof body.recipientName === "string") {
        savedRecipient = body.recipientName;
      }
      version += 1;
    }
    await route.fulfill({
      status: 200,
      json: {
        ...ownerPage(
          version,
          savedRecipient,
          "You mean more to everyone here than you realize.",
          "2026-08-20T00:05:00.000Z",
        ),
        template: {
          id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          key: "golden-tribute",
          name: "Golden Tribute",
          templateVersionId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
          version: 1,
          registryKey: "appreciation.golden-tribute",
        },
      },
    });
  });

  await page.goto(`/dashboard/pages/${pageId}/edit?section=content`);
  const tablist = page.getByRole("tablist", { name: "Letter content areas" });
  await expect(
    tablist.getByRole("tab", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    tablist.getByRole("tab", { name: "Questions", exact: true }),
  ).toHaveCount(0);

  await page.locator("#recipientName").fill("Devon");
  const previewTab = page.getByRole("tab", { name: "Preview", exact: true });
  if (await previewTab.isVisible()) {
    await previewTab.click();
  } else {
    await page.getByRole("button", { name: "Open editor sections" }).click();
    await page.getByRole("menuitem", { name: "Preview" }).click();
  }
  const previewFrame = page.frameLocator(
    'iframe[src="/editor-preview/golden-tribute"]',
  );
  await expect(
    previewFrame.getByText("Devon", { exact: true }).first(),
  ).toBeVisible();

  const writeTab = page.getByRole("tab", { name: "Write", exact: true });
  if (await writeTab.isVisible()) {
    await writeTab.click();
  } else {
    await page.getByRole("button", { name: "Open editor sections" }).click();
    await page.getByRole("menuitem", { name: "Write" }).click();
  }

  await tablist.getByRole("tab", { name: "Music", exact: true }).click();
  await page
    .getByRole("group", { name: "Content navigation" })
    .getByRole("button", { name: "Finish", exact: true })
    .click();

  await expect(page).toHaveURL(/section=overview/u);
  const checklist = page.getByRole("region", {
    name: "Field checklist",
    exact: true,
  });
  await expect(
    checklist.getByRole("region", { name: "Words", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Photos", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Music", exact: true }),
  ).toBeVisible();
  await expect(
    checklist.getByRole("region", { name: "Questions", exact: true }),
  ).toHaveCount(0);
});

test("Published Golden Tribute Analytics and Settings hide Responses and reply copy (AC-5)", async ({
  page,
}) => {
  let submissionsRequested = false;
  await page.route(`**/api/v1/pages/${pageId}`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        ...ownerPage(
          2,
          "Marcus",
          "You mean more to everyone here than you realize.",
          "2026-08-20T00:05:00.000Z",
        ),
        status: "PUBLISHED",
        template: {
          id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          key: "golden-tribute",
          name: "Golden Tribute",
          templateVersionId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
          version: 1,
          registryKey: "appreciation.golden-tribute",
        },
      },
    }),
  );
  await page.route(`**/api/v1/pages/${pageId}/analytics**`, (route) =>
    route.fulfill({
      status: 200,
      json: {
        visitorDays: 30,
        views: 11,
        visitors: 5,
        totalResponses: 0,
        unreadResponses: 0,
        averageActiveSeconds: 42,
        measuredViews: 11,
        activity: [
          {
            date: "2026-08-20",
            views: 11,
            visitors: 5,
            responses: 0,
            averageActiveSeconds: 42,
            measuredViews: 11,
          },
        ],
      },
    }),
  );
  await page.route(`**/api/v1/pages/${pageId}/submissions**`, (route) => {
    submissionsRequested = true;
    return route.fulfill({
      status: 200,
      json: { items: [], nextCursor: null },
    });
  });

  await page.goto(`/dashboard/pages/${pageId}/edit?section=analytics`);
  await expect(page.getByText("Letter opens · last 30 days")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Recent responses" }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: /See all/u })).toHaveCount(0);
  await expect(page.getByText("Unread", { exact: true })).toHaveCount(0);
  expect(submissionsRequested).toBe(false);

  await page.goto(`/dashboard/pages/${pageId}/edit?section=settings`);
  await expect(
    page.getByText(
      "Stop visits through the public link. Your letter stays saved.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Stop visits through the public link. Your letter and replies stay saved.",
      { exact: true },
    ),
  ).toHaveCount(0);
});
