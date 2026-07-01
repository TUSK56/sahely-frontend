"use client";

import { DoorAccessScreen } from "../components/DoorAccessScreen";

// ~1.2km from the property — within the unlock radius, matching the "in range" design
const IN_RANGE_USER_LOCATION = { lat: 30.9378, lng: 28.648 };

export default function DoorPasscodeUnlockedPage() {
  return <DoorAccessScreen userLocation={IN_RANGE_USER_LOCATION} />;
}
