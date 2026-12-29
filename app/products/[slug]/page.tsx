import Link from 'next/link';
import { CircleCheck, Ruler, Weight, CalendarDays, Banknote } from 'lucide-react';
import ProductIcon from '@/components/ProductIcon';
import BuildImg from '@/components/BuildImg';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PRODUCTS, getProduct } from '@/lib/products';
import { BUILDS, costOf, ugx, type CostGroup } from '@/lib/builds';
import { PRICED_ON } from '@/lib/rates';
import { PROJECTS } from '@/lib/projects';
import { getProducts } from '@/lib/data';
import { BRAND, waLink } from '@/lib/brand';

export const revalidate = 3600;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return { title: 'Product not found' };
  return {
    title: `${p.title}: drawings, materials and costs`,
    description: `${p.summary} See the drawings, structure, materials list, guide cost and build stages.`,
    openGraph: { images: [p.photo.src] },
  };
}

const h2 = 'text-2xl md:text-3xl font-bold text-slate-900 uppercase';
const JUMPS = [['drawings', 'Drawings'], ['structure', 'Structure'], ['materials', 'Materials and costs'], ['stages', 'Build stages'], ['finished', 'Finished work']];

function GroupRows({ g }: { g: CostGroup }) {
  return (
    <tbody className="border-t border-slate-300">
      <tr className="bg-slate-50">
        <th scope="rowgroup" colSpan={2} className="px-3 py-2 text-left font-bold uppercase tracking-wide text-slate-900 sm:px-4">{g.title}</th>
        <td className="hidden sm:table-cell" />
        <td className="whitespace-nowrap px-3 py-2 text-right font-bold tabular-nums text-slate-900 sm:px-4">{g.total.toLocaleString('en-US')}</td>
      </tr>
      {g.lines.map((l) => (
        <tr key={l.name} className="border-t border-slate-100 align-top">
          <td className="px-3 py-2 text-slate-800 sm:px-4">
            {l.name}
            {l.note && <span className="block text-xs text-slate-500">{l.note}</span>}
          </td>
          <td className="px-3 py-2 text-right tabular-nums text-slate-700 sm:px-4">{l.qty} <span className="block text-xs text-slate-500">{l.unit}</span></td>
          <td className="hidden whitespace-nowrap px-4 py-2 text-right tabular-nums text-slate-700 sm:table-cell">{l.rate.toLocaleString('en-US')}</td>
          <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-slate-800 sm:px-4">{l.total.toLocaleString('en-US')}</td>
        </tr>
      ))}
    </tbody>
  );
}

export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const products = await getProducts();
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const b = BUILDS[slug];
  const cost = costOf(slug);
  const finished = PROJECTS.filter((x) => x.product === slug);
  const hero = b.drawings.find((d) => d.src.endsWith('-frame.svg'))!;
  const facts = [
    { icon: Ruler, label: 'Example size', value: b.size },
    { icon: Banknote, label: 'Guide cost', value: p.priceNote || ugx(cost.guide) },
    { icon: CalendarDays, label: 'Time to build', value: b.time },
    { icon: Weight, label: slug === 'container-conversions' ? 'Steel added' : 'Steel weight', value: `About ${cost.steelKg.toLocaleString('en-US')} kg` },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-16">
      <Link href="/products" className="text-sm uppercase tracking-wide text-brand hover:underline">← All products</Link>

      <header className="mt-6 grid items-center gap-10 lg:grid-cols-2">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-light text-brand"><ProductIcon slug={p.slug} size={24} /></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand">{p.category}</span>
          </div>
          <h1 className="mt-3 text-4xl font-bold uppercase text-slate-900">{p.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">{p.summary}</p>
          <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label} className="flex items-start gap-3">
                <f.icon size={20} className="mt-1 shrink-0 text-brand" aria-hidden="true" />
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500">{f.label}</dt>
                  <dd className="font-semibold text-slate-900">{f.value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={`/request?item=${encodeURIComponent(p.title)}`} className="btn-shine rounded-xl bg-brand px-8 py-3.5 text-center font-bold uppercase tracking-wide text-white shadow-lg transition hover:bg-brand-dark">
              Request a Quote
            </Link>
            <a href={waLink(`Hello ${BRAND.name}, I'm interested in ${p.title}.`)} target="_blank" rel="noopener" className="rounded-xl border border-brand px-8 py-3.5 text-center font-bold uppercase tracking-wide text-brand transition hover:bg-brand-light">
              WhatsApp us
            </a>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl shadow-xl ring-1 ring-slate-200">
          <BuildImg src={hero.src} alt={`${p.title}: ${hero.title}`} frameClass="w-full" className="aspect-[8/5] w-full bg-white object-contain" />
        </div>
      </header>

      <nav aria-label="On this page" className="mt-12 flex flex-wrap gap-2 border-y border-slate-200 py-4">
        {JUMPS.filter(([id]) => id !== 'finished' || finished.length > 0).map(([id, label]) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-[40px] items-center rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 transition hover:border-brand hover:text-brand">{label}</a>
        ))}
      </nav>

      <section className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          {p.body.map((para) => (
            <p key={para} className="mb-4 leading-relaxed text-slate-600">{para}</p>
          ))}
          <p className="text-sm text-slate-500">Popular uses: {p.uses.join(', ')}.</p>
        </div>
        <ul className="space-y-2 text-slate-700">
          {p.features.map((f) => (
            <li key={f} className="flex gap-2"><CircleCheck size={20} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />{f}</li>
          ))}
        </ul>
      </section>

      <section id="drawings" className="mt-16 scroll-mt-24">
        <h2 className={h2}>Architectural drawings</h2>
        <p className="mt-2 max-w-3xl text-slate-600">{b.reference}, {b.size}. Your own drawings are made to your plot and needs. Tap a drawing to open it full size.</p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {b.drawings.map((d) => (
            <figure key={d.src}>
              <a href={d.src} target="_blank" rel="noopener" className="block overflow-hidden rounded-xl ring-1 ring-slate-200 transition hover:ring-2 hover:ring-brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.src} alt={`${p.title}: ${d.title}. ${d.note}`} width={1600} height={1000} loading="lazy" className="h-auto w-full bg-white" />
              </a>
              <figcaption className="mt-2 text-sm text-slate-600"><span className="font-semibold text-slate-900">{d.title}.</span> {d.note}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="structure" className="mt-16 scroll-mt-24">
        <h2 className={h2}>Structural requirements</h2>
        <dl className="mt-6 border-t border-slate-200">
          {b.structure.map(([part, need]) => (
            <div key={part} className="grid gap-1 border-b border-slate-200 py-3 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className="font-semibold text-slate-900">{part}</dt>
              <dd className="text-slate-600">{need}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-8 text-lg font-bold text-slate-900">What we need from you</h3>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-600">
          {b.site.map((s) => <li key={s}>{s}</li>)}
        </ul>
        {slug !== 'modular-steel-furniture' && slug !== 'custom-steel-work' && (
          <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-950">These sizes are for the example only. Before building, a registered engineer should check them against your soil, wind and use.</p>
        )}
      </section>

      <section id="materials" className="mt-16 scroll-mt-24">
        <h2 className={h2}>Materials and costs</h2>
        <p className="mt-2 max-w-3xl text-slate-600">Everything needed to build the example in the drawings. Steel includes 7% for cutting waste, rounded up to full 6 m lengths. Prices are guides from {PRICED_ON}, in Uganda shillings. They are not a quotation.</p>
        <div className="mt-6 overflow-x-auto rounded-xl ring-1 ring-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-steel text-left text-xs uppercase tracking-wider text-white">
              <tr>
                <th scope="col" className="px-3 py-3 sm:px-4">Item</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-4">Quantity</th>
                <th scope="col" className="hidden px-4 py-3 text-right sm:table-cell">Rate</th>
                <th scope="col" className="px-3 py-3 text-right sm:px-4">Cost (UGX)</th>
              </tr>
            </thead>
            {[...cost.groups, cost.labour, cost.delivery].map((g) => <GroupRows key={g.title} g={g} />)}
            <tfoot className="border-t-2 border-slate-400">
              {[['Materials', cost.materials], ['Labour and delivery', cost.labour.total + cost.delivery.total], ['Workshop running costs and margin, 15%', cost.overhead]].map(([label, n]) => (
                <tr key={label}>
                  <td colSpan={2} className="px-3 py-2 text-slate-700 sm:px-4">{label}</td>
                  <td className="hidden sm:table-cell" />
                  <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-slate-800 sm:px-4">{n.toLocaleString('en-US')}</td>
                </tr>
              ))}
              <tr className="bg-brand-light text-base font-bold text-slate-900">
                <td colSpan={2} className="px-3 py-3 sm:px-4">Guide total</td>
                <td className="hidden sm:table-cell" />
                <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums sm:px-4">{cost.total.toLocaleString('en-US')}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-600">Not included: {b.excluded.map((x, i) => (i === 0 ? x : x[0].toLowerCase() + x.slice(1))).join('; ')}.</p>
      </section>

      <section id="stages" className="mt-16 scroll-mt-24">
        <h2 className={h2}>From first visit to handover</h2>
        <p className="mt-2 max-w-3xl text-slate-600">{b.stages.length} stages, about {b.time} in all. Some overlap. Each one ends with a check before the next begins.</p>
        <ol className="mt-8 space-y-0">
          {b.stages.map((s, i) => (
            <li key={s.title} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-8 last:pb-0">
              {i < b.stages.length - 1 && <span className="absolute left-5 top-10 h-full w-px bg-slate-300" aria-hidden="true" />}
              <span className="relative grid h-10 w-10 place-items-center rounded-full bg-brand font-bold text-white">{i + 1}</span>
              <div className={`grid gap-4 ${s.photo ? 'sm:grid-cols-[1fr_11rem]' : ''}`}>
                <div>
                  <h3 className="pt-1.5 text-lg font-bold leading-snug text-slate-900">{s.title} <span className="ml-1 whitespace-nowrap text-sm font-medium text-slate-500">{s.days}</span></h3>
                  <p className="mt-1 max-w-2xl leading-relaxed text-slate-600">{s.text}</p>
                  <p className="mt-2 flex max-w-2xl gap-2 text-sm font-medium text-slate-800"><CircleCheck size={18} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />{s.check}</p>
                </div>
                {s.photo && <BuildImg src={s.photo.src} alt={s.photo.alt} loading="lazy" frameClass="h-40 w-full overflow-hidden rounded-xl sm:h-36" className="h-full w-full object-cover" />}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {finished.length > 0 && (
        <section id="finished" className="mt-16 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className={h2}>Finished work</h2>
            <Link href="/projects" className="py-2 font-semibold text-brand hover:underline">See all projects →</Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            {finished.slice(0, 3).map((f) => (
              <figure key={f.id}>
                <BuildImg src={f.src} alt={f.title} loading="lazy" frameClass="w-full overflow-hidden rounded-xl" className="aspect-[4/3] w-full object-cover" />
                <figcaption className="mt-2 text-sm text-slate-600">{f.title}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className="mt-20">
        <h2 className="text-2xl font-bold uppercase text-slate-900">Other products</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.filter((o) => o.slug !== p.slug).map((o) => (
            <li key={o.slug}>
              <Link href={`/products/${o.slug}`} className="flex h-full items-center gap-3 rounded-xl border border-slate-200 p-4 font-semibold text-slate-900 transition hover:border-brand hover:text-brand">
                <ProductIcon slug={o.slug} size={22} className="shrink-0 text-brand" />{o.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
