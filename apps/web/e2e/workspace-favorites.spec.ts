import AxeBuilder from "@axe-core/playwright";
import { chooseYourHeartDefaultGraph } from "@letterly/templates";
import { expect, test, type Page } from "@playwright/test";
import { ownerPage, pageId, session } from "./fixtures/owner-page";

const secondPageId = "44444444-4444-4444-8444-444444444444";
const cyhPageId = "77777777-7777-4777-8777-777777777777";
const secretLetterTemplateId = "33333333-3333-4333-8333-333333333333";
const secretLetterVersionId = "22222222-2222-4222-8222-222222222222";
const cyhTemplateId = "88888888-8888-4888-8888-888888888888";
const cyhVersionId = "99999999-9999-4999-8999-999999999999";

const publishedSummary = {
  id: pageId,
  recipientLabel: "Mia",
  status: "PUBLISHED" as const,
  contentVersion: 3,
  preview: { title: "For Mia" },
  template: {
    id: secretLetterTemplateId,
    key: "secret-letter",
    name: "Secret Letter",
    templateVersionId: secretLetterVersionId,
    version: 1,
    registryKey: "confession.secret-letter",
  },
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-05T10:00:00.000Z",
};

const archivedSummary = {
  ...publishedSummary,
  id: secondPageId,
  recipientLabel: "Noah",
  status: "ARCHIVED" as const,
  preview: { title: "Archived keepsake" },
};

const favoriteTemplateSummary = {
  id: secretLetterTemplateId,
  categoryKey: "confession",
  categoryName: "Confession",
  key: "secret-letter",
  name: "Secret Letter",
  description: "A romantic letter with optional interactive features.",
  displayOrder: 1,
  currentVersion: {
    id: secretLetterVersionId,
    version: 1,
    capabilities: [
      "recipient-name",
      "main-message",
      "images",
      "music",
      "questions",
      "password-protection",
    ],
    audioCapability: "optional" as const,
  },
  favoritedAt: "2026-12-08T07:00:00.000Z",
};

async function expectNoAxeViolations(page: Page): Promise<void> {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations).toEqual([]);
}

test.describe("Workspace Favorites", () => {
  test("signed out visitors see DashboardShell sign-in prompt and zero /favorites/ids requests on catalog", async ({
    page,
  }) => {
    let favoritesIdsRequests = 0;
    await page.route("**/api/auth/get-session**", (route) =>
      route.fulfill({ status: 200, json: null }),
    );
    await page.route("**/api/v1/favorites/ids", (route) => {
      favoritesIdsRequests += 1;
      return route.fulfill({
        status: 401,
        json: {
          statusCode: 401,
          code: "UNAUTHENTICATED",
          message: "Authentication required",
          requestId: "55555555-5555-4555-8555-555555555555",
        },
      });
    });

    await page.goto("/dashboard/favorites");
    const signInLink = page.getByRole("link", { name: "Sign in to continue" });
    await expect(signInLink).toBeVisible();
    await expect(signInLink).toHaveAttribute(
      "href",
      "/sign-in?returnTo=%2Fdashboard%2Ffavorites",
    );

    await page.goto("/templates?category=confession");
    const starButton = page
      .getByRole("button", { name: "Favorite Secret Letter" })
      .first();
    await expect(starButton).toBeVisible();
    await expect(starButton).toBeEnabled();
    expect(favoritesIdsRequests).toBe(0);

    await starButton.click();
    await expect(page).toHaveURL(
      /\/sign-in\?returnTo=%2Ftemplates%3Fcategory%3Dconfession$/,
    );
    expect(favoritesIdsRequests).toBe(0);
  });

  test("stars pages from My Pages and editor, manages Favorites tabs with focus transfer, and passes Axe", async ({
    page,
    isMobile,
  }, testInfo) => {
    const favoritePageIds = new Set<string>([secondPageId]);
    const favoriteTemplateIds = new Set<string>();
    const favoritedAtById = new Map<string, string>([
      [secondPageId, "2026-12-08T06:00:00.000Z"],
    ]);

    await page.route("**/api/auth/get-session**", (route) =>
      route.fulfill({ status: 200, json: session }),
    );
    await page.route("**/api/v1/pages?*", (route) =>
      route.fulfill({
        status: 200,
        json: { items: [publishedSummary, archivedSummary], nextCursor: null },
      }),
    );
    await page.route(`**/api/v1/pages/${pageId}`, (route) =>
      route.fulfill({
        status: 200,
        json: ownerPage(
          3,
          "Mia",
          "Dear Mia, thank you.",
          "2026-12-05T10:00:00.000Z",
        ),
      }),
    );
    await page.route(`**/api/v1/pages/${pageId}/questions`, (route) =>
      route.fulfill({ status: 200, json: [] }),
    );
    await page.route(`**/api/v1/pages/${pageId}/submissions**`, (route) =>
      route.fulfill({
        status: 200,
        json: { items: [], unreadCount: 0, nextCursor: null },
      }),
    );
    await page.route("**/api/v1/favorites/ids", (route) =>
      route.fulfill({
        status: 200,
        json: {
          pageIds: [...favoritePageIds],
          templateIds: [...favoriteTemplateIds],
        },
      }),
    );
    await page.route("**/api/v1/favorites/pages*", (route) => {
      const items = [publishedSummary, archivedSummary]
        .filter((item) => favoritePageIds.has(item.id))
        .map((item) => ({
          ...item,
          favoritedAt:
            favoritedAtById.get(item.id) ?? "2026-12-08T07:00:00.000Z",
        }));
      return route.fulfill({
        status: 200,
        json: { items, nextCursor: null },
      });
    });
    await page.route("**/api/v1/favorites/templates*", (route) => {
      const savedId = [...favoriteTemplateIds][0];
      return route.fulfill({
        status: 200,
        json: {
          items: savedId ? [{ ...favoriteTemplateSummary, id: savedId }] : [],
          nextCursor: null,
        },
      });
    });
    await page.route("**/api/v1/favorites/pages/*", (route) => {
      const targetId = new URL(route.request().url()).pathname
        .split("/")
        .at(-1)!;
      if (route.request().method() === "PUT") {
        favoritePageIds.add(targetId);
        const now = "2026-12-08T07:05:00.000Z";
        favoritedAtById.set(targetId, now);
        return route.fulfill({
          status: 200,
          json: { favorited: true, pageId: targetId, favoritedAt: now },
        });
      }
      if (route.request().method() === "DELETE") {
        favoritePageIds.delete(targetId);
        return route.fulfill({ status: 204 });
      }
      return route.continue();
    });

    await page.goto("/dashboard/pages");
    const starMia = page.getByRole("button", { name: "Favorite For Mia" });
    await expect(starMia).toBeVisible();
    await expect(starMia).toHaveAttribute("aria-pressed", "false");

    const starBox = await starMia.boundingBox();
    expect(starBox).not.toBeNull();
    expect(starBox!.width).toBeGreaterThanOrEqual(44);
    expect(starBox!.height).toBeGreaterThanOrEqual(44);

    // Ensure star button is never nested inside a link
    expect(
      await starMia.evaluate((element) => element.closest("a") === null),
    ).toBe(true);

    await starMia.click();
    await expect(
      page.getByRole("button", { name: "Remove For Mia from favorites" }),
    ).toHaveAttribute("aria-pressed", "true");

    // Verify editor header reflects active favorite state
    await page.goto(`/dashboard/pages/${pageId}/edit?section=content`);
    const editorStar = page.getByRole("button", {
      name: "Remove letter from favorites",
    });
    await expect(editorStar).toBeVisible();
    await expect(editorStar).toHaveAttribute("aria-pressed", "true");

    // Check /dashboard/favorites at 1440x768 on desktop for zero sidebar overflow
    if (!isMobile) {
      await page.setViewportSize({ width: 1440, height: 768 });
    }
    await page.goto("/dashboard/favorites");

    const pagesTab = page.getByRole("tab", { name: /Pages/ });
    const templatesTab = page.getByRole("tab", { name: /Templates/ });
    await expect(pagesTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-favorite-count="pages"]')).toHaveText("2");
    await expect(page.locator('[data-favorite-count="templates"]')).toHaveText(
      "0",
    );

    if (!isMobile) {
      const sidebar = page.locator("aside");
      const nav = page.getByRole("navigation", {
        name: "Workspace navigation",
      });
      const dims = await sidebar.evaluate((el) => ({
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
      }));
      const navDims = await nav.evaluate((el) => ({
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
      }));
      expect(dims.scrollHeight).toBeLessThanOrEqual(dims.clientHeight);
      expect(navDims.scrollHeight).toBeLessThanOrEqual(navDims.clientHeight);
    }

    // Published card routes to ?section=analytics, archived card shows Archived badge and ?section=content
    await expect(
      page.getByRole("link", { name: /Open published page "For Mia"/ }),
    ).toHaveAttribute(
      "href",
      `/dashboard/pages/${pageId}/edit?section=analytics`,
    );
    await expect(
      page.getByRole("link", {
        name: /Open archived page "Archived keepsake"/,
      }),
    ).toHaveAttribute(
      "href",
      `/dashboard/pages/${secondPageId}/edit?section=content`,
    );
    await expect(page.getByText("Favorited").first()).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("favorites-pages.png"),
      fullPage: true,
    });

    await expectNoAxeViolations(page);

    // Keyboard unstar from first card transfers focus to next card's star button, then heading on empty
    const firstStar = page.getByRole("button", {
      name: "Remove For Mia from favorites",
    });
    await firstStar.focus();
    await page.keyboard.press("Enter");

    await expect(page.locator('[data-favorite-count="pages"]')).toHaveText("1");
    const secondStar = page.getByRole("button", {
      name: "Remove Archived keepsake from favorites",
    });
    await expect(secondStar).toBeFocused();

    await page.keyboard.press("Space");
    await expect(page.locator('[data-favorite-count="pages"]')).toHaveText("0");
    await expect(
      page.getByRole("heading", { name: "No favorite pages yet." }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Favorite pages", exact: true }),
    ).toBeFocused();
    await expect(
      page.getByRole("link", { name: "Browse My Pages" }),
    ).toHaveAttribute("href", "/dashboard/pages");

    await expectNoAxeViolations(page);

    // Keyboard tab switch to Templates tab updates URL and shows empty state
    await pagesTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/\/dashboard\/favorites\?tab=templates$/);
    await expect(templatesTab).toHaveAttribute("aria-selected", "true");
    await expect(
      page.getByRole("heading", { name: "No favorite templates yet." }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Explore templates" }),
    ).toHaveAttribute("href", "/templates");
    await expectNoAxeViolations(page);
  });

  test("bookmarks templates inline without colliding with category badge and supports Preview and Create draft in Favorites", async ({
    page,
  }, testInfo) => {
    const favoriteTemplateIds = new Set<string>();

    await page.route("**/api/auth/get-session**", (route) =>
      route.fulfill({ status: 200, json: session }),
    );
    await page.route("**/api/v1/favorites/ids", (route) =>
      route.fulfill({
        status: 200,
        json: { pageIds: [], templateIds: [...favoriteTemplateIds] },
      }),
    );
    await page.route("**/api/v1/favorites/templates*", (route) => {
      const savedId = [...favoriteTemplateIds][0];
      return route.fulfill({
        status: 200,
        json: {
          items: savedId ? [{ ...favoriteTemplateSummary, id: savedId }] : [],
          nextCursor: null,
        },
      });
    });
    await page.route("**/api/v1/favorites/templates/*", (route) => {
      const targetId = new URL(route.request().url()).pathname
        .split("/")
        .at(-1)!;
      if (route.request().method() === "PUT") {
        favoriteTemplateIds.add(targetId);
        return route.fulfill({
          status: 200,
          json: {
            favorited: true,
            templateId: targetId,
            favoritedAt: "2026-12-08T07:00:00.000Z",
          },
        });
      }
      if (route.request().method() === "DELETE") {
        favoriteTemplateIds.delete(targetId);
        return route.fulfill({ status: 204 });
      }
      return route.continue();
    });

    await page.goto("/templates/confession");
    const card = page
      .locator("article")
      .filter({ has: page.getByRole("heading", { name: "Secret Letter" }) })
      .first();
    const starButton = card.getByRole("button", {
      name: "Favorite Secret Letter",
    });
    const categoryBadge = card.getByText("Confession", { exact: true }).first();
    await expect(starButton).toBeVisible();
    await expect(categoryBadge).toBeVisible();

    const starBox = await starButton.boundingBox();
    const badgeBox = await categoryBadge.boundingBox();
    expect(starBox).not.toBeNull();
    expect(badgeBox).not.toBeNull();
    expect(starBox!.width).toBeGreaterThanOrEqual(44);
    expect(starBox!.height).toBeGreaterThanOrEqual(44);
    const overlaps =
      starBox!.x < badgeBox!.x + badgeBox!.width &&
      starBox!.x + starBox!.width > badgeBox!.x &&
      starBox!.y < badgeBox!.y + badgeBox!.height &&
      starBox!.y + starBox!.height > badgeBox!.y;
    expect(overlaps).toBe(false);

    await starButton.click();
    await expect(
      card.getByRole("button", { name: "Remove Secret Letter from favorites" }),
    ).toHaveAttribute("aria-pressed", "true");

    await page.goto("/dashboard/favorites?tab=templates");
    await expect(page.locator('[data-favorite-count="templates"]')).toHaveText(
      "1",
    );
    const main = page.getByRole("main");
    await expect(
      main.getByRole("heading", { name: "Secret Letter", exact: true }),
    ).toBeVisible();
    await expect(
      main.getByText("Confession", { exact: true }).first(),
    ).toBeVisible();
    await expect(main.getByText(/Favorited/)).toBeVisible();
    await expect(
      main.getByRole("button", { name: "Create draft with Secret Letter" }),
    ).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath("favorites-templates.png"),
      fullPage: true,
    });

    await main.getByRole("link", { name: /Preview/ }).click();
    const previewDialog = page.getByRole("dialog", { name: /Secret Letter/ });
    await expect(previewDialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(previewDialog).toBeHidden();

    await expectNoAxeViolations(page);
  });

  test("handles 409 limit rollback, 500 rollback with retry, emptied-page auto fetch, and omits star on ResponsePagePicker", async ({
    page,
  }) => {
    await page.route("**/api/auth/get-session**", (route) =>
      route.fulfill({ status: 200, json: session }),
    );
    await page.route("**/api/v1/pages?*", (route) =>
      route.fulfill({
        status: 200,
        json: { items: [publishedSummary], nextCursor: null },
      }),
    );

    // 1. ResponsePagePicker omits star toggle controls
    await page.route("**/api/v1/favorites/ids", (route) =>
      route.fulfill({ status: 200, json: { pageIds: [], templateIds: [] } }),
    );
    await page.goto("/dashboard/responses");
    await expect(
      page.getByRole("heading", { name: "For Mia", exact: true }),
    ).toBeVisible();
    await expect(page.locator("[data-favorite-toggle-id]")).toHaveCount(0);

    // 2. 409 FAVORITES_LIMIT_REACHED on My Pages rolls back and shows link to /dashboard/favorites
    await page.route(`**/api/v1/favorites/pages/${pageId}`, (route) =>
      route.fulfill({
        status: 409,
        json: {
          statusCode: 409,
          code: "FAVORITES_LIMIT_REACHED",
          message: "You can favorite at most 200 pages",
          requestId: "66666666-6666-4666-8666-666666666666",
        },
      }),
    );
    await page.goto("/dashboard/pages");
    const starMia = page.getByRole("button", { name: "Favorite For Mia" });
    await starMia.click();
    const alert = page.locator('[data-favorite-error-banner="true"]');
    await expect(alert).toContainText("You can favorite at most 200 pages");
    await expect(
      alert.getByRole("link", { name: "Manage favorites" }),
    ).toHaveAttribute("href", "/dashboard/favorites");
    await expect(starMia).toHaveAttribute("aria-pressed", "false");

    // 3. Emptied page auto-calls fetchNextPage(), and 500 unstar rolls back with Try again
    let failSecondUnstar = true;
    let currentIds = [pageId, secondPageId];
    await page.unroute("**/api/v1/favorites/ids");
    await page.unroute(`**/api/v1/favorites/pages/${pageId}`);
    await page.route("**/api/v1/favorites/ids", (route) =>
      route.fulfill({
        status: 200,
        json: { pageIds: currentIds, templateIds: [] },
      }),
    );
    await page.route("**/api/v1/favorites/pages*", (route) => {
      const cursor = new URL(route.request().url()).searchParams.get("cursor");
      if (!cursor) {
        return route.fulfill({
          status: 200,
          json: {
            items: currentIds.includes(pageId)
              ? [
                  {
                    ...publishedSummary,
                    favoritedAt: "2026-12-08T07:05:00.000Z",
                  },
                ]
              : [],
            nextCursor: currentIds.includes(secondPageId) ? "page-2" : null,
          },
        });
      }
      return route.fulfill({
        status: 200,
        json: {
          items: currentIds.includes(secondPageId)
            ? [{ ...archivedSummary, favoritedAt: "2026-12-08T06:00:00.000Z" }]
            : [],
          nextCursor: null,
        },
      });
    });
    await page.route("**/api/v1/favorites/pages/*", (route) => {
      const targetId = new URL(route.request().url()).pathname
        .split("/")
        .at(-1)!;
      if (targetId === secondPageId && failSecondUnstar) {
        return route.fulfill({
          status: 500,
          json: {
            statusCode: 500,
            code: "INTERNAL_SERVER_ERROR",
            message: "Temporary server error",
            requestId: "77777777-7777-4777-8777-777777777777",
          },
        });
      }
      currentIds = currentIds.filter((id) => id !== targetId);
      return route.fulfill({ status: 204 });
    });

    await page.goto("/dashboard/favorites");
    await expect(
      page.getByRole("heading", { name: "For Mia", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Remove For Mia from favorites" })
      .click();

    // Auto-fetched page 2 card appears!
    await expect(
      page.getByRole("heading", { name: "Archived keepsake", exact: true }),
    ).toBeVisible();

    // Simulated 500 rolls back removed card and offers Try again
    await page
      .getByRole("button", { name: "Remove Archived keepsake from favorites" })
      .click();
    const retryAlert = page.locator('[data-favorite-error-banner="true"]');
    await expect(retryAlert).toContainText("Temporary server error");
    await expect(
      page.getByRole("heading", { name: "Archived keepsake", exact: true }),
    ).toBeVisible();
    await expect(page.locator('[data-favorite-count="pages"]')).toHaveText("1");

    failSecondUnstar = false;
    await retryAlert.getByRole("button", { name: "Try again" }).click();
    await expect(
      page.getByRole("heading", { name: "No favorite pages yet." }),
    ).toBeVisible();
  });

  test("AC-1 AC-5 AC-7 AC-8 covers session.isPending, ChooseYourHeart editor star, unknown tab default, Home/End keys, live region, unfocused unstar, and CreateDraftButton", async ({
    page,
  }) => {
    // 1. session.isPending disables star button with aria-busy="true"
    let resolveSession!: () => void;
    const pendingSession = new Promise<void>((resolve) => {
      resolveSession = resolve;
    });
    let holdSession = true;
    await page.route("**/api/auth/get-session**", async (route) => {
      if (holdSession) {
        await pendingSession;
      }
      await route.fulfill({ status: 200, json: session });
    });
    await page.route("**/api/v1/favorites/ids", (route) =>
      route.fulfill({
        status: 200,
        json: {
          pageIds: [pageId, secondPageId],
          templateIds: [secretLetterTemplateId],
        },
      }),
    );

    await page.goto("/templates?category=confession");
    const pendingStar = page
      .getByRole("button", { name: "Favorite Secret Letter" })
      .first();
    await expect(pendingStar).toBeVisible();
    await expect(pendingStar).toBeDisabled();
    await expect(pendingStar).toHaveAttribute("aria-busy", "true");

    holdSession = false;
    resolveSession();
    await expect(pendingStar).toBeEnabled();
    await expect(pendingStar).toHaveAttribute("aria-busy", "false");

    // 2. ChooseYourHeartWorkspace .editorTopline star toggles with >=44px target and zero page PATCH
    const favoritePageIds = new Set<string>([pageId, secondPageId]);
    let pagePatchCalls = 0;
    let createdVersionId: string | null = null;
    await page.unroute("**/api/v1/favorites/ids");
    await page.route("**/api/v1/favorites/ids", (route) =>
      route.fulfill({
        status: 200,
        json: {
          pageIds: [...favoritePageIds],
          templateIds: [secretLetterTemplateId],
        },
      }),
    );
    await page.route(`**/api/v1/pages/${cyhPageId}`, (route) => {
      if (route.request().method() === "PATCH") {
        pagePatchCalls += 1;
        return route.fulfill({
          status: 500,
          json: { error: "Unexpected PATCH" },
        });
      }
      return route.fulfill({
        status: 200,
        json: {
          id: cyhPageId,
          slug: "cyh-favorites-test",
          canonicalUrl: null,
          passwordProtected: false,
          recipientLabel: "Alex",
          status: "DRAFT",
          contentVersion: 1,
          content: { recipientName: "", mainMessage: "", sections: [] },
          settings: {
            theme: "romantic",
            fontStyle: "handwritten",
            autoPlayMusic: false,
            music: null,
            responsesEnabled: false,
          },
          template: {
            id: cyhTemplateId,
            key: "choose-your-heart",
            name: "Choose Your Heart",
            templateVersionId: cyhVersionId,
            registryKey: "confession.choose-your-heart",
            version: 1,
          },
          createdAt: "2026-12-01T10:00:00.000Z",
          updatedAt: "2026-12-05T10:00:00.000Z",
          images: [],
        },
      });
    });
    await page.route(
      `**/api/v1/pages/${cyhPageId}/choose-your-heart`,
      (route) =>
        route.fulfill({
          status: 200,
          json: {
            draft: {
              ...structuredClone(chooseYourHeartDefaultGraph),
              revisionNumber: 1,
            },
            contentVersion: 1,
            publishedGraphVersion: null,
            validation: { valid: true, issues: [] },
          },
        }),
    );
    await page.route(`**/api/v1/pages/${cyhPageId}/questions`, (route) =>
      route.fulfill({ status: 200, json: [] }),
    );
    await page.route("**/api/v1/favorites/pages/*", (route) => {
      const targetId = new URL(route.request().url()).pathname
        .split("/")
        .at(-1)!;
      if (route.request().method() === "PUT") {
        favoritePageIds.add(targetId);
        return route.fulfill({
          status: 200,
          json: {
            favorited: true,
            pageId: targetId,
            favoritedAt: "2026-12-08T07:10:00.000Z",
          },
        });
      }
      favoritePageIds.delete(targetId);
      return route.fulfill({ status: 204 });
    });
    await page.route("**/api/v1/favorites/pages*", (route) => {
      const items = [publishedSummary, archivedSummary]
        .filter((item) => favoritePageIds.has(item.id))
        .map((item) => ({
          ...item,
          favoritedAt: "2026-12-08T07:00:00.000Z",
        }));
      return route.fulfill({ status: 200, json: { items, nextCursor: null } });
    });
    await page.route("**/api/v1/favorites/templates*", (route) =>
      route.fulfill({
        status: 200,
        json: { items: [favoriteTemplateSummary], nextCursor: null },
      }),
    );
    await page.route("**/api/v1/pages", (route) => {
      if (route.request().method() === "POST") {
        const payload = route.request().postDataJSON() as {
          templateVersionId?: string;
        };
        createdVersionId = payload.templateVersionId ?? null;
        return route.fulfill({
          status: 201,
          json: ownerPage(1, "", "", "2026-12-08T07:10:00.000Z"),
        });
      }
      return route.continue();
    });
    await page.route(`**/api/v1/pages/${pageId}`, (route) =>
      route.fulfill({
        status: 200,
        json: ownerPage(1, "Mia", "Dear Mia", "2026-12-08T07:10:00.000Z"),
      }),
    );
    await page.route(`**/api/v1/pages/${pageId}/questions`, (route) =>
      route.fulfill({ status: 200, json: [] }),
    );
    await page.route(`**/api/v1/pages/${pageId}/submissions**`, (route) =>
      route.fulfill({
        status: 200,
        json: { items: [], unreadCount: 0, nextCursor: null },
      }),
    );

    await page.goto(`/dashboard/pages/${cyhPageId}/edit?section=content`);
    const cyhStar = page.getByRole("button", { name: "Favorite this letter" });
    await expect(cyhStar).toBeVisible();
    const cyhBox = await cyhStar.boundingBox();
    expect(cyhBox).not.toBeNull();
    expect(cyhBox!.width).toBeGreaterThanOrEqual(44);
    expect(cyhBox!.height).toBeGreaterThanOrEqual(44);
    await cyhStar.click();
    await expect(
      page.getByRole("button", { name: "Remove letter from favorites" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(pagePatchCalls).toBe(0);

    // 3. Unknown ?tab defaults to pages, Home/End keys sync URL, unfocused unstar keeps focus on tab, focused unstar announces removal
    await page.goto("/dashboard/favorites?tab=unknown");
    const pagesTab = page.getByRole("tab", { name: /Pages/ });
    const templatesTab = page.getByRole("tab", { name: /Templates/ });
    await expect(pagesTab).toHaveAttribute("aria-selected", "true");

    await pagesTab.focus();
    await page.keyboard.press("End");
    await expect(page).toHaveURL(/\/dashboard\/favorites\?tab=templates$/);
    await expect(templatesTab).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect(page).toHaveURL(/\/dashboard\/favorites\?tab=pages$/);
    await expect(pagesTab).toHaveAttribute("aria-selected", "true");

    // Unfocused unstar must not steal focus away from the active tab
    await pagesTab.focus();
    await page.evaluate(() => {
      const button = document.querySelector(
        'button[aria-label="Remove Archived keepsake from favorites"]',
      );
      if (button instanceof HTMLElement) {
        button.click();
      }
    });
    await expect(
      page.getByRole("heading", { name: "Archived keepsake", exact: true }),
    ).toHaveCount(0);
    await expect(pagesTab).toBeFocused();

    // Focused keyboard unstar announces removal in the status live region
    const miaStar = page.getByRole("button", {
      name: "Remove For Mia from favorites",
    });
    await miaStar.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.locator('[data-favorite-live-region="true"]'),
    ).toContainText(/removed/i);

    // 4. CreateDraftButton in Templates tab submits currentVersion.id
    await templatesTab.click();
    await page
      .getByRole("main")
      .getByRole("button", { name: "Create draft with Secret Letter" })
      .click();
    await expect(page).toHaveURL(new RegExp(`/dashboard/pages/${pageId}/edit`));
    expect(createdVersionId).toBe(secretLetterVersionId);
  });

  test("AC-1 AC-4 AC-6 AC-9 preserves concurrent adjacent toggles, rolls back 429, keeps localStorage clean, and invalidates favorites on DeletePageControl", async ({
    page,
  }) => {
    const favoritePageIds = new Set<string>();
    let idsFetches = 0;
    let slowPutResolved = false;
    let resolveSlowPut!: () => void;
    const slowPutGate = new Promise<void>((resolve) => {
      resolveSlowPut = () => {
        slowPutResolved = true;
        resolve();
      };
    });
    let failRateLimit = false;

    await page.route("**/api/auth/get-session**", (route) =>
      route.fulfill({ status: 200, json: session }),
    );
    await page.route("**/api/v1/pages?*", (route) =>
      route.fulfill({
        status: 200,
        json: { items: [publishedSummary, archivedSummary], nextCursor: null },
      }),
    );
    await page.route("**/api/v1/favorites/ids", (route) => {
      idsFetches += 1;
      return route.fulfill({
        status: 200,
        json: { pageIds: [...favoritePageIds], templateIds: [] },
      });
    });
    await page.route("**/api/v1/favorites/pages/*", async (route) => {
      const targetId = new URL(route.request().url()).pathname
        .split("/")
        .at(-1)!;
      if (failRateLimit) {
        return route.fulfill({
          status: 429,
          headers: { "Retry-After": "45" },
          json: {
            statusCode: 429,
            code: "RATE_LIMITED",
            message: "Too many favorite updates. Try again in 45 seconds.",
            details: { retryAfterSeconds: 45 },
            requestId: "88888888-8888-4888-8888-888888888888",
          },
        });
      }
      if (targetId === pageId && !slowPutResolved) {
        await slowPutGate;
      }
      favoritePageIds.add(targetId);
      return route.fulfill({
        status: 200,
        json: {
          favorited: true,
          pageId: targetId,
          favoritedAt: "2026-12-08T07:10:00.000Z",
        },
      });
    });
    await page.route(`**/api/v1/pages/${pageId}`, (route) => {
      if (route.request().method() === "DELETE") {
        favoritePageIds.delete(pageId);
        return route.fulfill({ status: 204 });
      }
      return route.fulfill({
        status: 200,
        json: ownerPage(3, "Mia", "Dear Mia", "2026-12-05T10:00:00.000Z"),
      });
    });
    await page.route(`**/api/v1/pages/${pageId}/questions`, (route) =>
      route.fulfill({ status: 200, json: [] }),
    );
    await page.route(`**/api/v1/pages/${pageId}/submissions**`, (route) =>
      route.fulfill({
        status: 200,
        json: { items: [], unreadCount: 0, nextCursor: null },
      }),
    );

    await page.goto("/dashboard/pages");
    const starA = page.locator(`[data-favorite-toggle-id="${pageId}"]`);
    const starB = page.locator(`[data-favorite-toggle-id="${secondPageId}"]`);
    await expect(starA).toHaveAttribute("aria-pressed", "false");
    await expect(starB).toHaveAttribute("aria-pressed", "false");
    const initialIdsFetches = idsFetches;

    // Trigger starA (held open by slowPutGate) then starB (resolves immediately)
    await starA.click();
    await starB.click();
    await expect.poll(() => favoritePageIds.has(secondPageId)).toBe(true);
    // Zero premature /ids invalidation while starA is still in flight
    expect(idsFetches).toBe(initialIdsFetches);
    await expect(starA).toHaveAttribute("aria-pressed", "true");
    await expect(starB).toHaveAttribute("aria-pressed", "true");

    resolveSlowPut();
    await expect.poll(() => idsFetches).toBe(initialIdsFetches + 1);
    await expect(starA).toHaveAttribute("aria-pressed", "true");
    await expect(starB).toHaveAttribute("aria-pressed", "true");

    // 429 RATE_LIMITED rolls back optimistic unstar and shows Try again banner
    failRateLimit = true;
    await starA.click();
    const rateBanner = page.locator('[data-favorite-error-banner="true"]');
    await expect(rateBanner).toContainText("Too many favorite updates");
    await expect(
      rateBanner.getByRole("button", { name: "Try again" }),
    ).toBeVisible();
    await expect(starA).toHaveAttribute("aria-pressed", "true");

    // Zero favorite data or page titles leaked into localStorage
    const leakedEntries = await page.evaluate(() =>
      Object.entries(window.localStorage).filter(([key, value]) =>
        /favorite|for mia|archived keepsake/i.test(`${key}:${value}`),
      ),
    );
    expect(leakedEntries).toEqual([]);

    // DeletePageControl invalidates favoriteKeys on permanent deletion
    await page.goto(`/dashboard/pages/${pageId}/edit?section=settings`);
    const fetchesBeforeDelete = idsFetches;
    await page.getByRole("button", { name: "Delete permanently" }).click();
    const confirmDialog = page.getByRole("alertdialog");
    await expect(confirmDialog).toBeVisible();
    await confirmDialog
      .getByRole("button", { name: "Delete permanently" })
      .click();
    await expect(page).toHaveURL(/\/dashboard\/pages$/);
    await expect.poll(() => idsFetches).toBeGreaterThan(fetchesBeforeDelete);
  });

  test("AC-4 AC-9 surfaces unclipped FavoriteErrorBanner on /templates and /templates/[categoryKey] for 409 and 500 with Try again", async ({
    page,
  }) => {
    const favoriteTemplateIds = new Set<string>();
    let failMode: "409" | "500" | "ok" = "409";

    await page.route("**/api/auth/get-session**", (route) =>
      route.fulfill({ status: 200, json: session }),
    );
    await page.route("**/api/v1/favorites/ids", (route) =>
      route.fulfill({
        status: 200,
        json: { pageIds: [], templateIds: [...favoriteTemplateIds] },
      }),
    );
    await page.route("**/api/v1/favorites/templates/*", (route) => {
      const targetId = new URL(route.request().url()).pathname
        .split("/")
        .at(-1)!;
      if (failMode === "409") {
        return route.fulfill({
          status: 409,
          json: {
            statusCode: 409,
            code: "FAVORITES_LIMIT_REACHED",
            message: "You can favorite at most 100 templates",
            requestId: "12121212-1212-4121-8121-121212121212",
          },
        });
      }
      if (failMode === "500") {
        return route.fulfill({
          status: 500,
          json: {
            statusCode: 500,
            code: "INTERNAL_SERVER_ERROR",
            message: "Could not save favorite template.",
            requestId: "13131313-1313-4131-8131-131313131313",
          },
        });
      }
      favoriteTemplateIds.add(targetId);
      return route.fulfill({
        status: 200,
        json: {
          favorited: true,
          templateId: targetId,
          favoritedAt: "2026-12-08T07:00:00.000Z",
        },
      });
    });

    // 1. /templates 409 renders unclipped surface banner above grid with Manage favorites link
    await page.goto("/templates");
    const catalogStar = page
      .getByRole("button", { name: "Favorite Secret Letter" })
      .first();
    await expect(catalogStar).toBeVisible();
    await catalogStar.click();

    const banner = page.locator('[data-favorite-error-banner="true"]');
    await expect(banner).toBeVisible();
    await expect(banner).toContainText(
      "You can favorite at most 100 templates",
    );
    const manageLink = banner.getByRole("link", { name: "Manage favorites" });
    await expect(manageLink).toHaveAttribute("href", "/dashboard/favorites");
    await expect(catalogStar).toHaveAttribute("aria-pressed", "false");

    // Verify banner sits outside any article card (never clipped by card overflow)
    expect(
      await banner.evaluate((element) => element.closest("article") === null),
    ).toBe(true);
    const bannerBox = await banner.boundingBox();
    const linkBox = await manageLink.boundingBox();
    expect(bannerBox).not.toBeNull();
    expect(linkBox).not.toBeNull();
    expect(linkBox!.y + linkBox!.height).toBeLessThanOrEqual(
      bannerBox!.y + bannerBox!.height + 1,
    );

    // 2. /templates/confession 500 surfaces Try again and recovers cleanly
    failMode = "500";
    await page.goto("/templates/confession");
    const categoryStar = page
      .getByRole("button", { name: "Favorite Secret Letter" })
      .first();
    await categoryStar.click();

    const categoryBanner = page.locator('[data-favorite-error-banner="true"]');
    await expect(categoryBanner).toContainText(
      "Could not save favorite template.",
    );
    await expect(categoryStar).toHaveAttribute("aria-pressed", "false");

    failMode = "ok";
    await categoryBanner.getByRole("button", { name: "Try again" }).click();
    await expect(categoryBanner).toHaveCount(0);
    await expect(
      page
        .getByRole("button", { name: "Remove Secret Letter from favorites" })
        .first(),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("AC-5 AC-7 AC-9 covers Templates tab unstar, focus transfer, Load more pagination, list error retry, and /ids failure recovery", async ({
    page,
  }) => {
    const secondTemplateId = "99999999-9999-4999-8999-999999999999";
    const secondTemplateSummary = {
      ...favoriteTemplateSummary,
      id: secondTemplateId,
      key: "choose-your-heart",
      name: "Choose Your Heart",
      favoritedAt: "2026-12-08T06:00:00.000Z",
    };

    let failIds = true;
    let idsAttempts = 0;
    let failPagesList = true;
    let failTemplatesList = true;
    let failTemplateUnstar = false;
    const favoritePageIds = new Set<string>([pageId, secondPageId]);
    const favoriteTemplateIds = new Set<string>([
      secretLetterTemplateId,
      secondTemplateId,
    ]);
    const pageMutationMethods: string[] = [];

    await page.route("**/api/auth/get-session**", (route) =>
      route.fulfill({ status: 200, json: session }),
    );
    await page.route("**/api/v1/favorites/ids", (route) => {
      idsAttempts += 1;
      if (failIds) {
        return route.fulfill({
          status: 500,
          json: {
            statusCode: 500,
            code: "INTERNAL_SERVER_ERROR",
            message: "Favorite counts temporarily unavailable.",
            requestId: "14141414-1414-4141-8141-141414141414",
          },
        });
      }
      return route.fulfill({
        status: 200,
        json: {
          pageIds: [...favoritePageIds],
          templateIds: [...favoriteTemplateIds],
        },
      });
    });
    await page.route("**/api/v1/favorites/pages*", (route) => {
      if (failPagesList) {
        return route.fulfill({
          status: 500,
          json: {
            statusCode: 500,
            code: "INTERNAL_SERVER_ERROR",
            message: "Could not load favorite pages right now.",
            requestId: "15151515-1515-4151-8151-151515151515",
          },
        });
      }
      const cursor = new URL(route.request().url()).searchParams.get("cursor");
      if (!cursor) {
        return route.fulfill({
          status: 200,
          json: {
            items: favoritePageIds.has(pageId)
              ? [
                  {
                    ...publishedSummary,
                    favoritedAt: "2026-12-08T07:05:00.000Z",
                  },
                ]
              : [],
            nextCursor: favoritePageIds.has(secondPageId) ? "pages-2" : null,
          },
        });
      }
      return route.fulfill({
        status: 200,
        json: {
          items: favoritePageIds.has(secondPageId)
            ? [{ ...archivedSummary, favoritedAt: "2026-12-08T06:00:00.000Z" }]
            : [],
          nextCursor: null,
        },
      });
    });
    await page.route("**/api/v1/favorites/templates*", (route) => {
      if (failTemplatesList) {
        return route.fulfill({
          status: 500,
          json: {
            statusCode: 500,
            code: "INTERNAL_SERVER_ERROR",
            message: "Could not load favorite templates right now.",
            requestId: "16161616-1616-4161-8161-161616161616",
          },
        });
      }
      const cursor = new URL(route.request().url()).searchParams.get("cursor");
      if (!cursor) {
        return route.fulfill({
          status: 200,
          json: {
            items: favoriteTemplateIds.has(secretLetterTemplateId)
              ? [favoriteTemplateSummary]
              : [],
            nextCursor: favoriteTemplateIds.has(secondTemplateId)
              ? "tpl-2"
              : null,
          },
        });
      }
      return route.fulfill({
        status: 200,
        json: {
          items: favoriteTemplateIds.has(secondTemplateId)
            ? [secondTemplateSummary]
            : [],
          nextCursor: null,
        },
      });
    });
    await page.route("**/api/v1/favorites/pages/*", (route) => {
      const targetId = new URL(route.request().url()).pathname
        .split("/")
        .at(-1)!;
      pageMutationMethods.push(route.request().method());
      if (route.request().method() === "DELETE") {
        favoritePageIds.delete(targetId);
        return route.fulfill({ status: 204 });
      }
      return route.fulfill({
        status: 200,
        json: {
          favorited: true,
          pageId: targetId,
          favoritedAt: "2026-12-08T07:05:00.000Z",
        },
      });
    });
    await page.route("**/api/v1/favorites/templates/*", (route) => {
      const targetId = new URL(route.request().url()).pathname
        .split("/")
        .at(-1)!;
      if (failTemplateUnstar) {
        return route.fulfill({
          status: 500,
          json: {
            statusCode: 500,
            code: "INTERNAL_SERVER_ERROR",
            message: "Template unstar failed.",
            requestId: "17171717-1717-4171-8171-171717171717",
          },
        });
      }
      favoriteTemplateIds.delete(targetId);
      return route.fulfill({ status: 204 });
    });

    // 1. /ids fails while /pages fails: surface alert appears, no fake "0" count shown, pages error panel recovers on Try again
    await page.goto("/dashboard/favorites");
    const idsBanner = page.locator('[data-favorite-error-banner="true"]');
    await expect(idsBanner).toContainText(
      "Favorite counts temporarily unavailable.",
    );
    await expect(page.locator('[data-favorite-count="pages"]')).toHaveCount(0);

    await expect(
      page.getByRole("heading", {
        name: "We could not load your favorite pages.",
      }),
    ).toBeVisible();
    failPagesList = false;
    await page
      .locator("#favorites-panel-pages")
      .getByRole("button", { name: "Try again" })
      .click();
    await expect(
      page.getByRole("heading", { name: "For Mia", exact: true }),
    ).toBeVisible();

    // Even while /ids is still failed, rendered favorite page star stays aria-pressed="true" and Load more pages works
    const miaStar = page.getByRole("button", {
      name: "Remove For Mia from favorites",
    });
    await expect(miaStar).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Load more pages" }).click();
    await expect(
      page.getByRole("heading", { name: "Archived keepsake", exact: true }),
    ).toBeVisible();

    // Clicking unstar while /ids is failed sends DELETE (never PUT) without wiping out the /ids error banner
    const idsAttemptsBeforeUnstar = idsAttempts;
    await miaStar.click();
    await expect.poll(() => pageMutationMethods).toEqual(["DELETE"]);
    await expect(
      page.getByRole("heading", { name: "For Mia", exact: true }),
    ).toHaveCount(0);
    await expect
      .poll(() => idsAttempts)
      .toBeGreaterThan(idsAttemptsBeforeUnstar);
    await expect(idsBanner).toBeVisible();
    await expect(page.locator('[data-favorite-count="pages"]')).toHaveCount(0);

    // Retrying /ids restores live tab count badges
    failIds = false;
    await idsBanner.getByRole("button", { name: "Try again" }).click();
    await expect(page.locator('[data-favorite-count="pages"]')).toHaveText("1");
    await expect(page.locator('[data-favorite-count="templates"]')).toHaveText(
      "2",
    );

    // 2. Switch to Templates tab: list error recovers on Try again, Load more templates works, unstar/focus/500 rollback work
    await page.getByRole("tab", { name: /Templates/ }).click();
    await expect(
      page.getByRole("heading", {
        name: "We could not load your favorite templates.",
      }),
    ).toBeVisible();
    failTemplatesList = false;
    await page
      .locator("#favorites-panel-templates")
      .getByRole("button", { name: "Try again" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Secret Letter", exact: true }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Load more templates" }).click();
    await expect(
      page.getByRole("heading", { name: "Choose Your Heart", exact: true }),
    ).toBeVisible();

    // Keyboard unstar first template transfers focus to second template star and announces removal
    const firstTemplateStar = page.getByRole("button", {
      name: "Remove Secret Letter from favorites",
    });
    await firstTemplateStar.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.locator('[data-favorite-live-region="true"]'),
    ).toContainText(/Secret Letter/);
    const secondTemplateStar = page.getByRole("button", {
      name: "Remove Choose Your Heart from favorites",
    });
    await expect(secondTemplateStar).toBeFocused();

    // Simulated 500 unstar rolls back template card and recovers via Try again, moving focus to heading
    failTemplateUnstar = true;
    await page.keyboard.press("Enter");
    const templateErrorBanner = page.locator(
      '[data-favorite-error-banner="true"]',
    );
    await expect(templateErrorBanner).toContainText("Template unstar failed.");
    await expect(
      page.getByRole("heading", { name: "Choose Your Heart", exact: true }),
    ).toBeVisible();

    failTemplateUnstar = false;
    await templateErrorBanner
      .getByRole("button", { name: "Try again" })
      .click();
    await expect(
      page.getByRole("heading", { name: "No favorite templates yet." }),
    ).toBeVisible();
  });
});
