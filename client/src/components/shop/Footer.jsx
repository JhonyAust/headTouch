import { ExternalLink, Heart, Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaTiktok } from "react-icons/fa6";
import { Link } from "react-router-dom";

const socials = [
  { icon: FaFacebookF, name: "Facebook", color: "hover:bg-blue-600", link: "https://www.facebook.com/profile.php?id=61579209638211" },
  { icon: FaInstagram, name: "Instagram", color: "hover:bg-gradient-to-r hover:from-purple-600 hover:to-pink-600", link: "https://www.instagram.com/headtouchbd" },
  { icon: FaTiktok, name: "TikTok", color: "hover:bg-black", link: "https://www.tiktok.com/@headtouchbd" },
];
const resources = [
  { label: "About Us", path: "/about" },
  { label: "Contact Us", path: "/contact" },
  { label: "Terms & Conditions", path: "/terms" },
];
const contacts = [
  { icon: Mail, label: "headtouchbd@gmail.com", link: "mailto:headtouchbd@gmail.com" },
  { icon: Phone, label: "+880 1521203595", link: "tel:+8801521203595" },
  { icon: MapPin, label: "Dhaka, Bangladesh" },
];

const Heading = ({ color, children }) => (
  <h3 className="mb-4 flex items-center gap-2 text-xl font-bold">
    <span className={`h-6 w-1 rounded-full bg-gradient-to-b ${color}`} />
    <span className={`bg-gradient-to-r bg-clip-text text-transparent ${color}`}>{children}</span>
  </h3>
);

export default function Footer() {
  return (
    <footer className="relative mt-6 overflow-hidden border-t border-gray-200 bg-white px-0 pb-28 pt-8 sm:px-6 sm:pb-12">
      <div className="pointer-events-none absolute -bottom-10 left-1/4 h-48 w-48 rounded-full bg-purple-200/20 blur-3xl" />
      <div className="pointer-events-none absolute right-1/4 top-1/2 h-48 w-48 rounded-full bg-pink-200/20 blur-3xl" />
      <div className="container relative mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-2 sm:px-8 md:px-12 mb-8">
          <div>
            <Heading color="from-purple-600 to-pink-600">Connect With Us</Heading>
            <p className="text-sm text-gray-600 mb-4">Follow us on social media for updates, offers, and more.</p>
            <div className="flex gap-3">
              {socials.map(({ icon: Icon, name, link, color }) => (
                <a
                  key={name}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className={`flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-lg text-gray-600 transition-all duration-300 hover:scale-110 hover:text-white hover:shadow-lg ${color}`}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          <div>
            <Heading color="from-blue-600 to-cyan-600">Resources</Heading>
            <ul className="space-y-3 text-sm">
              {resources.map(({ label, path }) => (
                <li key={path} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-purple-400" /><Link to={path} className="text-gray-600 transition-all duration-300 hover:translate-x-1 hover:text-purple-600">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <Heading color="from-orange-600 to-red-600">Get In Touch</Heading>
            <ul className="space-y-3 text-sm text-gray-600">
              {contacts.map(({ icon: Icon, label, link }) => (
                <li key={label} className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-purple-500" />
                  {link ? <a href={link} className="hover:text-purple-600 transition-colors">{label}</a> : <span>{label}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-t border-purple-100 px-2 pt-8 text-sm text-gray-600 sm:px-8 md:px-12">
          <p>© {new Date().getFullYear()} <span className="font-semibold text-gray-800">HeadTouch</span>. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Developed with <Heart className="h-4 w-4 animate-pulse fill-red-500 text-red-500" /> by
            <a href="https://insynq.net" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-purple-600 hover:text-pink-600">
              InSynq <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
