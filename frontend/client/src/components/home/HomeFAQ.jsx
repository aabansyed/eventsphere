import { GENERAL_FAQS } from "../../config/featuresData";
import FAQ from '../page/FAQ';

export default function HomeFAQ() {
  return (
    <FAQ
      groups={GENERAL_FAQS}
      tabsId="home-faq"
      eyebrow="FAQ"
      title="Questions, answered."
      intro="Quick answers for attendees, exhibitors and organizers."
    />
  );
}