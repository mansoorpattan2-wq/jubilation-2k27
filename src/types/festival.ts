export type CategorySlug =
  | "technical"
  | "cultural"
  | "sports"
  | "management"
  | "pharmacy";

export type DepartmentCode =
  | "CIVIL"
  | "EEE"
  | "MECH"
  | "ECE"
  | "CSE_IT_MCA"
  | "MBA"
  | "NIPS"
  | "SPORTS"
  | "CULTURAL";

export type RegistrationStatus = "open" | "closed" | "coming_soon" | "full";
export type FeeStatus = "free" | "paid" | "pending";
export type PrizeStatus = "confirmed" | "pending";
export type Division = "boys" | "girls" | "open";

export interface CategoryRecord {
  id: string;
  slug: CategorySlug;
  name: string;
  shortLabel: string;
  description: string;
  accentColor: string;
  image: string;
  eventCount: number;
  highlightDates?: string;
}

export interface DepartmentRecord {
  id: string;
  code: DepartmentCode;
  name: string;
  shortName: string;
  institution: "NEC" | "NIPS";
  subLabel?: string | null;
  sortOrder: number;
}

export interface EventRuleRecord {
  id: string;
  ruleText: string;
  isConfirmed: boolean;
}

export interface FestivalEvent {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  deptFestName?: string | null;
  image?: string | null;
  associationLabel?: string | null;
  processSteps?: string[];
  facultyCoordinators?: string[];
  categorySlug: CategorySlug;
  categoryName: string;
  departmentCode: DepartmentCode;
  departmentName: string;
  division: Division;
  shortDescription: string;
  fullDescription?: string | null;
  objectives?: string | null;
  eligibility?: string | null;
  teamSizeMin: number;
  teamSizeMax: number;
  teamSizeLabel: string;
  teamSizeConfirmed: boolean;
  registrationFee?: number | null;
  feeStatus: FeeStatus;
  prizeDetails?: string | null;
  prizeStatus: PrizeStatus;
  eventDate?: string | null;
  eventDateLabel?: string | null;
  reportingTime?: string | null;
  venue?: string | null;
  registrationDeadline?: string | null;
  registrationDeadlineNote: string;
  maxCapacity?: number | null;
  registrationStatus: RegistrationStatus;
  isFeatured: boolean;
  isPublished: boolean;
  posterSourceNote?: string | null;
  coordinatorNames?: string[];
  rules: EventRuleRecord[];
}

export interface ScheduleItem {
  id: string;
  scheduleDate: string;
  dateLabel: string;
  dayLabel: string;
  track: "main" | "sports" | "cultural";
  title: string;
  categoryLabel: string;
  startTime?: string | null;
  endTime?: string | null;
  venue?: string | null;
  notes: string;
  isConfirmed: boolean;
}

export interface CoordinatorRecord {
  id: string;
  fullName: string;
  roleType:
    | "chief_patron"
    | "patron"
    | "co_patron"
    | "convenor"
    | "co_convenor"
    | "sports_contact"
    | "student_coordinator";
  designation: string;
  departmentLabel: string;
  phone?: string | null;
  phoneVerified: boolean;
  notes?: string | null;
}

export interface SponsorRecord {
  id: string;
  name: string;
  subtitle?: string | null;
  displayGroup: "sponsor" | "association";
  logoUrl?: string | null;
  websiteUrl?: string | null;
}

export interface RegistrationPayload {
  eventSlug: string;
  teamName?: string;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  collegeName: string;
  departmentName: string;
  yearOfStudy: string;
  consentAccepted: boolean;
  members: Array<{
    fullName: string;
    email?: string;
    phone?: string;
    departmentName?: string;
    yearOfStudy?: string;
  }>;
}
