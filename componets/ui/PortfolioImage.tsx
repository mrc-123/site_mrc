import FallbackImage from "./FallbackImage";

export default function PortfolioImage({ src, title, featured }: {
  src?: string | null;
  title: string;
  featured: boolean;
}) {
  return <FallbackImage src={src} alt={title} fill sizes={featured ? "(max-width: 700px) 90vw, 80vw" : "(max-width: 700px) 90vw, 45vw"} className="portfolio-photo" />;
}
