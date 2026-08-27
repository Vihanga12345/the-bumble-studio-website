import PolicyLayout, { PolicySection } from "@/components/PolicyLayout";

const sections: PolicySection[] = [
  {
    heading: "Website Use",
    body: [
      [
        "You must provide accurate information when placing an order.",
        "You are responsible for keeping your account information secure.",
        "You must not use our website for unlawful purposes.",
      ],
    ],
  },
  {
    heading: "Products & Pricing",
    body: [
      [
        "We aim to provide accurate product descriptions and images.",
        "Slight variations in colour or appearance may occur due to screen settings and the handmade nature of some products.",
        "Prices may change without prior notice.",
      ],
    ],
  },
  {
    heading: "Orders & Payments",
    body: [
      [
        "All orders are subject to product availability.",
        "We reserve the right to cancel or refuse any order if necessary.",
        "Payments are processed securely through trusted payment providers.",
      ],
    ],
  },
  {
    heading: "Shipping",
    body: [
      [
        "Delivery times are estimates and may vary depending on your location.",
        "We are not responsible for delays caused by courier services or unforeseen circumstances.",
      ],
    ],
  },
  {
    heading: "Returns",
    body: ["Returns and refunds are handled according to our Refund Policy."],
  },
  {
    heading: "Intellectual Property",
    body: [
      "All images, logos, product designs, and content on this website belong to **Bumble Studio** and may not be copied or used without permission.",
    ],
  },
  {
    heading: "Limitation of Liability",
    body: [
      "Bumble Studio is not responsible for any indirect or consequential damages arising from the use of our website or products.",
    ],
  },
  {
    heading: "Changes to These Terms",
    body: [
      "We may update these Terms & Conditions at any time. Continued use of the website means you accept any updated terms.",
    ],
  },
  {
    heading: "Contact Us",
    body: [
      "If you have any questions regarding these Terms & Conditions, please contact us through our Contact page.",
    ],
  },
];

const TermsAndConditions = () => (
  <PolicyLayout
    eyebrow="Legal"
    title="Terms & Conditions"
    intro={
      <>
        Welcome to <strong style={{ color: "var(--bs-cream)", fontWeight: 500 }}>Bumble Studio</strong>.
        By using our website and placing an order, you agree to the following terms.
      </>
    }
    sections={sections}
  />
);

export default TermsAndConditions;
