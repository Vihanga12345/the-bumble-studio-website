import PolicyLayout, { PolicySection } from "@/components/PolicyLayout";

const sections: PolicySection[] = [
  {
    heading: "Information We Collect",
    body: [
      "When you place an order or contact us, we may collect:",
      [
        "Your name",
        "Email address",
        "Phone number",
        "Shipping and billing address",
        "Payment information (processed securely through our payment provider)",
        "Basic website usage information such as browser type and IP address",
      ],
    ],
  },
  {
    heading: "How We Use Your Information",
    body: [
      "We use your information to:",
      [
        "Process and deliver your orders",
        "Contact you regarding your purchases",
        "Provide customer support",
        "Improve our products and website",
        "Prevent fraudulent activities",
      ],
    ],
  },
  {
    heading: "Sharing Your Information",
    body: [
      "We do not sell or rent your personal information.",
      "Your information may only be shared with trusted payment providers, delivery partners, or when required by law.",
    ],
  },
  {
    heading: "Data Security",
    body: [
      "We take reasonable measures to protect your personal information. While no online system is completely secure, we work to keep your data safe.",
    ],
  },
  {
    heading: "Cookies",
    body: [
      "Our website may use cookies to improve your browsing experience. You can disable cookies through your browser settings if you prefer.",
    ],
  },
  {
    heading: "Changes to This Policy",
    body: [
      "We may update this Privacy Policy from time to time. Any updates will be posted on this page.",
    ],
  },
  {
    heading: "Contact Us",
    body: [
      "If you have any questions regarding this Privacy Policy, please contact us through our Contact page.",
    ],
  },
];

const PrivacyPolicy = () => (
  <PolicyLayout
    eyebrow="Legal"
    title="Privacy Policy"
    intro={
      <>
        At <strong style={{ color: "var(--bs-cream)", fontWeight: 500 }}>Bumble Studio</strong>, we value your privacy
        and are committed to protecting your personal information.
      </>
    }
    sections={sections}
  />
);

export default PrivacyPolicy;
