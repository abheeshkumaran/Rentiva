import { Bike, CarFront, LandPlot, type LucideProps } from "lucide-react";

export function CategoryIcon({ category, ...props }: { category: string } & LucideProps) {
  if (category === "BIKE") return <Bike {...props} />;
  if (category === "PLOT") return <LandPlot {...props} />;
  return <CarFront {...props} />;
}
