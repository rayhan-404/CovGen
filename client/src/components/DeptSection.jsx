"use client";

import { Link } from "react-router-dom";
import { DEPARTMENTS } from "@/data/departments";

export function DeptSection({ deptKey, styles }) {
  const department = DEPARTMENTS.find((item) => item.key === deptKey);
  const title = department?.short || deptKey;

  return (
    <section>
      <h2 className="mb-4 text-xl font-bold text-primary">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {styles.map((style) => (
          <Link
            key={style.id || style.name}
            to={`/design/${style.id || encodeURIComponent(style.name)}`}
            className="group overflow-hidden rounded-2xl border border-cov-line bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div
              className="h-36 bg-gradient-to-br from-cov-orange-light to-cov-cream"
              style={{ backgroundColor: style.color }}
            />
            <div className="p-4">
              <p className="font-semibold text-primary">{style.name}</p>
              {style.category && (
                <p className="mt-1 text-sm text-muted-foreground">{style.category}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
