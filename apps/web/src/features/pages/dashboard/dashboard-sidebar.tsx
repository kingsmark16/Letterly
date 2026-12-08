"use client";

import type { CategoryCatalogItem } from "@letterly/contracts/catalog";
import { categoryDefinitions } from "@letterly/templates/category-definitions";
import { ChevronDown, LogOut, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog, DropdownMenu } from "radix-ui";
import { useState, useSyncExternalStore } from "react";
import appLogo from "../../../../assets/images/app-logo.png";
import { authClient } from "../../../lib/auth-client";
import { SidebarIcon, type SidebarIconName } from "./sidebar-icon";
import styles from "./workspace-navigation.module.css";

interface DashboardSidebarProps {
  categories: CategoryCatalogItem[];
  userEmail: string;
  userName: string;
  mobile?: boolean;
}

type NavigationItem = {
  label: string;
  icon: SidebarIconName;
  href?: string;
  categoryKey?: string;
};

type NavigationCategory = {
  key: string;
  name: string;
  displayOrder: number;
  available: boolean;
};

function categoryIcon(categoryKey: string): SidebarIconName {
  if (categoryKey === "confession") return "heart";
  if (categoryKey === "birthday") return "gift";
  if (categoryKey === "anniversary") return "rings";
  if (categoryKey === "monthsary") return "calendar";
  if (categoryKey === "thank-you") return "thankyou";
  if (categoryKey === "appreciation") return "ribbon";
  return "templates";
}

function createNavigationGroups(
  activeCategories: CategoryCatalogItem[],
): { label: string; items: NavigationItem[] }[] {
  const navigationCategories = new Map<string, NavigationCategory>();

  for (const category of categoryDefinitions) {
    navigationCategories.set(category.key, {
      key: category.key,
      name: category.name,
      displayOrder: category.displayOrder,
      available: category.status === "ACTIVE",
    });
  }

  for (const category of activeCategories) {
    navigationCategories.set(category.key, {
      key: category.key,
      name: category.name,
      displayOrder: category.displayOrder,
      available: true,
    });
  }

  const categories = Array.from(navigationCategories.values()).sort(
    (left, right) =>
      left.displayOrder - right.displayOrder ||
      left.name.localeCompare(right.name),
  );

  return [
    {
      label: "Main",
      items: [
        { label: "Home", icon: "home", href: "/dashboard/home" },
        { label: "Templates", icon: "templates", href: "/templates" },
        { label: "My Pages", icon: "pages", href: "/dashboard/pages" },
      ],
    },
    ...(categories.length > 0
      ? [
          {
            label: "Categories",
            items: categories.map((category) => ({
              label: category.name,
              icon: categoryIcon(category.key),
              ...(category.available
                ? {
                    href: "/templates/" + encodeURIComponent(category.key),
                    categoryKey: category.key,
                  }
                : {}),
            })),
          },
        ]
      : []),
    {
      label: "Organize",
      items: [
        {
          label: "Responses",
          icon: "responses",
          href: "/dashboard/responses",
        },
        {
          label: "Favorites",
          icon: "favorites",
          href: "/dashboard/favorites",
        },
      ],
    },
  ];
}

let signingOut = false;
const signingOutListeners = new Set<() => void>();

/** Updates shared sign-out state so protected workspace shells avoid flashing sign-in prompts mid-redirect. */
export function setSigningOut(nextValue: boolean): void {
  if (signingOut === nextValue) return;
  signingOut = nextValue;
  for (const listener of signingOutListeners) {
    listener();
  }
}

function subscribeSigningOut(listener: () => void): () => void {
  signingOutListeners.add(listener);
  return () => {
    signingOutListeners.delete(listener);
  };
}

function getSigningOutSnapshot(): boolean {
  return signingOut;
}

function getSigningOutServerSnapshot(): boolean {
  return false;
}

/** Subscribes to active sign-out transitions started from the workspace sidebar. */
export function useIsSigningOut(): boolean {
  return useSyncExternalStore(
    subscribeSigningOut,
    getSigningOutSnapshot,
    getSigningOutServerSnapshot,
  );
}

export function DashboardSidebar({
  categories,
  userEmail,
  userName,
  mobile = false,
}: DashboardSidebarProps): React.JSX.Element {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isSigningOut = useIsSigningOut();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const initials =
    userName
      .trim()
      .split(/\s+/u)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "L";
  const navigationGroups = createNavigationGroups(categories);

  async function handleSignOut(): Promise<void> {
    setSigningOut(true);
    setErrorMessage(null);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setErrorMessage("We could not sign you out. Please try again.");
        setSigningOut(false);
        return;
      }
      setOpen(false);
      // Use a full document navigation so Next.js does not replay a cached
      // authenticated "/" -> "/dashboard/home" redirect from the client router cache.
      window.location.replace("/");
    } catch {
      setErrorMessage("We could not sign you out. Please try again.");
      setSigningOut(false);
    }
  }

  const content = (
    <>
      <div className={styles.brand}>
        <Link
          aria-label="Letterly templates"
          href="/templates"
          onClick={() => setOpen(false)}
        >
          <Image
            alt=""
            aria-hidden="true"
            priority
            sizes="10rem"
            src={appLogo}
            className={styles.logo}
          />
        </Link>
        <p>Meaningful pages, shared with heart.</p>
      </div>
      <nav aria-label="Workspace navigation" className={styles.navigation}>
        {navigationGroups.map((group) => (
          <div className={styles.navGroup} key={group.label}>
            <p className={styles.groupLabel}>{group.label}</p>
            <ul>
              {group.items.map((item) => {
                const active =
                  item.categoryKey !== undefined
                    ? pathname ===
                      "/templates/" + encodeURIComponent(item.categoryKey)
                    : item.href === "/templates"
                      ? pathname === "/templates"
                      : item.href !== undefined &&
                        !item.href.includes("?") &&
                        (pathname === item.href ||
                          pathname.startsWith(item.href + "/"));
                return (
                  <li key={item.label}>
                    {item.href ? (
                      <Link
                        className={styles.navLink}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpen(false)}
                      >
                        <SidebarIcon name={item.icon} />
                        {item.label}
                      </Link>
                    ) : (
                      // TODO: Enable each destination when its workspace feature is implemented.
                      <span className={styles.comingSoon} aria-disabled="true">
                        <SidebarIcon name={item.icon} />
                        <span>{item.label}</span>
                        <small>Coming soon</small>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className={styles.account}>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger
            className={styles.accountTrigger}
            aria-label="Open account menu"
          >
            <span className={styles.avatar} aria-hidden="true">
              {initials}
            </span>
            <span className={styles.accountIdentity}>
              <span className={styles.accountName}>{userName}</span>
              <span className={styles.accountCaption}>Personal account</span>
            </span>
            <ChevronDown
              aria-hidden="true"
              size={18}
              strokeWidth={2}
              className={styles.chevron}
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className={styles.accountMenu}
              side="top"
              align="start"
              sideOffset={12}
              collisionPadding={16}
            >
              <DropdownMenu.Label className={styles.accountEmail}>
                {userEmail}
              </DropdownMenu.Label>
              <DropdownMenu.Separator className={styles.menuSeparator} />
              <DropdownMenu.Item
                className={styles.menuItem}
                disabled={isSigningOut}
                onSelect={(event) => {
                  event.preventDefault();
                  void handleSignOut();
                }}
              >
                <LogOut aria-hidden="true" size={16} strokeWidth={2} />
                {isSigningOut ? "Signing out…" : "Sign out"}
              </DropdownMenu.Item>
              {errorMessage ? (
                <p className={styles.error} role="alert">
                  {errorMessage}
                </p>
              ) : null}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </>
  );

  if (mobile) {
    return (
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger className={styles.mobileTrigger}>
          <Menu aria-hidden="true" size={20} strokeWidth={2} />
          <span>Menu</span>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className={styles.overlay} />
          <Dialog.Content className={styles.drawer}>
            <Dialog.Title className="sr-only">Workspace menu</Dialog.Title>
            <Dialog.Description className="sr-only">
              Browse categories, open your pages, and manage your account.
            </Dialog.Description>
            <Dialog.Close
              className={styles.closeButton}
              aria-label="Close menu"
            >
              <X aria-hidden="true" size={20} strokeWidth={2} />
            </Dialog.Close>
            {content}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  return <aside className={styles.sidebar}>{content}</aside>;
}
