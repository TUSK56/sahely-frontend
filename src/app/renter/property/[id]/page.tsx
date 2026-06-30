"use client";

import { useParams } from "next/navigation";
import Sidebar from "@/src/components/layout/sidebar/Sidebar";
import Navbar from "@/src/components/shared/Navbar";
import { ReviewsList } from "../components/ReviewsList";
import { PropertyMap } from "../components/PropertyMap";
import { HouseRules } from "../components/HouseRules";
import { PropertyDescription } from "../components/PropertyDescription";
import { PropertyHeader } from "../components/PropertyHeader";
import { PropertyGallery } from "../components/PropertyGallery";
import { BookingCard } from "../components/BookingCard";
import { PropertyHighlights } from "../components/PropertyHighlights";
import { MOCK_PROPERTIES } from "@/src/constant/property";

export default function PropertyPage() {
  const { id } = useParams<{ id: string }>();
  const property = MOCK_PROPERTIES.find((p) => p.id === id);

  if (!property) {
    return (
      <div className="min-h-screen flex bg-[#F5F0E8]">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <div className="flex flex-1 items-center justify-center text-[#5E6470] text-sm">
            Property not found.
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F5F0E8]">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <PropertyGallery title={property.title} imageUrl={property.images[0]} />

        <div className="px-3 sm:px-5 lg:px-6 py-5 space-y-6">
          <PropertyHeader property={property} />
          <PropertyDescription description={property.description} />
          <PropertyHighlights highlights={property.highlights} />
          <HouseRules rules={property.houseRules} />
          <PropertyMap location={property.location} />
          <ReviewsList
            reviews={property.reviews}
            totalReviews={property.reviewCount}
            rating={property.rating}
            isLoading={false}
            onLoadMore={() => {}}
          />
          <BookingCard property={property} />
        </div>
      </main>
    </div>
  );
}
