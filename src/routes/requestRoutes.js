const express = require("express");
const basicAuth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createRequestSchema,
  updateRequestSchema,
  statusTransitionSchema,
} = require("../utils/schemas");
const {
  createRequest,
  getRequests,
  getRequestById,
  updateRequest,
  transitionStatus,
  deleteRequest,
} = require("../controllers/requestController");

const router = express.Router();

router.use(basicAuth);

router.post("/", validate(createRequestSchema), createRequest);
router.get("/", getRequests);
router.get("/:id", getRequestById);
router.patch("/:id", validate(updateRequestSchema), updateRequest);
router.patch("/:id/status", validate(statusTransitionSchema), transitionStatus);
router.delete("/:id", deleteRequest);

module.exports = router;
