import { MjBody } from './body/MjBody.js';
import { MjButton } from './body/MjButton.js';
import { MjColumn } from './body/MjColumn.js';
import { MjDivider } from './body/MjDivider.js';
import { MjImage } from './body/MjImage.js';
import { MjRaw } from './body/MjRaw.js';
import { MjSection } from './body/MjSection.js';
import { MjSpacer } from './body/MjSpacer.js';
import { MjText } from './body/MjText.js';
import { MjWrapper } from './body/MjWrapper.js';
import type {
  BodyComponent as BodyComponentBase,
  HeadComponent as HeadComponentBase
} from './Component.js';
import { MjAttributes } from './head/MjAttributes.js';
import { MjBreakpoint, MjFont, MjPreview, MjStyle, MjTitle } from './head/MjHeadSimple.js';

type BodyComponentClass = new (
  init: ConstructorParameters<typeof BodyComponentBase>[0]
) => BodyComponentBase;
type HeadComponentClass = new (
  node: ConstructorParameters<typeof HeadComponentBase>[0],
  attrs: ConstructorParameters<typeof HeadComponentBase>[1],
  globalData: ConstructorParameters<typeof HeadComponentBase>[2]
) => HeadComponentBase;

export const bodyComponents: Record<string, BodyComponentClass> = {
  'mj-body': MjBody,
  'mj-section': MjSection,
  'mj-column': MjColumn,
  'mj-text': MjText,
  'mj-button': MjButton,
  'mj-image': MjImage,
  'mj-divider': MjDivider,
  'mj-spacer': MjSpacer,
  'mj-raw': MjRaw,
  'mj-wrapper': MjWrapper
};

export const headComponents: Record<string, HeadComponentClass> = {
  'mj-attributes': MjAttributes,
  'mj-style': MjStyle,
  'mj-title': MjTitle,
  'mj-preview': MjPreview,
  'mj-font': MjFont,
  'mj-breakpoint': MjBreakpoint
};

export {
  MjAttributes,
  MjBody,
  MjBreakpoint,
  MjButton,
  MjColumn,
  MjDivider,
  MjFont,
  MjImage,
  MjPreview,
  MjRaw,
  MjSection,
  MjSpacer,
  MjStyle,
  MjText,
  MjTitle,
  MjWrapper
};
