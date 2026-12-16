import Link from "next/link";

interface SiteFooterProps {
  brandHref?: string;
}

export function SiteFooter({ brandHref = "#top" }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-directory">
          <div className="footer-brand">
            {brandHref.startsWith("#") ? (
              <a className="footer-title" href={brandHref}>
                SKYVEX &rsquo;26
              </a>
            ) : (
              <Link className="footer-title" href={brandHref}>
                SKYVEX &rsquo;26
              </Link>
            )}
            <p>National Startup Hackathon</p>
            <div
              className="footer-logos"
              aria-label="Hosted by TIT Group and Student Council"
            >
              <img
                src="/assets/tit-group-logo.webp"
                alt="TIT Group"
                loading="lazy"
                decoding="async"
              />
              <img
                src="/assets/student-council-logo.webp"
                alt="TIT Student Council"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <div className="footer-host">
            <h2>Hosted by</h2>
            <p>Technocrats Institute of Technology, Bhopal</p>
            <p>Organised by Student Council, TIT Bhopal</p>
          </div>

          <div className="footer-contact">
            <h2>Contact</h2>
            <a
              className="footer-email"
              href="mailto:Studentcouncil@technocratsgroup.edu.in"
            >
              Studentcouncil@technocratsgroup.edu.in
            </a>
            <p>Phone / WhatsApp: To be announced</p>
          </div>

          <div className="footer-social">
            <h2>Follow us</h2>
            <div className="social-links">
              <a
                href="https://www.instagram.com/studentcounciltit?stkn=MW1sdjNsMjVzYmJsOA=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                data-magnetic="true"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5"></rect>
                  <circle cx="12" cy="12" r="4"></circle>
                  <circle className="social-dot" cx="18" cy="6" r="1"></circle>
                </svg>
              </a>
              <a
                href="https://www.facebook.com/p/Student-Council-TIT-61573110713333/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                data-magnetic="true"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    className="social-fill"
                    d="M14 21v-8h3l.5-3H14V8c0-.9.3-1.5 1.6-1.5h2V3.8c-.4-.1-1.5-.2-2.8-.2-2.8 0-4.7 1.7-4.7 4.8V10H7v3h3v8z"
                  ></path>
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/student-council-tit/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                data-magnetic="true"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    className="social-fill"
                    d="M5 8.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM3.5 10h3v10h-3zM9 10h2.9v1.4h.1c.4-.8 1.4-1.7 3-1.7 3.2 0 3.8 2.1 3.8 4.8V20h-3v-4.9c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V20H9z"
                  ></path>
                </svg>
              </a>
              <a
                href="https://youtube.com/@studentcounciltit?si=0xxqGhoqAbCDVQRY"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                data-magnetic="true"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 7.2a2.5 2.5 0 0 0-1.8-1.8C17.6 5 12 5 12 5s-5.6 0-7.2.4A2.5 2.5 0 0 0 3 7.2 26 26 0 0 0 2.6 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C6.4 19 12 19 12 19s5.6 0 7.2-.4a2.5 2.5 0 0 0 1.8-1.8 26 26 0 0 0 .4-4.8 26 26 0 0 0-.4-4.8Z"></path>
                  <path
                    className="social-play"
                    d="m10 15.5 5-3.5-5-3.5z"
                  ></path>
                </svg>
              </a>
            </div>
            <nav className="footer-quick-links" aria-label="Mission handbook links">
              <Link className="core-team-link" href="/core-team" data-magnetic="true">
                Core team <span aria-hidden="true">&#8599;</span>
              </Link>
              <Link className="core-team-link" href="/guidelines" data-magnetic="true">
                Rules &amp; Eligibility <span aria-hidden="true">&#8599;</span>
              </Link>
              <Link className="core-team-link" href="/faq" data-magnetic="true">
                FAQ <span aria-hidden="true">&#8599;</span>
              </Link>
              <Link className="core-team-link" href="/judges-and-mentors" data-magnetic="true">
                Judges &amp; Mentors <span aria-hidden="true">&#8599;</span>
              </Link>
              <Link className="core-team-link" href="/partners" data-magnetic="true">
                Partners <span aria-hidden="true">&#8599;</span>
              </Link>
            </nav>
          </div>
        </div>

        <div className="footer-bottom-divider" aria-hidden="true" />
        <p className="footer-bottom-caption">
          SKYVEX &rsquo;26 / NATIONAL STUDENT STARTUP HACKATHON
        </p>
      </div>
    </footer>
  );
}
