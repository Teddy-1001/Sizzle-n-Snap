import type { Metadata } from "next";
import EventForm from "@/components/event-form";
import { uploadConfigured } from "@/lib/upload";

export const metadata: Metadata = { title: "Admin · New event" };

export default function NewEventPage() {
  return (
    <div className="max-w-2xl">
      <h2 className="mb-4 font-semibold">Create a hangout</h2>
      <EventForm mode="admin" uploadEnabled={uploadConfigured()} />
    </div>
  );
}
