export const routes = {
  home: "/",
  dashboard: "/dashboard",
  schedule: "/schedule",
  recordings: "/recordings",
  meetingPrefix: "/meeting",
  meeting: (id: string) => `/meeting/${id}`,
} as const;
