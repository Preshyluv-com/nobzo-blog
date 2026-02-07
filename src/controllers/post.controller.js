const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const Post = require("../models/Post");

function parsePagination(query) {
  const page = Math.max(parseInt(query.page || "1", 10), 1);
  const limitRaw = parseInt(query.limit || "10", 10);
  const limit = Math.min(Math.max(limitRaw, 1), 50);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

/*
Rules implemented:
1) Public (no token) can only see published posts.
2) GET /posts/:slug returns only published post.
3) Authenticated:
   a) Create post allowed.
   b) Update + delete allowed only for author.
   c) Listing:
      default returns published posts (same as public).
      if status=draft, returns only YOUR drafts.
      if status=published, returns published posts.
Filters:
search, tag, author, status, pagination
Soft delete:
deletedAt set, filtered out everywhere.
*/

const createPost = asyncHandler(async (req, res) => {
  const { title, content, status, tags } = req.body;

  const post = await Post.create({
    title,
    content,
    status: status || "draft",
    tags: Array.isArray(tags) ? tags : [],
    author: req.user._id
  });

  return res.status(201).json({ ok: true, data: post });
});

const getPosts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { search, tag, author, status } = req.query;

  const isAuthed = !!req.user;

  const filter = { deletedAt: null };

  if (!isAuthed) {
    filter.status = "published";
  } else {
    if (status) {
      if (!["draft", "published"].includes(status)) throw new ApiError(400, "Invalid status filter");

      if (status === "draft") {
        filter.status = "draft";
        filter.author = req.user._id;
      } else {
        filter.status = "published";
      }
    } else {
      filter.status = "published";
    }
  }

  if (tag) filter.tags = String(tag).toLowerCase();

  if (author) {
    if (!mongoose.isValidObjectId(author)) throw new ApiError(400, "Invalid author");
    filter.author = author;
  }

  if (search) {
    const s = String(search).trim();
    if (s.length > 0) {
      filter.$or = [
        { title: { $regex: s, $options: "i" } },
        { content: { $regex: s, $options: "i" } }
      ];
    }
  }

  const [items, total] = await Promise.all([
    Post.find(filter)
      .populate("author", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Post.countDocuments(filter)
  ]);

  return res.json({
    ok: true,
    meta: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    },
    data: items
  });
});

const getPublishedPostBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const post = await Post.findOne({ slug, status: "published", deletedAt: null })
    .populate("author", "name email");

  if (!post) throw new ApiError(404, "Post not found");

  return res.json({ ok: true, data: post });
});

const updatePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid post id");

  const post = await Post.findOne({ _id: id, deletedAt: null });
  if (!post) throw new ApiError(404, "Post not found");

  if (post.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Forbidden");
  }

  const { title, content, status, tags } = req.body;

  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  if (status !== undefined) post.status = status;
  if (tags !== undefined) post.tags = tags;

  await post.save();

  return res.json({ ok: true, data: post });
});

const softDeletePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid post id");

  const post = await Post.findOne({ _id: id, deletedAt: null });
  if (!post) throw new ApiError(404, "Post not found");

  if (post.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Forbidden");
  }

  post.deletedAt = new Date();
  await post.save();

  return res.status(204).send();
});

module.exports = {
  createPost,
  getPosts,
  getPublishedPostBySlug,
  updatePost,
  softDeletePost
};
