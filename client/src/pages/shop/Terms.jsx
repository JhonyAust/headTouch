import { Shield, CheckCircle, AlertCircle, Scale, FileText, Lock, Package, CreditCard, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "@/components/common/Reveal";
import PageHero from "@/components/shop/PageHero";

export default function TermsAndConditions() {
  const sections = [
    {
      icon: <FileText className="w-6 h-6" />,
      title: "1. Acceptance of Terms",
      content: (
        <>
          <p className="mb-4">
            Welcome to <span className="font-semibold text-ink">HeadTouch</span>. By accessing and using our website or purchasing our premium caps, you agree to be bound by these Terms and Conditions, all applicable laws, and regulations of Bangladesh.
          </p>
          <p>
            If you do not agree with any part of these terms, please do not use our services or purchase our products.
          </p>
        </>
      ),
    },
    {
      icon: <Package className="w-6 h-6" />,
      title: "2. Products & Services",
      content: (
        <>
          <p className="mb-4">
            HeadTouch specializes in selling modern, premium, and attractive caps designed for style-conscious individuals in Bangladesh. All product descriptions, images, and specifications are provided for informational purposes.
          </p>
          <ul className="space-y-2 ml-6">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>We strive to ensure all product information is accurate, but we do not warrant that descriptions or other content is error-free.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>Product availability is subject to stock levels and may change without prior notice.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>Colors may vary slightly from images due to screen display settings.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      icon: <CreditCard className="w-6 h-6" />,
      title: "3. Orders & Payment",
      content: (
        <>
          <p className="mb-4 font-semibold text-gray-800">Order Placement:</p>
          <p className="mb-4">
            When you place an order on HeadTouch, you are making an offer to purchase our products. We reserve the right to accept or decline your order for any reason, including product availability, pricing errors, or fraudulent activity.
          </p>
          
          <p className="mb-4 font-semibold text-gray-800">Payment Methods:</p>
          <ul className="space-y-2 ml-6 mb-4">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>We accept Cash on Delivery (COD), bKash, Nagad, Rocket, and credit/debit cards.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>All prices are listed in Bangladeshi Taka (৳).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>Payment must be completed before order processing for online payment methods.</span>
            </li>
          </ul>

          <p className="mb-4 font-semibold text-gray-800">Pricing:</p>
          <p>
            Prices are subject to change without prior notice. The price applicable to your order is the price displayed at the time of purchase.
          </p>
        </>
      ),
    },
    {
      icon: <Package className="w-6 h-6" />,
      title: "4. Shipping & Delivery",
      content: (
        <>
          <p className="mb-4">
            We deliver our premium caps across Bangladesh. Delivery times and charges vary based on your location.
          </p>
          
          <ul className="space-y-2 ml-6 mb-4">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span><strong>Dhaka:</strong> 1-3 business days</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span><strong>Outside Dhaka:</strong> 3-7 business days</span>
            </li>
          </ul>

          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-800 mb-1">Important:</p>
                <p className="text-sm text-amber-700">
                  HeadTouch is not responsible for delays caused by incorrect shipping information, natural disasters, political unrest, or courier service disruptions.
                </p>
              </div>
            </div>
          </div>
        </>
      ),
    },
    {
      icon: <RefreshCw className="w-6 h-6" />,
      title: "5. Returns & Refunds",
      content: (
        <>
          <p className="mb-4 font-semibold text-gray-800">Return Policy:</p>
          <p className="mb-4">
            We want you to be completely satisfied with your purchase. If you&rsquo;re not happy with your cap, you may return it within <strong>7 days</strong> of delivery.
          </p>

          <p className="mb-4 font-semibold text-gray-800">Return Conditions:</p>
          <ul className="space-y-2 ml-6 mb-4">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>The cap must be unused, unwashed, and in original condition with all tags attached.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>Original packaging must be intact.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>Return shipping costs are the customer&rsquo;s responsibility unless the item is defective or wrong.</span>
            </li>
          </ul>

          <p className="mb-4 font-semibold text-gray-800">Refund Process:</p>
          <p className="mb-4">
            Once we receive and inspect your returned item, we will notify you of the approval or rejection of your refund. If approved, refunds will be processed within 7-14 business days to your original payment method.
          </p>

          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-800 mb-1">Non-Returnable Items:</p>
                <p className="text-sm text-red-700">
                  Sale items, promotional products, and customized caps cannot be returned or exchanged.
                </p>
              </div>
            </div>
          </div>
        </>
      ),
    },
    {
      icon: <Lock className="w-6 h-6" />,
      title: "6. Privacy & Data Protection",
      content: (
        <>
          <p className="mb-4">
            Your privacy is important to us. We collect and use your personal information in accordance with Bangladesh&rsquo;s data protection laws.
          </p>
          
          <ul className="space-y-2 ml-6">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>We collect name, phone number, email, and shipping address for order processing.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>Your information will never be sold or shared with third parties without consent.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-1 shrink-0" />
              <span>We use secure payment gateways to protect your financial information.</span>
            </li>
          </ul>
        </>
      ),
    },
    {
      icon: <Scale className="w-6 h-6" />,
      title: "7. Governing Law",
      content: (
        <>
          <p className="mb-4">
            These Terms and Conditions are governed by and construed in accordance with the laws of the <strong>People&rsquo;s Republic of Bangladesh</strong>.
          </p>
          <p>
            Any disputes arising from these terms or your use of HeadTouch shall be subject to the exclusive jurisdiction of the courts of Dhaka, Bangladesh.
          </p>
        </>
      ),
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "8. Limitation of Liability",
      content: (
        <>
          <p className="mb-4">
            HeadTouch shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of our website or products.
          </p>
          <p>
            Our total liability for any claim arising from your purchase shall not exceed the amount paid for the product in question.
          </p>
        </>
      ),
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: "9. Changes to Terms",
      content: (
        <>
          <p className="mb-4">
            HeadTouch reserves the right to modify these Terms and Conditions at any time. Changes will be effective immediately upon posting on our website.
          </p>
          <p>
            Your continued use of our services after changes are posted constitutes acceptance of the modified terms.
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="min-h-screen mt-16 bg-slate-50 pb-16 sm:mt-0">
      <PageHero eyebrow="Legal Document" title="Terms & Conditions" text="Please read these terms carefully before using HeadTouch’s services or purchasing our premium caps.">
        <p className="mt-5 text-sm text-white/60">Last Updated: January 2025 &middot; Bangladesh Law</p>
      </PageHero>
      <div className="container mx-auto max-w-5xl px-4 pt-10">
        {/* Content Sections */}
        <div className="space-y-8">
          {sections.map((section, index) => (
            <Reveal key={index} className="card-soft overflow-hidden rounded-3xl">
              {/* Section Header */}
              <div className="flex items-center gap-4 px-5 pt-6 sm:px-8 sm:pt-8">
                <div className="w-12 h-12 flex shrink-0 items-center justify-center rounded-xl bg-orange-50 text-ht_primary">
                  {section.icon}
                </div>
                <h2 className="text-xl font-bold text-ink sm:text-2xl">
                  {section.title}
                </h2>
              </div>

              {/* Section Content */}
              <div className="p-5 text-gray-700 sm:p-8 leading-relaxed">
                {section.content}
              </div>
            </Reveal>
          ))}
        </div>

        {/* Contact Section */}
        <div className="surface-navy mt-12 rounded-[2rem] p-8 text-center shadow-lg md:p-12">
          <h3 className="text-2xl md:text-3xl font-bold mb-4">
            Have Questions?
          </h3>
          <p className="text-white/90 mb-6 max-w-2xl mx-auto">
            If you have any questions about these Terms and Conditions, please don&rsquo;t hesitate to contact us.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="btn-shine inline-flex items-center justify-center gap-2 rounded-full px-8 py-3 font-semibold"
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* Bottom Note */}
        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500">
            By using HeadTouch, you acknowledge that you have read, understood, and agreed to be bound by these Terms and Conditions.
          </p>
        </div>
      </div>
    </div>
  );
}