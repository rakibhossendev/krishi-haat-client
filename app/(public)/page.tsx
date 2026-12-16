import { Hero } from "@/components/sections/Hero"
import { HowItWorks } from "@/components/sections/HowItWorks"
import { OpenHarvestBatches } from "@/components/sections/OpenHarvestBatches"
import { WhyBuyFromFarmers } from "@/components/sections/WhyBuyFromFarmers"

export default function HomePage() {
  return (
    <>
      <Hero />
      <OpenHarvestBatches />
      <HowItWorks />
      <WhyBuyFromFarmers />
    </>
  )
}
