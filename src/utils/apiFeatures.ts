import { Query } from "mongoose";
import type { ParsedQs } from "qs";

class APIFeatures<T = unknown> {
  constructor(
    public query: Query<T[], T>,
    private queryString: ParsedQs,
  ) {}

  filter(allowed: string[] = []): this {
    const queryObj: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in this.queryString) queryObj[key] = this.queryString[key];
    }

    const queryStr = JSON.stringify(queryObj).replace(
      /"(gte|gt|lte|lt)"\s*:/g,
      (_, op) => `"$${op}":`,
    );

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  sort(allowed: string[] = ["createdAt", "likes"]): this {
    const raw =
      typeof this.queryString.sort === "string" ? this.queryString.sort : "";
    const fields = raw
      .split(",")
      .filter((f) => f && allowed.includes(f.replace(/^-/, "")));

    this.query = this.query.sort(
      fields.length ? fields.join(" ") : "-createdAt",
    );
    return this;
  }

  limitFields(allowed: string[] = []): this {
    const raw =
      typeof this.queryString.fields === "string"
        ? this.queryString.fields
        : "";
    const fields = raw.split(",").filter((f) => allowed.includes(f));

    this.query = this.query.select(fields.length ? fields.join(" ") : "-__v");
    return this;
  }

  paginate(maxLimit = 100): this {
    const page = Math.max(Number(this.queryString.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(this.queryString.limit) || 20, 1),
      maxLimit,
    );

    this.query = this.query.skip((page - 1) * limit).limit(limit);
    return this;
  }
}

export { APIFeatures };
