import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkdownContent } from "@/components/MarkdownContent";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getAllPosts, getPost } from "@/lib/blog";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return getAllPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostOrNull(slug);

  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.description,
  };
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostOrNull(slug);

  if (!post) {
    notFound();
  }

  return (
    <main>
      <SiteHeader />
      <article className="article-page">
        <div className="article-header-band">
          <div className="article-page__inner">
            <header className="article-header">
              <div className="article-header__meta">
                {formatDate(post.date)} / {post.category}
              </div>
              <h1 className="article-header__title">{post.title}</h1>
              <p className="article-header__description">{post.description}</p>
            </header>
          </div>
        </div>

        <div className="article-body-band">
          <div className="article-page__inner">
            <div className="article-hero-media">
              <Image
                src={post.image}
                alt={post.imageAlt}
                fill
                sizes="(max-width: 1167px) calc(100vw - 48px), 1120px"
                priority
                style={{ objectFit: "cover" }}
              />
            </div>

            <div className="article-content-card">
              <MarkdownContent source={post.content} />
            </div>

            <div className="article-backlink-row">
              <Link className="article-backlink" href="/blog">
                Back to Blog
              </Link>
            </div>
          </div>
        </div>
      </article>
      <SiteFooter />
    </main>
  );
}

function getPostOrNull(slug: string) {
  try {
    return getPost(slug);
  } catch {
    return null;
  }
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00Z`));
}
