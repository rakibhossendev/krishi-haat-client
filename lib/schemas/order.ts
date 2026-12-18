import { z } from "zod"

export function buildPreOrderSchema(minOrderKg: number, availableKg: number) {
  return z.object({
    buyerPhone: z
      .string()
      .trim()
      .min(6, "Valid contact phone number is required")
      .max(30, "Phone number is too long"),
    deliveryDistrict: z
      .string()
      .trim()
      .min(1, "Please select a delivery district"),
    deliveryAddress: z
      .string()
      .trim()
      .min(5, "Delivery address must be at least 5 characters")
      .max(300, "Delivery address is too long"),
    quantityKg: z
      .number({ message: "Quantity must be a valid number" })
      .int("Quantity must be a whole number (kg)")
      .min(minOrderKg, `Minimum order is ${minOrderKg} kg`)
      .max(availableKg, `Only ${availableKg} kg available`),
  })
}

export type PreOrderFormValues = z.infer<ReturnType<typeof buildPreOrderSchema>>
