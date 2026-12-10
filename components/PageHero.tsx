import { Container } from "@/components/Container";
import { Words } from "@/components/Words";

export function PageHero({
  muted,
  emphasis,
  children,
}: {
  muted: string;
  emphasis: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="pt-16 pb-10 md:pt-24 md:pb-14">
      <Container>
        <div className="mx-auto max-w-[860px] text-left md:text-center">
          <Words
            as="h1"
            load
            delay={150}
            className="headline display-xl"
            parts={[
              { text: muted, className: "text-muted" },
              { text: emphasis, className: "text-white" },
            ]}
          />
          {children ? (
            <div className="rise mt-8 max-w-2xl md:mx-auto" style={{ animationDelay: "550ms" }}>{children}</div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
