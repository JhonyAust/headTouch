export const menuItems = [
  { id: "home", label: "Home", path: "/" },
  { id: "products", label: "Products", path: "/products" },
  { id: "new", label: "New Arrival", path: "/products?category=new" },
  { id: "best", label: "Best Selling", path: "/products?category=best" },
];

export const categories = [
  { id: "new", label: "New Arrival" },
  { id: "limited", label: "Limited Edition" },
  { id: "best", label: "Best Selling" },
];
export const categoryLabels = Object.fromEntries(categories.map(({ id, label }) => [id, label]));

export const sortOptions = [
  { id: "price-lowtohigh", label: "Price: Low to High" },
  { id: "price-hightolow", label: "Price: High to Low" },
  { id: "title-atoz", label: "Title: A to Z" },
  { id: "title-ztoa", label: "Title: Z to A" },
];

/** Keep in step with server/src/modules/orders/order.service.js, which has the final say. */
export const shippingOptions = [
  { id: "inside", label: "Inside Dhaka", price: 80, description: "Delivery in 2-3 business days" },
  { id: "outside", label: "Outside Dhaka", price: 120, description: "Delivery in 3-5 business days" },
];

export const orderStatuses = [
  { id: "pending", label: "Pending" },
  { id: "confirmed", label: "Confirmed" },
  { id: "inProcess", label: "In Process" },
  { id: "inShipping", label: "In Shipping" },
  { id: "delivered", label: "Delivered" },
  { id: "rejected", label: "Rejected" },
];
export const orderStatusLabel = (id) => orderStatuses.find((status) => status.id === id)?.label || id || "Unknown";

export const LOW_STOCK = 10;

/** Shown on the maintenance page when the admin leaves the headline or message empty. */
export const MAINTENANCE_DEFAULTS = {
  title: "Something big is coming.",
  message: "We're getting HeadTouch ready for our biggest cap drop yet: new designs, fresh colours and a smoother store. We'll be back very soon.",
};
