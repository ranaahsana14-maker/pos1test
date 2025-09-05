import { Product, Customer, Category, Brand } from "@shared/pos-types";

const DEMO_CATEGORIES: Category[] = [
  {
    id: "cat-1",
    name: "Electronics",
    description: "Electronic devices and gadgets",
    color: "#3B82F6",
    isActive: true,
  },
  {
    id: "cat-2",
    name: "Clothing",
    description: "Apparel and fashion items",
    color: "#10B981",
    isActive: true,
  },
  {
    id: "cat-3",
    name: "Food & Beverages",
    description: "Food items and drinks",
    color: "#F59E0B",
    isActive: true,
  },
  {
    id: "cat-4",
    name: "Books",
    description: "Books and educational materials",
    color: "#8B5CF6",
    isActive: true,
  },
  {
    id: "cat-5",
    name: "Home & Garden",
    description: "Home improvement and garden supplies",
    color: "#EF4444",
    isActive: true,
  },
];

const DEMO_BRANDS: Brand[] = [
  {
    id: "brand-1",
    name: "TechnoMax",
    description: "Premium electronic devices",
    isActive: true,
  },
  {
    id: "brand-2",
    name: "StyleCorp",
    description: "Fashion and lifestyle brand",
    isActive: true,
  },
  {
    id: "brand-3",
    name: "FreshMart",
    description: "Quality food products",
    isActive: true,
  },
  {
    id: "brand-4",
    name: "EduBooks",
    description: "Educational publications",
    isActive: true,
  },
  {
    id: "brand-5",
    name: "HomeLife",
    description: "Home and garden essentials",
    isActive: true,
  },
];

const DEMO_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Wireless Bluetooth Headphones",
    barcode: "1234567890123",
    category: "Electronics",
    brand: "TechnoMax",
    price: 79.99,
    cost: 45.0,
    stock: 25,
    minStock: 5,
    description: "High-quality wireless headphones with noise cancellation",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
  {
    id: "prod-2",
    name: "Smartphone Case",
    barcode: "1234567890124",
    category: "Electronics",
    brand: "TechnoMax",
    price: 24.99,
    cost: 12.0,
    stock: 50,
    minStock: 10,
    description: "Protective case for smartphones",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
  {
    id: "prod-3",
    name: "Cotton T-Shirt",
    barcode: "1234567890125",
    category: "Clothing",
    brand: "StyleCorp",
    price: 19.99,
    cost: 8.0,
    stock: 100,
    minStock: 20,
    description: "100% cotton comfortable t-shirt",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
  {
    id: "prod-4",
    name: "Jeans",
    barcode: "1234567890126",
    category: "Clothing",
    brand: "StyleCorp",
    price: 59.99,
    cost: 30.0,
    stock: 30,
    minStock: 5,
    description: "Classic fit denim jeans",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
  {
    id: "prod-5",
    name: "Coffee Beans - Premium Blend",
    barcode: "1234567890127",
    category: "Food & Beverages",
    brand: "FreshMart",
    price: 12.99,
    cost: 6.5,
    stock: 75,
    minStock: 15,
    description: "Premium coffee beans, medium roast",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
  {
    id: "prod-6",
    name: "Organic Green Tea",
    barcode: "1234567890128",
    category: "Food & Beverages",
    brand: "FreshMart",
    price: 8.99,
    cost: 4.0,
    stock: 60,
    minStock: 10,
    description: "Organic green tea leaves",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
  {
    id: "prod-7",
    name: "JavaScript Programming Guide",
    barcode: "1234567890129",
    category: "Books",
    brand: "EduBooks",
    price: 34.99,
    cost: 18.0,
    stock: 15,
    minStock: 3,
    description: "Complete guide to JavaScript programming",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
  {
    id: "prod-8",
    name: "Indoor Plant Pot",
    barcode: "1234567890130",
    category: "Home & Garden",
    brand: "HomeLife",
    price: 16.99,
    cost: 8.0,
    stock: 40,
    minStock: 8,
    description: "Ceramic pot for indoor plants",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
  {
    id: "prod-9",
    name: "LED Desk Lamp",
    barcode: "1234567890131",
    category: "Electronics",
    brand: "TechnoMax",
    price: 42.99,
    cost: 22.0,
    stock: 20,
    minStock: 5,
    description: "Adjustable LED desk lamp with USB charging",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
  {
    id: "prod-10",
    name: "Running Shoes",
    barcode: "1234567890132",
    category: "Clothing",
    brand: "StyleCorp",
    price: 89.99,
    cost: 45.0,
    stock: 35,
    minStock: 8,
    description: "Comfortable running shoes with premium cushioning",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date(),
    isActive: true,
  },
];

const DEMO_CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phone: "(555) 123-4567",
    address: "123 Main St, City, State 12345",
    loyaltyPoints: 150,
    totalPurchases: 1250.75,
    lastPurchase: new Date("2024-01-15"),
    createdAt: new Date("2023-06-15"),
    isActive: true,
  },
  {
    id: "cust-2",
    name: "Michael Chen",
    email: "michael.chen@email.com",
    phone: "(555) 234-5678",
    address: "456 Oak Ave, City, State 12345",
    loyaltyPoints: 89,
    totalPurchases: 890.25,
    lastPurchase: new Date("2024-01-10"),
    createdAt: new Date("2023-08-20"),
    isActive: true,
  },
  {
    id: "cust-3",
    name: "Emily Rodriguez",
    email: "emily.rodriguez@email.com",
    phone: "(555) 345-6789",
    loyaltyPoints: 45,
    totalPurchases: 456.8,
    lastPurchase: new Date("2024-01-08"),
    createdAt: new Date("2023-11-10"),
    isActive: true,
  },
  {
    id: "cust-4",
    name: "David Wilson",
    email: "david.wilson@email.com",
    phone: "(555) 456-7890",
    address: "789 Pine St, City, State 12345",
    loyaltyPoints: 230,
    totalPurchases: 2300.4,
    lastPurchase: new Date("2024-01-12"),
    createdAt: new Date("2023-04-05"),
    isActive: true,
  },
  {
    id: "cust-5",
    name: "Lisa Thompson",
    email: "lisa.thompson@email.com",
    phone: "(555) 567-8901",
    loyaltyPoints: 12,
    totalPurchases: 125.6,
    lastPurchase: new Date("2024-01-05"),
    createdAt: new Date("2023-12-20"),
    isActive: true,
  },
];

export function initializeDemoData() {
  // Initialize products if not already present
  if (!localStorage.getItem("pos_products")) {
    localStorage.setItem("pos_products", JSON.stringify(DEMO_PRODUCTS));
  }

  // Initialize customers if not already present
  if (!localStorage.getItem("pos_customers")) {
    localStorage.setItem("pos_customers", JSON.stringify(DEMO_CUSTOMERS));
  }

  // Initialize categories if not already present
  if (!localStorage.getItem("pos_categories")) {
    localStorage.setItem("pos_categories", JSON.stringify(DEMO_CATEGORIES));
  }

  // Initialize brands if not already present
  if (!localStorage.getItem("pos_brands")) {
    localStorage.setItem("pos_brands", JSON.stringify(DEMO_BRANDS));
  }

  // Initialize sales array if not already present
  if (!localStorage.getItem("pos_sales")) {
    localStorage.setItem("pos_sales", JSON.stringify([]));
  }

  console.log("Demo data initialized successfully");
}

export function clearAllData() {
  localStorage.removeItem("pos_products");
  localStorage.removeItem("pos_customers");
  localStorage.removeItem("pos_categories");
  localStorage.removeItem("pos_brands");
  localStorage.removeItem("pos_sales");
  localStorage.removeItem("pos_user");
  console.log("All POS data cleared");
}

export { DEMO_PRODUCTS, DEMO_CUSTOMERS, DEMO_CATEGORIES, DEMO_BRANDS };
