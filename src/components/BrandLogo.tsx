import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  showMark?: boolean;
}

export function BrandLogo({ href = "/", showMark = false }: BrandLogoProps) {
  const titBadge = (
    <span className="brand-tit-badge" aria-hidden="true">
      <img
        src="/assets/tit-group-logo.webp"
        alt=""
        width={68}
        height={24}
        decoding="async"
      />
    </span>
  );

  const content = showMark ? (
    <>
      {titBadge}
      <span className="brand-wordmark">
        <strong>SKYVEX &rsquo;26</strong>
        <small>National Hackathon</small>
      </span>
    </>
  ) : (
    <>
      {titBadge}
      <span className="brand-wordmark">
        <strong>SKYVEX &rsquo;26</strong>
        <small>National Hackathon</small>
      </span>
    </>
  );

  const className = showMark ? "brand brand-subpage" : "brand";

  if (href.startsWith("#")) {
    return (
      <a className={className} href={href} aria-label="SKYVEX '26 — Technocrats Institute of Technology">
        {content}
      </a>
    );
  }

  return (
    <Link className={className} href={href} aria-label="SKYVEX '26 — Technocrats Institute of Technology">
      {content}
    </Link>
  );
}
