// The found components: the file picked in each folder, and the way to open one.
import { useCallback, useId, useState } from 'react';
import { cn } from '../lib/cn';
import { plural } from '../lib/diffFormat';
import { Button, Card, Disclosure, OptionPicker, Text } from '../components';
import { figmaName, fileBaseName } from '../workflow/selectors';
import type { MappingBuilderApi, MappingView, SourceView } from '../workflow/types';

const linkFor = (view: MappingView, source: SourceView) => view.links.find((l) => l.link.sourceId === source.id);
const foundIn = (view: MappingView, sources: readonly SourceView[]): number => sources.filter((s) => linkFor(view, s)?.component).length;

interface FilePickerProps {
  api: MappingBuilderApi;
  view: MappingView;
  source: SourceView;
}

/** The file of one component in one folder. */
function FilePicker({ api, view, source }: FilePickerProps) {
  const link = linkFor(view, source);
  const { id, name } = view.mapping;
  const options = useCallback(() => source.options.map((o) => ({ id: o.id, label: o.label, detail: o.detail })), [source.options]);
  const chosen = link?.component ? source.options.find((o) => o.component === link.component) : undefined;
  const file = link?.component?.file ?? link?.link.component.file;
  return (
    <OptionPicker
      label={`${source.label} file for ${name}`}
      placeholder="Choose file"
      dense
      value={link && file ? { id: chosen?.id ?? link.link.id, label: fileBaseName(file), mono: true, title: chosen?.detail ?? file } : undefined}
      invalid={link !== undefined && link.component === undefined}
      options={options}
      onPick={(componentId) => (link ? api.changeLink(id, link.link.id, componentId) : api.addLink(id, source.id, componentId))}
      onClear={link ? () => api.removeLink(id, link.link.id) : undefined}
      emptyText="No components were found in this folder."
    />
  );
}

export interface ComponentsListProps {
  api: MappingBuilderApi;
  views: readonly MappingView[];
  sources: readonly SourceView[];
  onOpen: (mappingId: string) => void;
}

/** Whether the Figma file has it, and under which name. */
function FigmaName({ view: { mapping: { figma } }, api }: { view: MappingView; api: MappingBuilderApi }) {
  const known = figma && api.figmaComponents.some((c) => c.key === figma.key);
  return <Text as="div" variant="caption" tone={known ? 'subtle' : 'warning'} truncate>{known ? `Figma: ${figmaName(figma)}` : 'Not in Figma'}</Text>;
}

/** Quiet at rest; the main action of the row that is pointed at or has the focus. */
const ROW_ACTION = 'group-hover:bg-brand group-hover:text-on-brand group-hover:border-transparent group-focus-within:bg-brand group-focus-within:text-on-brand group-focus-within:border-transparent enabled:hover:bg-brand-hover enabled:hover:border-transparent';

function Table({ api, views, sources, onOpen }: ComponentsListProps) {
  return (
    <Card className="shrink-0 overflow-x-auto">
      <table className="w-full table-fixed" style={{ minWidth: 160 + sources.length * 125 }}>
        <thead className="text-left text-subtle">
          <tr>
            <th scope="col" className="w-[150px] max-lg:w-[108px] pl-4 py-3 text-body font-medium">Component</th>
            {sources.map((s) => <th key={s.id} scope="col" className="pl-3 max-lg:pl-1.5 py-3 text-body font-medium">{s.label}</th>)}
            <th className="w-20 max-lg:w-[68px]"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody>
          {views.map((v) => (
            <tr key={v.mapping.id} className="group border-t border-default hover:bg-header">
              <th scope="row" className="pl-4 py-3 text-left text-body font-medium" title={v.mapping.name}><button type="button" onClick={() => onOpen(v.mapping.id)} className="block max-w-full min-h-6 truncate text-left hover:underline underline-offset-4">{v.mapping.name}</button><FigmaName view={v} api={api} /></th>
              {sources.map((s) => <td key={s.id} className="pl-3 max-lg:pl-1.5 py-3"><FilePicker api={api} view={v} source={s} /></td>)}
              <td className="pr-4 max-lg:pr-3 text-right">
                <Button size="sm" aria-label={`Open ${v.mapping.name}`} onClick={() => onOpen(v.mapping.id)} className={ROW_ACTION}>Open</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function Accordion({ api, views, sources, onOpen }: ComponentsListProps) {
  const list = useId();
  const [openId, setOpenId] = useState<string | undefined>(views[0]?.mapping.id);
  return (
    <ul className="shrink-0 overflow-hidden rounded-card border border-default bg-surface">
      {views.map((v) => {
        const { id, name } = v.mapping;
        const open = id === openId;
        const found = foundIn(v, sources);
        return (
          <li key={id} className={cn('border-b border-default last:border-b-0', open && 'bg-header')}>
            <div className="flex items-center gap-2 pr-3">
              <Disclosure open={open} onToggle={() => setOpenId(open ? undefined : id)} controls={`${list}-${id}`} className="flex-1 min-w-0 p-3">
                <span className="min-w-0 flex flex-col">
                  <Text weight="medium" truncate>{name}</Text>
                  <Text variant="caption" tone="subtle">{found === sources.length ? `Found in all ${plural(found, 'folder')}` : `Found in ${found} of ${plural(sources.length, 'folder')}`}</Text>
                  <FigmaName view={v} api={api} />
                </span>
              </Disclosure>
              <Button size="sm" variant={open ? 'primary' : 'secondary'} aria-label={`Open ${name}`} onClick={() => onOpen(id)}>Open</Button>
            </div>
            {open && (
              <div id={`${list}-${id}`} className="flex flex-col gap-2 px-3 pb-3">
                {sources.map((s) => (
                  <div key={s.id} className="flex items-center gap-3">
                    <Text tone="subtle" truncate className="w-20 shrink-0">{s.label}</Text>
                    <div className="flex-1 min-w-0"><FilePicker api={api} view={v} source={s} /></div>
                  </div>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** A table, or one component under the other in a small window. */
export function ComponentsList({ small, ...props }: ComponentsListProps & { small: boolean }): JSX.Element {
  return small ? <Accordion {...props} /> : <Table {...props} />;
}
