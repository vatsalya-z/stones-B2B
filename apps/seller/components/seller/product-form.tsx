"use client";

import { useEffect, useMemo, useRef, useState, useTransition, type ReactNode, type Ref } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BrickWall,
  Box,
  Check,
  CircleDot,
  Grid3x3,
  Landmark,
  Layers,
  LayoutGrid,
  History,
  Pencil,
  Search,
  type LucideIcon,
} from "lucide-react";
import { Card, CardBody, cn } from "@stone/ui";
import { slugify, getPortalUrl } from "@stone/utils";
import type { VerificationStatus } from "@stone/types";
import {
  PRODUCT_FORM_TYPES,
  type CatalogUnit,
  type ProductFormType,
  type StockStatus,
} from "@stone/validation";
import type { CategoryHierarchy, SellerProductFull } from "@/features/seller/queries";
import {
  changeProductStatusAction,
  createSellerProductAction,
  updateSellerProductAction,
} from "@/features/seller/actions";
import {
  extractProductSpecifications,
  STOCK_STATUS_LABELS,
  STONE_COLOUR_SUGGESTIONS,
  STONE_EDGE_SUGGESTIONS,
  STONE_FEATURE_SUGGESTIONS,
  STONE_FINISH_SUGGESTIONS,
  STONE_GRADE_SUGGESTIONS,
  STONE_SHAPE_SUGGESTIONS,
  STONE_USAGE_SUGGESTIONS,
  UNIT_LABELS,
  type ModerationStatus,
} from "@/features/seller/seller-meta";
import { ProductImageUploader, type ProductImageUploaderHandle } from "./product-image-uploader";
import { ModerationStatusBadge } from "./status-badges";

export interface ProductFormProps {
  mode: "create" | "edit";
  categories: CategoryHierarchy;
  sellerVerificationStatus: VerificationStatus | null;
  hasSellerProfile: boolean;
  initialProduct?: SellerProductFull | null;
}

const DEFAULT_FORMS = ["slabs", "tiles", "blocks"];

const FORM_ICONS: Record<ProductFormType, LucideIcon> = {
  slabs: Layers,
  tiles: Grid3x3,
  blocks: Box,
  articles: Landmark,
  pebbles: CircleDot,
  cobbles: LayoutGrid,
  cladding: BrickWall,
};

const ARTICLE_TYPES = [
  "Jaali",
  "Pillar",
  "Fountain",
  "Statue / Murti",
  "Planter",
  "Chhatri / Gazebo",
  "Bench",
  "Temple",
] as const;

/** Units that make sense first for each product type (all units stay available). */
const SUGGESTED_UNIT: Record<ProductFormType, CatalogUnit> = {
  slabs: "sq_ft",
  tiles: "sq_ft",
  blocks: "metric_ton",
  articles: "piece",
  pebbles: "ton",
  cobbles: "sq_ft",
  cladding: "sq_ft",
};

const isFormType = (v: string): v is ProductFormType =>
  (PRODUCT_FORM_TYPES as readonly string[]).includes(v);

/** Words a seller may type that mean a product type. */
const FORM_WORDS: Record<string, ProductFormType> = {
  slab: "slabs",
  slabs: "slabs",
  tile: "tiles",
  tiles: "tiles",
  block: "blocks",
  blocks: "blocks",
  article: "articles",
  articles: "articles",
  handicraft: "articles",
  jaali: "articles",
  jali: "articles",
  murti: "articles",
  statue: "articles",
  fountain: "articles",
  pillar: "articles",
  pebble: "pebbles",
  pebbles: "pebbles",
  cobble: "cobbles",
  cobbles: "cobbles",
  cobblestone: "cobbles",
  cladding: "cladding",
  wall: "cladding",
};

const LAST_PICK_KEY = "sd-seller-last-stone";

/** The 10 main stone families shown first. Others stay reachable via "Other stone". */
const PRIMARY_STONE_SLUGS = [
  "sandstone",
  "marble",
  "granite",
  "onyx",
  "semi-precious-stone",
  "travertine",
  "slate",
  "limestone",
  "basalt",
  "pebbles-and-cobbles",
];

/** Category used when the seller's stone is not in the list (first one that exists wins). */
const OTHER_STONE_SLUGS = ["custom-stone-products", "decorative-stone", "natural-stone-slabs"];

/** Spec row where a seller-typed stone name is stored. */
const CUSTOM_STONE_SPEC = "Stone name";

interface LastPick {
  categoryId: string;
  subcategoryId: string;
  formSlug: ProductFormType;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** "Dholpur Beige" + "Sandstone" + "Slabs" -> "Dholpur Beige Sandstone Slabs" (no repeated words). */
function suggestProductName(parent?: string, variety?: string, form?: string): string {
  const parts: string[] = [];
  const has = (text: string, word: string) =>
    text.toLowerCase().split(/[^a-z]+/).includes(word.toLowerCase());
  if (variety) parts.push(variety);
  if (parent) {
    const parentWords = parent
      .split(/[^A-Za-z]+/)
      .filter((w) => w.length > 3 && w.toLowerCase() !== "stone");
    const repeated = variety && parentWords.some((w) => has(variety, w));
    if (!repeated) parts.push(parent);
  }
  if (form) {
    const current = parts.join(" ");
    const formWords = form.split(/\s+/);
    if (!formWords.every((w) => has(current, w) || has(current, w.replace(/s$/i, "")))) {
      parts.push(form);
    }
  }
  return parts.join(" ").trim();
}

export function ProductForm({
  mode,
  categories,
  sellerVerificationStatus,
  hasSellerProfile,
  initialProduct,
}: ProductFormProps) {
  const router = useRouter();
  const uploaderRef = useRef<ProductImageUploaderHandle | null>(null);
  const stoneRef = useRef<HTMLDivElement | null>(null);
  const photosRef = useRef<HTMLDivElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const [isPending, startTransition] = useTransition();

  // ---------------------------------------------------------------------------
  // Initial values (edit mode)
  // ---------------------------------------------------------------------------
  const initialCategory = useMemo(() => {
    const cid = initialProduct?.category_id;
    const matched = cid ? categories.all.find((c) => c.id === cid) : null;
    if (!matched) return { parentId: "", subId: "" };
    return matched.parent_id
      ? { parentId: matched.parent_id, subId: matched.id }
      : { parentId: matched.id, subId: "" };
  }, [categories.all, initialProduct?.category_id]);

  const initialFormSlug = useMemo<ProductFormType | "">(() => {
    const fid = initialProduct?.form_id;
    if (!fid) return "";
    const matched = categories.forms.find((f) => f.id === fid || f.slug === fid);
    return matched && isFormType(matched.slug) ? matched.slug : "";
  }, [categories.forms, initialProduct?.form_id]);

  const attrs = (initialProduct?.form_attributes ?? {}) as Record<string, unknown>;
  const str = (k: string) => (typeof attrs[k] === "string" ? (attrs[k] as string) : "");
  const specs = useMemo(
    () => extractProductSpecifications(initialProduct?.specifications ?? []),
    [initialProduct?.specifications],
  );
  const num = (v: number | null | undefined) => (v != null ? String(v) : "");

  const [activeProductId, setActiveProductId] = useState<string | null>(initialProduct?.id ?? null);
  const [moderationStatus, setModerationStatus] = useState<ModerationStatus>(
    initialProduct?.moderation_status ?? "draft",
  );

  // Stone selection
  const [categoryId, setCategoryId] = useState(initialCategory.parentId);
  const [subcategoryId, setSubcategoryId] = useState(initialCategory.subId);
  const [formSlug, setFormSlug] = useState<ProductFormType | "">(initialFormSlug);
  const [varietyFilter, setVarietyFilter] = useState("");
  const [stoneQuery, setStoneQuery] = useState("");
  const [lastPick, setLastPick] = useState<LastPick | null>(null);
  const [pickerOpen, setPickerOpen] = useState(
    !(initialCategory.parentId && initialFormSlug),
  );

  // Seller's own stone name when it is not in our list
  const initialCustomStone =
    specs.customSpecifications.find((s) => s.name.trim().toLowerCase() === CUSTOM_STONE_SPEC.toLowerCase())
      ?.value ?? "";
  const [customStone, setCustomStone] = useState(initialCustomStone);
  const [stoneNotListed, setStoneNotListed] = useState(
    Boolean(initialCustomStone) &&
      !PRIMARY_STONE_SLUGS.includes(
        categories.parents.find((c) => c.id === initialCategory.parentId)?.slug ?? "",
      ),
  );
  const [varietyNotListed, setVarietyNotListed] = useState(
    Boolean(initialCustomStone) && !stoneNotListed && !initialCategory.subId,
  );

  // Photos
  const [photoCount, setPhotoCount] = useState(initialProduct?.images?.length ?? 0);

  // Details
  const [name, setName] = useState(initialProduct?.name ?? "");
  const [nameTouched, setNameTouched] = useState(Boolean(initialProduct?.name));
  const [description, setDescription] = useState(initialProduct?.description ?? "");
  const [stoneOrigin, setStoneOrigin] = useState(initialProduct?.stone_origin ?? "");
  const [colour, setColour] = useState(initialProduct?.colour ?? "");
  const [finish, setFinish] = useState(initialProduct?.finish ?? "");
  const [usageApplication, setUsageApplication] = useState(specs.usageApplication);
  const [stoneGrade, setStoneGrade] = useState(specs.stoneGrade);
  const [stoneShape, setStoneShape] = useState(specs.stoneShape);
  const [stoneEdges, setStoneEdges] = useState(specs.stoneEdges);
  const [stoneFeatures, setStoneFeatures] = useState(specs.stoneFeatures);
  const [thickness, setThickness] = useState(num(initialProduct?.thickness));
  const [length, setLength] = useState(num(initialProduct?.length));
  const [width, setWidth] = useState(num(initialProduct?.width));
  const [availableSizes, setAvailableSizes] = useState(specs.availableSizes);
  const [slabDimensions, setSlabDimensions] = useState(str("slabDimensions"));
  const [blockDimensions, setBlockDimensions] = useState(str("blockDimensions"));
  const [approximateWeight, setApproximateWeight] = useState(str("approximateWeight"));
  const [articleType, setArticleType] = useState(str("articleType"));
  const [articleDimensions, setArticleDimensions] = useState(str("articleDimensions"));

  // Stock & order
  const [stockStatus, setStockStatus] = useState<StockStatus>(
    initialProduct?.stock_status ?? "in_stock",
  );
  const [unit, setUnit] = useState<CatalogUnit>((initialProduct?.unit as CatalogUnit) ?? "sq_ft");
  const [unitTouched, setUnitTouched] = useState(Boolean(initialProduct?.unit));
  const [minimumOrderQuantity, setMinimumOrderQuantity] = useState(
    num(initialProduct?.minimum_order_quantity),
  );
  const [leadTime, setLeadTime] = useState(num(initialProduct?.lead_time));

  // More details (optional)
  const [sku, setSku] = useState(initialProduct?.sku ?? "");
  const [availableQuantity, setAvailableQuantity] = useState(specs.availableQuantity);
  const [surfaceTreatment, setSurfaceTreatment] = useState(specs.surfaceTreatment);
  const [packagingInfo, setPackagingInfo] = useState(specs.packagingInfo);
  const [surfaceDetails, setSurfaceDetails] = useState(str("surfaceDetails"));
  const [piecesPerBox, setPiecesPerBox] = useState(
    typeof attrs.piecesPerBox === "number" || typeof attrs.piecesPerBox === "string"
      ? String(attrs.piecesPerBox)
      : "",
  );
  const [blockGrade, setBlockGrade] = useState(str("blockGrade"));
  const [carvingDetails, setCarvingDetails] = useState(str("carvingDetails"));
  const [customizationAvailable, setCustomizationAvailable] = useState(
    Boolean(attrs.customizationAvailable),
  );
  const [customSpecs, setCustomSpecs] = useState(
    specs.customSpecifications.filter(
      (s) => s.name.trim().toLowerCase() !== CUSTOM_STONE_SPEC.toLowerCase(),
    ),
  );
  const [seoTitle, setSeoTitle] = useState(specs.seoTitle);
  const [seoDescription, setSeoDescription] = useState(specs.seoDescription);
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProduct?.slug));

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [formResetKey, setFormResetKey] = useState(0);
  const [lastSubmittedProduct, setLastSubmittedProduct] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // ---------------------------------------------------------------------------
  // Derived selection
  // ---------------------------------------------------------------------------
  const selectedParent = categories.parents.find((c) => c.id === categoryId) ?? null;

  // Short, clean stone list: the 10 main families (plus the current one when editing).
  const mainParents = useMemo(() => {
    const primary = PRIMARY_STONE_SLUGS.map((s) => categories.parents.find((c) => c.slug === s)).filter(
      (c): c is (typeof categories.parents)[number] => Boolean(c),
    );
    const list = primary.length > 0 ? primary : [...categories.parents];
    const current = categories.parents.find((c) => c.id === initialCategory.parentId);
    if (current && !stoneNotListed && !list.some((c) => c.id === current.id)) list.push(current);
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories.parents, initialCategory.parentId]);

  const otherParent = useMemo(
    () =>
      OTHER_STONE_SLUGS.map((s) => categories.parents.find((c) => c.slug === s)).find(Boolean) ??
      categories.parents.find((c) => !PRIMARY_STONE_SLUGS.includes(c.slug)) ??
      mainParents[0] ??
      categories.parents[0] ??
      null,
    [categories.parents, mainParents],
  );

  const customStoneOk = customStone.trim().length >= 2;
  const varieties = useMemo(
    () => (categoryId && !stoneNotListed ? (categories.childrenByParent[categoryId] ?? []) : []),
    [categories.childrenByParent, categoryId, stoneNotListed],
  );
  const filteredVarieties = useMemo(() => {
    const q = varietyFilter.trim().toLowerCase();
    return q ? varieties.filter((v) => v.name.toLowerCase().includes(q)) : varieties;
  }, [varieties, varietyFilter]);
  const selectedVariety = varieties.find((v) => v.id === subcategoryId) ?? null;
  const needsVariety = varieties.length > 0;
  const varietyDone =
    Boolean(categoryId) &&
    (stoneNotListed
      ? customStoneOk
      : !needsVariety || Boolean(subcategoryId) || (varietyNotListed && customStoneOk));
  const stoneLabel = stoneNotListed ? customStone.trim() : (selectedParent?.name ?? "");
  const varietyLabel = stoneNotListed
    ? ""
    : varietyNotListed
      ? customStone.trim()
      : (selectedVariety?.name ?? "");

  const allowedFormsFor = (catId: string) =>
    categories.enabledFormsByCategory[catId] ?? DEFAULT_FORMS;
  const effectiveCategoryId = subcategoryId || categoryId;
  const visibleForms = useMemo(() => {
    const allowed = effectiveCategoryId ? allowedFormsFor(effectiveCategoryId) : [];
    return categories.forms.filter((f) => allowed.includes(f.slug) && isFormType(f.slug));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories.forms, categories.enabledFormsByCategory, effectiveCategoryId]);
  const selectedForm = visibleForms.find((f) => f.slug === formSlug) ?? null;
  const stoneDone = varietyDone && Boolean(selectedForm);

  // Smart search: "dholpur", "kota slab", "makrana", "river pebbles"…
  const stoneResults = useMemo(() => {
    const tokens = stoneQuery.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (tokens.join("").length < 2) return [];
    const formToken = tokens.find((t) => FORM_WORDS[t]);
    const wantedForm = formToken ? FORM_WORDS[formToken] : undefined;
    const stoneTokens = tokens.filter((t) => t !== formToken);
    const searchTokens = stoneTokens.length > 0 ? stoneTokens : tokens;

    const scoreText = (text: string) => {
      const lower = text.toLowerCase();
      const words = lower.split(/[^a-z0-9]+/);
      let score = 0;
      for (const t of searchTokens) {
        if (words.some((w) => w.startsWith(t))) score += lower.startsWith(t) ? 3 : 2;
        else if (lower.includes(t)) score += 1;
        else return 0;
      }
      return score;
    };

    const results: {
      key: string;
      parent: (typeof categories.parents)[number];
      variety: (typeof categories.parents)[number] | null;
      form?: ProductFormType;
      score: number;
    }[] = [];
    for (const parent of categories.parents) {
      const children = categories.childrenByParent[parent.id] ?? [];
      const parentScore = scoreText(parent.name);
      if (parentScore > 0) {
        results.push({ key: parent.id, parent, variety: null, score: parentScore + 0.5 });
      }
      for (const child of children) {
        const childScore = scoreText(`${child.name} ${parent.name}`);
        if (childScore > 0) {
          results.push({ key: child.id, parent, variety: child, score: childScore + 1 });
        }
      }
    }
    for (const r of results) {
      const catId = r.variety?.id ?? r.parent.id;
      const hasChildren = (categories.childrenByParent[r.parent.id] ?? []).length > 0;
      if (
        wantedForm &&
        (r.variety || !hasChildren) &&
        (categories.enabledFormsByCategory[catId] ?? DEFAULT_FORMS).includes(wantedForm) &&
        categories.forms.some((f) => f.slug === wantedForm)
      ) {
        r.form = wantedForm;
        r.score += 2;
      }
    }
    return results.sort((a, b) => b.score - a.score).slice(0, 8);
  }, [stoneQuery, categories]);

  const formName = (slugValue?: string) =>
    categories.forms.find((f) => f.slug === slugValue)?.name ?? "";

  // "Same as last time" shortcut (new products only).
  useEffect(() => {
    if (mode !== "create") return;
    try {
      const raw = window.localStorage.getItem(LAST_PICK_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<LastPick>;
      const parentOk = categories.parents.some((c) => c.id === parsed.categoryId);
      const subOk =
        !parsed.subcategoryId ||
        (categories.childrenByParent[parsed.categoryId ?? ""] ?? []).some(
          (c) => c.id === parsed.subcategoryId,
        );
      const formOk =
        typeof parsed.formSlug === "string" &&
        isFormType(parsed.formSlug) &&
        (
          categories.enabledFormsByCategory[parsed.subcategoryId || parsed.categoryId || ""] ??
          DEFAULT_FORMS
        ).includes(parsed.formSlug);
      if (parentOk && subOk && formOk) setLastPick(parsed as LastPick);
    } catch {
      // ignore broken saved value
    }
  }, [mode, categories]);

  const lastPickLabel = useMemo(() => {
    if (!lastPick) return "";
    const parent = categories.parents.find((c) => c.id === lastPick.categoryId);
    const sub = (categories.childrenByParent[lastPick.categoryId] ?? []).find(
      (c) => c.id === lastPick.subcategoryId,
    );
    return [parent?.name, sub?.name, formName(lastPick.formSlug)].filter(Boolean).join(" › ");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastPick, categories]);

  const rememberPick = () => {
    if (!categoryId || !formSlug) return;
    try {
      window.localStorage.setItem(
        LAST_PICK_KEY,
        JSON.stringify({ categoryId, subcategoryId, formSlug } satisfies LastPick),
      );
    } catch {
      // storage may be blocked; not important
    }
  };

  const suggestedName = stoneDone
    ? suggestProductName(stoneLabel || undefined, varietyLabel || undefined, selectedForm?.name)
    : "";

  useEffect(() => {
    if (!nameTouched && suggestedName) setName(suggestedName);
  }, [nameTouched, suggestedName]);

  const isVerifiedSeller = sellerVerificationStatus === "verified";
  const detailsDone = name.trim().length >= 3;
  const aboutDone = Boolean(
    finish ||
      colour ||
      thickness ||
      slabDimensions ||
      blockDimensions ||
      availableSizes ||
      usageApplication ||
      stoneGrade ||
      description.trim() ||
      minimumOrderQuantity.trim(),
  );

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const keepFormIfAllowed = (catId: string) => {
    setErrorMessage(null);
    if (formSlug && !allowedFormsFor(catId).includes(formSlug)) setFormSlug("");
  };

  const handleSelectCategory = (id: string) => {
    setStoneNotListed(false);
    setVarietyNotListed(false);
    if (id === categoryId) return;
    setCategoryId(id);
    setSubcategoryId("");
    setVarietyFilter("");
    keepFormIfAllowed(id);
  };

  const handleSelectVariety = (id: string) => {
    setVarietyNotListed(false);
    setSubcategoryId(id);
    keepFormIfAllowed(id);
  };

  /** Seller's stone family is not in the list: they type the name, we file it under "Other". */
  const handleStoneNotListed = (typedName?: string) => {
    setStoneNotListed(true);
    setVarietyNotListed(false);
    if (typedName) setCustomStone(typedName);
    setStoneQuery("");
    setSubcategoryId("");
    setVarietyFilter("");
    const id = otherParent?.id ?? "";
    setCategoryId(id);
    if (id) keepFormIfAllowed(id);
    window.setTimeout(() => document.getElementById("custom-stone")?.focus(), 50);
  };

  /** Stone family is listed but the exact type is not. */
  const handleVarietyNotListed = () => {
    setVarietyNotListed(true);
    setSubcategoryId("");
    keepFormIfAllowed(categoryId);
    window.setTimeout(() => document.getElementById("custom-variety")?.focus(), 50);
  };

  const handleSelectForm = (slugValue: ProductFormType) => {
    setFormSlug(slugValue);
    setErrorMessage(null);
    if (!unitTouched) setUnit(SUGGESTED_UNIT[slugValue]);
    setPickerOpen(false);
    window.setTimeout(() => {
      photosRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const applyStonePick = (parentId: string, subId: string, form?: ProductFormType) => {
    setStoneNotListed(false);
    setVarietyNotListed(false);
    setCategoryId(parentId);
    setSubcategoryId(subId);
    setVarietyFilter("");
    setStoneQuery("");
    keepFormIfAllowed(subId || parentId);
    if (form) {
      handleSelectForm(form);
    } else {
      window.setTimeout(() => {
        document
          .getElementById(subId || !(categories.childrenByParent[parentId] ?? []).length ? "pick-product" : "pick-variety")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    }
  };

  const showProblem = (message: string, target: HTMLDivElement | null) => {
    setErrorMessage(message);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = (intent: "draft" | "pending_review") => {
    setErrorMessage(null);
    setFieldErrors({});
    setSuccessBanner(null);
    setLastSubmittedProduct(null);

    if (!detailsDone) {
      setFieldErrors({ name: "Enter a product name (at least 3 letters)." });
      return showProblem("Enter the product name (step 1).", stoneRef.current);
    }
    if (stoneNotListed && !customStoneOk) {
      setPickerOpen(true);
      return showProblem("Type your stone name (step 1).", stoneRef.current);
    }
    if (!categoryId) {
      setPickerOpen(true);
      return showProblem("Choose the stone first (step 1).", stoneRef.current);
    }
    if (!varietyDone) {
      setPickerOpen(true);
      return showProblem(
        `Choose which ${selectedParent?.name ?? "stone"} it is, or tap “Not in list” and type it (step 1).`,
        stoneRef.current,
      );
    }
    if (!selectedForm) {
      setPickerOpen(true);
      return showProblem("Choose what you are selling: slabs, tiles, blocks… (step 1).", stoneRef.current);
    }
    if (intent === "pending_review" && photoCount === 0) {
      return showProblem("Add at least one photo before sending for review (step 2).", photosRef.current);
    }

    const typedStone = (stoneNotListed || varietyNotListed) && customStoneOk ? customStone.trim() : "";

    const f = selectedForm.slug as ProductFormType;
    const payload = {
      name,
      sku,
      categoryId,
      subcategoryId: stoneNotListed || varietyNotListed ? "" : subcategoryId,
      formId: UUID_RE.test(selectedForm.id) ? selectedForm.id : undefined,
      formSlug: f,
      formAttributes: {
        slabDimensions: f === "slabs" ? slabDimensions : undefined,
        surfaceDetails: f === "slabs" ? surfaceDetails : undefined,
        piecesPerBox: f === "tiles" ? piecesPerBox : undefined,
        blockDimensions: f === "blocks" ? blockDimensions : undefined,
        approximateWeight: f === "blocks" ? approximateWeight : undefined,
        blockGrade: f === "blocks" ? blockGrade : undefined,
        articleType: f === "articles" ? articleType : undefined,
        carvingDetails: f === "articles" ? carvingDetails : undefined,
        articleDimensions: f === "articles" ? articleDimensions : undefined,
        customizationAvailable: f === "articles" ? customizationAvailable : undefined,
      },
      description,
      materialType: (stoneNotListed && typedStone ? typedStone : (selectedParent?.name ?? "")).slice(0, 100),
      stoneOrigin,
      colour,
      finish,
      thickness: ["slabs", "tiles", "cobbles", "cladding"].includes(f) ? thickness : "",
      length: f === "tiles" ? length : "",
      width: f === "tiles" ? width : "",
      availableSizes,
      surfaceTreatment,
      usageApplication,
      stoneGrade,
      stoneShape,
      stoneEdges,
      stoneFeatures,
      customSpecifications: [
        ...(typedStone ? [{ name: CUSTOM_STONE_SPEC, value: typedStone }] : []),
        ...customSpecs.filter((s) => s.name.trim().length > 0 || s.value.trim().length > 0),
      ],
      priceType: "on_request" as const,
      price: null,
      currency: "INR",
      unit,
      minimumOrderQuantity,
      stockStatus,
      availableQuantity,
      leadTime,
      packagingInfo,
      seoTitle,
      seoDescription,
      slug: slugTouched ? slug : slugify(name),
      intent,
    };

    startTransition(async () => {
      try {
        await saveProduct(payload);
      } catch {
        setErrorMessage(
          "Could not save right now. Check your internet and try again. If it keeps failing, sign out and sign in again.",
        );
        stoneRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  const resetForNextProduct = (submittedName: string, createdId: string) => {
    if (categoryId && formSlug && isFormType(formSlug)) {
      setLastPick({ categoryId, subcategoryId, formSlug });
    }
    setActiveProductId(null);
    setModerationStatus("draft");
    setCategoryId("");
    setSubcategoryId("");
    setFormSlug("");
    setVarietyFilter("");
    setStoneQuery("");
    setPickerOpen(true);
    setCustomStone("");
    setStoneNotListed(false);
    setVarietyNotListed(false);
    setPhotoCount(0);
    setName("");
    setNameTouched(false);
    setDescription("");
    setStoneOrigin("");
    setColour("");
    setFinish("");
    setUsageApplication("");
    setStoneGrade("");
    setStoneShape("");
    setStoneEdges("");
    setStoneFeatures("");
    setThickness("");
    setLength("");
    setWidth("");
    setAvailableSizes("");
    setSlabDimensions("");
    setBlockDimensions("");
    setApproximateWeight("");
    setArticleType("");
    setArticleDimensions("");
    setStockStatus("in_stock");
    setUnit("sq_ft");
    setUnitTouched(false);
    setMinimumOrderQuantity("");
    setLeadTime("");
    setSku("");
    setAvailableQuantity("");
    setSurfaceTreatment("");
    setPackagingInfo("");
    setSurfaceDetails("");
    setPiecesPerBox("");
    setBlockGrade("");
    setCarvingDetails("");
    setCustomizationAvailable(false);
    setCustomSpecs([]);
    setSeoTitle("");
    setSeoDescription("");
    setSlug("");
    setSlugTouched(false);
    setErrorMessage(null);
    setFieldErrors({});
    setFormResetKey((k) => k + 1);
    setLastSubmittedProduct({ id: createdId, name: submittedName });
    setSuccessBanner(
      `“${submittedName}” sent for review! The form has been reset for your next product.`,
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveProduct = async (payload: Parameters<typeof createSellerProductAction>[0]) => {
    {
      if (!activeProductId) {
        const res = await createSellerProductAction(payload);
        if (!res.success || !res.data) {
          setErrorMessage(res.error || "Could not save the product.");
          if (res.fieldErrors) setFieldErrors(res.fieldErrors);
          return;
        }
        const createdId = res.data.productId;
        rememberPick();
        setActiveProductId(createdId);
        setModerationStatus(res.data.moderationStatus as ModerationStatus);

        if (uploaderRef.current?.hasPendingFiles()) {
          const up = await uploaderRef.current.uploadQueuedToProduct(createdId);
          if (!up.allSucceeded) {
            setErrorMessage(
              "Product saved, but some photos did not upload. Tap Retry on those photos.",
            );
            return;
          }
        }
        if (mode === "create" && payload.intent === "pending_review") {
          resetForNextProduct(payload.name.trim(), createdId);
          router.refresh();
          return;
        }
        router.push(`/seller/products/${createdId}/edit?saved=1`);
        router.refresh();
        return;
      }

      const res = await updateSellerProductAction(activeProductId, payload);
      if (!res.success || !res.data) {
        setErrorMessage(res.error || "Could not save your changes.");
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        return;
      }
      setModerationStatus(res.data.moderationStatus as ModerationStatus);
      rememberPick();
      setSlug(res.data.slug);
      setSlugTouched(true);

      if (uploaderRef.current?.hasPendingFiles()) {
        const up = await uploaderRef.current.uploadQueuedToProduct(activeProductId);
        if (!up.allSucceeded) {
          setErrorMessage("Changes saved, but some photos did not upload. Tap Retry on those photos.");
          return;
        }
      }
      if (mode === "create" && payload.intent === "pending_review") {
        resetForNextProduct(payload.name.trim(), activeProductId);
        router.refresh();
        return;
      }
      setSuccessBanner(
        res.data.moderationStatus === "pending_review"
          ? "Sent for review. You will be notified when it goes live."
          : "Saved as draft.",
      );
      router.refresh();
    }
  };

  const handleArchiveToggle = (target: "archived" | "draft") => {
    if (!activeProductId) return;
    setErrorMessage(null);
    setSuccessBanner(null);
    startTransition(async () => {
      const res = await changeProductStatusAction(activeProductId, target);
      if (!res.success) {
        setErrorMessage(res.error || "Could not change the status.");
        return;
      }
      setModerationStatus(target);
      setSuccessBanner(
        target === "archived" ? "Product hidden from the marketplace." : "Product moved back to draft.",
      );
      router.refresh();
    });
  };

  if (!hasSellerProfile) {
    return (
      <Card>
        <CardBody className="py-10 text-center">
          <h2 className="text-lg font-semibold text-stone-900">Set up your business profile first</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            Your products are listed under your company name, so add your business details before
            adding products.
          </p>
          <div className="mt-6">
            <Link href="/seller/profile" className="btn-primary">
              Complete business profile
            </Link>
          </div>
        </CardBody>
      </Card>
    );
  }

  const hasExtraDetails = Boolean(
    stoneShape ||
      stoneEdges ||
      stoneFeatures ||
      stoneOrigin ||
      leadTime ||
      sku ||
      availableQuantity ||
      surfaceTreatment ||
      packagingInfo ||
      surfaceDetails ||
      piecesPerBox ||
      blockGrade ||
      carvingDetails ||
      customizationAvailable ||
      customSpecs.length > 0 ||
      seoTitle ||
      seoDescription,
  );
  const sizesShownInMain = formSlug === "pebbles" || formSlug === "cobbles" || formSlug === "cladding";

  const submitLabel = isPending
    ? "Saving…"
    : moderationStatus === "rejected"
      ? "Send again for review"
      : moderationStatus === "approved"
        ? "Save & send for review"
        : "Send for review";

  return (
    <div className="space-y-5 pb-4">
      {/* Progress */}
      <ol className="grid grid-cols-3 gap-2 text-center text-xs">
        {[
          { label: "Name & stone", done: stoneDone && detailsDone },
          { label: "Photos", done: photoCount > 0 },
          { label: "Specs & stock", done: aboutDone },
        ].map((s, i) => (
          <li
            key={s.label}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 font-semibold",
              s.done
                ? "border-brand-200 bg-brand-50 text-brand-800"
                : "border-stone-200 bg-white text-stone-500",
            )}
          >
            {s.done ? (
              <Check className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <span className="tabular-nums">{i + 1}.</span>
            )}
            {s.label}
          </li>
        ))}
      </ol>

      {/* Status (edit mode) + verification notice */}
      {(activeProductId || !isVerifiedSeller) && (
        <div className="surface-card space-y-3 p-4">
          {activeProductId && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold text-stone-900">Status:</span>
                <ModerationStatusBadge status={moderationStatus} />
                {moderationStatus === "approved" && initialProduct?.slug && (
                  <Link
                    href={getPortalUrl("marketplace", `/products/${initialProduct.slug}`)}
                    className="text-xs font-semibold text-brand-700 hover:underline"
                  >
                    View live listing ↗
                  </Link>
                )}
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleArchiveToggle(moderationStatus === "archived" ? "draft" : "archived")}
                className="btn-ghost btn-sm"
              >
                {moderationStatus === "archived" ? "Restore to draft" : "Hide (archive)"}
              </button>
            </div>
          )}
          {initialProduct?.rejection_reason && moderationStatus === "rejected" && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <strong>Reason from admin:</strong> {initialProduct.rejection_reason}
            </p>
          )}
          {!isVerifiedSeller && (
            <p className="rounded-lg border border-warn-200 bg-warn-50 px-3 py-2 text-xs text-warn-800">
              New seller? Add your products and tap Send for review. Our team checks your business and
              the product, then it goes live.
            </p>
          )}
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errorMessage}
        </div>
      )}
      {successBanner && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
        >
          <span>{successBanner}</span>
          {lastSubmittedProduct && (
            <div className="flex items-center gap-3 text-xs font-semibold">
              <Link href="/seller/products" className="underline hover:text-brand-900">
                View products
              </Link>
              <Link
                href={`/seller/products/${lastSubmittedProduct.id}/edit`}
                className="underline hover:text-brand-900"
              >
                Edit submitted
              </Link>
            </div>
          )}
        </div>
      )}

      {/* 1. STONE */}
      <Section
        ref={stoneRef}
        step={1}
        title="Product name & stone"
        hint="Type the name, then pick the stone. Not in the list? Tap “Not in list” and type it."
      >
        <div className="mb-5">
          <label htmlFor="prod-name" className="label-base mb-1">
            Product name <span className="text-red-600">*</span>
          </label>
          <input
            id="prod-name"
            type="text"
            value={name}
            onChange={(e) => {
              setNameTouched(true);
              setName(e.target.value);
            }}
            placeholder="e.g. Dholpur Beige Sandstone Slabs"
            className="input-base"
            aria-invalid={Boolean(fieldErrors.name)}
          />
          {fieldErrors.name ? (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
          ) : (
            !nameTouched &&
            suggestedName && (
              <p className="mt-1 text-xs text-stone-500">Filled in from your choice. You can change it.</p>
            )
          )}
        </div>

        {!pickerOpen && stoneDone ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3">
            <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-stone-900">
              <span>{stoneLabel}</span>
              {varietyLabel && (
                <>
                  <span className="text-stone-400">›</span>
                  <span>{varietyLabel}</span>
                </>
              )}
              <span className="text-stone-400">›</span>
              <span className="text-brand-700">{selectedForm?.name}</span>
            </div>
            <button type="button" onClick={() => setPickerOpen(true)} className="btn-secondary btn-sm">
              <Pencil className="h-3.5 w-3.5" aria-hidden />
              Change
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Quick: smart search + same as last time */}
            <div className="space-y-2">
              <label htmlFor="stone-search" className="label-base">
                Quick search
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                  aria-hidden
                />
                <input
                  id="stone-search"
                  type="search"
                  inputMode="search"
                  autoComplete="off"
                  enterKeyHint="search"
                  value={stoneQuery}
                  onChange={(e) => setStoneQuery(e.target.value)}
                  onKeyDown={(e) => {
                    const first = stoneResults[0];
                    if (e.key === "Enter" && first) {
                      e.preventDefault();
                      applyStonePick(first.parent.id, first.variety?.id ?? "", first.form);
                    }
                  }}
                  placeholder="Type a stone, e.g. Dholpur, Kota slab, Makrana"
                  className="input-base pl-9"
                />
              </div>
              {stoneQuery.trim().length >= 2 && (
                <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                  {stoneResults.length === 0 ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                      <p className="text-sm text-stone-500">Not in our list.</p>
                      <button
                        type="button"
                        onClick={() => handleStoneNotListed(stoneQuery.trim())}
                        className="btn-secondary btn-sm"
                      >
                        Use “{stoneQuery.trim()}” as my stone
                      </button>
                    </div>
                  ) : (
                    <ul className="divide-y divide-stone-100">
                      {stoneResults.map((r) => (
                        <li key={`${r.key}-${r.form ?? ""}`}>
                          <button
                            type="button"
                            onClick={() => applyStonePick(r.parent.id, r.variety?.id ?? "", r.form)}
                            className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-2 text-left hover:bg-brand-50"
                          >
                            <span>
                              <span className="block text-sm font-semibold text-stone-900">
                                {r.variety ? r.variety.name : r.parent.name}
                              </span>
                              <span className="block text-xs text-stone-500">
                                {r.variety ? r.parent.name : "All types"}
                                {r.form ? ` › ${formName(r.form)}` : ""}
                              </span>
                            </span>
                            <Check className="h-4 w-4 shrink-0 text-stone-300" aria-hidden />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              {lastPick && lastPickLabel && !stoneDone && stoneQuery.trim().length < 2 && (
                <button
                  type="button"
                  onClick={() =>
                    applyStonePick(lastPick.categoryId, lastPick.subcategoryId, lastPick.formSlug)
                  }
                  className="flex min-h-[48px] w-full items-center gap-2 rounded-xl border border-sand-300 bg-sand-50 px-4 py-2 text-left text-sm text-stone-800 hover:bg-sand-100"
                >
                  <History className="h-4 w-4 shrink-0 text-sand-700" aria-hidden />
                  <span>
                    Same as last time: <span className="font-semibold">{lastPickLabel}</span>
                  </span>
                </button>
              )}
            </div>

            {/* a. Category */}
            <div>
              <p className="label-base mb-2">Or choose: a. Stone</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {mainParents.map((cat) => {
                  const active = !stoneNotListed && categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectCategory(cat.id)}
                      className={cn(
                        "flex min-h-[52px] items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition-colors",
                        active
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-stone-200 bg-white text-stone-800 hover:border-brand-400 hover:bg-brand-50",
                      )}
                    >
                      <span>{cat.name}</span>
                      {active && <Check className="h-4 w-4 shrink-0" aria-hidden />}
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-pressed={stoneNotListed}
                  onClick={() => handleStoneNotListed()}
                  className={cn(
                    "flex min-h-[52px] items-center justify-between gap-2 rounded-xl border border-dashed px-3 py-2.5 text-left text-sm font-semibold transition-colors",
                    stoneNotListed
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-stone-300 bg-stone-50 text-stone-700 hover:border-brand-400 hover:bg-brand-50",
                  )}
                >
                  <span>+ Not in list</span>
                  {stoneNotListed && <Check className="h-4 w-4 shrink-0" aria-hidden />}
                </button>
              </div>
              {stoneNotListed && (
                <div className="mt-3 rounded-xl border border-brand-200 bg-brand-50/60 p-3">
                  <label htmlFor="custom-stone" className="label-base mb-1">
                    Your stone name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="custom-stone"
                    type="text"
                    maxLength={100}
                    value={customStone}
                    onChange={(e) => setCustomStone(e.target.value)}
                    placeholder="e.g. Quartzite, Jaisalmer Fossil, Black Pebbles"
                    className="input-base bg-white"
                  />
                  {!otherParent && (
                    <p className="mt-1 text-xs text-red-600">
                      Please also pick the closest stone above so buyers can find it.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* b. Subcategory */}
            {selectedParent && needsVariety && (
              <div id="pick-variety" className="scroll-mt-24">
                <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="label-base">b. Which {selectedParent.name}?</p>
                  {varieties.length > 8 && (
                    <input
                      type="search"
                      value={varietyFilter}
                      onChange={(e) => setVarietyFilter(e.target.value)}
                      placeholder={`Search ${selectedParent.name.toLowerCase()}…`}
                      className="input-base sm:w-60"
                      aria-label={`Search ${selectedParent.name} types`}
                    />
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {filteredVarieties.map((v) => {
                    const active = !varietyNotListed && subcategoryId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelectVariety(v.id)}
                        className={cn(
                          "inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors",
                          active
                            ? "border-brand-600 bg-brand-600 text-white"
                            : "border-stone-300 bg-white text-stone-800 hover:border-brand-400 hover:bg-brand-50",
                        )}
                      >
                        {active && <Check className="h-3.5 w-3.5" aria-hidden />}
                        {v.name}
                      </button>
                    );
                  })}
                  {filteredVarieties.length === 0 && !varietyNotListed && (
                    <p className="text-sm text-stone-500">No match. Clear the search, or tap “Not in list”.</p>
                  )}
                  <button
                    type="button"
                    aria-pressed={varietyNotListed}
                    onClick={handleVarietyNotListed}
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-dashed px-4 text-sm font-medium transition-colors",
                      varietyNotListed
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-stone-300 bg-stone-50 text-stone-700 hover:border-brand-400 hover:bg-brand-50",
                    )}
                  >
                    {varietyNotListed && <Check className="h-3.5 w-3.5" aria-hidden />}+ Not in list
                  </button>
                </div>
                {varietyNotListed && (
                  <input
                    id="custom-variety"
                    type="text"
                    maxLength={100}
                    value={customStone}
                    onChange={(e) => setCustomStone(e.target.value)}
                    placeholder={`Type your ${selectedParent.name.toLowerCase()} name`}
                    aria-label={`Your ${selectedParent.name} name`}
                    className="input-base mt-3 sm:w-80"
                  />
                )}
              </div>
            )}

            {/* c. Product type */}
            {varietyDone && (
              <div id="pick-product" className="scroll-mt-24">
                <p className="label-base mb-2">
                  {needsVariety ? "c." : "b."} Product
                </p>
                {visibleForms.length === 0 ? (
                  <p className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-600">
                    No product types are switched on for this stone yet. Please contact StonesDekho support.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {visibleForms.map((form) => {
                      const Icon = FORM_ICONS[form.slug as ProductFormType];
                      const active = formSlug === form.slug;
                      return (
                        <button
                          key={form.slug}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectForm(form.slug as ProductFormType)}
                          className={cn(
                            "flex min-h-[72px] flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors",
                            active
                              ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                              : "border-stone-200 bg-white hover:border-brand-400 hover:bg-brand-50",
                          )}
                        >
                          <Icon className="h-5 w-5 text-brand-700" aria-hidden />
                          <span className="text-sm font-semibold text-stone-900">{form.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Section>

      {/* 2. PHOTOS */}
      <Section
        ref={photosRef}
        step={2}
        title="Photos"
        hint="Real photos of this stone only. Add the front, close-up texture and a full slab or piece."
      >
        <ProductImageUploader
          key={formResetKey}
          ref={uploaderRef}
          productId={activeProductId}
          initialImages={formResetKey > 0 ? [] : (initialProduct?.images ?? [])}
          disabled={isPending}
          onCountChange={setPhotoCount}
        />
      </Section>

      {/* 3. KEY SPECS & STOCK */}
      <Section
        ref={detailsRef}
        step={3}
        title="Key specs & stock"
        hint="Fill the key details buyers see right under your product photo. Buyers see “Price on request” and send you an enquiry."
      >
        <div className="space-y-4">
          {/* Dynamic size & thickness for the chosen product form */}
          {formSlug && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(formSlug === "slabs" ||
                formSlug === "tiles" ||
                formSlug === "cobbles" ||
                formSlug === "cladding") && (
                <Field id="prod-thickness" label="Thickness (mm)">
                  <input
                    id="prod-thickness"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={thickness}
                    onChange={(e) => setThickness(e.target.value)}
                    placeholder="e.g. 20"
                    className="input-base"
                  />
                </Field>
              )}
              {formSlug === "slabs" && (
                <Field id="slab-dims" label="Slab size" className="sm:col-span-3">
                  <input
                    id="slab-dims"
                    type="text"
                    value={slabDimensions}
                    onChange={(e) => setSlabDimensions(e.target.value)}
                    placeholder="e.g. 2000 x 1200 mm or 8 x 4 ft"
                    className="input-base"
                  />
                </Field>
              )}
              {formSlug === "tiles" && (
                <>
                  <Field id="prod-length" label="Length (mm)">
                    <input
                      id="prod-length"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      placeholder="e.g. 600"
                      className="input-base"
                    />
                  </Field>
                  <Field id="prod-width" label="Width (mm)">
                    <input
                      id="prod-width"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      placeholder="e.g. 600"
                      className="input-base"
                    />
                  </Field>
                </>
              )}
              {formSlug === "blocks" && (
                <>
                  <Field id="block-dims" label="Block size" className="col-span-2">
                    <input
                      id="block-dims"
                      type="text"
                      value={blockDimensions}
                      onChange={(e) => setBlockDimensions(e.target.value)}
                      placeholder="e.g. 300 x 180 x 160 cm"
                      className="input-base"
                    />
                  </Field>
                  <Field id="block-weight" label="Weight" className="col-span-2">
                    <input
                      id="block-weight"
                      type="text"
                      value={approximateWeight}
                      onChange={(e) => setApproximateWeight(e.target.value)}
                      placeholder="e.g. 25 tons"
                      className="input-base"
                    />
                  </Field>
                </>
              )}
              {formSlug === "articles" && (
                <>
                  <SelectOrCustom
                    key={`${formResetKey}-article-type`}
                    id="article-type"
                    label="Article type"
                    options={ARTICLE_TYPES}
                    value={articleType}
                    onChange={setArticleType}
                    otherPlaceholder="Type article type"
                    className="col-span-1 sm:col-span-2"
                  />
                  <Field id="article-dims" label="Size" className="col-span-1 sm:col-span-2">
                    <input
                      id="article-dims"
                      type="text"
                      value={articleDimensions}
                      onChange={(e) => setArticleDimensions(e.target.value)}
                      placeholder="e.g. 4 ft height"
                      className="input-base"
                    />
                  </Field>
                </>
              )}
              {sizesShownInMain && (
                <Field
                  id="prod-sizes"
                  label={formSlug === "cladding" ? "Panel sizes" : "Sizes available"}
                  className={formSlug === "pebbles" ? "col-span-2 sm:col-span-4" : "col-span-2 sm:col-span-3"}
                >
                  <input
                    id="prod-sizes"
                    type="text"
                    value={availableSizes}
                    onChange={(e) => setAvailableSizes(e.target.value)}
                    placeholder={
                      formSlug === "pebbles"
                        ? "e.g. 10–20 mm, 20–40 mm, 40–60 mm"
                        : formSlug === "cladding"
                          ? "e.g. 600 x 150 mm, 600 x 300 mm"
                          : "e.g. 100 x 100 mm, 200 x 100 mm"
                    }
                    className="input-base"
                  />
                </Field>
              )}
            </div>
          )}

          {/* Finish, Colour, Grade — compact 3-col selects */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SelectOrCustom
              key={`${formResetKey}-finish`}
              id="prod-finish"
              label="Finish"
              options={STONE_FINISH_SUGGESTIONS}
              value={finish}
              onChange={setFinish}
              otherPlaceholder="Type finish (e.g. Flamed)"
            />
            <SelectOrCustom
              key={`${formResetKey}-colour`}
              id="prod-colour"
              label="Colour"
              options={STONE_COLOUR_SUGGESTIONS}
              value={colour}
              onChange={setColour}
              otherPlaceholder="Type colour"
            />
            <SelectOrCustom
              key={`${formResetKey}-grade`}
              id="prod-grade"
              label="Grade"
              options={STONE_GRADE_SUGGESTIONS}
              value={stoneGrade}
              onChange={setStoneGrade}
              otherPlaceholder="Type grade (e.g. AA)"
            />
          </div>

          <TagInputWithPills
            id="prod-usage"
            label="Usage / Application"
            options={STONE_USAGE_SUGGESTIONS}
            value={usageApplication}
            onChange={setUsageApplication}
            placeholder="e.g. Flooring, Wall Cladding, Construction"
          />

          <div>
            <p className="label-base mb-2">Availability</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(STOCK_STATUS_LABELS) as StockStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  aria-pressed={stockStatus === st}
                  onClick={() => setStockStatus(st)}
                  className={cn(
                    "min-h-[44px] rounded-xl border px-3 text-sm font-medium transition-colors",
                    stockStatus === st
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-stone-200 bg-white text-stone-800 hover:border-brand-400",
                  )}
                >
                  {STOCK_STATUS_LABELS[st]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field id="prod-unit" label="Sold by">
              <select
                id="prod-unit"
                value={unit}
                onChange={(e) => {
                  setUnitTouched(true);
                  setUnit(e.target.value as CatalogUnit);
                }}
                className="input-base"
              >
                {(Object.keys(UNIT_LABELS) as CatalogUnit[]).map((u) => (
                  <option key={u} value={u}>
                    {UNIT_LABELS[u]}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="prod-moq" label={`Minimum order (${UNIT_LABELS[unit]})`}>
              <input
                id="prod-moq"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={minimumOrderQuantity}
                onChange={(e) => setMinimumOrderQuantity(e.target.value)}
                placeholder="e.g. 500"
                className="input-base"
              />
            </Field>
          </div>

          <Field id="prod-desc" label="About this product">
            <textarea
              id="prod-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Quality, sizes you can cut, and delivery or export options."
              className="input-base"
            />
          </Field>
        </div>
      </Section>

      {/* MORE DETAILS (optional) */}
      <details
        key={formResetKey}
        open={mode === "edit" && hasExtraDetails}
        className="surface-card group p-4 sm:p-5"
      >
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-stone-900">
          <span>
            Add more details <span className="font-normal text-stone-500">(optional)</span>
          </span>
          <span className="text-brand-700 group-open:hidden">Show</span>
          <span className="hidden text-brand-700 group-open:inline">Hide</span>
        </summary>

        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SelectOrCustom
              key={`${formResetKey}-shape`}
              id="prod-shape"
              label="Shape"
              options={STONE_SHAPE_SUGGESTIONS}
              value={stoneShape}
              onChange={setStoneShape}
              otherPlaceholder="Type shape (e.g. Rectangular)"
            />
            <SelectOrCustom
              key={`${formResetKey}-edges`}
              id="prod-edges"
              label="Edges"
              options={STONE_EDGE_SUGGESTIONS}
              value={stoneEdges}
              onChange={setStoneEdges}
              otherPlaceholder="Type edge finish (e.g. Machine Cut)"
            />
          </div>

          <TagInputWithPills
            id="prod-features"
            label="Features"
            options={STONE_FEATURE_SUGGESTIONS}
            value={stoneFeatures}
            onChange={setStoneFeatures}
            placeholder="e.g. Crack Resistant, Non-Slip, Weatherproof"
          />

          <Field id="prod-origin" label="Where is it from?">
            <input
              id="prod-origin"
              type="text"
              value={stoneOrigin}
              onChange={(e) => setStoneOrigin(e.target.value)}
              placeholder="e.g. Dholpur, Rajasthan"
              className="input-base"
            />
          </Field>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field id="prod-lead-time" label="Ready to dispatch in (days)">
                <input
                  id="prod-lead-time"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="365"
                  value={leadTime}
                  onChange={(e) => setLeadTime(e.target.value)}
                  placeholder="e.g. 7"
                  className="input-base"
                />
              </Field>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field id="prod-sku" label="Your item code (SKU)">
              <input id="prod-sku" type="text" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. DB-SLB-20" className="input-base" />
            </Field>
            <Field id="prod-avail-qty" label="Quantity in stock">
              <input id="prod-avail-qty" type="text" value={availableQuantity} onChange={(e) => setAvailableQuantity(e.target.value)} placeholder="e.g. 15,000 sq ft" className="input-base" />
            </Field>
            {!sizesShownInMain && (
              <Field id="prod-sizes" label="Other sizes">
                <input id="prod-sizes" type="text" value={availableSizes} onChange={(e) => setAvailableSizes(e.target.value)} placeholder="e.g. Cut to size on order" className="input-base" />
              </Field>
            )}
            <Field id="prod-packaging" label="Packing">
              <input id="prod-packaging" type="text" value={packagingInfo} onChange={(e) => setPackagingInfo(e.target.value)} placeholder="e.g. Wooden crates" className="input-base" />
            </Field>
            <Field id="prod-surface-treatment" label="Surface treatment">
              <input id="prod-surface-treatment" type="text" value={surfaceTreatment} onChange={(e) => setSurfaceTreatment(e.target.value)} placeholder="e.g. Epoxy filled, sealed" className="input-base" />
            </Field>
            {formSlug === "slabs" && (
              <Field id="surface-details" label="Edges / back">
                <input id="surface-details" type="text" value={surfaceDetails} onChange={(e) => setSurfaceDetails(e.target.value)} placeholder="e.g. Calibrated back, sawn edges" className="input-base" />
              </Field>
            )}
            {formSlug === "tiles" && (
              <Field id="pieces-per-box" label="Pieces per box">
                <input id="pieces-per-box" type="number" inputMode="numeric" min="0" value={piecesPerBox} onChange={(e) => setPiecesPerBox(e.target.value)} placeholder="e.g. 4" className="input-base" />
              </Field>
            )}
            {formSlug === "blocks" && (
              <Field id="block-grade" label="Block grade">
                <input id="block-grade" type="text" value={blockGrade} onChange={(e) => setBlockGrade(e.target.value)} placeholder="e.g. Gangsaw size" className="input-base" />
              </Field>
            )}
            {formSlug === "articles" && (
              <Field id="carving-details" label="Design / carving">
                <input id="carving-details" type="text" value={carvingDetails} onChange={(e) => setCarvingDetails(e.target.value)} placeholder="e.g. Hand-carved floral jaali" className="input-base" />
              </Field>
            )}
          </div>

          {formSlug === "articles" && (
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-stone-800">
              <input
                type="checkbox"
                checked={customizationAvailable}
                onChange={(e) => setCustomizationAvailable(e.target.checked)}
                className="h-5 w-5 rounded border-stone-300 text-brand-600"
              />
              I can make custom designs on order
            </label>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="label-base">Other specifications</span>
              <button
                type="button"
                onClick={() => setCustomSpecs((prev) => [...prev, { name: "", value: "" }])}
                className="btn-ghost btn-sm"
              >
                + Add row
              </button>
            </div>
            {customSpecs.map((spec, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={spec.name}
                  onChange={(e) =>
                    setCustomSpecs((prev) => prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r)))
                  }
                  placeholder="e.g. Water absorption"
                  aria-label="Specification name"
                  className="input-base w-2/5"
                />
                <input
                  type="text"
                  value={spec.value}
                  onChange={(e) =>
                    setCustomSpecs((prev) => prev.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r)))
                  }
                  placeholder="Value"
                  aria-label="Specification value"
                  className="input-base flex-1"
                />
                <button
                  type="button"
                  onClick={() => setCustomSpecs((prev) => prev.filter((_, i) => i !== idx))}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                  aria-label="Remove row"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t border-stone-100 pt-4">
            <p className="text-xs font-semibold text-stone-500">Google search (optional)</p>
            <Field id="prod-seo-title" label="Search title">
              <input id="prod-seo-title" type="text" maxLength={160} value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={name || "Uses the product name if empty"} className="input-base" />
            </Field>
            <Field id="prod-seo-desc" label="Search description">
              <textarea id="prod-seo-desc" rows={2} maxLength={320} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder="One or two lines shown in Google results" className="input-base" />
            </Field>
            <Field id="prod-slug" label="Web address">
              <input
                id="prod-slug"
                type="text"
                value={slugTouched ? slug : slugify(name)}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                className="input-base"
              />
            </Field>
          </div>
        </div>
      </details>

      {/* Save bar */}
      <div className="sticky bottom-3 z-10 flex flex-col gap-2 rounded-xl border border-stone-200 bg-white/95 p-3 shadow-md backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link href="/seller/products" className="btn-ghost hidden sm:inline-flex">
          ← Products
        </Link>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button type="button" disabled={isPending} onClick={() => handleSubmit("draft")} className="btn-secondary">
            {isPending ? "Saving…" : "Save draft"}
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSubmit("pending_review")}
            className="btn-primary"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Small building blocks
// -----------------------------------------------------------------------------

interface SectionProps {
  step: number;
  title: string;
  hint?: string;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

function Section({ step, title, hint, children, ref }: SectionProps) {
  return (
    <section ref={ref} className="surface-card scroll-mt-20 p-4 sm:p-6">
      <div className="mb-4 flex items-start gap-3">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
          {step}
        </span>
        <div>
          <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
          {hint && <p className="mt-0.5 text-sm text-stone-500">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({
  id,
  label,
  className,
  children,
}: {
  id: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label-base mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

function SelectOrCustom({
  id,
  label,
  options,
  value,
  onChange,
  otherPlaceholder,
  className,
}: {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (next: string) => void;
  otherPlaceholder: string;
  className?: string;
}) {
  const isCustom = value.trim() !== "" && !options.includes(value);
  const [customMode, setCustomMode] = useState(isCustom);
  const selectValue = customMode ? "__other__" : options.includes(value) ? value : "";

  return (
    <div className={className}>
      <label htmlFor={id} className="label-base mb-1">
        {label}
      </label>
      <select
        id={id}
        value={selectValue}
        onChange={(e) => {
          const next = e.target.value;
          if (next === "__other__") {
            setCustomMode(true);
            if (options.includes(value)) onChange("");
          } else {
            setCustomMode(false);
            onChange(next);
          }
        }}
        className="input-base"
      >
        <option value="">Select…</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        <option value="__other__">Other…</option>
      </select>
      {customMode && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={otherPlaceholder}
          aria-label={`${label} (custom)`}
          className="input-base mt-2"
          autoFocus
        />
      )}
    </div>
  );
}

function TagInputWithPills({
  id,
  label,
  options,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
}) {
  const tokens = value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const lowerSet = new Set(tokens.map((t) => t.toLowerCase()));

  const toggleToken = (opt: string) => {
    if (lowerSet.has(opt.toLowerCase())) {
      onChange(tokens.filter((t) => t.toLowerCase() !== opt.toLowerCase()).join(", "));
    } else {
      onChange([...tokens, opt].join(", "));
    }
  };

  return (
    <div>
      <label htmlFor={id} className="label-base mb-1">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-base"
      />
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`${label} quick picks`}>
        {options.map((opt) => {
          const active = lowerSet.has(opt.toLowerCase());
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={active}
              onClick={() => toggleToken(opt)}
              className={cn(
                "inline-flex min-h-[32px] items-center rounded-full border px-3 text-xs transition-colors",
                active
                  ? "border-brand-600 bg-brand-600 font-semibold text-white"
                  : "border-stone-200 bg-white text-stone-700 hover:border-brand-400 hover:bg-brand-50",
              )}
            >
              {active ? `✓ ${opt}` : `+ ${opt}`}
            </button>
          );
        })}
      </div>
    </div>
  );
}
