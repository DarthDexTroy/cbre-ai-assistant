import rawProperties from "./properties.json";
import { redistributeStatuses } from "../lib/statuses";

export interface PropertySource {
  name: string;
  verified: boolean;
  date: string;
}

export interface Property {
  id: string;
  title: string;
  address: string;
  type: string;
  class: string;
  price: number;
  sqft: number;
  status: string;
  lat: number;
  lng: number;
  yearBuilt?: number;
  occupancy?: number;
  trustScore: number;
  lastUpdated: string;
  images?: string[];
  description?: string;
  keyFeatures?: string[];
  sources?: PropertySource[];
  risks?: string[];
  opportunities?: string[];
}

// The sample data is rebalanced once so the map shows every status. The browser
// and the chat function both import this list, so they agree on each status.
export const properties: Property[] = redistributeStatuses(rawProperties as Property[], {
  "off-market": 0.4,
  "for-sale": 0.3,
  trending: 0.2,
  flagged: 0.1,
});
