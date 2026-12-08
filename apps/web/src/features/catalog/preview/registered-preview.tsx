"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import {
  webTemplateRegistrations,
  type WebTemplateId,
  type WebTemplateIdentity,
} from "../../../templates/registration";
import {
  createWebTemplateImplementationRegistry,
  type WebTemplateImplementation,
} from "../../../templates/implementation-registry";

const previews = {
  "confession.secret-letter": {
    registryKey: "confession.secret-letter",
    version: 1,
    implementation: dynamic(() =>
      import("./secret-letter-preview").then(
        (module) => module.SecretLetterCatalogPreview,
      ),
    ),
  },
  "confession.choose-your-heart": {
    registryKey: "confession.choose-your-heart",
    version: 1,
    implementation: dynamic(() =>
      import("../../../templates/choose-your-heart/preview").then(
        (module) => module.ChooseYourHeartPreview,
      ),
    ),
  },
  "birthday.birthday-wish": {
    registryKey: "birthday.birthday-wish",
    version: 1,
    implementation: dynamic(() =>
      import("../../../templates/birthday-wish/preview").then(
        (module) => module.BirthdayWishPreview,
      ),
    ),
  },
  "anniversary.anniversary-keepsake": {
    registryKey: "anniversary.anniversary-keepsake",
    version: 1,
    implementation: dynamic(() =>
      import("../../../templates/anniversary-keepsake/preview").then(
        (module) => module.AnniversaryKeepsakePreview,
      ),
    ),
  },
  "monthsary.month-by-month": {
    registryKey: "monthsary.month-by-month",
    version: 1,
    implementation: dynamic(() =>
      import("../../../templates/month-by-month/preview").then(
        (module) => module.MonthByMonthPreview,
      ),
    ),
  },
  "thank-you.pressed-note": {
    registryKey: "thank-you.pressed-note",
    version: 1,
    implementation: dynamic(() =>
      import("../../../templates/pressed-note/preview").then(
        (module) => module.PressedNotePreview,
      ),
    ),
  },
  "appreciation.golden-tribute": {
    registryKey: "appreciation.golden-tribute",
    version: 1,
    implementation: dynamic(() =>
      import("../../../templates/golden-tribute/preview").then(
        (module) => module.GoldenTributePreview,
      ),
    ),
  },
} satisfies Record<WebTemplateId, WebTemplateImplementation<ComponentType>>;
const resolvePreview = createWebTemplateImplementationRegistry(
  webTemplateRegistrations,
  previews,
);

export function RegisteredTemplatePreview({
  identity,
}: {
  identity: WebTemplateIdentity;
}): React.JSX.Element {
  const resolved = resolvePreview(identity);
  if (!resolved) throw new Error("Template preview implementation unavailable");
  const Preview = resolved.implementation;
  return <Preview />;
}
