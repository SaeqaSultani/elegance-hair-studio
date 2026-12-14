
import "dotenv/config";
import { prisma } from "../src/config/database.js";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!email) {
    throw new Error("ADMIN_EMAIL environment variable is required.");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  if (!user) {
    throw new Error("No account found with this email.");
  }

  if (!user.isActive) {
    throw new Error("This account is inactive. Cannot promote it.");
  }

  if (user.role === "ADMIN") {
    console.log("This account is already an ADMIN.");
    return;
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { role: "ADMIN" },
    select: {
      fullName: true,
      email: true,
      role: true,
    },
  });

  console.log("Admin role assigned successfully:");
  console.log(updatedUser);
}

main()
  .catch((error) => {
    console.error("Failed to promote admin:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
