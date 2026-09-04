"use client";

import type React from "react";
import useArticle from "@/hooks/contents/article/useList";
import Image from "next/image";
import Infografis from "../section/infografis";
import Link from "next/link";
import Refetch from "../shared/refetch";
import { truncateWords } from "@/lib/utils";

export default function AsideContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    data: articles,
    isLoading,
    isFetching,
    refetch,
    isError,
  } = useArticle({ page_size: 5, order: "desc", by: "views" });

  return (
    <div className="flex flex-col items-stretch md:flex-row w-full">
      <main className="flex-1 min-w-0">
        <div className="space-y-6">
          <div className="mb-8">{children}</div>
        </div>
      </main>
      <aside className="w-full md:w-72 lg:w-96 md:sticky md:top-0 md:self-start h-fit bg-white sm:pl-3 my-2 border-gray-300 md:border-l">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-blue-500 mb-4 pb-2 border-gray-300 border-b">
              Artikel Populer
            </h2>
            <ul className="space-y-4">
              {isLoading ||
              ((!articles ||
                !articles.pages[0] ||
                articles.pages[0]?.data.length === 0) &&
                isFetching) ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <li key={index} className="flex items-center gap-3 animate-pulse">
                    <div className="flex-shrink-0 w-24 h-20 sm:w-28 sm:h-20 rounded-lg bg-gray-200" />
                    <div className="flex-1 flex flex-col gap-2 justify-center min-w-0">
                      <div className="h-3 w-3/4 bg-gray-200 rounded" />
                      <div className="h-3.5 w-full bg-gray-200 rounded" />
                      <div className="h-3.5 w-2/3 bg-gray-200 rounded" />
                    </div>
                  </li>
                ))
              ) : !isError &&
                !isFetching &&
                (!articles ||
                  !articles.pages[0] ||
                  articles.pages[0]?.data.length === 0) ? (
                <div className="flex min-h-52 mb-4 justify-center col-span-8 w-full">
                  <p className="text-black text-center text-md dark:text-gray-400">
                    Artikel tidak tersedia
                  </p>
                </div>
              ) : isError && !isFetching ? (
                <div className="flex min-h-52 justify-center items-center mb-4 col-span-8 w-full">
                  <Refetch refetch={refetch} />
                </div>
              ) : (
                articles?.pages[0].data.map((article) => {
                  const rawCategory = article.category?.name || "Berita";
                  const categoryText = truncateWords(rawCategory, 2);

                  return (
                    <Link key={article.id} href={`/article/${article.slug}`}>
                      <li className="flex items-center gap-3 group my-2 p-1.5 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="relative flex-shrink-0 w-24 h-20 sm:w-28 sm:h-20 overflow-hidden rounded-lg shadow-sm border border-gray-100 group">
                          <Image
                            className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-300"
                            src={article.thumbnail || "/placeholder.svg"}
                            alt={article.title}
                            fill
                            sizes="112px"
                          />
                        </div>
                        <div className="flex flex-col justify-center flex-1 min-w-0 gap-1">
                          <div className="flex flex-wrap items-center text-xs gap-x-2 gap-y-0.5 min-w-0">
                            <span className="font-semibold text-blue-500 text-xs shrink-0" title={rawCategory}>
                              {categoryText}
                            </span>
                            <span className="text-gray-300 select-none shrink-0">•</span>
                            <span className="text-gray-400 text-xs shrink-0">
                              {article.published_at}
                            </span>
                          </div>
                          <h5 title={article.title} className="text-sm font-semibold text-gray-800 hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                            {article.title}
                          </h5>
                        </div>
                      </li>
                    </Link>
                  );
                })
              )}
            </ul>
          </div>
          <div>
            <div className="relative">
              <Infografis slideToShow={1} />
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
