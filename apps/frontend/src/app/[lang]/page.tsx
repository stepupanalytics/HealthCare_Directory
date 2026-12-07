import { BrowseCareTypes } from "@/components/home/browse-care-types";
import { BrowseCities } from "@/components/home/browse-cities";
import { ClinicCta } from "@/components/home/clinic-cta";
import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";
import { HowWeRank } from "@/components/home/how-we-rank";
import { TopClinics } from "@/components/home/top-clinics";
import { careTypeIds, cities, topClinics } from "@/data/home";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <Features />
      <BrowseCities cities={cities} />
      <BrowseCareTypes careTypes={careTypeIds} />
      <TopClinics city="Amsterdam" citySlug="amsterdam" clinics={topClinics} />
      <HowWeRank />
      <ClinicCta />
    </main>
  );
}
