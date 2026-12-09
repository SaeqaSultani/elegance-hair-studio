
import type { Request, Response } from "express";

import {
  getAllCustomers,
  getCustomerById,
  deactivateCustomer,
  activateCustomer,
} from "../services/user.service.js";

import { customerIdSchema } from "../validators/user.validator.js";

// Get all customers
export async function getCustomers(
  _req: Request,
  res: Response
) {
  try {
    const customers = await getAllCustomers();

    return res.status(200).json({
      success: true,
      data: customers,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve customers",
    });
  }
}

// Get customer details
export async function getCustomerDetails(
  req: Request,
  res: Response
) {
  try {
    const validation = customerIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const customer = await getCustomerById(validation.data.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve customer",
    });
  }
}

// Deactivate customer
export async function deactivateExistingCustomer(
  req: Request,
  res: Response
) {
  try {
    const validation = customerIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const customer = await deactivateCustomer(validation.data.id);

    return res.status(200).json({
      success: true,
      message: "Customer deactivated successfully",
      data: customer,
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate customer",
    });
  }
}

// Activate customer
export async function activateExistingCustomer(
  req: Request,
  res: Response
) {
  try {
    const validation = customerIdSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    const customer = await activateCustomer(validation.data.id);

    return res.status(200).json({
      success: true,
      message: "Customer activated successfully",
      data: customer,
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to activate customer",
    });
  }
}
