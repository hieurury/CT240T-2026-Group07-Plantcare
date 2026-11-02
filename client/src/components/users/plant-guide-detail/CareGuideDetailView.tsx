import leafIcon from "../../../assets/plant-guide/detail/leaf.svg";
import alertHeadIcon from "../../../assets/plant-guide/detail/alert-head.svg";
import listIcon from "../../../assets/plant-guide/detail/list.svg";
import calendarIcon from "../../../assets/plant-guide/detail/calendar.svg";
import calendarLargeIcon from "../../../assets/plant-guide/detail/calendar-large.svg";
import calendarWhiteIcon from "../../../assets/plant-guide/detail/calendar-white.svg";
import plusIcon from "../../../assets/plant-guide/detail/plus.svg";
import sunIcon from "../../../assets/plant-guide/detail/sun.svg";
import dropletIcon from "../../../assets/plant-guide/detail/droplet.svg";
import sproutIcon from "../../../assets/plant-guide/detail/sprout.svg";
import checkDarkIcon from "../../../assets/plant-guide/detail/check-dark.svg";
import sunSmallIcon from "../../../assets/plant-guide/detail/sun-small.svg";
import dropletSmallIcon from "../../../assets/plant-guide/detail/droplet-small.svg";
import thermoSmallIcon from "../../../assets/plant-guide/detail/thermo-small.svg";
import sproutSmallIcon from "../../../assets/plant-guide/detail/sprout-small.svg";
import { CARE_SCHEDULE_PATH, MY_GARDEN_PATH } from "../../../constants/plantGuide";
import type { CareGuideCard, GuideCardData } from "../../../types/plantGuide";
import type {
  CareFactIcon,
  CareGuideDetail,
  CareTopicIcon,
} from "../../../types/plantGuideDetail";
import DetailActionLink from "./DetailActionLink";
import DetailBreadcrumb from "./DetailBreadcrumb";
import DetailColumns from "./DetailColumns";
import DetailHero from "./DetailHero";
import DetailPill from "./DetailPill";
import InfoRowList from "./InfoRowList";
import MarkerList from "./MarkerList";
import QuickFact from "./QuickFact";
import RelatedGuides from "./RelatedGuides";
import SafetyNotice from "./SafetyNotice";
import SectionCard from "./SectionCard";
import SidebarCta from "./SidebarCta";
import StepList from "./StepList";

interface CareGuideDetailViewProps {
  item: CareGuideCard;
  detail: CareGuideDetail;
  related: GuideCardData[];
}

const FACT_ICONS: Record<CareFactIcon, string> = {
  sun: sunSmallIcon,
  droplet: dropletSmallIcon,
  thermo: thermoSmallIcon,
  sprout: sproutSmallIcon,
};

const TOPIC_ICONS: Record<CareTopicIcon, string> = {
  sun: sunIcon,
  droplet: dropletIcon,
  sprout: sproutIcon,
  leaf: leafIcon,
  check: checkDarkIcon,
};

export default function CareGuideDetailView({
  item,
  detail,
  related,
}: CareGuideDetailViewProps) {
  const hasTopics = detail.careTopics.length > 0;
  const hasIssues = detail.commonIssues.length > 0;
  const hasSchedule = detail.schedule.length > 0;
  // Mục chưa có nội dung biên soạn riêng: không hiển thị nội dung sinh chung
  const hasArticle = hasTopics || hasIssues || Boolean(detail.safetyNote);

  return (
    <>
      <DetailBreadcrumb sectionLabel="Cẩm nang chăm sóc" currentLabel={item.title} />

      <DetailHero
        imageUrl={item.imageUrl}
        imageAlt={item.imageAlt}
        title={item.title}
        subtitle={`${item.scientificName}  ·  ${item.metaNote}`}
        description={detail.description}
        pills={
          <>
            <DetailPill tone="care">Cẩm nang chăm sóc</DetailPill>
            <DetailPill>{item.tag.label}</DetailPill>
          </>
        }
        facts={
          <div className="flex w-full flex-wrap gap-3">
            {detail.careFacts.map((fact) => (
              <QuickFact
                key={fact.label}
                label={fact.label}
                value={fact.value}
                iconUrl={FACT_ICONS[fact.icon]}
                stretch
              />
            ))}
          </div>
        }
        actions={
          <DetailActionLink
            to={MY_GARDEN_PATH}
            label="Thêm vào vườn của tôi"
            iconUrl={plusIcon}
          />
        }
      />

      <DetailColumns
        main={
          <>
            {hasTopics && (
              <SectionCard iconUrl={leafIcon} title="Hướng dẫn chăm sóc">
                <StepList
                  numbered={false}
                  items={detail.careTopics.map((topic) => ({
                    title: topic.title,
                    description: topic.description,
                    iconUrl: TOPIC_ICONS[topic.icon],
                  }))}
                />
              </SectionCard>
            )}

            {hasIssues && (
              <SectionCard iconUrl={alertHeadIcon} title="Vấn đề thường gặp">
                <MarkerList items={detail.commonIssues} marker="warning" spacing="loose" />
              </SectionCard>
            )}

            {detail.safetyNote && (
              <SafetyNotice title="Lưu ý an toàn" message={detail.safetyNote} />
            )}

            {!hasArticle && (
              <SectionCard iconUrl={listIcon} title="Nội dung chi tiết">
                <p className="text-[14px] leading-[22px] text-[#1f4d3a]">
                  Hướng dẫn chăm sóc chi tiết (ánh sáng, tưới nước, đất, bón phân, vấn đề thường
                  gặp) cho mục này đang được biên soạn.
                </p>
              </SectionCard>
            )}
          </>
        }
        sidebar={
          <>
            {hasSchedule && (
              <SectionCard iconUrl={calendarIcon} title="Lịch chăm sóc gợi ý">
                <InfoRowList rows={detail.schedule} spacing="loose" />
              </SectionCard>
            )}

            <SectionCard iconUrl={listIcon} title="Thông tin nhanh">
              <InfoRowList rows={detail.infoRows} spacing="loose" />
            </SectionCard>

            <SidebarCta
              iconUrl={calendarLargeIcon}
              title="Tạo lịch chăm sóc tự động"
              description="Nhận nhắc tưới nước và bón phân đúng lịch cho cây này trong Vườn cây của tôi."
              action={
                <DetailActionLink
                  to={CARE_SCHEDULE_PATH}
                  label="Tạo lịch chăm sóc"
                  iconUrl={calendarWhiteIcon}
                  variant="green"
                />
              }
            />
          </>
        }
      />

      <RelatedGuides title="Cẩm nang liên quan" items={related} />
    </>
  );
}
