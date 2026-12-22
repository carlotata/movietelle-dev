import type { Metadata } from "next";
import { HostsDirectoryView } from "@/components/public/hosts-directory";

export const metadata: Metadata = {
  title: "Hosts",
  description:
    "Browse independent hosts and verified properties on MovieTelle.",
};

export default function ExploreHostsPage() {
  return <HostsDirectoryView />;
}
