import Button from "@/components/ui/button";
import { SUBJECT_DATA } from "@/config/constants/common";
import SectionLayout from "../layout/sectionLayout";
import cn from "@/lib/utils";
import { ROUTES } from "@/config/appConfig";
import { SectionProps } from "@/types/common";

export default function ContactSection({
  className,
  ...restProps
}: SectionProps) {
  return (
    <SectionLayout
      id="contact"
      className={cn("container mx-auto", className)}
      {...restProps}
    >
      <div className="border-primary/70 bg-primary/10 grid items-center gap-10 border px-7 py-12 backdrop-blur-xs sm:px-12 sm:py-16 md:grid-cols-2 md:gap-16 lg:px-16">
        {/* Content */}
        <div>
          <h2 className="text-4xl leading-[1.12] font-bold tracking-tight text-heading sm:text-5xl">
            Let&apos;s build something together.
          </h2>

          <p className="mt-6 max-w-lg text-lg leading-relaxed">
            Hiring for a frontend role or have a project in mind? Send a note
            and I will reply promptly.
          </p>
        </div>

        <div className="flex w-full flex-col gap-6">
          <Button
            as="Link"
            href={ROUTES.CONTACT}
            variant="solid-accent"
            size="lg"
            className="min-h-15 w-full font-semibold"
          >
            Get in touch
          </Button>

          <Button
            as="Link"
            href={`mailto:${SUBJECT_DATA.contact.email}`}
            variant="bordered-primary"
            size="lg"
            className="min-h-15 w-full font-semibold"
          >
            {SUBJECT_DATA.contact.email}
          </Button>
        </div>
      </div>
    </SectionLayout>
  );
}
