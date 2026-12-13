
import type { Request, Response } from "express";
import {
    getAllServices,
    getAllAdminServices,
    getServiceById,
    createService,
    updateService,
    deactivateService,
    activateService,
} from "../services/service.service.js";

import {
    createServiceSchema,
    updateServiceSchema,
} from "../validators/service.validator.js";

export async function getServices(_req: Request, res: Response) {
    try {
        const services = await getAllServices();

        return res.status(200).json({
            success: true,
            data: services,
        });
    } catch {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve services",
        });
    }
}

export async function getAdminServices(_req: Request, res: Response) {
    try {
        const services = await getAllAdminServices();

        return res.status(200).json({
            success: true,
            count: services.length,
            data: services,
        });
    } catch (error) {
        console.error("Get Admin Services Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve services",
        });
    }
}

export async function getService(
    req: Request,
    res: Response
) {
    try {
        const serviceId = req.params.id;

        if (typeof serviceId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await getServiceById(serviceId);


        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: service,
        });
    } catch {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve service",
        });
    }
}

export async function createNewService(
    req: Request,
    res: Response
) {
    try {
        const validation = createServiceSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.flatten(),
            });
        }

        const service = await createService(validation.data);

        return res.status(201).json({
            success: true,
            message: "Service created successfully",
            data: service,
        });
    } catch {
        return res.status(500).json({
            success: false,
            message: "Failed to create service",
        });
    }
}

export async function updateExistingService(
    req: Request,
    res: Response
) {
    try {
        const validation = updateServiceSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.flatten(),
            });
        }

        const serviceId = req.params.id;

        if (typeof serviceId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await updateService(
            serviceId,
            validation.data
        );

        return res.status(200).json({
            success: true,
            message: "Service updated successfully",
            data: service,
        });
    } catch {
        return res.status(500).json({
            success: false,
            message: "Failed to update service",
        });
    }
}

export async function deactivateExistingService(
    req: Request,
    res: Response
) {
    try {
        const serviceId = req.params.id;

        if (typeof serviceId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await deactivateService(serviceId);
        return res.status(200).json({
            success: true,
            message: "Service deactivated successfully",
            data: service,
        });
    } catch {
        return res.status(500).json({
            success: false,
            message: "Failed to deactivate service",
        });
    }
}

export async function activateExistingService(
    req: Request,
    res: Response
) {
    try {
        const serviceId = req.params.id;

        if (typeof serviceId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID",
            });
        }

        const service = await activateService(serviceId);
        return res.status(200).json({
            success: true,
            message: "Service activated successfully",
            data: service,
        });
    } catch (error) {
        console.error("Activate Service Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to activate service",
        });
    }
}
