import { describe, expect, it } from "vitest";
import {
  PRODUCT_FORM_TYPES,
  productFormSchema,
  quotationFormSchema,
  sellerEnquiryTransitionSchema,
  sellerProfileSchema,
  storeSettingsSchema,
} from "../src";

describe("Phase 4 Seller Portal Validation Schemas (@stone/validation)", () => {
  describe("sellerProfileSchema", () => {
    it("accepts a partial draft seller profile and normalizes blank fields to null", () => {
      const parsed = sellerProfileSchema.parse({
        businessName: "Kishangarh Royal Marbles",
        businessType: "manufacturer",
        gstNumber: "",
        website: "",
      });

      expect(parsed.businessName).toBe("Kishangarh Royal Marbles");
      expect(parsed.gstNumber).toBeNull();
      expect(parsed.website).toBeNull();
      expect(parsed.country).toBe("IN");
    });

    it("validates a complete 15-character GSTIN and normalizes website URLs", () => {
      const parsed = sellerProfileSchema.parse({
        businessName: "Aravalli Granites Pvt Ltd",
        businessType: "exporter",
        businessEmail: "Export@AravalliStone.com",
        phone: "+91 98290 12345",
        gstNumber: "08aabcu9603r1zm",
        website: "aravallistone.com",
        businessAddress: "RIICO Industrial Area",
        city: "Udaipur",
        state: "Rajasthan",
        country: "in",
        pincode: "313001",
        yearsInBusiness: "22",
        hasManufacturing: true,
        hasQuarry: true,
        hasExport: true,
        productCategories: ["Marble", "Granite"],
      });

      expect(parsed.gstNumber).toBe("08AABCU9603R1ZM");
      expect(parsed.businessEmail).toBe("export@aravallistone.com");
      expect(parsed.website).toBe("https://aravallistone.com");
      expect(parsed.yearsInBusiness).toBe(22);
      expect(parsed.country).toBe("IN");
    });

    it("rejects malformed GSTIN numbers", () => {
      const res = sellerProfileSchema.safeParse({
        businessName: "Invalid GST Co",
        businessType: "wholesaler",
        gstNumber: "INVALID123",
      });
      expect(res.success).toBe(false);
    });
  });

  describe("productFormSchema", () => {
    it("enforces price requirement when priceType is fixed, starting, or negotiable", () => {
      const failFixed = productFormSchema.safeParse({
        name: "Black Galaxy Granite 20mm Slab",
        priceType: "fixed",
        price: "",
        unit: "sq_ft",
      });
      expect(failFixed.success).toBe(false);

      const okOnRequest = productFormSchema.safeParse({
        name: "Bespoke Bookmatched Onyx Slab",
        priceType: "on_request",
        price: "",
        unit: "slab",
      });
      expect(okOnRequest.success).toBe(true);
    });

    it("rejects duplicate custom specification names (case-insensitive)", () => {
      const res = productFormSchema.safeParse({
        name: "Kota Blue Honed Limestone",
        priceType: "fixed",
        price: 85,
        unit: "sq_ft",
        customSpecifications: [
          { name: "Density", value: "2.65 g/cm3" },
          { name: "density", value: "2.70 g/cm3" },
        ],
      });
      expect(res.success).toBe(false);
    });
  });

  describe("storeSettingsSchema & sellerEnquiryTransitionSchema & quotationFormSchema", () => {
    it("validates storefront slug format", () => {
      expect(
        storeSettingsSchema.safeParse({
          businessName: "Mewar Stones",
          slug: "mewar-stones-india",
          businessType: "mine_owner",
        }).success,
      ).toBe(true);

      expect(
        storeSettingsSchema.safeParse({
          businessName: "Mewar Stones",
          slug: "Invalid Slug With Spaces!",
          businessType: "mine_owner",
        }).success,
      ).toBe(false);
    });

    it("restricts seller enquiry transitions to allowed seller target states", () => {
      expect(
        sellerEnquiryTransitionSchema.safeParse({
          enquiryId: "11111111-1111-4111-8111-111111111111",
          newStatus: "responding",
          notes: "Checking block availability",
        }).success,
      ).toBe(true);

      expect(
        sellerEnquiryTransitionSchema.safeParse({
          enquiryId: "11111111-1111-4111-8111-111111111111",
          newStatus: "accepted",
        }).success,
      ).toBe(false);
    });

    it("requires at least one positive-quantity line item on quotations", () => {
      expect(
        quotationFormSchema.safeParse({
          enquiryId: "11111111-1111-4111-8111-111111111111",
          items: [],
        }).success,
      ).toBe(false);

      expect(
        quotationFormSchema.safeParse({
          enquiryId: "11111111-1111-4111-8111-111111111111",
          items: [
            {
              description: "Makrana White 20mm Slabs",
              quantity: 1200,
              unit: "sq_ft",
              unitPrice: 340,
            },
          ],
          taxAmount: 73440,
          shippingCharges: 15000,
          discountAmount: 5000,
        }).success,
      ).toBe(true);
    });
  });
});


describe("productFormSchema accepts exactly what the seller form sends", () => {
  // Mirrors the payload built in apps/seller/components/seller/product-form.tsx:
  // numbers arrive as strings, untouched optional fields as "".
  const base = {
    name: "Dholpur Beige Sandstone Slabs",
    sku: "",
    categoryId: "5b3a3c55-2f0e-4d4c-9d8e-1c2b3a4d5e6f",
    subcategoryId: "7c1d2e3f-4a5b-4c6d-8e9f-0a1b2c3d4e5f",
    formId: undefined,
    formAttributes: {},
    description: "",
    materialType: "Sandstone",
    stoneOrigin: "",
    colour: "",
    finish: "",
    thickness: "",
    length: "",
    width: "",
    availableSizes: "",
    surfaceTreatment: "",
    customSpecifications: [],
    priceType: "on_request" as const,
    price: null,
    currency: "INR",
    minimumOrderQuantity: "",
    stockStatus: "in_stock" as const,
    availableQuantity: "",
    leadTime: "",
    packagingInfo: "",
    seoTitle: "",
    seoDescription: "",
    slug: "dholpur-beige-sandstone-slabs",
  };

  it.each(PRODUCT_FORM_TYPES)("%s, as draft and for review", (formSlug) => {
    for (const intent of ["draft", "pending_review"] as const) {
      const res = productFormSchema.safeParse({
        ...base,
        formSlug,
        unit: formSlug === "pebbles" ? "ton" : formSlug === "articles" ? "piece" : "sq_ft",
        thickness: "20",
        minimumOrderQuantity: "500",
        leadTime: "7",
        formAttributes:
          formSlug === "articles"
            ? { articleType: "Jaali", articleDimensions: "", customizationAvailable: true }
            : {},
        intent,
      });
      expect(res.success, JSON.stringify(res.error?.issues)).toBe(true);
    }
  });
});
