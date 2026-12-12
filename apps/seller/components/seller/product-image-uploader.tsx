"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useTransition,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  Star,
  X,
} from "lucide-react";
import { cn } from "@stone/ui";
import {
  deleteProductImageAction,
  reorderProductImagesAction,
  setPrimaryProductImageAction,
} from "@/features/seller/actions";
import { MAX_PRODUCT_IMAGE_BYTES } from "@/features/seller/seller-meta";

export interface SavedProductImageItem {
  id: string;
  storage_path: string;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
  url: string | null;
}

interface LocalUploadItem {
  localId: string;
  file: File;
  previewUrl: string;
  isPrimary: boolean;
  status: "queued" | "uploading" | "error";
  progress: number;
  error?: string;
}

export interface ProductImageUploaderHandle {
  hasPendingFiles: () => boolean;
  uploadQueuedToProduct: (targetProductId: string) => Promise<{ allSucceeded: boolean }>;
}

export interface ProductImageUploaderProps {
  productId: string | null;
  initialImages?: SavedProductImageItem[];
  disabled?: boolean;
  /** Called whenever the number of photos (saved + waiting) changes. */
  onCountChange?: (count: number) => void;
}

const SERVER_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
/** Photos bigger than this (long edge) are scaled down before upload. */
const MAX_EDGE_PX = 2560;

/**
 * Phone photos are often 6–12 MB or HEIC. Scale big photos down and save as JPEG
 * so they pass the server size limit. Returns the original file when it already fits.
 */
async function prepareImage(file: File): Promise<File> {
  const fitsAsIs = SERVER_MIMES.has(file.type.toLowerCase()) && file.size <= MAX_PRODUCT_IMAGE_BYTES;
  if (fitsAsIs || typeof createImageBitmap !== "function") return file;

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_EDGE_PX / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);

    for (const quality of [0.88, 0.8, 0.7]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (blob && blob.size <= MAX_PRODUCT_IMAGE_BYTES) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
        return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
      }
    }
    return file;
  } finally {
    bitmap.close();
  }
}

export const ProductImageUploader = forwardRef<
  ProductImageUploaderHandle,
  ProductImageUploaderProps
>(function ProductImageUploader(
  { productId, initialImages = [], disabled = false, onCountChange },
  ref,
) {
  const router = useRouter();
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [savedImages, setSavedImages] = useState<SavedProductImageItem[]>(initialImages);
  const [localItems, setLocalItems] = useState<LocalUploadItem[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isMutating, startTransition] = useTransition();

  const maxMb = Math.round((MAX_PRODUCT_IMAGE_BYTES / (1024 * 1024)) * 10) / 10;
  const totalCount = savedImages.length + localItems.length;

  useEffect(() => {
    onCountChange?.(totalCount);
  }, [onCountChange, totalCount]);

  const uploadSingleLocalItem = (
    item: LocalUploadItem,
    targetProductId: string,
  ): Promise<boolean> => {
    return new Promise((resolve) => {
      setLocalItems((prev) =>
        prev.map((x) =>
          x.localId === item.localId
            ? { ...x, status: "uploading", progress: 8, error: undefined }
            : x,
        ),
      );

      const formData = new FormData();
      formData.append("file", item.file);
      if (item.isPrimary) {
        formData.append("makePrimary", "true");
      }

      const xhr = new XMLHttpRequest();
      xhr.open("POST", `/api/seller/products/${targetProductId}/images`);

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable) {
          const pct = Math.min(95, Math.max(10, Math.round((evt.loaded / evt.total) * 100)));
          setLocalItems((prev) =>
            prev.map((x) => (x.localId === item.localId ? { ...x, progress: pct } : x)),
          );
        }
      };

      const markError = (message: string) => {
        setLocalItems((prev) =>
          prev.map((x) =>
            x.localId === item.localId ? { ...x, status: "error", error: message } : x,
          ),
        );
        resolve(false);
      };

      xhr.onload = () => {
        try {
          const payload = JSON.parse(xhr.responseText || "{}") as {
            image?: SavedProductImageItem;
            error?: string;
          };
          if (xhr.status >= 200 && xhr.status < 300 && payload.image) {
            const uploadedImg = payload.image;
            setSavedImages((prev) => {
              const next = uploadedImg.is_primary
                ? prev.map((img) => ({ ...img, is_primary: false }))
                : [...prev];
              return [...next, uploadedImg];
            });
            setLocalItems((prev) => prev.filter((x) => x.localId !== item.localId));
            URL.revokeObjectURL(item.previewUrl);
            resolve(true);
          } else {
            markError(payload.error || "Upload failed.");
          }
        } catch {
          markError("Upload failed. Please try again.");
        }
      };

      xhr.onerror = () => markError("No internet connection. Tap retry.");
      xhr.send(formData);
    });
  };

  const uploadAll = async (items: LocalUploadItem[], targetProductId: string) => {
    let allSucceeded = true;
    for (const item of items) {
      const ok = await uploadSingleLocalItem(item, targetProductId);
      if (!ok) allSucceeded = false;
    }
    return allSucceeded;
  };

  useImperativeHandle(ref, () => ({
    hasPendingFiles: () => localItems.length > 0,
    uploadQueuedToProduct: async (targetProductId: string) => {
      const allSucceeded = await uploadAll([...localItems], targetProductId);
      if (allSucceeded) router.refresh();
      return { allSucceeded };
    },
  }));

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setGlobalError(null);
    setIsPreparing(true);

    const rejected: string[] = [];
    const accepted: LocalUploadItem[] = [];
    let hasPrimary =
      savedImages.some((i) => i.is_primary) || localItems.some((i) => i.isPrimary);

    for (const [idx, original] of Array.from(fileList).entries()) {
      if (!original.type.toLowerCase().startsWith("image/") || original.size === 0) {
        rejected.push(`"${original.name}" is not a photo.`);
        continue;
      }
      let file: File;
      try {
        file = await prepareImage(original);
      } catch {
        rejected.push(`"${original.name}" could not be opened. Use a JPG, PNG or WebP photo.`);
        continue;
      }
      if (!SERVER_MIMES.has(file.type.toLowerCase())) {
        rejected.push(`"${original.name}": use a JPG, PNG or WebP photo.`);
        continue;
      }
      if (file.size > MAX_PRODUCT_IMAGE_BYTES) {
        rejected.push(`"${original.name}" is larger than ${maxMb} MB.`);
        continue;
      }

      accepted.push({
        localId: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        isPrimary: !hasPrimary,
        status: "queued",
        progress: 0,
      });
      hasPrimary = true;
    }

    setIsPreparing(false);
    if (rejected.length > 0) setGlobalError(rejected.join(" "));
    if (accepted.length === 0) return;

    setLocalItems((prev) => [...prev, ...accepted]);

    // Product already saved: upload straight away, no extra button to press.
    if (productId) {
      const ok = await uploadAll(accepted, productId);
      if (ok) router.refresh();
    }
  };

  // --- Saved photo actions ---
  const handleSetSavedPrimary = (imageId: string) => {
    if (!productId) return;
    setGlobalError(null);
    startTransition(async () => {
      const res = await setPrimaryProductImageAction(productId, imageId);
      if (!res.success) {
        setGlobalError(res.error || "Could not change the cover photo.");
        return;
      }
      setSavedImages((prev) => prev.map((img) => ({ ...img, is_primary: img.id === imageId })));
      router.refresh();
    });
  };

  const handleMoveSaved = (index: number, direction: -1 | 1) => {
    if (!productId) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= savedImages.length) return;

    const reordered = [...savedImages];
    const current = reordered[index];
    const swap = reordered[targetIdx];
    if (!current || !swap) return;
    reordered[index] = swap;
    reordered[targetIdx] = current;

    setSavedImages(reordered);
    setGlobalError(null);

    startTransition(async () => {
      const res = await reorderProductImagesAction(
        productId,
        reordered.map((i) => i.id),
      );
      if (!res.success) {
        setGlobalError(res.error || "Could not save the photo order.");
      } else {
        router.refresh();
      }
    });
  };

  const handleDeleteSaved = (imageId: string) => {
    if (!productId) return;
    setGlobalError(null);
    startTransition(async () => {
      const res = await deleteProductImageAction(productId, imageId);
      if (!res.success) {
        setGlobalError(res.error || "Could not remove the photo.");
        return;
      }
      setSavedImages((prev) => {
        const remaining = prev.filter((i) => i.id !== imageId);
        const first = remaining[0];
        if (first && !remaining.some((i) => i.is_primary)) {
          remaining[0] = { ...first, is_primary: true };
        }
        return remaining;
      });
      router.refresh();
    });
  };

  // --- Waiting (not yet uploaded) photo actions ---
  const handleSetLocalPrimary = (localId: string) => {
    setLocalItems((prev) => prev.map((item) => ({ ...item, isPrimary: item.localId === localId })));
  };

  const handleMoveLocal = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    setLocalItems((prev) => {
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const current = next[index];
      const swap = next[targetIdx];
      if (!current || !swap) return prev;
      next[index] = swap;
      next[targetIdx] = current;
      return next;
    });
  };

  const handleRemoveLocal = (localId: string) => {
    setLocalItems((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const next = prev.filter((i) => i.localId !== localId);
      const first = next[0];
      if (first && !savedImages.some((s) => s.is_primary) && !next.some((n) => n.isPrimary)) {
        next[0] = { ...first, isPrimary: true };
      }
      return next;
    });
  };

  const busy = disabled || isPreparing || localItems.some((i) => i.status === "uploading");

  const iconBtn =
    "inline-flex h-11 w-11 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100 disabled:opacity-30";

  return (
    <div className="space-y-4">
      <input
        ref={galleryInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        disabled={busy}
        onChange={(e) => {
          void handleFilesSelected(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        disabled={busy}
        onChange={(e) => {
          void handleFilesSelected(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!busy) void handleFilesSelected(e.dataTransfer.files);
        }}
        className={cn(
          "rounded-xl border-2 border-dashed p-5 text-center transition-colors",
          isDragging ? "border-brand-600 bg-brand-50" : "border-stone-300 bg-stone-50/70",
        )}
      >
        <p className="text-sm font-semibold text-stone-900">
          {totalCount === 0 ? "Add photos of this stone" : "Add more photos"}
        </p>
        <p className="mt-1 text-xs text-stone-500">
          Select many photos at once. Big phone photos are resized for you.
        </p>
        <div className="mt-4 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={busy}
            onClick={() => galleryInputRef.current?.click()}
            className="btn-secondary"
          >
            {isPreparing ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <ImagePlus className="h-4 w-4" aria-hidden />
            )}
            {isPreparing ? "Preparing photos…" : "Choose photos"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => cameraInputRef.current?.click()}
            className="btn-ghost sm:hidden"
          >
            <Camera className="h-4 w-4" aria-hidden />
            Take a photo
          </button>
        </div>
      </div>

      {globalError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {globalError}
        </div>
      )}

      {totalCount > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>
              {totalCount} photo{totalCount === 1 ? "" : "s"} · the{" "}
              <Star className="inline h-3 w-3 fill-sand-500 text-sand-500" aria-hidden /> cover photo
              is shown first to buyers
            </span>
            {isMutating && <span>Saving…</span>}
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {savedImages.map((img, idx) => (
              <li
                key={img.id}
                className={cn(
                  "overflow-hidden rounded-xl border bg-white",
                  img.is_primary ? "border-brand-600 ring-1 ring-brand-600" : "border-stone-200",
                )}
              >
                <div className="relative aspect-square bg-stone-100">
                  {img.url ? (
                    <Image
                      src={img.url}
                      alt={img.alt_text || "Product photo"}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-stone-400">
                      Photo unavailable
                    </div>
                  )}
                  {img.is_primary && <CoverTag />}
                  <button
                    type="button"
                    disabled={isMutating || disabled}
                    onClick={() => handleDeleteSaved(img.id)}
                    className="absolute right-1 top-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-white"
                    aria-label="Remove photo"
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-stone-900/70">
                      <X className="h-4 w-4" aria-hidden />
                    </span>
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={idx === 0 || isMutating || disabled}
                    onClick={() => handleMoveSaved(idx, -1)}
                    className={iconBtn}
                    aria-label="Move left"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden />
                  </button>
                  {img.is_primary ? (
                    <span className="text-xs font-semibold text-brand-700">Cover</span>
                  ) : (
                    <button
                      type="button"
                      disabled={isMutating || disabled}
                      onClick={() => handleSetSavedPrimary(img.id)}
                      className="h-11 whitespace-nowrap rounded-lg px-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                    >
                      Set cover
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={idx === savedImages.length - 1 || isMutating || disabled}
                    onClick={() => handleMoveSaved(idx, 1)}
                    className={iconBtn}
                    aria-label="Move right"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </li>
            ))}

            {localItems.map((item, idx) => (
              <li
                key={item.localId}
                className={cn(
                  "overflow-hidden rounded-xl border bg-white",
                  item.status === "error"
                    ? "border-red-300"
                    : item.isPrimary
                      ? "border-brand-600 ring-1 ring-brand-600"
                      : "border-stone-200",
                )}
              >
                <div className="relative aspect-square bg-stone-100">
                  <Image
                    src={item.previewUrl}
                    alt={item.file.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover"
                  />
                  {item.isPrimary && <CoverTag />}

                  {item.status === "uploading" && (
                    <div className="absolute inset-x-0 bottom-0 bg-stone-900/60 px-2 py-1.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/30">
                        <div
                          className="h-full bg-white transition-all"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {item.status === "queued" && !productId && (
                    <span className="absolute bottom-2 left-2 rounded-full bg-stone-900/70 px-2 py-0.5 text-xs font-medium text-white">
                      Not saved yet
                    </span>
                  )}

                  {item.status === "error" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/90 p-2 text-center">
                      <p className="text-xs font-medium text-red-700">{item.error}</p>
                      {productId && (
                        <button
                          type="button"
                          onClick={() => void uploadSingleLocalItem(item, productId)}
                          className="btn-secondary btn-sm"
                        >
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                          Retry
                        </button>
                      )}
                    </div>
                  )}

                  {item.status !== "uploading" && (
                    <button
                      type="button"
                      onClick={() => handleRemoveLocal(item.localId)}
                      className="absolute right-1 top-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-white"
                      aria-label="Remove photo"
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-stone-900/70">
                        <X className="h-4 w-4" aria-hidden />
                      </span>
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={idx === 0 || item.status === "uploading"}
                    onClick={() => handleMoveLocal(idx, -1)}
                    className={iconBtn}
                    aria-label="Move left"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden />
                  </button>
                  {item.isPrimary ? (
                    <span className="text-xs font-semibold text-brand-700">Cover</span>
                  ) : (
                    <button
                      type="button"
                      disabled={item.status === "uploading"}
                      onClick={() => handleSetLocalPrimary(item.localId)}
                      className="h-11 whitespace-nowrap rounded-lg px-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                    >
                      Set cover
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={idx === localItems.length - 1 || item.status === "uploading"}
                    onClick={() => handleMoveLocal(idx, 1)}
                    className={iconBtn}
                    aria-label="Move right"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
});

function CoverTag() {
  return (
    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-700 px-2 py-0.5 text-xs font-semibold text-white">
      <Star className="h-3 w-3 fill-sand-300 text-sand-300" aria-hidden />
      Cover
    </span>
  );
}
