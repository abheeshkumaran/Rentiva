import { Mail, MessageCircle, Phone } from "lucide-react";
import { waNumber } from "@/lib/format";

export function ContactButtons({ mobile, whatsapp, email, text }: { mobile: string; whatsapp?: string | null; email: string; text: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={`tel:+91${mobile}`} className="btn-dark btn-sm">
        <Phone className="size-3.5" /> Call
      </a>
      <a
        href={`https://wa.me/${waNumber(whatsapp || mobile)}?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-sm bg-emerald-600 text-white hover:bg-emerald-700"
      >
        <MessageCircle className="size-3.5" /> WhatsApp
      </a>
      <a href={`mailto:${email}`} className="btn-outline btn-sm">
        <Mail className="size-3.5" /> Email
      </a>
    </div>
  );
}
