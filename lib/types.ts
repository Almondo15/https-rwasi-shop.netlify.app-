export type Role = "admin" | "customer";

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price_cents: number;
  category: string;
  image_url: string | null;
  stock: number;
  featured: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type OrderStatus =
  | "pending"
  | "paid"
  | "shipped"
  | "delivered"
  | "cancelled";

export type Order = {
  id: number;
  user_id: number;
  status: OrderStatus;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  recipient_name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  postal_code: string;
  country: string;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_image: string | null;
  unit_price_cents: number;
  quantity: number;
};

export type OrderWithItems = Order & {
  items: OrderItem[];
  customer_name?: string;
  customer_email?: string;
};

export type CartLine = {
  productId: number;
  quantity: number;
};
