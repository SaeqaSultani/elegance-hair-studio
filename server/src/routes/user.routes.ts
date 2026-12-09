
import { Router } from "express";

import {
  getCustomers,
  getCustomerDetails,
  deactivateExistingCustomer,
  activateExistingCustomer,
} from "../controllers/user.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// All routes require ADMIN authentication
router.use(authenticate, authorize("ADMIN"));

// Get all customers
router.get("/", getCustomers);

// Get customer details
router.get("/:id", getCustomerDetails);

// Deactivate customer
router.patch("/:id/deactivate", deactivateExistingCustomer);

// Activate customer
router.patch("/:id/activate", activateExistingCustomer);

export default router;
