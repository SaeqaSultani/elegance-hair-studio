
import { prisma } from "./config/database.js";

async function testDatabaseConnection() {
  try {
    await prisma.$connect();

    console.log("Database connected successfully!");

    const result = await prisma.$queryRaw`SELECT NOW()`;

    console.log("Database time:", result);
  } catch (error) {
    console.error("Database connection failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabaseConnection();
