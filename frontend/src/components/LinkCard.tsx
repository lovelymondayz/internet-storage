import { useNavigate } from "react-router-dom";
import { Globe, ExternalLink } from "lucide-react";
import type { LinkData } from "../lib/api";

interface LinkCardProps {
  link: LinkData;
}

export default function LinkCard({ link }: LinkCardProps) {
  const navigate = useNavigate();

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div
      onClick={() => navigate(`/links/${link.id}`)}
      className="group cursor-pointer rounded-xl border border-gray-800/60 bg-gray-900/50 backdrop-blur-sm overflow-hidden hover:border-cyan-500/40 hover:bg-gray-900/80 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/5"
    >
      {/* Thumbnail */}
      <div className="h-40 bg-gray-800/50 flex items-center justify-center overflow-hidden">
        {link.thumbnail ? (
          <img
            src={link.thumbnail}
            alt={link.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
              (e.target as HTMLImageElement).parentElement!.classList.add("flex");
            }}
          />
        ) : (
          <Globe className="w-10 h-10 text-gray-600" />
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-2">
        {/* Site name badge */}
        {link.site_name && (
          <span className="inline-flex items-center gap-1 text-xs text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full">
            <ExternalLink className="w-3 h-3" />
            {link.site_name}
          </span>
        )}

        {/* Title */}
        <h3 className="font-semibold text-base leading-snug text-gray-100 truncate group-hover:text-cyan-300 transition-colors">
          {link.title || "Untitled"}
        </h3>

        {/* Description */}
        {link.description && (
          <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">
            {link.description}
          </p>
        )}

        {/* Tags */}
        {link.tags && link.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {link.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
            {link.tags.length > 4 && (
              <span className="text-xs text-gray-500">
                +{link.tags.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Categories + Date */}
        <div className="flex items-center justify-between pt-1">
          {link.categories && link.categories.length > 0 && (
            <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full">
              {link.categories[0]}
            </span>
          )}
          <span className="text-xs text-gray-500 ml-auto">
            {formatDate(link.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
}