const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");

const products = [
  {
    name: "Wireless Headphones",
    description: "Premium wireless headphones with clear sound.",
    price: 2499,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
    category: "Electronics",
    stock: 15,
  },
  {
    name: "Smart Watch",
    description: "Smart watch with fitness tracking features.",
    price: 1999,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
    category: "Electronics",
    stock: 20,
  },
  {
    name: "Running Shoes",
    description: "Comfortable running shoes for everyday use.",
    price: 2999,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
    category: "Fashion",
    stock: 10,
  },
  {
    name: "Backpack",
    description: "Stylish backpack with spacious compartments.",
    price: 1499,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62",
    category: "Accessories",
    stock: 25,
  },
  {
    name: "Sunglasses",
    description: "Modern sunglasses with UV protection.",
    price: 999,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083",
    category: "Accessories",
    stock: 30,
  },
  {
    name: "Bluetooth Speaker",
    description: "Portable Bluetooth speaker with powerful audio.",
    price: 1799,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1",
    category: "Electronics",
    stock: 12,
  },
];

const addProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected!");

    await Product.insertMany(products);

    console.log("Products added successfully!");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error:", error.message);
    await mongoose.disconnect();
  }
};

addProducts();