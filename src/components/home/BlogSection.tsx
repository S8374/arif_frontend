"use client";

import React from "react";
import Image from "next/image";
import { ChevronRight, Calendar, Clock, ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/data/mockData";

export function BlogSection() {
  return (
    <section id="blog-section" className="max-w-7xl mx-auto px-3 sm:px-6 py-8 border-t border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-5 border-b border-gray-200">
        <div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
            Our Blog
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Fashion tips, modest wear inspiration and lifestyle guides
          </p>
        </div>

        <a
          href="#blog"
          className="group inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#f37021] hover:text-[#d35a12] transition-colors"
        >
          <span>View All</span>
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>

      {/* Blog Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {BLOG_POSTS.map((post) => (
          <article
            key={post.id}
            className="group bg-white rounded-lg border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              {/* Thumbnail Container */}
              <div className="relative w-full aspect-[16/10] overflow-hidden bg-gray-100">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 bg-[#072e23] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">
                  {post.category}
                </span>
              </div>

              {/* Body */}
              <div className="p-3.5">
                <div className="flex items-center gap-3 text-[11px] text-gray-400 mb-2">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-orange-500" />
                    {post.date}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-600" />
                    {post.readTime}
                  </span>
                </div>

                <h3 className="text-xs sm:text-[13px] font-bold text-gray-900 group-hover:text-[#072e23] transition-colors line-clamp-2 leading-snug">
                  {post.title}
                </h3>

                <p className="text-[11px] text-gray-500 line-clamp-2 mt-1.5 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
            </div>

            {/* Read More Link */}
            <div className="p-3.5 pt-0">
              <a
                href="#read-blog"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 hover:text-orange-700 transition-colors"
              >
                <span>Read Article</span>
                <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
