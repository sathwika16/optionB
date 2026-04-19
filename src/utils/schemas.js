const { z } = require("zod");
const { REQUEST_STATUS } = require("../config/constants");

const createRequestSchema = z.object({
  title: z.string().min(3).max(140),
  description: z.string().min(10).max(5000),
  reviewerId: z.number().int().positive().optional(),
});

const updateRequestSchema = z
  .object({
    title: z.string().min(3).max(140).optional(),
    description: z.string().min(10).max(5000).optional(),
    reviewerId: z.number().int().positive().nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

const statusTransitionSchema = z.object({
  nextStatus: z.enum([
    REQUEST_STATUS.DRAFT,
    REQUEST_STATUS.SUBMITTED,
    REQUEST_STATUS.IN_REVIEW,
    REQUEST_STATUS.APPROVED,
    REQUEST_STATUS.REJECTED,
    REQUEST_STATUS.ARCHIVED,
  ]),
});

module.exports = {
  createRequestSchema,
  updateRequestSchema,
  statusTransitionSchema,
};
