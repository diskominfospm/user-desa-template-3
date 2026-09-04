import Image from "next/image";
import Link from "next/link";
import { truncateWords } from "@/lib/utils";

interface Props {
    thumbnail: string | null; 
    title: string;
    slug: string;
    category_name: string;
    published_at: string | null;
    description: string;
  }

export default function ArticleCard({thumbnail, title, slug, category_name, published_at, description}: Props) {
  const rawCategory = category_name || "Berita";
  const categoryText = truncateWords(rawCategory, 2);

  return (
    <Link href={`/article/${slug}`} tabIndex={1} className="col-span-6 md:col-span-3  lg:col-span-2 w-full">
        <div className="group transition duration-300 ease-in-out pe-2">
          <div className="relative w-full mb-4 aspect-[16/9] overflow-hidden">
            <Image
              src={thumbnail || "/placeholder.svg"}
              alt={title}
              fill
              className="object-cover transform group-hover:scale-105 transition duration-300 ease-in-out"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
            <div className="p-1 pe-6">
                <div className='flex flex-wrap items-center my-2 gap-x-2 gap-y-1 min-w-0 dark:text-white'>
                    <span className="self-center align-baseline text-sm font-semibold uppercase text-[#929AAB] shrink-0" title={rawCategory}>{categoryText}</span>
                    <div className="self-center w-px h-3.5 bg-gray-400 shrink-0"></div>
                    <span className="self-center align-baseline text-xs font-medium text-black dark:text-white shrink-0">{published_at}</span>
                </div>
                <h5 title={title} className="my-2 leading-5 text-lg font-bold line-clamp-3  tracking-tight text-gray-900 dark:text-white">{title}</h5>
                <p className="mb-3 font-normal text-sm line-clamp-3 leading-5 text-gray-500 lg:text-gray-800 dark:text-gray-400">{description}</p>
            </div>
        </div>
    </Link>  
  );
}
