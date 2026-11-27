"use client";

import { useFormAction } from "./useFormAction";
import { Send } from "lucide-react";
import { sendEnquiry } from "@/app/actions/enquiries";
import { FormMessage } from "./FormMessage";
import { SubmitButton } from "./SubmitButton";

export function EnquiryForm({ listingId, alreadySent, isSale }: { listingId: string; alreadySent: boolean; isSale: boolean }) {
  const { state, pending, onSubmit } = useFormAction(sendEnquiry.bind(null, listingId));
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <label className="label" htmlFor="startDate">{isSale ? "Preferred date to see it" : "Needed from"}</label>
        <input id="startDate" name="startDate" type="date" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="message">Message to owner</label>
        <textarea id="message" name="message" rows={3} maxLength={1000} className="input resize-none" placeholder={isSale ? "Hi, I'm interested in buying this. Is it still available?" : "Hi, I'm interested in renting this. Is it available?"} />
      </div>
      <FormMessage state={state} />
      <SubmitButton pending={pending} className="btn-dark w-full" pendingText="Sending…">
        <Send className="size-4" /> {alreadySent ? "Update request" : isSale ? "Send purchase enquiry" : "Send rental request"}
      </SubmitButton>
    </form>
  );
}
