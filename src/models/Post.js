const mongoose = require("mongoose");
const slugify = require("../utils/slugify");

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, unique: true, index: true },
    content: { type: String, required: true, trim: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    tags: [{ type: String, trim: true, lowercase: true, index: true }],
    deletedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

postSchema.pre("validate", async function (next) {
  if (!this.isModified("title") && this.slug) return next();

  const base = slugify(this.title);
  if (!base) return next();

  let slug = base;
  let counter = 1;

  while (await mongoose.models.Post.exists({ slug, _id: { $ne: this._id } })) {
    counter += 1;
    slug = `${base}-${counter}`;
  }

  this.slug = slug;
  next();
});

module.exports = mongoose.model("Post", postSchema);
