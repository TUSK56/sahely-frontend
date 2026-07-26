"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import { ChevronLeft, Plus, Minus, AlertTriangle, X, Check, Loader2, Trash2 } from "lucide-react";
import { useOwnerProperties } from "@/src/features/hooks/useOwnerProperties";
import { addPropertyImage, removePropertyImage, setPropertyCoverImage, updateProperty } from "@/src/services/ownerPropertyService";
import type { PropertyPayload } from "@/src/services/ownerPropertyService";
import { uploadPropertyImage } from "@/src/lib/api/uploads";

// Photos aren't wired to a real endpoint yet on this page — keeping the
// existing static gallery shape until "Add Property Image" is hooked up here.
// Amenities aren't part of the confirmed Update Property payload yet —
// kept local-only until a backend field/endpoint exists for them.
const initialAmenities = ["Pool", "WiFi", "AC", "Smart Lock"];

interface ImageInfo {
  id: string;
  url: string;
}

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { properties, isLoading, error } = useOwnerProperties();

  const property = properties.find((p) => p.id === params.id);

  const [price, setPrice] = useState(0);
  const [savedPrice, setSavedPrice] = useState(0);
  const [instantBooking, setInstantBooking] = useState(true);
  const [description, setDescription] = useState("");
  const [amenities, setAmenities] = useState(initialAmenities);

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<ImageInfo[]>([]);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
  const [coverImageId, setCoverImageId] = useState<string | null>(null);
  const [isPhotoUpdating, setIsPhotoUpdating] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const maxLength = 400;

  // Populate the form once the real property loads
  useEffect(() => {
    if (!property) return;
    queueMicrotask(() => {
      const rate = Number(property.nightlyRate) || 0;
      setPrice(rate);
      setSavedPrice(rate);
      setDescription(property.description ?? "");

      const rawRecord = property as unknown as Record<string, unknown>;
      const rawImages = Array.isArray(rawRecord.images) ? rawRecord.images : [];
      const photoItems: ImageInfo[] = [];
      let coverItem: ImageInfo | null = null;

      for (const entry of rawImages) {
        if (entry && typeof entry === "object") {
          const entryRecord = entry as Record<string, unknown>;
          const id = typeof entryRecord.id === "string" ? entryRecord.id : null;
          const url =
            typeof entryRecord.url === "string"
              ? entryRecord.url
              : typeof entryRecord.image_url === "string"
              ? entryRecord.image_url
              : null;

          if (id && url) {
            const item: ImageInfo = { id, url };
            photoItems.push(item);
            if (entryRecord.is_cover || entryRecord.isCover) {
              coverItem = item;
            }
          }
        }
      }

      setPhotos(photoItems);

      if (coverItem) {
        setCoverImageUrl(coverItem.url);
        setCoverImageId(coverItem.id);
      } else if (photoItems.length > 0) {
        setCoverImageUrl(photoItems[0].url);
        setCoverImageId(photoItems[0].id);
      } else if (property.coverImageUrl) {
        setCoverImageUrl(property.coverImageUrl);
        setCoverImageId(null);
      } else {
        setCoverImageUrl(null);
        setCoverImageId(null);
      }
    });
  }, [property]);

  const removeAmenity = (name: string) => {
    setAmenities((prev) => prev.filter((a) => a !== name));
  };

  const handleApplyChanges = async () => {
    if (!property) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const payload: Partial<PropertyPayload> = {
        description,
        base_price_per_night: price.toFixed(2),
      };
      await updateProperty(property.id, payload);
      setSavedPrice(price);
      router.push(`/owner/properties/${params.id}`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoUpload = async (file: File) => {
    if (!property) return;
    setIsPhotoUpdating(true);
    setPhotoError(null);
    try {
      const { publicUrl } = await uploadPropertyImage(file, property.id);
      const addedImage = await addPropertyImage(property.id, publicUrl);
      setPhotos((current) => {
        if (current.some((p) => p.id === addedImage.id)) {
          return current;
        }
        return [...current, { id: addedImage.id, url: publicUrl }];
      });
    } catch (e) {
      setPhotoError(e instanceof Error ? e.message : "Failed to upload photo");
    } finally {
      setIsPhotoUpdating(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  };

  const handleSetCover = async (photo: ImageInfo) => {
    if (!property) return;
    setIsPhotoUpdating(true);
    setPhotoError(null);
    try {
      await setPropertyCoverImage(property.id, photo.id);
      setCoverImageUrl(photo.url);
      setCoverImageId(photo.id);
    } catch (e) {
      setPhotoError(e instanceof Error ? e.message : "Failed to set cover photo");
    } finally {
      setIsPhotoUpdating(false);
    }
  };

  const handleRemovePhoto = async (photo: ImageInfo) => {
    if (!property) return;
    setIsPhotoUpdating(true);
    setPhotoError(null);
    try {
      await removePropertyImage(property.id, photo.id);
      setPhotos((current) => current.filter((p) => p.id !== photo.id));
      if (coverImageId === photo.id) {
        setCoverImageUrl(null);
        setCoverImageId(null);
      }
    } catch (e) {
      setPhotoError(e instanceof Error ? e.message : "Failed to remove photo");
    } finally {
      setIsPhotoUpdating(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-edit-property w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-edit-property { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-white" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-12 pt-6 max-w-full w-full">
          {isLoading && (
            <p className="text-[#5E6470] text-sm">Loading property...</p>
          )}

          {!isLoading && error && (
            <p className="text-[#D64545] text-sm">Couldn&apos;t load this property: {error}</p>
          )}

          {!isLoading && !error && !property && (
            <p className="text-[#5E6470] text-sm">
              This property couldn&apos;t be found in your portfolio.
            </p>
          )}

          {!isLoading && !error && property && (
            <>
              {/* Breadcrumb */}
              <p className="text-xs text-[#5E6470] mb-4">
                <span>Portfolio</span>
                <span className="mx-1.5">/</span>
                <span>{property.title}</span>
                <span className="mx-1.5">/</span>
                <span className="text-[#1A1A1A] font-medium">Edit Details</span>
              </p>

              <button
                onClick={() => router.push(`/owner/properties/${params.id}`)}
                className="flex items-center gap-1 text-sm font-semibold text-[#5E6470] hover:text-[#1A1A1A] transition-colors mb-4"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <h1 className="text-[#1A1A1A] font-bold text-2xl mb-0.5">Edit Property</h1>
              <p className="text-[#5E6470] text-sm mb-6">{property.title}</p>

              {saveError && (
                <div className="flex items-center gap-2 bg-[#FBEAEA] border border-[#F0C4C4] text-[#D64545] text-sm rounded-xl px-4 py-3 mb-5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {saveError}
                </div>
              )}

              {/* Nightly Price */}
              <div className="bg-white rounded-2xl px-6 py-12 shadow-sm border border-gray-100 mb-5">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#5E6470] mb-1">
                      Nightly price
                    </p>
                    <p className="text-xs text-[#5E6470]">Set your base rate for standard nights.</p>
                  </div>
                  <label className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-medium text-[#5E6470]">Instant Booking</span>
                    <button
                      onClick={() => setInstantBooking((v) => !v)}
                      className={`w-10 h-6 rounded-full transition-colors relative shrink-0 ${
                        instantBooking ? "bg-[#C5A572]" : "bg-gray-200"
                      }`}
                    >
                      <span
                        className={`absolute left-0.5 top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                          instantBooking ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </label>
                </div>

                <div className="flex flex-col items-center gap-2 mb-8">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#9AA1AC]">
                    EGP / night
                  </p>
                  <div className="flex items-center gap-6">
                    <button
                      onClick={() => setPrice((p) => Math.max(0, p - 100))}
                      className="w-11 h-11 rounded-full border border-gray-200 flex items-center justify-center text-[#1A1A1A] hover:bg-gray-50 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-[#1A1A1A] font-bold text-5xl min-w-[160px] text-center">
                      {price.toLocaleString()}
                    </span>
                    <button
                      onClick={() => setPrice((p) => p + 100)}
                      className="w-9 h-9 rounded-full bg-[#1B2A41] flex items-center justify-center text-white hover:bg-[#243652] transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-[#EAF7EE] text-[#1B7A43] text-xs font-medium text-center rounded-lg py-2.5">
                  Applies immediately to new bookings · current EGP {savedPrice.toLocaleString()}
                </div>
              </div>

              {/* Photos */}
              <div className="bg-white rounded-2xl px-6 py-6 shadow-sm border border-gray-100 mb-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-[20px] font-bold uppercase tracking-widest text-[#0F1E2D] mb-1">
                      Photos
                    </p>
                    <p className="text-xs text-[#5E6470]">Drag to reorder. High resolution images work best.</p>
                  </div>
                  <button type="button" onClick={() => photoInputRef.current?.click()} disabled={isPhotoUpdating} className="text-[#C5A572] text-xs font-semibold hover:underline shrink-0 disabled:opacity-50">
                    Add photo
                  </button>
                </div>

                {photoError && <p className="mb-4 text-xs font-medium text-[#D64545]">{photoError}</p>}
                <input ref={photoInputRef} type="file" accept="image/*" className="hidden" disabled={isPhotoUpdating} onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) handlePhotoUpload(file);
                }} />

                <div className="grid grid-cols-4 gap-4">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative h-56 rounded-2xl overflow-hidden border border-gray-100 group"
                    >
                      <img src={photo.url} alt="Property" className="w-full h-full object-cover" />
                      {coverImageId === photo.id && (
                        <span className="absolute top-2 left-2 bg-[#C9A04A] text-white text-[9px] font-bold px-2.5 py-1 rounded-md">
                          COVER
                        </span>
                      )}
                      <div className="absolute inset-x-2 bottom-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {coverImageId !== photo.id && (
                          <button
                            type="button"
                            onClick={() => handleSetCover(photo)}
                            disabled={isPhotoUpdating}
                            className="rounded-md bg-black/60 px-2 py-1 text-[10px] font-bold text-white disabled:opacity-50"
                          >
                            Set cover
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photo)}
                          disabled={isPhotoUpdating}
                          aria-label="Remove photo"
                          className="ml-auto rounded-md bg-black/60 p-1 text-white disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => photoInputRef.current?.click()} disabled={isPhotoUpdating} className="h-56 rounded-2xl border-2 border-dashed border-gray-200 hover:border-[#C5A572] transition-colors flex flex-col items-center justify-center gap-2 text-[#9AA1AC] hover:text-[#C5A572] disabled:opacity-50">
                    <div className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center">
                      {isPhotoUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-semibold">Add Photos</span>
                  </button>
                </div>

                <p className="text-[11px] text-[#9AA1AC] mt-3">
                  Use the controls on each photo to set the cover image or remove it.
                  <button className="hidden">
                    Request removal from support →
                  </button>
                </p>
              </div>

              {/* Description */}
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#5E6470] mb-4">
                  Description
                </p>

                <div className="flex items-start gap-2 bg-[#FDEDED] rounded-lg px-4 py-3 mb-4">
                  <AlertTriangle className="w-4 h-4 text-[#D64545] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#D64545]">
                    <span className="font-semibold">Note: Privacy Policy Compliance</span>
                    <br />
                    No phone numbers or social media accounts allowed in property descriptions.
                  </p>
                </div>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, maxLength))}
                  rows={4}
                  className="w-full text-sm text-[#1A1A1A] border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors resize-none"
                />
                <p className="text-right text-[10px] text-[#9AA1AC] mt-1">
                  {description.length} / {maxLength}
                </p>
              </div>

              {/* Features & Amenities */}
              <div className="bg-white rounded-2xl px-6 py-5 shadow-sm border border-gray-100 mb-5">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#5E6470] mb-1">
                      Features &amp; amenities
                    </p>
                    <p className="text-xs text-[#5E6470]">Highlight what makes your villa special.</p>
                  </div>
                  <span className="text-[10px] font-semibold text-[#C5A572] bg-[#F4EBE1] px-2.5 py-1 rounded-full shrink-0">
                    Reviewed · 24h
                  </span>
                </div>

                <p className="text-[11px] text-[#9AA1AC] mb-4">
                  Edits to the guest checklist are reviewed by Sahely before going live (~24h).
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {amenities.map((a) => (
                    <span
                      key={a}
                      className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#1B2A41] text-white"
                    >
                      {a}
                      <Check className="w-3.5 h-3.5" />
                      <button onClick={() => removeAmenity(a)} className="ml-0.5">
                        <X className="w-3 h-3 text-white/60 hover:text-[#D64545]" />
                      </button>
                    </span>
                  ))}
                  <button className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full border border-dashed border-[#C5A572] text-[#C5A572] hover:bg-[#F4EBE1] transition-colors">
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => router.push(`/owner/properties/${params.id}`)}
                  disabled={isSaving}
                  className="bg-white border border-gray-200 text-[#1A1A1A] text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Discard All
                </button>
                <button
                  onClick={handleApplyChanges}
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-[#1B2A41] text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-[#243652] transition-colors disabled:opacity-60"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Apply Changes
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
