import { ArrowRight, Award, CheckCircle, Heart, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "@/components/common/Reveal";
import PageHero from "@/components/shop/PageHero";

const highlights = ["Premium Quality", "Unique Designs", "Made in Bangladesh"];
const values = ["Premium Quality Materials", "Unique Modern Designs", "Fast Delivery Across Bangladesh", "100% Customer Satisfaction"];
const features = [
  { icon: Award, title: "Premium Craftsmanship", text: "Durable, stylish, and built for ultimate comfort with attention to every detail." },
  { icon: TrendingUp, title: "Trend-Driven Designs", text: "From classic essentials to eye-catching statements that turn heads." },
  { icon: Heart, title: "Bangladeshi Pride", text: "Homegrown creativity, crafted with love, made for the world." },
  { icon: Users, title: "Customer-Centered", text: "Your style, your satisfaction, our ultimate priority always." },
];

const ShopLink = ({ children }) => (
  <Link to="/products" className="btn-shine inline-flex items-center gap-2 rounded-full px-8 py-4 text-lg font-bold">
    <ShoppingBag className="h-5 w-5" /> {children} <ArrowRight className="h-5 w-5" />
  </Link>
);
const Eyebrow = ({ children }) => <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-ht_primary">{children}</p>;

const Statement = ({ eyebrow, title, children }) => (
  <section className="surface-navy px-6 py-20 text-center md:py-28">
    <Reveal className="mx-auto max-w-3xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mb-6 text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
      <p className="text-lg leading-relaxed text-white/85 md:text-xl">{children}</p>
    </Reveal>
  </section>
);

export default function AboutUs() {
  return (
    <div className="mt-16 min-h-screen bg-slate-50 sm:mt-0">
      <PageHero large eyebrow="Premium Cap Brand" title={<>Make Every Look <br /><span className="text-ht_primary">Legendary</span></>} text="Caps that speak louder than words">
        <ul className="mb-9 mt-8 flex flex-wrap justify-center gap-3 text-sm md:text-base">
          {highlights.map((text) => <li key={text} className="rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/20">{text}</li>)}
        </ul>
        <ShopLink>Shop Now</ShopLink>
      </PageHero>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <Reveal className="mb-12 text-center">
          <Eyebrow>Our Story</Eyebrow>
          <h2 className="text-4xl font-bold text-ink md:text-5xl">About HeadTouch</h2>
        </Reveal>
        <Reveal className="card-soft rounded-[2rem] p-7 md:p-14">
          <p className="mx-auto max-w-4xl text-center text-lg leading-relaxed text-gray-700 md:text-xl">
            Welcome to <strong className="text-ink">HeadTouch</strong>, a proud Bangladeshi-owned cap brand redefining the way you wear style.
            We believe a cap is more than just an accessory. It is a statement, an attitude, and a way to make every look legendary.
          </p>
          <ul className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
            {values.map((text) => (
              <li key={text} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 font-medium text-gray-700"><CheckCircle className="h-5 w-5 shrink-0 text-ht_primary" /> {text}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      <Statement eyebrow="Our Commitment" title="Our Promise to You">
            At HeadTouch, we create caps that speak louder than words. Every design is crafted with a blend of premium quality, modern trends,
            and bold individuality, so you don&rsquo;t just wear a cap, you wear your personality.
      </Statement>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <Reveal className="mb-12 text-center">
          <Eyebrow>Why Choose Us</Eyebrow>
          <h2 className="mb-4 text-4xl font-bold text-ink md:text-5xl">Why HeadTouch?</h2>
          <p className="mx-auto max-w-2xl text-gray-600">We deliver confidence, style, and quality in every piece.</p>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }, index) => (
            <Reveal key={title} delay={index * 90}>
              <div className="card-soft card-lift h-full rounded-3xl p-8">
                <div className="btn-navy mb-6 flex h-14 w-14 items-center justify-center rounded-2xl"><Icon className="h-7 w-7" /></div>
                <h3 className="mb-3 text-xl font-bold text-ink">{title}</h3>
                <p className="leading-relaxed text-gray-600">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Statement eyebrow="Future Goals" title="Our Vision">
            HeadTouch is a movement of cap lovers. Our vision is to put Bangladesh on the global fashion map with a brand that inspires
            confidence, creativity, and individuality in everyone who wears it.
      </Statement>

      <section className="bg-white px-6 py-20 text-center">
        <Reveal from="zoom" className="card-soft mx-auto max-w-4xl rounded-[2rem] px-6 py-12 md:p-16">
          <h2 className="mb-4 text-3xl font-bold text-ink md:text-5xl">Ready to Level Up Your Style?</h2>
          <p className="mb-8 text-lg text-gray-600 md:text-xl">Shop our exclusive collection today.</p>
          <ShopLink>Explore Collection</ShopLink>
        </Reveal>
      </section>
    </div>
  );
}
