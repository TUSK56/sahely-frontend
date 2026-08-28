"use client";

import { useState, useId } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Navbar from "@/src/components/shared/Navbar";
import {
  Bed,
  BedDouble,
  Bath,
  Users,
  Minus,
  Plus,
  X,
  ArrowRight,
  Search,
  Snowflake,
  Tv,
  Waves,
  Wifi,
  UtensilsCrossed,
  Sparkles,
  Lock,
  Clock,
  Info,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Rocket,
  Trash2,
  Check,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import type { LatLng } from "@/src/services/LocationMap";
import {
  createProperty,
  updateProperty,
  addPropertyImage,
  removePropertyImage,
  setPropertyCoverImage,
  submitPropertyForReview,
  deleteProperty,
} from "@/src/services/ownerPropertyService";
import { uploadPropertyImage } from "@/src/lib/api/uploads";
import type { PropertyPayload } from "@/src/services/ownerPropertyService";

const LocationMap = dynamic(() => import("@/src/services/LocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[320px] rounded-2xl mb-6 bg-[#1B2A41]/5 border border-gray-100 flex items-center justify-center text-xs text-[#9AA1AC]">
      Loading map...
    </div>
  ),
});

const steps = [
  { id: 1, label: "Basic Info" },
  { id: 2, label: "Location" },
  { id: 3, label: "Amenities" },
  { id: 4, label: "Media" },
] as const;

interface BasicInfo {
  title: string;
  type: string;
  pricePerNight: string;
  description: string;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  maxGuests: number;
  petsAllowed: boolean;
  partyAllowed: boolean;
  mixedGroups: boolean;
  specialInstructions: string;
  referralCode: string;
}

const initialBasicInfo: BasicInfo = {
  title: "",
  type: "",
  pricePerNight: "",
  description: "",
  bedrooms: 3,
  beds: 5,
  bathrooms: 2,
  maxGuests: 6,
  petsAllowed: true,
  partyAllowed: false,
  mixedGroups: false,
  specialInstructions: "",
  referralCode: "",
};

interface LocationInfo {
  resortArea: string;
  unitNumber: string;
  floor: string;
  addressSearch: string;
  resolvedAddress: string;
  coords: LatLng;
}

const initialLocationInfo: LocationInfo = {
  resortArea: "",
  unitNumber: "",
  floor: "",
  addressSearch: "",
  resolvedAddress: "",
  coords: { lat: 30.95, lng: 28.75 },
};

interface Amenity {
  id: string;
  label: string;
  icon: LucideIcon;
}

const initialAddedAmenities: Amenity[] = [
  { id: "ac", label: "Air conditioning (all rooms)", icon: Snowflake },
  { id: "tv", label: "Smart TV", icon: Tv },
  { id: "pool", label: "Private pool", icon: Waves },
  { id: "wifi", label: "WiFi", icon: Wifi },
  { id: "kitchen", label: "Fully equipped kitchen", icon: UtensilsCrossed },
  { id: "cleaning", label: "Cleaning before arrival", icon: Sparkles },
];

const initialSuggestedAmenities: Amenity[] = [
  { id: "safe", label: "Safe box", icon: Lock },
  { id: "security", label: "24/7 security", icon: Clock },
];

const GALLERY_SLOTS = 6;

interface ChecklistItem {
  id: string;
  label: string;
  status: "done" | "warning";
}

const checklistLeft: ChecklistItem[] = [
  { id: "layout", label: "Compound layout (unit marked)", status: "done" },
  { id: "balcony", label: "Main balcony view", status: "done" },
  { id: "outside", label: "Outside of property + door photo", status: "warning" },
];

const checklistRight: ChecklistItem[] = [
  { id: "rooms", label: "Each room + each room's view", status: "done" },
  { id: "wet-areas", label: "Every toilet · kitchen · reception", status: "done" },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center mb-8 sm:mb-10 overflow-x-auto pb-2 scrollbar-none">
      {steps.map((step, i) => (
        <div key={step.id} className="flex items-center flex-1 last:flex-none min-w-[60px] sm:min-w-0">
          <div className="flex flex-col items-center gap-1 sm:gap-2">
            <div
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all ${
                step.id === current
                  ? "bg-[#1B2A41] text-white shadow-md"
                  : step.id < current
                  ? "bg-[#C5A572] text-white"
                  : "bg-white border-2 border-[#E5E0D8] text-[#B8B8B8]"
              }`}
            >
              {step.id}
            </div>
            <span
              className={`text-[9.5px] sm:text-[11px] font-semibold tracking-wide text-center truncate max-w-[64px] sm:max-w-none ${
                step.id === current ? "text-[#1A1A1A]" : step.id < current ? "text-[#C5A572]" : "text-[#B8B8B8]"
              }`}
            >
              {step.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={`flex-1 h-[2px] mx-1.5 sm:mx-3 -mt-4 sm:-mt-6 rounded-full ${
                step.id < current ? "bg-[#C5A572]" : "bg-[#E5E0D8]"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function CounterField({
  icon: Icon,
  label,
  value,
  onChange,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-[#EDE8E0] px-3 sm:px-5 py-3 sm:py-4">
      <p className="flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#5E6470] mb-2 sm:mb-3 truncate">
        <span className="flex items-center gap-1 sm:gap-1.5"><Icon className="w-3.5 h-3.5 text-[#C5A572] shrink-0" /> <span className="w-1.5 h-1.5 rounded-full bg-[#C5A572] inline-block shrink-0" /></span> {label}
      </p>
      <div className="flex items-center justify-between">
        <button
          onClick={() => onChange(Math.max(0, value - 1))}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#E5E0D8] flex items-center justify-center text-[#9AA1AC] hover:bg-gray-50 hover:border-[#C5A572] transition-all cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="text-[#1A1A1A] font-bold text-lg sm:text-xl">{value}</span>
        <button
          onClick={() => onChange(value + 1)}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#C5A572] flex items-center justify-center text-[#C5A572] hover:bg-[#F4EBE1] transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function RadioDot({ selected }: { selected: boolean }) {
  return (
    <span
      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
        selected ? "border-[#C5A572]" : "border-gray-300"
      }`}
    >
      {selected && <span className="w-2 h-2 rounded-full bg-[#C5A572]" />}
    </span>
  );
}

function YesNoField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-[#EDE8E0] px-5 py-4">
      <p className="text-xs font-bold text-[#1A1A1A] mb-3">{label}</p>
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => onChange(true)}
          className="flex items-center gap-2 text-xs text-[#5E6470] font-medium"
        >
          <RadioDot selected={value} /> Yes
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className="flex items-center gap-2 text-xs text-[#5E6470] font-medium"
        >
          <RadioDot selected={!value} /> No
        </button>
      </div>
    </div>
  );
}

function AmenityRow({
  amenity,
  variant,
  onToggle,
}: {
  amenity: Amenity;
  variant: "added" | "suggested";
  onToggle: () => void;
}) {
  const Icon = amenity.icon;
  return (
    <div className="flex items-center justify-between bg-white rounded-xl border border-[#EDE8E0] px-5 py-3.5">
      <div className="flex items-center gap-3">
        <Icon className="w-4.5 h-4.5 text-[#5E6470]" />
        <span className="text-sm text-[#1A1A1A]">{amenity.label}</span>
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-label={variant === "added" ? `Remove ${amenity.label}` : `Add ${amenity.label}`}
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
          variant === "added"
            ? "bg-[#F6D9D9] text-[#D64545] hover:bg-[#F0C4C4]"
            : "bg-[#F4EBE1] text-[#C5A572] hover:bg-[#EADFD0]"
        }`}
      >
        {variant === "added" ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}

function ChecklistRow({ item }: { item: ChecklistItem }) {
  const isDone = item.status === "done";
  return (
    <div className="flex items-center gap-2">
      {isDone ? (
        <CheckCircle2 className="w-4 h-4 text-[#C5A572] shrink-0" />
      ) : (
        <AlertTriangle className="w-4 h-4 text-[#D68A3C] shrink-0" />
      )}
      <span className={`text-xs ${isDone ? "text-[#1A1A1A]" : "text-[#D68A3C] font-semibold"}`}>
        {item.label}
      </span>
    </div>
  );
}

function GallerySlot({
  image,
  isCover,
  isUploading,
  error,
  onUpload,
  onRemove,
  onSetCover,
}: {
  image: string | null;
  isCover: boolean;
  isUploading: boolean;
  error: string | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
  onSetCover: () => void;
}) {
  const inputId = useId();

  return (
    <label
      htmlFor={inputId}
      className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer group flex flex-col items-center justify-center transition-all ${
        error
          ? "border-2 border-dashed border-[#D64545] bg-[#FBEAEA]"
          : "bg-[#1B2A41]"
      }`}
    >
      {isUploading ? (
        <Loader2 className="w-5 h-5 text-white/80 animate-spin" />
      ) : error ? (
        <div className="flex flex-col items-center text-center p-2">
          <AlertTriangle className="w-5 h-5 text-[#D64545] mb-1" />
          <span className="text-[10px] text-[#D64545] font-bold line-clamp-2 leading-tight">
            {error}
          </span>
          <span className="text-[9px] text-[#5E6470] mt-1 font-semibold hover:underline">
            Retry
          </span>
        </div>
      ) : image ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="Gallery upload" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onRemove();
            }}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Remove photo"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {isCover ? (
            <span className="absolute left-2 bottom-2 rounded-full bg-[#C5A572] px-2 py-1 text-[9px] font-bold text-[#1B2A41]">
              COVER
            </span>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onSetCover();
              }}
              className="absolute left-2 bottom-2 rounded-full bg-black/60 px-2 py-1 text-[9px] font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Set as cover
            </button>
          )}
        </>
      ) : (
        <Plus className="w-5 h-5 text-white/70 group-hover:text-white transition-colors" />
      )}
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={isUploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
        }}
      />
    </label>
  );
}

function NextStepRow({
  color,
  icon,
  label,
}: {
  color: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-4 w-full text-left">
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${color}`}
      >
        {icon}
      </div>
      <span className="text-[#D7DCE3] text-sm font-medium">{label}</span>
    </div>
  );
}

function SubmittedPanel({
  propertyName,
  onBackToManage,
}: {
  propertyName: string;
  onBackToManage: () => void;
}) {
  return (
    <div className="bg-[#1B2A41] rounded-2xl px-8 py-14 shadow-lg">
      <div className="max-w-2xl mx-auto flex flex-col items-center text-center">
        <div className="relative w-20 h-19 mb-6 flex items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-[#C5A572] check-ring-animate" />
          <div className="relative w-16 h-16 rounded-full bg-[#C5A572] flex items-center justify-center check-circle-animate">
            <Check className="w-8 h-8 text-[#1B2A41]" strokeWidth={3} />
          </div>
        </div>

        <h2 className="text-white text-3xl font-bold mb-3">Listing Submitted 🥳</h2>

        <p className="text-[#B8C0CC] text-sm mb-8 leading-relaxed">
          Thank you!{" "}
          <span className="text-[#C5A572] font-semibold">{propertyName}</span> is now with
          our team for review.
        </p>

        <div className="w-full flex items-start gap-4 bg-white/5 border border-white/10 rounded-xl px-5 py-5 mb-13 text-left">
          <Clock className="w-5 h-5 text-[#C5A572] mt-0.5 shrink-0" />
          <div>
            <p className="text-white text-sm font-semibold">Reviewed within 1-24 hours</p>
            <p className="text-[#8A93A3] text-xs mt-0.5">
              We&apos;ll notify you the moment it&apos;s decided
            </p>
          </div>
        </div>

        <div className="w-full text-center mb-8">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C5A572] mb-8">
            What may happen next
          </p>
          <div className="flex flex-col gap-4 items-center">
            <NextStepRow
              color="bg-[#3CB371]"
              icon={<Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
              label="Approved & published — goes live to guests"
            />
            <NextStepRow
              color="bg-[#D9A62E]"
              icon={<span className="text-white text-xs font-bold leading-none">£</span>}
              label="Price recommendation to match the market"
            />
            <NextStepRow
              color="bg-[#E07B39]"
              icon={<Camera className="w-3.5 h-3.5 text-white" />}
              label="Request for more / better photos"
            />
            <NextStepRow
              color="bg-[#D64545]"
              icon={<X className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
              label="Asked to fix details, or declined with reasons"
            />
          </div>
        </div>

        <button
          onClick={onBackToManage}
          className="w-full bg-[#C5A572] text-[#1B2A41] text-sm font-bold px-6 py-3.5 rounded-xl hover:bg-[#B49667] transition-colors"
        >
          Back to Manage
        </button>
      </div>
    </div>
  );
}

interface ImageInfo {
  id: string;
  url: string;
  objectKey: string;
}

export default function AddNewPropertyPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [info, setInfo] = useState<BasicInfo>(initialBasicInfo);
  const [locationInfo, setLocationInfo] = useState<LocationInfo>(initialLocationInfo);
  const [mapSearchSubmitKey, setMapSearchSubmitKey] = useState(0);
  const [addedAmenities, setAddedAmenities] = useState<Amenity[]>(initialAddedAmenities);
  const [suggestedAmenities, setSuggestedAmenities] = useState<Amenity[]>(initialSuggestedAmenities);
  const [coverPhoto, setCoverPhoto] = useState<ImageInfo | null>(null);
  const [coverPhotoError, setCoverPhotoError] = useState<string | null>(null);
  const [galleryPhotos, setGalleryPhotos] = useState<(ImageInfo | null)[]>(
    Array(GALLERY_SLOTS).fill(null)
  );
  const [uploadingSlots, setUploadingSlots] = useState<boolean[]>(
    Array(GALLERY_SLOTS).fill(false)
  );
  const [errorSlots, setErrorSlots] = useState<(string | null)[]>(
    Array(GALLERY_SLOTS).fill(null)
  );
  const [isCoverUploading, setIsCoverUploading] = useState(false);
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const update = <K extends keyof BasicInfo>(key: K, value: BasicInfo[K]) =>
    setInfo((prev) => ({ ...prev, [key]: value }));

  const updateLocation = <K extends keyof LocationInfo>(key: K, value: LocationInfo[K]) =>
    setLocationInfo((prev) => ({ ...prev, [key]: value }));

  const addAmenity = (id: string) => {
    const item = suggestedAmenities.find((a) => a.id === id);
    if (!item) return;
    setSuggestedAmenities((prev) => prev.filter((a) => a.id !== id));
    setAddedAmenities((prev) => [...prev, item]);
  };

  const removeAmenity = (id: string) => {
    const item = addedAmenities.find((a) => a.id === id);
    if (!item) return;
    setAddedAmenities((prev) => prev.filter((a) => a.id !== id));
    setSuggestedAmenities((prev) => [...prev, item]);
  };

  const buildBasicPayload = (): Partial<PropertyPayload> => ({
    title: info.title,
    description: info.description,
    property_type: info.type,
    bedrooms: info.bedrooms,
    bathrooms: info.bathrooms,
    max_guests: info.maxGuests,
    max_occupancy: info.maxGuests,
    base_price_per_night: info.pricePerNight,
  });

  const buildLocationPayload = (): Partial<PropertyPayload> => ({
    unit_number: locationInfo.unitNumber || undefined,
    floor_number: locationInfo.floor || undefined,
  });

  const handleCoverFile = async (file: File) => {
    if (!propertyId) return;
    setIsCoverUploading(true);
    setCoverPhotoError(null);
    setSaveError(null);
    try {
      const oldKey = coverPhoto?.objectKey || undefined;
      const { publicUrl, objectKey } = await uploadPropertyImage(file, propertyId, oldKey);
      const image = await addPropertyImage(propertyId, publicUrl);
      // Cover endpoint needs the backend image id (uuid), not the S3 url.
      await setPropertyCoverImage(propertyId, image.id);
      setCoverPhoto({ id: image.id, url: publicUrl, objectKey });
    } catch (e) {
      setCoverPhotoError(e instanceof Error ? e.message : "Failed to upload cover photo");
    } finally {
      setIsCoverUploading(false);
    }
  };

  const handleCoverDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingCover(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleCoverFile(file);
  };

  const handleGalleryUpload = async (index: number, file: File) => {
    if (!propertyId) return;
    setUploadingSlots((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
    setErrorSlots((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
    setSaveError(null);
    try {
      const oldKey = galleryPhotos[index]?.objectKey || undefined;
      const { publicUrl, objectKey } = await uploadPropertyImage(file, propertyId, oldKey);
      const image = await addPropertyImage(propertyId, publicUrl);
      setGalleryPhotos((prev) => {
        const next = [...prev];
        next[index] = { id: image.id, url: publicUrl, objectKey };
        return next;
      });
    } catch (e) {
      setErrorSlots((prev) => {
        const next = [...prev];
        next[index] = e instanceof Error ? e.message : "Failed to upload photo";
        return next;
      });
    } finally {
      setUploadingSlots((prev) => {
        const next = [...prev];
        next[index] = false;
        return next;
      });
    }
  };

  const handleGalleryRemove = async (index: number) => {
    if (!propertyId || !galleryPhotos[index]) return;
    const image = galleryPhotos[index]!;
    setUploadingSlots((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
    try {
      // Removal endpoint needs the backend image id (uuid), not the S3 url.
      await removePropertyImage(propertyId, image.id);
      setGalleryPhotos((prev) => {
        const next = [...prev];
        next[index] = null;
        return next;
      });
      if (coverPhoto?.id === image.id) setCoverPhoto(null);
    } catch (e) {
      setErrorSlots((prev) => {
        const next = [...prev];
        next[index] = e instanceof Error ? e.message : "Failed to remove photo";
        return next;
      });
    } finally {
      setUploadingSlots((prev) => {
        const next = [...prev];
        next[index] = false;
        return next;
      });
    }
  };

  const handleSetGalleryCover = async (index: number) => {
    if (!propertyId || !galleryPhotos[index]) return;
    const image = galleryPhotos[index]!;
    setUploadingSlots((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
    try {
      // Cover endpoint needs the backend image id (uuid), not the S3 url.
      await setPropertyCoverImage(propertyId, image.id);
      setCoverPhoto(image);
    } catch (e) {
      setErrorSlots((prev) => {
        const next = [...prev];
        next[index] = e instanceof Error ? e.message : "Failed to set cover photo";
        return next;
      });
    } finally {
      setUploadingSlots((prev) => {
        const next = [...prev];
        next[index] = false;
        return next;
      });
    }
  };

  const uploadedGalleryCount = galleryPhotos.filter(Boolean).length;

  const goToNextStep = async () => {
    setSaveError(null);
    if (step === 1) {
      const priceNum = Number(info.pricePerNight);
      if (!info.pricePerNight || isNaN(priceNum) || priceNum < 1 || priceNum > 1000000) {
        setPriceError("Enter a nightly price between 1 and 1,000,000 EGP");
        return;
      }
      setPriceError(null);
    }
    setIsSaving(true);
    try {
      if (step === 1) {
        if (!propertyId) {
          const created = await createProperty(buildBasicPayload());
          setPropertyId(created.id);
        } else {
          await updateProperty(propertyId, buildBasicPayload());
        }
      } else if (step === 2 && propertyId) {
        await updateProperty(propertyId, buildLocationPayload());
      }
      setStep((s) => Math.min(steps.length, s + 1));
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Something went wrong while saving");
    } finally {
      setIsSaving(false);
    }
  };

const handlePublish = async () => {
    if (!propertyId) {
      setSaveError("Property wasn't created yet — go back to Basic Info.");
      return;
    }
    setSaveError(null);
    setIsSaving(true);
    try {
      await submitPropertyForReview(propertyId);
      setIsSubmitted(true);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Failed to submit for review");
    } finally {
      setIsSaving(false);
    }
  };

  
  const handleDiscard = async () => {
    if (!propertyId) {
      router.push("/owner/properties");
      return;
    }
    setIsDiscarding(true);
    try {
      await deleteProperty(propertyId);
      router.push("/owner/properties");
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Failed to discard draft");
      setIsDiscarding(false);
      setShowDiscardConfirm(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F4EBE1] owner-add-property w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        .owner-add-property { font-family: 'Outfit', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }

        @keyframes checkPop {
          0% { transform: scale(0) rotate(-15deg); opacity: 0; }
          55% { transform: scale(1.18) rotate(4deg); opacity: 1; }
          75% { transform: scale(0.94) rotate(-2deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
        @keyframes ringPulse {
          0% { transform: scale(0.9); opacity: 0.6; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        .check-circle-animate {
          animation: checkPop 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }
        .check-ring-animate {
          animation: ringPulse 1.4s ease-out 0.15s infinite;
        }
      `}</style>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar bgColor="bg-white" />

        <div className="flex-1 px-4 sm:px-6 lg:px-8 pb-10 pt-5 max-w-full w-full">
          {!isSubmitted && (
            <div className="mb-6">
              <h1 className="text-[#1A1A1A] font-bold text-2xl mb-1.5">Add New Property</h1>
              <p className="text-[#5E6470] text-sm max-w-xl">
                Let your Mediterranean escape become a curated horizon for others. Start sharing
                your luxury property with our exclusive community.
              </p>
            </div>
          )}

  {isSubmitted ? (
    <SubmittedPanel
      propertyName={info.title || "Your property"}
      onBackToManage={() => router.push("/owner/properties")}
    />
  ) : (
    <div className="bg-white rounded-2xl px-4 sm:px-8 py-6 sm:py-8 shadow-sm border border-[#EDE8E0]">

            <StepIndicator current={step} />

            {saveError && (
              <div className="flex items-center gap-2 bg-[#FBEAEA] border border-[#F0C4C4] text-[#D64545] text-sm rounded-xl px-4 py-3 mb-6">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {saveError}
              </div>
            )}

            {step === 1 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-5">
                  <div>
                    <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">Property Title</p>
                    <input
                      value={info.title}
                      onChange={(e) => update("title", e.target.value)}
                      placeholder="e.g., Sunset Villa"
                      className="w-full text-sm border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors bg-[#FAFAF8] placeholder-[#B8B8B8] text-[#1A1A1A]"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">Property Type</p>
                    <select
                      value={info.type}
                      onChange={(e) => update("type", e.target.value)}
                      className="w-full text-sm border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors bg-[#FAFAF8] text-[#1A1A1A]"
                    >
                      <option value="">Select type</option>
                      <option value="villa">Villa</option>
                      <option value="chalet">Chalet</option>
                      <option value="apartment">Apartment</option>
                    </select>
                  </div>
                </div>

                <div className="mb-5">
                  <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">Price per Night (EGP)</p>
                  <input
                    type="number"
                    min={1}
                    max={1000000}
                    value={info.pricePerNight}
                    onChange={(e) => update("pricePerNight", e.target.value)}
                    placeholder="e.g., 3500"
                    className="w-full text-sm border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors bg-[#FAFAF8] placeholder-[#B8B8B8] text-[#1A1A1A]"
                  />
                  {priceError && (
                    <p className="text-xs text-[#D64545] font-semibold mt-1.5">{priceError}</p>
                  )}
                </div>

                <div className="mb-6">
                  <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">Property Description</p>
                  <textarea
                    value={info.description}
                    onChange={(e) => update("description", e.target.value)}
                    rows={4}
                    placeholder="Share the unique story of your Mediterranean escape..."
                    className="w-full text-sm border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors resize-none bg-[#FAFAF8] placeholder-[#B8B8B8] text-[#1A1A1A]"
                  />
                </div>

                <p className="text-[11px] font-bold uppercase tracking-widest text-[#1A1A1A] mb-3">
                  Accommodations
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
                  <CounterField
                    icon={Bed}
                    label="Bedrooms"
                    value={info.bedrooms}
                    onChange={(v) => update("bedrooms", v)}
                  />
                  <CounterField
                    icon={BedDouble}
                    label="Number of beds"
                    value={info.beds}
                    onChange={(v) => update("beds", v)}
                  />
                  <CounterField
                    icon={Bath}
                    label="Bathrooms"
                    value={info.bathrooms}
                    onChange={(v) => update("bathrooms", v)}
                  />
                  <CounterField
                    icon={Users}
                    label="Max guests"
                    value={info.maxGuests}
                    onChange={(v) => update("maxGuests", v)}
                  />
                </div>

                <p className="text-[11px] font-bold uppercase tracking-widest text-[#1A1A1A] mb-3">
                  House Rules
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
                  <YesNoField
                    label="Pets allowed?"
                    value={info.petsAllowed}
                    onChange={(v) => update("petsAllowed", v)}
                  />
                  <YesNoField
                    label="Party allowed?"
                    value={info.partyAllowed}
                    onChange={(v) => update("partyAllowed", v)}
                  />
                  <YesNoField
                    label="Mixed groups?"
                    value={info.mixedGroups}
                    onChange={(v) => update("mixedGroups", v)}
                  />
                </div>

                <div className="mb-6">
                  <p className="text-xs font-bold text-[#1A1A1A] mb-2">
                    Special Instructions or House Rules
                  </p>
                  <textarea
                    value={info.specialInstructions}
                    onChange={(e) => update("specialInstructions", e.target.value)}
                    rows={3}
                    placeholder="e.g., No smoking indoors, quiet hours after 11 PM..."
                    className="w-full text-sm border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors resize-none bg-[#FAFAF8] placeholder-[#B8B8B8] text-[#1A1A1A]"
                  />
                </div>

                <div className="mb-2">
                  <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">
                    Referral code (optional)
                  </p>
                  <input
                    value={info.referralCode}
                    onChange={(e) => update("referralCode", e.target.value)}
                    placeholder="e.g. KARIM-4821"
                    className="w-full max-w-sm text-sm border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors bg-[#FAFAF8] placeholder-[#B8B8B8] text-[#1A1A1A]"
                  />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="mb-4">
                  <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">
                    Search for your property address or resort
                  </p>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#9AA1AC] absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      value={locationInfo.addressSearch}
                      onChange={(e) => updateLocation("addressSearch", e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          setMapSearchSubmitKey((k) => k + 1);
                        }
                      }}
                      placeholder="Search Marassi, Hacienda, Ras El Hekma..."
                      className="w-full text-sm border border-[#EDE8E0] rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#C5A572] transition-colors bg-[#FAFAF8] placeholder-[#B8B8B8] text-[#1A1A1A]"
                    />
                  </div>
                </div>

                <LocationMap
                  value={locationInfo.coords}
                  onChange={(coords) => updateLocation("coords", coords)}
                  searchQuery={locationInfo.addressSearch}
                  searchSubmitKey={mapSearchSubmitKey}
                  onAddressResolved={(label) => {
                    setLocationInfo((prev) => ({
                      ...prev,
                      resolvedAddress: label,
                      addressSearch: label,
                    }));
                  }}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                  <div>
                    <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">Resort/Area</p>
                    <select
                      value={locationInfo.resortArea}
                      onChange={(e) => updateLocation("resortArea", e.target.value)}
                      className="w-full text-sm border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors bg-[#FAFAF8] text-[#1A1A1A]"
                    >
                      <option value="">Select Resort</option>
                      <option value="marassi">Marassi</option>
                      <option value="hacienda-bay">Hacienda Bay</option>
                      <option value="ras-el-hekma">Ras El Hekma</option>
                    </select>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">Unit Number</p>
                    <input
                      value={locationInfo.unitNumber}
                      onChange={(e) => updateLocation("unitNumber", e.target.value)}
                      placeholder="e.g., V-102"
                      className="w-full text-sm border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors bg-[#FAFAF8] placeholder-[#B8B8B8] text-[#1A1A1A]"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">Floor</p>
                    <input
                      value={locationInfo.floor}
                      onChange={(e) => updateLocation("floor", e.target.value)}
                      placeholder="e.g., Ground"
                      className="w-full text-sm border border-[#EDE8E0] rounded-xl px-4 py-3 outline-none focus:border-[#C5A572] transition-colors bg-[#FAFAF8] placeholder-[#B8B8B8] text-[#1A1A1A]"
                    />
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="flex items-start gap-3 bg-[#F4EBE1] rounded-2xl px-4 sm:px-6 py-4 sm:py-5 mb-6 sm:mb-8">
                  <Info className="w-4 h-4 text-[#C5A572] mt-0.5 shrink-0" />
                  <p className="text-xs sm:text-sm text-[#8A6A2E] leading-relaxed">
                    <span className="font-bold">What is this?</span> List everything in your
                    home. Guests use this exact list as their arrival checklist — only add
                    what&apos;s really there, or you may get a violation.
                  </p>
                </div>

                <p className="text-[11px] font-bold uppercase tracking-widest text-[#1A1A1A] mb-3">
                  Added · {addedAmenities.length}
                </p>
                <div className="flex flex-col gap-3 mb-8">
                  {addedAmenities.length === 0 && (
                    <p className="text-xs text-[#9AA1AC] italic px-1">
                      No amenities added yet — add some from the suggestions below.
                    </p>
                  )}
                  {addedAmenities.map((amenity) => (
                    <AmenityRow
                      key={amenity.id}
                      amenity={amenity}
                      variant="added"
                      onToggle={() => removeAmenity(amenity.id)}
                    />
                  ))}
                </div>

                {suggestedAmenities.length > 0 && (
                  <>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#1A1A1A] mb-3">
                      Suggested — tap to add
                    </p>
                    <div className="flex flex-col gap-3">
                      {suggestedAmenities.map((amenity) => (
                        <AmenityRow
                          key={amenity.id}
                          amenity={amenity}
                          variant="suggested"
                          onToggle={() => addAmenity(amenity.id)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            )}

            {step === 4 && (
              <>
                {!propertyId && (
                  <div className="flex items-center gap-2 bg-[#FBEAEA] border border-[#F0C4C4] text-[#D64545] text-sm rounded-xl px-4 py-3 mb-6">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    Property wasn&apos;t saved yet — go back to Basic Info first.
                  </div>
                )}

                <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[#1A1A1A]">Additional Gallery Photos</p>
                    <span className="bg-[#F4EBE1] text-[#8A6A2E] text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full">
                      Required shots
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#9AA1AC]">
                    Minimum 6 photos
                  </span>
                </div>

                <p className="text-xs font-bold text-[#C5A572] mb-2 tracking-wide">Main Cover Photo</p>
                <label
                  htmlFor="cover-photo-input"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingCover(true);
                  }}
                  onDragLeave={() => setIsDraggingCover(false)}
                  onDrop={handleCoverDrop}
                  className={`relative flex flex-col items-center justify-center gap-2 w-full h-[180px] sm:h-[220px] rounded-2xl border-2 border-dashed cursor-pointer mb-6 overflow-hidden transition-colors ${
                    isDraggingCover
                      ? "border-[#C5A572] bg-[#F4EBE1]"
                      : "border-[#E5E0D8] bg-[#FAFAF8] hover:bg-[#FAF6EF]"
                  }`}
                >
                  {isCoverUploading ? (
                    <Loader2 className="w-6 h-6 text-[#C5A572] animate-spin" />
                  ) : coverPhotoError ? (
                    <div className="flex flex-col items-center gap-1.5 text-center p-4">
                      <AlertTriangle className="w-6 h-6 text-[#D64545]" />
                      <p className="text-xs font-semibold text-[#D64545]">{coverPhotoError}</p>
                      <p className="text-[10px] text-[#9AA1AC]">Click or drag to try again</p>
                    </div>
                  ) : coverPhoto ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverPhoto.url}
                        alt="Cover"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          if (!propertyId || !coverPhoto) return;
                          setIsCoverUploading(true);
                          setCoverPhotoError(null);
                          // Removal endpoint needs the backend image id (uuid), not the S3 url.
                          removePropertyImage(propertyId, coverPhoto.id)
                            .then(() => setCoverPhoto(null))
                            .catch((error) => setCoverPhotoError(error instanceof Error ? error.message : "Failed to remove cover photo"))
                            .finally(() => setIsCoverUploading(false));
                        }}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/75 transition-colors"
                        aria-label="Remove cover photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <Camera className="w-7 h-7 text-[#C5A572]" />
                      <p className="text-sm font-semibold text-[#C5A572] text-center px-2">
                        Drag &amp; drop your best shot here
                      </p>
                      <p className="text-xs text-[#9AA1AC] text-center px-2">
                        or <span className="text-[#C5A572] font-semibold">Browse files</span> from
                        your computer
                      </p>
                    </>
                  )}
                  <input
                    id="cover-photo-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={!propertyId || isCoverUploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleCoverFile(file);
                    }}
                  />
                </label>

                <div className="bg-[#FAFAF8] rounded-2xl border border-[#EDE8E0] px-4 sm:px-6 py-4 sm:py-5 mb-8">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A] mb-4">
                    Checklist Status
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                    <div className="flex flex-col gap-3">
                      {checklistLeft.map((item) => (
                        <ChecklistRow key={item.id} item={item} />
                      ))}
                    </div>
                    <div className="flex flex-col gap-3">
                      {checklistRight.map((item) => (
                        <ChecklistRow key={item.id} item={item} />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <p className="text-xs font-bold text-[#C5A572] tracking-wide">Additional Gallery Photos</p>
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#9AA1AC]">
                    Minimum 6 photos
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl">
                  {galleryPhotos.map((photo, i) => (
                    <GallerySlot
                      key={i}
                      image={photo ? photo.url : null}
                      isCover={photo?.id === coverPhoto?.id}
                      isUploading={uploadingSlots[i]}
                      error={errorSlots[i]}
                      onUpload={(file) => handleGalleryUpload(i, file)}
                      onRemove={() => handleGalleryRemove(i)}
                      onSetCover={() => handleSetGalleryCover(i)}
                    />
                  ))}
                </div>
                <p className="text-xs text-[#9AA1AC] mt-3">
                  {uploadedGalleryCount} / {GALLERY_SLOTS} photos added
                </p>
              </>
            )}

            <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#EDE8E0] flex-wrap gap-4">
              <button
                onClick={() => setShowDiscardConfirm(true)}
                disabled={isDiscarding}
                className="flex items-center gap-2 text-sm font-semibold text-[#5E6470] hover:text-[#D64545] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <X className="w-4 h-4" /> Discard Draft
              </button>
              <button
                onClick={() => {
                  if (step === steps.length) {
                    handlePublish();
                    return;
                  }
                  goToNextStep();
                }}
                disabled={isSaving}
                className="flex items-center gap-2 bg-[#C5A572] text-[#1B2A41] text-sm font-bold px-6 sm:px-7 py-3 rounded-xl hover:bg-[#B49667] transition-all shadow-sm hover:shadow-md disabled:opacity-60 cursor-pointer w-full sm:w-auto justify-center"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                  </>
                ) : step === steps.length ? (
                  <>
                    Publish Property &amp; Go Live
                    <Rocket className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Continue to {steps[Math.min(steps.length - 1, step)].label}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
          )}
        </div>
      </div>

      {showDiscardConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl px-6 py-6 max-w-sm w-full shadow-xl">
            <h3 className="text-[#1A1A1A] font-bold text-lg mb-2">Discard this draft?</h3>
            <p className="text-[#5E6470] text-sm mb-6">
              {propertyId
                ? "This will permanently delete the property and everything you've added so far."
                : "You haven't saved anything yet — this will just take you back."}
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDiscardConfirm(false)}
                disabled={isDiscarding}
                className="flex-1 text-sm font-semibold text-[#5E6470] border border-gray-200 rounded-xl py-2.5 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Keep editing
              </button>
              <button
                onClick={handleDiscard}
                disabled={isDiscarding}
                className="flex-1 flex items-center justify-center gap-1.5 text-sm font-semibold text-white bg-[#D64545] rounded-xl py-2.5 hover:bg-[#C23A3A] transition-colors disabled:opacity-60"
              >
                {isDiscarding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}