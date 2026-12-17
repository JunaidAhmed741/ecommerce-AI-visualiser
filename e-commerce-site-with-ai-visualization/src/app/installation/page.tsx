import type { Metadata } from "next";
import { getProducts } from "@/lib/data";
import { BookingClient } from "@/components/BookingClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Home Installation Service | Cuan Home" };

const STEPS = [
  ["Choose your products", "Select the items you'd like installed — from pendant lights to mirrors and furniture assembly."],
  ["Pick a date", "See live availability and book a morning or afternoon appointment, Monday to Saturday."],
  ["We arrive & install", "Our uniformed, insured installers arrive on time with all tools and fixings."],
  ["Enjoy — we tidy up", "We test, level, finish and remove all packaging before we leave."],
];

const FAQ = [
  ["Which areas do you cover?", "We install nationwide across all 26 counties of the Republic of Ireland. Dublin, Cork, Galway, Limerick and Waterford have the widest availability."],
  ["Do your installers handle electrical work?", "Yes. All hardwired lighting is fitted by a qualified, RECI-registered electrician. We'll issue the appropriate certification where required."],
  ["How long does an installation take?", "Most single items take 30–60 minutes. Larger chandeliers or multi-item jobs may require a full day, which the calendar will reserve automatically."],
  ["Can I buy installation for products I've already received?", "Absolutely — add them below as long as they were purchased from Cuan Home. We'll check your order before the visit."],
  ["How do I pay for installation?", "Add installation at checkout and pay online with your order. Standalone bookings are paid by card on the day once the work is complete."],
  ["What if I need to reschedule?", "Free changes up to 48 hours before your appointment — just call or email us with your booking reference."],
];

export default async function InstallationPage() {
  const all = await getProducts();
  const installable = all.filter((p) => p.installable);
  return (
    <>
      <section className="relative h-[52vh] min-h-[380px] overflow-hidden bg-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/installation.jpg" alt="Installer hanging a pendant light" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/45" />
        <div className="container-x relative flex h-full flex-col justify-center text-white">
          <div className="eyebrow text-white/80">Professional installation</div>
          <h1 className="mt-4 max-w-2xl font-serif text-6xl font-light leading-[1] sm:text-7xl">Beautifully installed, perfectly finished.</h1>
          <div className="mt-8 flex gap-4"><a href="#book" className="btn btn-light">Book an appointment</a></div>
        </div>
      </section>

      <section className="container-x mt-20">
        <div className="grid gap-8 md:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <div key={t} className="border-t border-ink pt-5">
              <div className="font-serif text-5xl font-light text-brass">0{i + 1}</div>
              <h3 className="mt-3 font-serif text-2xl">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="book" className="container-x mt-28 scroll-mt-32">
        <div className="mb-10 text-center">
          <div className="eyebrow text-brass">Book online</div>
          <h2 className="mt-3 font-serif text-5xl font-light">Schedule your installation</h2>
        </div>
        <BookingClient products={installable} />
      </section>

      <section id="faq" className="container-x mt-28 scroll-mt-32">
        <h2 className="mb-8 text-center font-serif text-5xl font-light">Frequently asked questions</h2>
        <div className="mx-auto max-w-3xl divide-y divide-line border-y border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-serif text-2xl">{q}<span className="text-2xl transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
