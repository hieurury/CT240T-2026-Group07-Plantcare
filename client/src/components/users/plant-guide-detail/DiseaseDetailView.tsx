import alertHeadIcon from "../../../assets/plant-guide/detail/alert-head.svg";
import leafIcon from "../../../assets/plant-guide/detail/leaf.svg";
import listIcon from "../../../assets/plant-guide/detail/list.svg";
import shieldIcon from "../../../assets/plant-guide/detail/shield.svg";
import sproutIcon from "../../../assets/plant-guide/detail/sprout.svg";
import sproutLargeIcon from "../../../assets/plant-guide/detail/sprout-large.svg";
import cameraIcon from "../../../assets/plant-guide/detail/camera.svg";
import { DIAGNOSIS_PATH } from "../../../constants/plantGuide";
import type { DiseaseGuideCard, GuideCardData } from "../../../types/plantGuide";
import type { DiseaseDetail } from "../../../types/plantGuideDetail";
import ChipGroup from "./ChipGroup";
import DetailActionLink from "./DetailActionLink";
import DetailBreadcrumb from "./DetailBreadcrumb";
import DetailColumns from "./DetailColumns";
import DetailHero from "./DetailHero";
import DetailPill from "./DetailPill";
import InfoRowList from "./InfoRowList";
import MarkerList from "./MarkerList";
import QuickFact from "./QuickFact";
import RelatedGuides from "./RelatedGuides";
import SectionCard from "./SectionCard";
import SeverityPill from "./SeverityPill";
import SidebarCta from "./SidebarCta";
import StepList from "./StepList";

interface DiseaseDetailViewProps {
  item: DiseaseGuideCard;
  detail: DiseaseDetail;
  related: GuideCardData[];
}

export default function DiseaseDetailView({ item, detail, related }: DiseaseDetailViewProps) {
  const hasSymptoms = detail.symptoms.length > 0;
  const hasCauses = detail.causes.length > 0;
  const hasTreatment = detail.treatmentSteps.length > 0;
  const hasPrevention = detail.prevention.length > 0;
  // Mục chưa có nội dung biên soạn riêng: không hiển thị nội dung sinh chung
  const hasArticle = hasSymptoms || hasCauses || hasTreatment || hasPrevention;

  return (
    <>
      <DetailBreadcrumb sectionLabel="Thư viện bệnh" currentLabel={item.title} />

      <DetailHero
        imageUrl={item.imageUrl}
        imageAlt={item.imageAlt}
        title={item.title}
        subtitle={[item.scientificName, item.metaNote].filter(Boolean).join("  ·  ")}
        description={detail.description}
        pills={
          <>
            <SeverityPill severity={item.severity} />
            <DetailPill>{item.tag.label}</DetailPill>
          </>
        }
        facts={
          detail.quickFacts.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {detail.quickFacts.map((fact) => (
                <QuickFact key={fact.label} label={fact.label} value={fact.value} />
              ))}
            </div>
          ) : null
        }
        actions={
          <DetailActionLink
            to={DIAGNOSIS_PATH}
            label="Chẩn đoán bệnh ngay"
            iconUrl={cameraIcon}
          />
        }
      />

      <DetailColumns
        main={
          <>
            {hasSymptoms && (
              <SectionCard iconUrl={alertHeadIcon} title="Dấu hiệu nhận biết">
                <MarkerList items={detail.symptoms} marker="alert" />
              </SectionCard>
            )}

            {hasCauses && (
              <SectionCard iconUrl={leafIcon} title="Nguyên nhân">
                <div className="flex flex-col gap-3">
                  {detail.causeIntro && (
                    <p className="text-[14px] leading-[22px] text-[#1f4d3a]">
                      {detail.causeIntro}
                    </p>
                  )}
                  <MarkerList items={detail.causes} marker="dot" />
                </div>
              </SectionCard>
            )}

            {hasTreatment && (
              <SectionCard iconUrl={listIcon} title="Phác đồ xử lý">
                <StepList items={detail.treatmentSteps} />
              </SectionCard>
            )}

            {hasPrevention && (
              <SectionCard iconUrl={shieldIcon} title="Cách phòng ngừa">
                <MarkerList items={detail.prevention} marker="check" />
              </SectionCard>
            )}

            {!hasArticle && (
              <SectionCard iconUrl={listIcon} title="Nội dung chi tiết">
                <p className="text-[14px] leading-[22px] text-[#1f4d3a]">
                  Hướng dẫn chi tiết (dấu hiệu, nguyên nhân, phác đồ, phòng ngừa) cho mục này
                  đang được biên soạn. Nếu nghi ngờ cây bị bệnh, bạn có thể chụp ảnh để
                  AI PlantCare chẩn đoán.
                </p>
              </SectionCard>
            )}
          </>
        }
        sidebar={
          <>
            {detail.infoRows.length > 0 && (
              <SectionCard iconUrl={listIcon} title="Thông tin nhanh">
                <InfoRowList rows={detail.infoRows} />
              </SectionCard>
            )}

            {detail.affectedPlants.length > 0 && (
              <SectionCard iconUrl={sproutIcon} title="Cây dễ bị ảnh hưởng">
                <ChipGroup chips={detail.affectedPlants} />
              </SectionCard>
            )}

            <SidebarCta
              iconUrl={sproutLargeIcon}
              title="Chưa chắc cây bị bệnh này?"
              description="Chụp ảnh lá bị bệnh, AI PlantCare sẽ phân tích và gợi ý phác đồ phù hợp."
              action={
                <DetailActionLink
                  to={DIAGNOSIS_PATH}
                  label="Chụp ảnh chẩn đoán"
                  iconUrl={cameraIcon}
                  variant="green"
                />
              }
            />
          </>
        }
      />

      <RelatedGuides title="Bệnh liên quan" items={related} />
    </>
  );
}
