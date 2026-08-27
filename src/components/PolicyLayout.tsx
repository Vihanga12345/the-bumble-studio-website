import { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export type PolicySection = {
  heading: string;
  // Each block is either a paragraph (string) or a bullet list (string[])
  body: Array<string | string[]>;
};

type PolicyLayoutProps = {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  sections: PolicySection[];
};

const renderText = (text: string) => {
  // Render **bold** segments
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} style={{ color: "var(--bs-cream)", fontWeight: 500 }}>
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );
};

const PolicyLayout = ({ eyebrow, title, intro, sections }: PolicyLayoutProps) => (
  <div style={{ minHeight: "100vh", background: "var(--bs-deep)" }}>
    <Navbar />
    <div style={{ paddingTop: "var(--bs-nav-h)" }}>
      {/* Page Hero */}
      <div className="bs-page-hero">
        <div className="bs-section-eyebrow">{eyebrow}</div>
        <h1 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: "clamp(48px,6vw,80px)", fontWeight: 300, color: "var(--bs-cream)", marginBottom: 16 }}>
          {title}
        </h1>
        <p style={{ fontSize: 14, color: "var(--bs-cream-dim)", fontWeight: 300, maxWidth: 560, margin: "0 auto", lineHeight: 1.85 }}>
          {intro}
        </p>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "48px 60px 96px" }} className="policy-layout">
        {sections.map((section) => (
          <section key={section.heading} style={{ marginBottom: 44 }}>
            <h2 style={{
              fontFamily: '"Cormorant Garamond",serif',
              fontSize: 28,
              fontWeight: 500,
              color: "var(--bs-cream)",
              marginBottom: 14,
              paddingBottom: 10,
              borderBottom: "1px solid var(--bs-border)",
            }}>
              {section.heading}
            </h2>
            {section.body.map((block, i) =>
              typeof block === "string" ? (
                <p key={i} style={{ fontSize: 14, color: "var(--bs-cream-dim)", fontWeight: 300, lineHeight: 1.9, marginBottom: 12 }}>
                  {renderText(block)}
                </p>
              ) : (
                <ul key={i} style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
                  {block.map((item) => (
                    <li key={item} style={{ display: "flex", gap: 10, fontSize: 14, color: "var(--bs-cream-dim)", fontWeight: 300, lineHeight: 1.8 }}>
                      <span style={{ color: "var(--bs-gold)", flexShrink: 0 }}>•</span>
                      <span>{renderText(item)}</span>
                    </li>
                  ))}
                </ul>
              )
            )}
          </section>
        ))}
      </div>
    </div>

    <Footer />

    <style>{`
      @media (max-width:768px) {
        .policy-layout { padding:32px 20px 64px !important; }
      }
    `}</style>
  </div>
);

export default PolicyLayout;
