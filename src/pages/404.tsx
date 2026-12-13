import SectionLayout from "@/components/layout/sectionLayout";
import SEO from "@/components/seo";
import Button from "@/components/ui/button";
import { ROUTES } from "@/config/appConfig";

const Custom404 = () => {
  return (
    <>
      <SEO title="Page Not Found" noIndex />
      <SectionLayout className="flex h-full min-h-[calc(100vh-160px)] w-full flex-col items-center justify-center gap-8">
        <div className="flex items-center">
          <span className="border-brand/50 text-accent mr-4 block border-r p-4 text-6xl">
            404
          </span>
          <h1 className="text-4xl">Page Not Found</h1>
        </div>
        <Button as="Link" href={ROUTES.HOME} variant="bordered-accent">
          Back to home
        </Button>
      </SectionLayout>
    </>
  );
};

export default Custom404;
