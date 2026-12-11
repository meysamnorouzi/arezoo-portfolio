import Link from "next/link";
import { projectListings, type ProjectListing } from "@/lib/data";
import { site } from "@/lib/site";

function Arrow() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="h-[14px] w-[14px] shrink-0 transition-transform duration-200 group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

/** Internal route or an external URL opened in a new tab. */
function SmartLink({
  href,
  className,
  children,
  label,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
  label?: string;
}) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className} aria-label={label}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={label}
    >
      {children}
    </a>
  );
}

const actionClass =
  "group inline-flex items-center gap-2 font-ui text-[17px] font-light tracking-[-0.1px] text-[#d9d9d9] transition-colors hover:text-white md:text-[20px]";

function ProjectRow({ item }: { item: ProjectListing }) {
  const detailHref = item.slug ? `/work/${item.slug}` : site.socials.instagram;
  // Without a case study, the title opens the live site when there is one.
  const titleHref = item.slug ? detailHref : (item.website ?? detailHref);

  return (
    <li className="project-row flex flex-col gap-4 py-5 md:flex-row md:items-start md:justify-between md:gap-10 md:py-4">
      <div className="min-w-0">
        <h3 className="project-title font-ui text-[20px] font-normal leading-[1.3] tracking-[-0.2px] text-white md:text-[22px]">
          <SmartLink
            href={titleHref}
            className="project-link"
          >
            {item.title}
          </SmartLink>
        </h3>
        <p className="mt-3 font-ui text-[14px] font-normal tracking-[0.01em] text-muted md:text-[15px]">
          {item.subtitle}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-x-8 gap-y-2 md:gap-x-12 md:pt-0.5">
        {item.website ? (
          <SmartLink
            href={item.website}
            className={actionClass}
            label={`${item.title} website`}
          >
            website
            <Arrow />
          </SmartLink>
        ) : null}
        <SmartLink
          href={detailHref}
          className={actionClass}
          label={`View ${item.title} detail`}
        >
          View detail
          <Arrow />
        </SmartLink>
      </div>
    </li>
  );
}

export function ProjectList() {
  return (
    <ul data-reveal="stagger" className="project-list">
      {projectListings.map((item) => (
        <ProjectRow key={item.title} item={item} />
      ))}
    </ul>
  );
}
