import { OPEN_TO_WORK } from "@/config/appConfig";
import { ABOUT_DETAILS } from "@/config/constants/about";
import { SUBJECT_DATA } from "@/config/constants/common";
import { EXPERIENCES } from "@/config/constants/experiences";
import { PROJECTS } from "@/config/constants/projects";
import { SKILLS } from "@/config/constants/skills";

export const portfolioContext = {
  personal: {
    fullName: SUBJECT_DATA.fullName,
    contact: SUBJECT_DATA.contact,
    education: SUBJECT_DATA.education,
    totalExperience: SUBJECT_DATA.experience,
    location: SUBJECT_DATA.location,
    role: SUBJECT_DATA.role,
    social: `${SUBJECT_DATA.social.linkedin} | ${SUBJECT_DATA.social.github}`,
    availability: "open to work",
  },
  about: ABOUT_DETAILS[0],
  experience: EXPERIENCES?.map(
    ({ company, endDate, startDate, responsibilities, position }) => ({
      meta: `${position} at ${company}`,
      period: `${startDate} - ${endDate}`,
      responsibilities,
    }),
  ),
  projects: PROJECTS.map(
    ({ title, year, link, role, responsibilities, technologies }) => ({
      meta: `${title} | ${year} | ${role}${!link?.startsWith("https://docs.google.com") ? ` | ${link}` : ""}`,
      responsibilities,
      technologies: technologies?.join(", "),
    }),
  ),
  skills: SKILLS?.map(({ name }) => name).join(", "),
};
