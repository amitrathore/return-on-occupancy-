/**
 * Industry taxonomy (brief §14.1). Extensible. Industries with a published
 * page in src/content/industries are linked; the rest are listed only.
 */
export interface IndustryRow {
  slug: string;
  name: string;
  unit: string;
  time: string;
  levers: string;
}

export const INDUSTRY_TAXONOMY: IndustryRow[] = [
  { slug: "multifamily", name: "Multifamily", unit: "Apartment", time: "Month / year", levers: "Rent, occupancy, cost per lease, retention" },
  { slug: "build-to-rent", name: "Build-to-rent", unit: "Residential unit", time: "Month / year", levers: "Leasing velocity, operating costs" },
  { slug: "hospitality", name: "Hospitality", unit: "Room", time: "Night", levers: "ADR, RevPAR, demand, yield" },
  { slug: "vacation-rentals", name: "Vacation rentals", unit: "Property / room", time: "Night", levers: "Seasonality, booking efficiency" },
  { slug: "commercial-office", name: "Commercial office", unit: "Square foot", time: "Month / year", levers: "Lease terms, vacancy, effective rent" },
  { slug: "retail-real-estate", name: "Retail real estate", unit: "Retail space", time: "Month / year", levers: "Tenant mix, rent, retention" },
  { slug: "industrial-real-estate", name: "Industrial real estate", unit: "Warehouse space", time: "Month / year", levers: "Utilization, rent, contract terms" },
  { slug: "flex-industrial", name: "Flex industrial", unit: "Bay / square foot", time: "Month / year", levers: "Downtime, retention, rent growth" },
  { slug: "cold-storage", name: "Cold storage", unit: "Pallet position", time: "Day / month", levers: "Pallet occupancy, handling, energy" },
  { slug: "manufactured-housing", name: "Manufactured housing", unit: "Home site", time: "Month / year", levers: "Lot rent, site occupancy, home placement" },
  { slug: "healthcare-facilities", name: "Healthcare facilities", unit: "Suite / square foot", time: "Month / year", levers: "Retention, tenant improvements, rent" },
  { slug: "self-storage", name: "Self-storage", unit: "Storage unit", time: "Month", levers: "Rental rate, occupancy, churn" },
  { slug: "senior-living", name: "Senior living", unit: "Residence / bed", time: "Day / month", levers: "Occupancy, staffing, care costs" },
  { slug: "student-housing", name: "Student housing", unit: "Bed / apartment", time: "Semester / year", levers: "Seasonal leasing, retention" },
  { slug: "coworking", name: "Coworking", unit: "Desk / office", time: "Hour / month", levers: "Membership utilization, pricing" },
  { slug: "event-venues", name: "Event venues", unit: "Venue / room", time: "Hour / day", levers: "Bookings, event contribution" },
  { slug: "parking", name: "Parking", unit: "Parking space", time: "Minute / hour", levers: "Demand, utilization, pricing" },
  { slug: "marinas", name: "Marinas", unit: "Boat slip", time: "Day / month", levers: "Seasonal occupancy, rates" },
  { slug: "logistics", name: "Logistics", unit: "Storage position / volume", time: "Day / month", levers: "Throughput, utilization, contracts" },
  { slug: "data-centers", name: "Data centers", unit: "Rack / power capacity", time: "Month / year", levers: "Contracted capacity, energy costs" },
  { slug: "vehicle-rental", name: "Vehicle rental", unit: "Vehicle", time: "Day", levers: "Fleet utilization, depreciation" },
];
