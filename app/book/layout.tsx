import { book, site } from "@/lib/site";

// Book structured data for search engines (kept here so scripts/from-static.mjs never overwrites it)
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Book",
  name: book.title,
  alternativeHeadline: book.subtitle,
  author: { "@type": "Person", name: site.name, url: site.url },
  publisher: { "@type": "Organization", name: book.publisher.name, url: book.publisher.url },
  image: new URL("/images/cover-front.jpg", site.url).toString(),
  url: new URL("/book", site.url).toString(),
  sameAs: [book.paperback, book.kindle],
  workExample: [
    { "@type": "Book", bookFormat: "https://schema.org/Paperback", isbn: book.isbn, url: book.paperback },
    { "@type": "Book", bookFormat: "https://schema.org/EBook", url: book.kindle },
  ],
};

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {children}
    </>
  );
}
