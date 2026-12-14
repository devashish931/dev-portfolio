import { ABOUT_DETAILS, PRINCIPLES } from "@/config/constants/about";
import { SUBJECT_DATA } from "@/config/constants/common";
import { EXPERIENCES } from "@/config/constants/experiences";
import { PROJECTS } from "@/config/constants/projects";
import { SKILLS } from "@/config/constants/skills";

export const portfolioContext = {
  personal: {
    fullName: SUBJECT_DATA.fullName,
    contact: SUBJECT_DATA.contact,
    education: SUBJECT_DATA.education,
    experience: SUBJECT_DATA.experience,
    location: SUBJECT_DATA.location,
    role: SUBJECT_DATA.role,
    social: SUBJECT_DATA.social,
  },
  about: ABOUT_DETAILS,
  experience: EXPERIENCES?.map(
    ({
      company,
      endDate,
      startDate,
      responsibilities,
      position,
      location,
    }) => ({
      company,
      endDate,
      startDate,
      responsibilities,
      position,
      location,
    }),
  ),
  projects: PROJECTS.map(
    ({ title, year, link, role, responsibilities, technologies }) => ({
      title,
      year,
      link,
      role,
      responsibilities,
      technologies,
    }),
  ),
  skills: SKILLS?.map(({ category, name }) => ({ category, name })),
};
