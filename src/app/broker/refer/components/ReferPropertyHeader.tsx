import { MdOutlineMapsHomeWork } from "react-icons/md";

export function ReferPropertyHeader() {
  return (
    <div className="flex flex-col items-center text-center mb-8">
      <div className="w-18 h-18 rounded-full bg-[#C5A572] flex 
      items-center justify-center mb-4">
        <MdOutlineMapsHomeWork className="w-6 h-6 text-white" />
      </div>
      <h1 className="text-xl sm:text-2xl font-bold text-[#041539]">
        Refer a Property
      </h1>
      <p className="text-sm text-[#45464E] mt-1.5 max-w-xs">
        Refer a property owner and earn commissions on every booking
      </p>
    </div>
  );
}
