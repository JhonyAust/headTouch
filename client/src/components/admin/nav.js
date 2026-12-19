import { ImageIcon, LayoutDashboard, Settings, ShoppingBasket, ShoppingCart, Tag, Users } from "lucide-react";

/** Every admin section, grouped as the sidebar shows them. The header and quick jump read the same list. */
export const navGroups = [
  { label: "Overview", items: [{ label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard, hint: "Sales, orders and stock at a glance" }] },
  {
    label: "Store",
    items: [
      { label: "Products", path: "/admin/products", icon: ShoppingBasket, hint: "Add, edit and restock caps" },
      { label: "Features", path: "/admin/features", icon: ImageIcon, hint: "Homepage banners" },
    ],
  },
  {
    label: "Sales",
    items: [
      { label: "Orders", path: "/admin/orders", icon: ShoppingCart, badge: "orders", hint: "Confirm, ship and deliver" },
      { label: "Coupons", path: "/admin/coupons", icon: Tag, hint: "Discount codes" },
    ],
  },
  { label: "People", items: [{ label: "Users", path: "/admin/users", icon: Users, hint: "Customer and admin accounts" }] },
  { label: "System", items: [{ label: "Settings", path: "/admin/settings", icon: Settings, hint: "Store status and maintenance mode" }] },
];

export const navItems = navGroups.flatMap((group) => group.items);

/** The section a path belongs to; order pages count as Orders. */
export const sectionFor = (pathname) => navItems.find((item) => pathname.startsWith(item.path)) || navItems[0];
