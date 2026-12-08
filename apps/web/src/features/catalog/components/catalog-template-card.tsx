import type {
  TemplateCatalogItem,
  TemplateCatalogSummary,
} from "@letterly/contracts/catalog";
import Image from "next/image";
import { TemplatePreviewDialog } from "../preview/template-preview-dialog";
import { TemplateFirstSectionThumbnail } from "../../../components/template-first-section-thumbnail";
import { getCategoryThumbnail } from "../../../lib/category-thumbnails";
import { createTemplateStartPath } from "../../../lib/return-path";
import { getTemplateIntro } from "../catalog-copy";
import { FavoriteToggleButton } from "../../favorites/components/favorite-toggle-button";
import { CreateDraftButton } from "./create-draft-button";
import styles from "./catalog-template-card.module.css";

type CatalogTemplateCardProps = {
  categoryName: string;
  template: TemplateCatalogItem | TemplateCatalogSummary;
  favoriteControl?: React.ReactNode;
  footerMeta?: React.ReactNode;
};

function currentVersion(
  template: TemplateCatalogItem | TemplateCatalogSummary,
) {
  return "currentVersion" in template
    ? template.currentVersion
    : template.versions.at(-1);
}

export function CatalogTemplateCard({
  categoryName,
  template,
  favoriteControl,
  footerMeta,
}: CatalogTemplateCardProps): React.JSX.Element {
  const version = currentVersion(template);
  const capabilities = version?.capabilities ?? [];
  const startHref = version
    ? createTemplateStartPath(version.id)
    : "/templates";
  const categoryThumbnail = getCategoryThumbnail(template.categoryKey);

  return (
    <article
      className={styles.card}
      id={version ? "template-" + version.id : undefined}
    >
      <div className={styles.artwork}>
        {categoryThumbnail ? (
          <Image
            alt=""
            className={styles.categoryImage}
            data-category-thumbnail={template.categoryKey}
            sizes="(min-width: 65.5rem) 23rem, (min-width: 64rem) 44rem, (min-width: 48rem) 23rem, calc((100vw - 2.5rem) / 2)"
            src={categoryThumbnail}
          />
        ) : (
          <TemplateFirstSectionThumbnail
            templateKey={template.key}
            categoryKey={template.categoryKey}
            version={version?.version}
          />
        )}
        <span className={styles.category}>{categoryName}</span>
      </div>

      <div className={styles.content}>
        <div className={styles.copy}>
          <div className={styles.titleRow}>
            <h3>{template.name}</h3>
            {favoriteControl ?? (
              <FavoriteToggleButton
                targetType="template"
                targetId={template.id}
                itemLabel={template.name}
                variant="inline"
              />
            )}
          </div>
          <p>{getTemplateIntro(template.key, template.description)}</p>
          {footerMeta ? <div className={styles.meta}>{footerMeta}</div> : null}
          <div className={styles.actions}>
            <TemplatePreviewDialog
              capabilities={capabilities}
              description={
                template.description ?? "A personal way to say what matters."
              }
              categoryKey={template.categoryKey}
              version={version?.version}
              templateKey={template.key}
              templateName={template.name}
              startHref={startHref}
              templateVersionId={version?.id}
            />
            {version ? (
              <CreateDraftButton
                className={styles.createDraftButton}
                label="Create draft"
                templateVersionId={version.id}
                templateName={template.name}
              />
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
