import { Button } from "@/components/Button";
import { Container } from "@/components/Container";
import { HeroSpotlight } from "@/components/HeroSpotlight";
import { LightCard } from "@/components/LightCard";
import { PortraitImage } from "@/components/PortraitImage";
import { ProjectList } from "@/components/ProjectList";
import { RolesList } from "@/components/RolesList";
import { TagList } from "@/components/TagList";
import { Words } from "@/components/Words";
import { capabilities, cases, industries, skills } from "@/lib/data";
import { site } from "@/lib/site";

export default function HomePage() {
  const featured = cases[1];

  return (
    <>
      <section className="hero-shell relative isolate overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(52% 46% at 32% 30%, rgba(4, 32, 36, 0.9) 0%, rgba(13, 13, 13, 0) 62%), radial-gradient(46% 50% at 50% 29.6%, #021c21 0%, #0d0d0d 100%)",
          }}
        />
        <div aria-hidden className="hero-grid" />
        <HeroSpotlight />
        <Container className="relative">
          <div className="grid items-end gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
            <div className="flex flex-col items-start pt-16 text-left md:pt-24 lg:self-center lg:py-28">
              <p className="hero-eyebrow rise">
                <span className="status-dot" />
                {site.role} · {site.location}
              </p>
              <Words
                as="h1"
                load
                delay={120}
                className="headline display-xl mt-6 max-w-[720px]"
                parts={[
                  { text: `I’m ${site.firstName},`, className: "text-[#b3b3b3]" },
                  { text: "designing products people trust to use.", className: "text-white" },
                ]}
              />
              <div
                className="rise mt-6 max-w-xl font-ui text-[16px] font-medium leading-[1.6] tracking-[-0.1px] text-[#86868b] md:text-[17px]"
                style={{ animationDelay: "620ms" }}
              >
                <p>
                  I enable product teams to make{" "}
                  <span className="text-white">confident</span> decisions and{" "}
                  <span className="text-white">deliver outcomes</span> using
                  design as a strategic lever.
                </p>
              </div>
              <div
                className="rise mt-9 flex flex-wrap items-center gap-3"
                style={{ animationDelay: "760ms" }}
              >
                <Button href="/contact">Let’s Connect</Button>
                <Button href="/projects" variant="outline">
                  View Work
                </Button>
              </div>
              <div
                style={{ animationDelay: "900ms" }}
                className="hero-tags rise mt-12 flex flex-wrap items-center gap-x-3 gap-y-2 whitespace-nowrap font-ui text-[12px] font-medium tracking-[0.06em] text-faint sm:gap-x-4 sm:text-[13px]">
                <span>SUBSCRIPTION</span>
                <span className="hero-sep" />
                <span>AI PRODUCTS</span>
                <span className="hero-sep" />
                <span>WELLNESS</span>
              </div>
            </div>

            <PortraitImage variant="hero" priority />
          </div>
        </Container>
        <div aria-hidden className="hero-fade" />
      </section>

      <section id="projects" className="pt-16 pb-12 md:pt-24 md:pb-20">
        <Container>
          <div className="flex items-end justify-between gap-6">
            <Words parts={["Projects"]} className="headline display-lg text-white" />
            <p
              data-reveal="fade"
              className="pb-1 font-ui text-[13px] font-medium uppercase tracking-[0.08em] text-faint"
              style={{ "--delay": "200ms" } as React.CSSProperties}
            >
              Selected work
            </p>
          </div>
          <div className="mt-8 md:mt-10">
            <ProjectList />
          </div>
        </Container>
      </section>

      <section id="skills" className="py-16 md:py-28">
        <Container>
          <Words
            className="headline display-lg mx-auto max-w-3xl text-left md:text-center"
            parts={[
              { text: "Clear priorities.", className: "text-white" },
              { text: "Confident decisions.", className: "text-[#6e6e73]" },
            ]}
          />
          <div data-reveal="stagger" className="mt-14 grid gap-4 md:grid-cols-3">
            {capabilities.map((item) => (
              <LightCard key={item.title} title={item.title} body={item.body} />
            ))}
          </div>
          <ul
            data-reveal="stagger"
            data-pop
            style={{ "--step": "45ms", "--delay": "150ms" } as React.CSSProperties}
            className="mt-10 flex flex-wrap justify-start gap-2 md:justify-center"
          >
            {skills.map((skill) => (
              <li
                key={skill}
                className="skill-pill rounded-full border border-white/10 px-4 py-2 font-ui text-[13px] font-medium tracking-[-0.1px] text-muted"
              >
                {skill}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-16 md:py-28">
        <Container>
          <Words
            className="headline display-lg max-w-3xl"
            parts={[
              { text: "I’ve contributed as a", className: "text-[#86868b]" },
              { text: "product designer", className: "text-white" },
              { text: "across", className: "text-[#86868b]" },
              { text: "subscription, AI, and wellness:", className: "text-white" },
            ]}
          />
          <div className="mt-12">
            <RolesList />
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-28">
        <Container>
          <Words
            className="headline display-lg mx-auto max-w-3xl text-left text-white md:text-center"
            parts={["Complex products, made simple."]}
          />
          <div
            data-reveal="stagger"
            style={{ "--step": "70ms" } as React.CSSProperties}
            className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {industries.map((item) => (
              <LightCard key={item.title} title={item.title} body={item.body} />
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-28">
        <Container>
          <div className="mx-auto max-w-3xl">
            <Words
              className="headline display-lg text-white"
              parts={["I recently designed Pico AI, making an AI product feel clear in dark mode."]}
            />
            <p data-reveal="up" className="mt-4 font-ui text-[15px] font-medium text-[#86868b]">
              {featured.role}
            </p>
            <p
              data-reveal="up"
              style={{ "--delay": "120ms" } as React.CSSProperties}
              className="mt-6 font-ui text-[16px] font-medium leading-[1.6] tracking-[-0.1px] text-[#86868b]">
              {featured.summary}
            </p>
            <div data-reveal="up" style={{ "--delay": "220ms" } as React.CSSProperties} className="mt-6">
              <TagList tags={featured.tags} />
            </div>
            <div data-reveal="up" style={{ "--delay": "320ms" } as React.CSSProperties} className="mt-8">
              <Button href={`/work/${featured.slug}`} variant="solid">
                View Case Story
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
