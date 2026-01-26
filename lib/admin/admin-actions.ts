"use server";

import { db } from "@/db";
import { products } from "@/db/schema";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const approveProductAction = async (productId: number) => {
  try {
    const { userId } = await auth();

    if (!userId) {
      return {
        success: false,
        message: "Unauthorized: You must be logged in",
      };
    }

    const response = await clerkClient();
    const user = await response.users.getUser(userId);
    const isAdmin = user.publicMetadata?.isAdmin ?? false;

    if (!isAdmin) {
      return {
        success: false,
        message: "Unauthorized: Only admins can perform this action",
      };
    }

    // Update product status to approved
    await db
      .update(products)
      .set({
        status: "approved",
        approvedAt: new Date(),
      })
      .where(eq(products.id, productId));

    revalidatePath("/admin");

    return {
      success: true,
      message: "Product approved successfully",
    };
  } catch (error) {
    console.error("Error approving product:", error);
    return {
      success: false,
      message: "Failed to approve product",
    };
  }
};

export const rejectProductAction = async (productId: number) => {
  try {
    const { userId } = await auth();

    if (!userId) {
      return {
        success: false,
        message: "Unauthorized: You must be logged in",
      };
    }

    const response = await clerkClient();
    const user = await response.users.getUser(userId);
    const isAdmin = user.publicMetadata?.isAdmin ?? false;

    if (!isAdmin) {
      return {
        success: false,
        message: "Unauthorized: Only admins can perform this action",
      };
    }

    // Update product status to rejected
    await db
      .update(products)
      .set({
        status: "rejected",
      })
      .where(eq(products.id, productId));

    revalidatePath("/admin");

    return {
      success: true,
      message: "Product rejected successfully",
    };
  } catch (error) {
    console.error("Error rejecting product:", error);
    return {
      success: false,
      message: "Failed to reject product",
    };
  }
};
