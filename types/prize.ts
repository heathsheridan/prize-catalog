// Prize Catalogue Type Definitions - Matching Original HTML Structure

export type PrizeStatus = "active" | "inactive" | "archived";
export type PrizeCategory = "high_value" | "standard_recurring" | "low_value_cash" | "low_value_prize_in_kind" | "special_campaign";
export type IconType = "star-gold" | "cash-red" | "cash-blue" | "gift-blue" | "gift-green";

export interface PrizeDisplay {
  icon: IconType;
  display_value: string;
  description_short: string;
}

export interface PrizeConfiguration {
  draw_level: string;
  unique: boolean;
  divisible: boolean;
  etp_eligible: boolean;
}

export interface PrizeChild {
  name: string;
  value: number;
  draw_level: string;
}

export interface OperationalFlags {
  can_be_used_as_gift: boolean;
  drives_high_ce_contact: boolean;
  typical_contact_volume?: string;
}

export interface Prize {
  id: string;
  name: string;
  category: PrizeCategory;
  status: PrizeStatus;
  version: string;
  display: PrizeDisplay;
  configuration: PrizeConfiguration;
  children?: PrizeChild[];
  variants?: string[];
  verification_required: boolean;
  operational_flags: OperationalFlags;
}

export interface Category {
  id: PrizeCategory;
  name: string;
  color: "yellow" | "red" | "blue" | "green";
  icon: IconType;
}

export interface PrizeData {
  prizes: Prize[];
  categories: Category[];
}
