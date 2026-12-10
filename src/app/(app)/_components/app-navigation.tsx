"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { T, useGT } from "gt-next";
import { hasPermission } from "@/auth/permissions";
import { Banknote, Boxes, ContactRound, LayoutGrid, MessageSquare, Package, Settings2, ShoppingBag, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

const navigationGroups = {
  workspace: [
    { href: "/dashboard", label: <T>Overview</T>, icon: LayoutGrid, permission: "organization.read" },
    { href: "/messages", label: <T>Messages</T>, icon: MessageSquare, permission: "messages.use" },
  ],
  trading: [
    { href: "/products", label: <T>Products</T>, icon: Package, permission: "catalog.read" },
    { href: "/purchases", label: <T>Purchases</T>, icon: ShoppingCart, permission: "purchases.read" },
    { href: "/inventory", label: <T>Inventory</T>, icon: Boxes, permission: "inventory.read" },
    { href: "/suppliers", label: <T>Suppliers</T>, icon: ContactRound, permission: "suppliers.read" },
    { href: "/payments", label: <T>Payments</T>, icon: Banknote, permission: "supplier_payments.read" },
    { href: "/sales", label: <T>Sales</T>, icon: ShoppingBag, permission: "organization.read" },
  ],
  settings: [
    { href: "/settings", label: <T>Settings</T>, icon: Settings2, permission: "organization.read" },
  ],
} as const;

const navigationItems = [...navigationGroups.workspace, ...navigationGroups.trading, ...navigationGroups.settings];

type AppNavigationProps = {
  role: string;
  onNavigate?: () => void;
};

export function AppNavigation({ role, onNavigate }: AppNavigationProps) {
  const pathname = usePathname();
  const gt = useGT();
  const groups = [
    { label: gt("Workspace"), items: navigationGroups.workspace },
    { label: gt("Trading"), items: navigationGroups.trading },
    { label: gt("Business settings"), items: navigationGroups.settings },
  ];

  return (
    <nav aria-label={gt("Primary navigation")} className="space-y-4">
      {groups.map(({ label, items }) => {
        const allowed = items.filter(({ permission }) => hasPermission(role, permission));
        return allowed.length > 0 && (
          <div key={label}>
            <p className="px-3 pb-1 text-xs font-medium text-ink-muted" aria-hidden="true">{label}</p>
            <ul aria-label={label} className="space-y-0.5">
              {allowed.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Button asChild variant="ghost" className="w-full justify-start px-3 text-start aria-[current=page]:bg-muted aria-[current=page]:font-semibold aria-[current=page]:text-ink">
                    <Link
                      aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
                      href={href}
                      prefetch={false}
                      onNavigate={onNavigate}
                    >
                      <Icon aria-hidden="true" />
                      <span className="min-w-0 wrap-anywhere">{label}</span>
                      {href === "/sales" && <span className="ms-auto text-end text-xs font-normal text-ink-muted"><T>Outside pilot</T></span>}
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function WorkspaceLocation() {
  const pathname = usePathname();
  const item = navigationItems.find(({ href }) => pathname === href || pathname.startsWith(`${href}/`));
  return <span className="min-w-0 wrap-anywhere text-sm font-medium text-ink">{item?.label ?? <T>Workspace</T>}</span>;
}
