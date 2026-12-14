import React from "react";
import PageLayout from "@/components/layout/pageLayout";
import Button from "@/components/ui/button";
import { FiArrowRight } from "react-icons/fi";
import { ROUTES } from "@/config/appConfig";
import { SUBJECT_DATA } from "@/config/constants/common";
import SEO from "@/components/seo";
import { ABOUT_DETAILS, PRINCIPLES } from "@/config/constants/about";

const PROFILE_DETAILS = [
  { label: "Role", value: SUBJECT_DATA.role },
  { label: "Experience", value: SUBJECT_DATA.experience },
  { label: "Education", value: SUBJECT_DATA.education },
  { label: "Location", value: SUBJECT_DATA.location },
];

export default function AboutPage() {
  return (
    <>
      <SEO title="About" path={ROUTES.ABOUT} />
      <PageLayout
        pretitle="About"
        title="Fast interfaces, clean code, calm delivery."
        backHref="/"
      >
        {/* Introduction */}
        <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-16">
          <div className="text-primary-text/80 max-w-2xl space-y-5 text-base leading-7">
            {ABOUT_DETAILS?.map((item, index) => (
              <p key={index}>{item}</p>
            ))}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button
                as="Link"
                href={ROUTES.CONTACT}
                variant="solid-accent"
                className="min-h-11 w-full justify-center px-6 font-semibold sm:w-fit"
                disableHoverStyles
              >
                Contact me
                <FiArrowRight className="ml-2 transition-transform duration-300 ease-in-out group-hover:translate-x-2" />
              </Button>

              <Button
                as="Link"
                href={ROUTES.EXPERIENCES}
                variant="bordered-primary"
                className="min-h-11 w-full justify-center px-6 font-semibold sm:w-fit"
              >
                See experience
              </Button>
            </div>
          </div>

          {/* Profile details instead of repeating homepage photo */}
          <aside className="border-brand/40 bg-primary/10 h-fit border backdrop-blur-xs">
            {PROFILE_DETAILS.map((detail) => (
              <div
                key={detail.label}
                className="border-brand/30 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 last:border-b-0 sm:px-5"
              >
                <span className="text-primary-text/90 text-sm">
                  {detail.label}
                </span>
                <span className="text-heading text-right text-sm font-semibold">
                  {detail.value}
                </span>
              </div>
            ))}
          </aside>
        </section>

        {/* Working principles */}
        <section className="mt-20">
          <div className="mb-8">
            <p className="text-accent mb-3 text-sm font-bold tracking-[0.12em] uppercase">
              How I work
            </p>

            <h2 className="text-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Principles I bring to a team
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <article
                key={principle.number}
                className="border-brand/40 bg-primary/10 border p-5 backdrop-blur-xs sm:p-6"
              >
                <span className="text-accent text-2xl font-bold">
                  {principle.number}
                </span>

                <h3 className="text-heading mt-4 text-lg font-semibold">
                  {principle.title}
                </h3>

                <p className="text-primary-text/75 mt-2 text-sm leading-6">
                  {principle.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      </PageLayout>
    </>
  );
}
