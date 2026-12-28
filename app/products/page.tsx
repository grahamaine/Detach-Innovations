import Link from 'next/link';
import ProductIcon from '@/components/ProductIcon';
import BuildImg from '@/components/BuildImg';
import type { Metadata } from 'next';
import { BUILDS, costOf, ugx } from '@/lib/builds';
import { getProducts } from '@/lib/data';
import Reveal from '@/components/Reveal';

export const metadata: Metadata = {
  title: 'Products',
  description: 'Drawings, structure, materials, guide costs and build stages for studio cabins, glass-panel cabins and site offices, container conversions, modular steel furniture, shade lounges and balcony canopies, built in Entebbe.',
};

export const revalidate = 3600;

export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <header className="text-center mb-12 animate-fade-in-up">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 uppercase">Our Products</h1>
        <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
          The full breakdown of what we build: drawings, structure, materials, costs and every stage from first visit to handover. For photos of finished work, see Projects.
        </p>
      </header>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 3) * 100}>
            <Link
              href={`/products/${p.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-brand hover:shadow-xl"
            >
              <div className="relative aspect-[8/5] overflow-hidden border-b border-slate-200 bg-white">
                                <BuildImg src={`/images/drawings/${p.slug}-frame.svg`} alt={`Steel frame drawing: ${p.title}`} loading="lazy" className="h-full w-full bg-white object-contain transition duration-500 group-hover:scale-105" />
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow"><ProductIcon slug={p.slug} size={12} />{p.category}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-xl font-bold text-slate-900 group-hover:text-brand transition uppercase">{p.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{p.summary}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200 pt-3 text-sm">
                  <div><dt className="text-xs uppercase tracking-wider text-slate-500">Example size</dt><dd className="font-semibold text-slate-900">{BUILDS[p.slug].size}</dd></div>
                  <div><dt className="text-xs uppercase tracking-wider text-slate-500">Guide cost</dt><dd className="font-bold text-brand">{p.priceNote || ugx(costOf(p.slug).guide)}</dd></div>
                </dl>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand uppercase">
                  See the full breakdown <span className="transition group-hover:translate-x-0.5">→</span>
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
