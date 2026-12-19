import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { FaFacebookF, FaInstagram, FaTiktok } from "react-icons/fa6";
import Reveal from "@/components/common/Reveal";
import PageHero from "@/components/shop/PageHero";

const EMAIL = "headtouchbd@gmail.com";
const PHONE = "01521203595";
const HOURS = "Monday - Saturday: 10:00 AM - 8:00 PM";

const methods = [
  { icon: Mail, title: "Email Us", detail: EMAIL, link: `mailto:${EMAIL}`, text: "Send us an email anytime" },
  { icon: Phone, title: "Call Us", detail: PHONE, link: `tel:${PHONE}`, text: "Mon-Sat, 10AM - 8PM" },
  { icon: MapPin, title: "Location", detail: "Dhaka, Bangladesh", text: "We deliver nationwide" },
];
const direct = [
  { icon: Mail, title: "Email Address", detail: EMAIL, link: `mailto:${EMAIL}`, note: "We typically respond within 24 hours" },
  { icon: Phone, title: "Phone Number", detail: PHONE, link: `tel:${PHONE}`, note: HOURS },
];
const socials = [
  { icon: FaFacebookF, name: "Facebook", link: "https://www.facebook.com/people/HEAD-TOUCH-BD/61579209638211/" },
  { icon: FaInstagram, name: "Instagram", link: "https://instagram.com/headtouchbd" },
  { icon: FaTiktok, name: "TikTok", link: "https://www.tiktok.com/@headtouchbd" },
];
const WHATSAPP = "https://wa.me/8801521203595?text=Hi%20HeadTouch%20BD!%20I%20have%20a%20question%20about%20your%20caps.";
const pill = "inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-bold transition-colors";
const tile = "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl btn-navy";

export default function ContactUs() {
  return (
    <div className="mt-16 min-h-screen bg-slate-50 sm:mt-0">
      <PageHero large eyebrow="Customer Support" title={<>Let&rsquo;s Connect</>} text="Questions about our caps? Write to us or give us a call.">
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a href={`mailto:${EMAIL}`} className={`${pill} btn-shine`}><Mail className="h-5 w-5" /> Email Us Now</a>
            <a href={`tel:${PHONE}`} className={`${pill} border border-white/40 text-white hover:bg-white/10`}><Phone className="h-5 w-5" /> Call Us</a>
          </div>
      </PageHero>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal className="mb-12 text-center sm:mb-16">
          <h2 className="mb-4 text-3xl font-bold text-ink sm:text-4xl md:text-5xl">Multiple Ways to Reach Us</h2>
          <p className="text-base text-muted-foreground sm:text-lg">Choose your preferred method of communication</p>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 md:grid-cols-3">
          {methods.map(({ icon: Icon, title, detail, link, text }, index) => (
            <Reveal key={title} delay={index * 90} className="card-soft rounded-3xl p-7 sm:p-9">
              <div className={`${tile} mb-6`}><Icon className="h-6 w-6" /></div>
              <h3 className="mb-2 text-xl font-bold sm:text-2xl">{title}</h3>
              <p className="mb-4 text-sm text-muted-foreground sm:text-base">{text}</p>
              {link ? <a href={link} className="break-words font-bold text-ht_primary hover:underline">{detail}</a> : <p className="font-bold text-ink">{detail}</p>}
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
        <Reveal className="card-soft overflow-hidden rounded-[2rem]">
          <header className="flex items-center gap-4 surface-navy px-6 py-8 sm:gap-6 sm:px-12 sm:py-12">
            <Send className="h-8 w-8 shrink-0" />
            <div>
              <h2 className="mb-1 text-2xl font-bold sm:text-3xl md:text-4xl">Send Us a Message</h2>
              <p className="text-sm text-white/90 sm:text-base">We are always happy to hear from you</p>
            </div>
          </header>
          <div className="space-y-6 p-6 sm:p-12">
            {direct.map(({ icon: Icon, title, detail, link, note }) => (
              <div key={title} className="flex flex-col items-start gap-4 rounded-2xl border border-gray-200 bg-slate-50 p-6 sm:flex-row sm:gap-6 sm:p-8">
                <div className={tile}><Icon className="h-6 w-6" /></div>
                <div className="min-w-0">
                  <h3 className="mb-2 text-lg font-bold sm:text-xl">{title}</h3>
                  <a href={link} className="break-words font-bold text-ht_primary hover:underline sm:text-lg">{detail}</a>
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground sm:text-base"><Clock className="h-4 w-4 shrink-0" /> {note}</p>
                </div>
              </div>
            ))}
            <div className="border-t-2 border-border pt-8">
              <h3 className="mb-6 text-xl font-bold sm:text-2xl">Follow Us on Social Media</h3>
              <div className="mb-6 flex flex-wrap gap-4">
                {socials.map(({ icon: Icon, name, link }) => (
                  <a key={name} href={link} target="_blank" rel="noopener noreferrer" aria-label={name} className={`${tile} text-xl transition-transform duration-300 hover:-translate-y-1`}><Icon /></a>
                ))}
              </div>
              <p className="text-sm text-muted-foreground sm:text-base">Stay updated with our latest collections and offers.</p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="surface-navy px-4 py-16 text-center sm:px-6 sm:py-24">
        <Reveal className="mx-auto max-w-3xl">
          <h2 className="mb-6 text-3xl font-bold sm:text-4xl md:text-5xl">Talk to Us on WhatsApp</h2>
          <p className="mb-8 text-base leading-relaxed text-white/90 sm:text-lg">Have a question or feedback, or just want to say hi? Send us a message.</p>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={`${pill} bg-white text-ink hover:bg-slate-100`}>
            <MessageCircle className="h-5 w-5" /> Start a Conversation <ArrowRight className="h-5 w-5" />
          </a>
        </Reveal>
      </section>
    </div>
  );
}
