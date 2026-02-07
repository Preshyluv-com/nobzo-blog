const express = require("express");
const { z } = require("zod");

const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");
const { optionalAuth } = require("../middleware/optionalAuth");

const {
  createPost,
  getPosts,
  getPublishedPostBySlug,
  updatePost,
  softDeletePost
} = require("../controllers/post.controller");

const router = express.Router();

const createSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200),
    content: z.string().min(1),
    status: z.enum(["draft", "published"]).optional(),
    tags: z.array(z.string().min(1)).optional()
  }),
  query: z.any(),
  params: z.any()
});

const updateSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200).optional(),
    content: z.string().min(1).optional(),
    status: z.enum(["draft", "published"]).optional(),
    tags: z.array(z.string().min(1)).optional()
  }),
  query: z.any(),
  params: z.object({ id: z.string().min(1) })
});

router.get("/", optionalAuth, getPosts);
router.get("/:slug", getPublishedPostBySlug);

router.post("/", requireAuth, validate(createSchema), createPost);
router.put("/:id", requireAuth, validate(updateSchema), updatePost);
router.delete("/:id", requireAuth, softDeletePost);

module.exports = router;
