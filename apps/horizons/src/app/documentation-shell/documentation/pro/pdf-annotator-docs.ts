import { afterNextRender, Component, computed, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { InkTool, VpInkToolbar } from '@vuestra/pro/ink';
import {
  exportAnnotatedPdf,
  pdfAnnotationText,
  VpPdfAnnotator,
  PdfPageAnnotations,
} from '@vuestra/pro/pdf-annotator';
import { DemoComponents } from '../../../../components/demo-components';

const TOOLS: InkTool[] = ['select', 'text', 'pen', 'highlighter', 'eraser'];

const SAMPLE_PAGES = [
  [
    'Sample document',
    '',
    'This PDF was generated in the browser with pdf-lib.',
    'Select text to highlight, copy or quote it.',
    'Use the pen or highlighter to write on the page,',
    'or the text tool to place sticky notes.',
  ],
  [
    'Second page',
    '',
    'Pages are rendered lazily while scrolling.',
    'Annotations are stored per page in PDF points,',
    'so they stay in place at every zoom level.',
  ],
];

/** A small two-page PDF, so the demo needs no binary fixture. */
async function samplePdf(): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  for (const lines of SAMPLE_PAGES) {
    const page = doc.addPage([595, 842]);
    lines.forEach((line, i) =>
      page.drawText(line, {
        x: 64,
        y: 760 - i * 28,
        size: i === 0 ? 24 : 14,
        font: i === 0 ? bold : font,
      })
    );
  }
  return doc.save();
}

@Component({
  imports: [Button, DemoComponents, VpInkToolbar, VpPdfAnnotator],
  template: `
    <demo-container>
      <demo-title>PDF Annotator Component</demo-title>
      <demo-description>
        <code>vp-pdf-annotator</code> shows a PDF with continuous scrolling,
        thumbnails and zoom, and lets the user annotate it with handwriting,
        highlights (freehand or from text selections) and sticky text notes. The
        PDF itself is never modified; annotations are emitted as data and can be
        burned into a copy with <code>exportAnnotatedPdf</code>.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage" [width]="960">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <vp-ink-toolbar
            [showHistory]="false"
            [tools]="tools"
            [(tool)]="tool"
          />
          <span class="grow"></span>
          <button
            size="sm"
            type="button"
            variant="outline"
            vxButton
            (click)="fileInput.click()"
          >
            Open PDF…
          </button>
          <button
            size="sm"
            type="button"
            variant="outline"
            vxButton
            [disabled]="!source()"
            (click)="download()"
          >
            Download annotated
          </button>
          <input
            #fileInput
            accept="application/pdf"
            class="hidden"
            type="file"
            (change)="open($any($event.target))"
          />
        </div>
        @defer (on idle) {
          <div class="relative h-140 overflow-hidden rounded-lg border">
            <vp-pdf-annotator
              class="absolute inset-0"
              [annotations]="annotations()"
              [source]="source()"
              [tool]="tool()"
              [(page)]="page"
              (annotationsChange)="annotations.set($event)"
              (loaded)="pageCount.set($event.pageCount)"
              (quote)="quote.set($event)"
            />
          </div>
        } @placeholder {
          <div class="h-140 rounded-lg border"></div>
        }
        <div class="mt-3 flex flex-col gap-1 text-sm">
          <span>Page {{ page() }} of {{ pageCount() }}</span>
          @if (quote(); as quote) {
            <span>
              Quoted from page {{ quote.page }}:
              <em>“{{ quote.text }}”</em>
            </span>
          }
          @if (summary(); as summary) {
            <pre
              class="bg-muted mt-1 rounded p-2 text-xs whitespace-pre-wrap"
              >{{ summary }}</pre
            >
          }
        </div>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>source</code>: Uint8Array | null - PDF bytes (copied before
            they are handed to pdf.js)
          </li>
          <li>
            <code>annotations</code>: Record&lt;number, PdfPageAnnotations&gt; -
            Strokes, highlights and text notes per page (required)
          </li>
          <li><code>tool</code>: InkTool - Active tool (default 'select')</li>
          <li>
            <code>highlightColor</code>: string - Color for highlights from text
            selections
          </li>
          <li><code>showThumbnails</code>: boolean - Thumbnail sidebar</li>
          <li>
            <code>[(page)]</code>: number - Current page, follows scrolling;
            <code>[(zoom)]</code>: number - 1 = 100 %
          </li>
          <li>
            <code>(annotationsChange)</code>, <code>(loaded)</code>:
            {{ '{' }} pageCount {{ '}' }}, <code>(textExtracted)</code>:
            string[] per page, <code>(quote)</code>: {{ '{' }} page, text
            {{ '}' }}
          </li>
          <li>
            Methods: <code>find(query)</code>,
            <code>goToPage(page)</code>
          </li>
          <li>
            <code>exportAnnotatedPdf(source, annotations)</code>,
            <code>pdfAnnotationText(annotations)</code>,
            <code>hasAnnotations(page)</code>
          </li>
          <li>
            The pdf.js worker is loaded from
            <code>assets/pdf.worker.min.mjs</code>; copy it from
            <code>node_modules/pdfjs-dist/build</code> in the app's assets. The
            address contains the version of pdf.js, so browsers load the new
            file after an update. The server has to send it with a JavaScript
            type.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class PdfAnnotatorDocs {
  protected readonly tools = TOOLS;
  protected readonly tool = signal<InkTool>('select');
  protected readonly source = signal<Uint8Array | null>(null);
  protected readonly annotations = signal<Record<number, PdfPageAnnotations>>(
    {}
  );
  protected readonly page = signal(1);
  protected readonly pageCount = signal(0);
  protected readonly quote = signal<{ page: number; text: string } | null>(
    null
  );
  private fileName = 'sample.pdf';

  /** Highlighted text, comments and notes, e.g. for a search index. */
  protected readonly summary = computed(() =>
    pdfAnnotationText(this.annotations())
  );

  constructor() {
    afterNextRender(() => {
      void samplePdf().then(bytes => this.source.set(bytes));
    });
  }

  protected async open(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    this.fileName = file.name;
    this.annotations.set({});
    this.quote.set(null);
    this.page.set(1);
    this.source.set(new Uint8Array(await file.arrayBuffer()));
  }

  protected async download() {
    const source = this.source();
    if (!source) {
      return;
    }
    const bytes = await exportAnnotatedPdf(source, this.annotations());
    const url = URL.createObjectURL(
      new Blob([bytes as BlobPart], { type: 'application/pdf' })
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = this.fileName.replace(/\.pdf$/i, '') + '-annotated.pdf';
    link.click();
    URL.revokeObjectURL(url);
  }
}
