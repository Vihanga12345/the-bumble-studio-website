import PolicyLayout, { PolicySection } from "@/components/PolicyLayout";

const sections: PolicySection[] = [
  {
    heading: "No Returns",
    body: [
      "We **do not accept returns** or exchanges for any products purchased through our website.",
      "Please ensure you review the product description, dimensions, colour, and specifications carefully before placing your order.",
    ],
  },
  {
    heading: "Damaged or Incorrect Items",
    body: [
      "If you receive a product that is damaged during delivery or you receive the wrong item, please contact us within **48 hours** of receiving your order.",
      "To help us resolve the issue quickly, please provide:",
      [
        "Your order number",
        "Photos of the product and packaging",
        "A brief description of the issue",
      ],
      "After reviewing your request, we may offer a replacement or refund where appropriate.",
    ],
  },
  {
    heading: "Non-Refundable Items",
    body: [
      "Refunds or replacements will not be provided for:",
      [
        "Change of mind",
        "Incorrect product selection by the customer",
        "Normal wear and tear",
        "Damage caused after delivery",
        "Personalized or custom-made products",
      ],
    ],
  },
  {
    heading: "Refund Processing",
    body: [
      "If a refund is approved due to a damaged or incorrect item, it will be processed to the original payment method. Processing times may vary depending on your payment provider.",
    ],
  },
  {
    heading: "Contact Us",
    body: [
      "If you have any questions regarding this Refund Policy, please contact us through our Contact page before placing your order.",
    ],
  },
];

const RefundPolicy = () => (
  <PolicyLayout
    eyebrow="Legal"
    title="Refund Policy"
    intro={
      <>
        Thank you for shopping at <strong style={{ color: "var(--bs-cream)", fontWeight: 500 }}>Bumble Studio</strong>.
        We take pride in the quality of our handcrafted leather products. Please read our refund policy carefully before making a purchase.
      </>
    }
    sections={sections}
  />
);

export default RefundPolicy;
