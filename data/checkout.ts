// Delivery-details validation shared by the checkout form and the server.

import type { Role } from "@/data/shop";

export interface Customer {
  name: string;
  phone: string;
  email: string;
  company: string;
  gstin: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  notes: string;
}

export const EMPTY_CUSTOMER: Customer = {
  name: "",
  phone: "",
  email: "",
  company: "",
  gstin: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  notes: "",
};

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

export type CustomerErrors = Partial<Record<keyof Customer, string>>;

export function normalisePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits.length === 11 && digits.startsWith("0") ? digits.slice(1) : digits;
}

export function validateCustomer(input: unknown, role: Role = "customer"): { customer: Customer; errors: CustomerErrors } {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const text = (key: keyof Customer, max = 120) => (typeof raw[key] === "string" ? (raw[key] as string).trim().slice(0, max) : "");
  const exporter = role === "exporter";
  const customer: Customer = {
    name: text("name", 80),
    phone: exporter ? text("phone", 24) : normalisePhone(text("phone", 20)),
    email: text("email", 120).toLowerCase(),
    company: text("company", 120),
    gstin: text("gstin", 15).toUpperCase(),
    address1: text("address1", 160),
    address2: text("address2", 160),
    city: text("city", 60),
    state: text("state", 60),
    pincode: text("pincode", 12).replace(/\s/g, ""),
    country: exporter ? text("country", 60) : "India",
    notes: text("notes", 600),
  };

  const errors: CustomerErrors = {};
  if (customer.name.length < 2) errors.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email)) errors.email = "Enter a valid email address.";

  if (exporter) {
    if (!/^\+?[\d\s()-]{7,20}$/.test(customer.phone)) errors.phone = "Enter a phone number with country code.";
    if (customer.company.length < 2) errors.company = "Enter your company name.";
    if (customer.country.length < 2) errors.country = "Enter the destination country.";
    if (customer.city.length < 2) errors.city = "Enter the destination city or port.";
    return { customer, errors };
  }

  if (!/^[6-9]\d{9}$/.test(customer.phone)) errors.phone = "Enter a 10-digit Indian mobile number.";
  if (role !== "customer" && customer.company.length < 2) errors.company = "Enter your business name.";
  if (customer.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(customer.gstin)) errors.gstin = "Enter a valid 15-character GSTIN, or leave it blank.";
  if (customer.address1.length < 5) errors.address1 = "Enter your house number and street.";
  if (customer.city.length < 2) errors.city = "Enter your city.";
  if (!INDIAN_STATES.includes(customer.state)) errors.state = "Choose your state.";
  if (!/^[1-9]\d{5}$/.test(customer.pincode)) errors.pincode = "Enter a 6-digit PIN code.";
  return { customer, errors };
}

export function addressLines(customer: Customer): string[] {
  return [
    customer.company,
    customer.address1,
    customer.address2,
    [customer.city, customer.state, customer.pincode].filter(Boolean).join(", "),
    customer.country,
  ].filter(Boolean);
}
