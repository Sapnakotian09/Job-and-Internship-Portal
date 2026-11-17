export const JOB_TYPES = [
  "All",
  "Full-time",
  "Internship",
  "Part-time",
  "Contract",
  "Remote"
];

export const EXPERIENCE_LEVELS = [
  "All",
  "Entry Level",
  "Mid Level",
  "Senior Level",
  "Intern",
  "Director"
];

export const APPLICATION_STATUSES = [
  "Pending",
  "Under Review",
  "Shortlisted",
  "Rejected",
  "Selected"
];

export const STATUS_STYLE_MAP = {
  "Pending": {
    bg: "#fef3c7",
    color: "#92400e",
    border: "#fde68a",
    label: "Pending Review"
  },
  "Under Review": {
    bg: "#eff6ff",
    color: "#1d4ed8",
    border: "#bfdbfe",
    label: "Under Review"
  },
  "Shortlisted": {
    bg: "#f3e8ff",
    color: "#6b21a8",
    border: "#d8b4fe",
    label: "Shortlisted"
  },
  "Selected": {
    bg: "#ecfdf5",
    color: "#047857",
    border: "#a7f3d0",
    label: "Selected / Offered"
  },
  "Rejected": {
    bg: "#fef2f2",
    color: "#991b1b",
    border: "#fecaca",
    label: "Not Selected"
  }
};
