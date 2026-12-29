// iOS entry point: SwiftUI modifiers or UIKit assignments, plus enum-based variant props.
import type { DiscoveredComponent, SourceFile } from '../../../shared/types';
import type { ExtractResult } from './props';
import { createSwiftSource } from './swiftSource';
import { swiftUiDrafts } from './swiftui';
import { swiftVariantProps } from './swiftVariants';
import type { TokenLookup } from './tokenLookup';
import { uiKitDrafts } from './uikit';

export function extractSwiftSpec(component: DiscoveredComponent, file: SourceFile, lookup: TokenLookup): ExtractResult {
  const src = createSwiftSource(file.content, component.name);
  const drafts = component.stack === 'uikit' ? uiKitDrafts(src, lookup) : swiftUiDrafts(src, lookup);
  return { variantProps: swiftVariantProps(src), drafts };
}
