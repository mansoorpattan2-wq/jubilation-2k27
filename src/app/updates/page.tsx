import type { Metadata } from "next";
import { UpdatesExperience } from "@/components/updates/UpdatesExperience";

export const metadata: Metadata = {
  title: "Updates — Stars & Lineup",
  description:
    "Official JUBILATION 2K27 updates: Ram Miriyala & his group live concert (8 Jan 2027), Celebrity Anchors Bhanu Sri & Mukku Avinash, and Main Celebrity Raashi Khanna (9 Jan 2027).",
};

export default function UpdatesPage() {
  return <UpdatesExperience />;
}
