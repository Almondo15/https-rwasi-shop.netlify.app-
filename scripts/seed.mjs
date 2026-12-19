// Seeds the database with demo products and accounts (idempotent).
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import pg from "pg";

function loadDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const file of [".env.local", ".env"]) {
    const p = path.join(process.cwd(), file);
    if (fs.existsSync(p)) {
      const match = fs.readFileSync(p, "utf8").match(/^DATABASE_URL=(.+)$/m);
      if (match) return match[1].trim();
    }
  }
  throw new Error("DATABASE_URL is not set");
}

const products = [
  {
    name: "Classic Linen Shirt",
    slug: "classic-linen-shirt",
    description:
      "A relaxed-fit shirt cut from 100% washed linen. Breathable, softly crumpled, and made to be worn year-round — tuck it in for dinner or leave it open over a tee.",
    price_cents: 4900,
    category: "Apparel",
    image_url: "/images/products/linen-shirt.jpg",
    stock: 42,
    featured: true,
  },
  {
    name: "Everyday Cotton Tee",
    slug: "everyday-cotton-tee",
    description:
      "Our heavyweight 240gsm organic cotton tee with a clean crew neck and a boxy, modern cut. Pre-shrunk and built to keep its shape wash after wash.",
    price_cents: 2400,
    category: "Apparel",
    image_url: "/images/products/cotton-tee.jpg",
    stock: 120,
    featured: true,
  },
  {
    name: "Wool Blend Overshirt",
    slug: "wool-blend-overshirt",
    description:
      "A mid-weight overshirt in a brushed wool blend — the perfect layer between a shirt and a jacket. Two chest pockets and tonal horn buttons.",
    price_cents: 8900,
    category: "Apparel",
    image_url: "/images/products/overshirt.jpg",
    stock: 18,
    featured: true,
  },
  {
    name: "Tapered Chinos",
    slug: "tapered-chinos",
    description:
      "Stretch cotton twill chinos with a tapered leg and a comfort waistband. Dressed up with a shirt or down with sneakers, they do it all.",
    price_cents: 6500,
    category: "Apparel",
    image_url: "/images/products/chinos.jpg",
    stock: 35,
    featured: false,
  },
  {
    name: "Canvas Weekender Bag",
    slug: "canvas-weekender-bag",
    description:
      "A 18L weekender in waxed cotton canvas with full-grain leather handles and a padded 15\" laptop sleeve. Carry-on approved and built to age beautifully.",
    price_cents: 7800,
    category: "Bags",
    image_url: "/images/products/weekender.jpg",
    stock: 12,
    featured: true,
  },
  {
    name: "Merino Beanie",
    slug: "merino-beanie",
    description:
      "A fine-gauge beanie knitted from extra-fine merino wool. Warm without the itch, and light enough to live in your jacket pocket.",
    price_cents: 2800,
    category: "Accessories",
    image_url: "/images/products/beanie.jpg",
    stock: 60,
    featured: false,
  },
  {
    name: "Leather Card Holder",
    slug: "leather-card-holder",
    description:
      "Slim four-slot card holder in vegetable-tanned full-grain leather. It carries the essentials and develops a rich patina with every day of use.",
    price_cents: 3500,
    category: "Accessories",
    image_url: "/images/products/card-holder.jpg",
    stock: 48,
    featured: false,
  },
  {
    name: "Runner Sneakers",
    slug: "runner-sneakers",
    description:
      "Low-profile runners with a knit upper, cushioned EVA midsole, and a grippy rubber outsole. Comfortable from the first step to the last train home.",
    price_cents: 9500,
    category: "Footwear",
    image_url: "/images/products/sneakers.jpg",
    stock: 25,
    featured: true,
  },
];

async function main() {
  const client = new pg.Client({ connectionString: loadDatabaseUrl() });
  await client.connect();
  try {
    // --- Products ---
    for (const p of products) {
      await client.query(
        `INSERT INTO products (name, slug, description, price_cents, category, image_url, stock, featured, active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           description = EXCLUDED.description,
           price_cents = EXCLUDED.price_cents,
           category = EXCLUDED.category,
           image_url = EXCLUDED.image_url,
           stock = EXCLUDED.stock,
           featured = EXCLUDED.featured,
           updated_at = now()`,
        [p.name, p.slug, p.description, p.price_cents, p.category, p.image_url, p.stock, p.featured]
      );
    }
    console.log(`✅ Seeded ${products.length} products`);

    // --- Accounts ---
    const accounts = [
      { name: "Store Admin", email: "admin@rwasi.shop", password: "Admin123!", role: "admin" },
      { name: "Demo Customer", email: "customer@rwasi.shop", password: "Customer123!", role: "customer" },
    ];
    for (const a of accounts) {
      const hash = await bcrypt.hash(a.password, 10);
      await client.query(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO UPDATE SET
           name = EXCLUDED.name,
           role = EXCLUDED.role`,
        [a.name, a.email, hash, a.role]
      );
    }
    console.log("✅ Seeded accounts:");
    console.log("   admin:     admin@rwasi.shop / Admin123!");
    console.log("   customer:  customer@rwasi.shop / Customer123!");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
