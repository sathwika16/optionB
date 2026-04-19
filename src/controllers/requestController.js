const { WorkflowRequest, User } = require("../models");
const { REQUEST_STATUS, STATUS_TRANSITIONS, ROLES } = require("../config/constants");

function canEditRequest(request, user) {
  if (user.role === ROLES.ADMIN) {
    return true;
  }

  return request.requesterId === user.id && request.status === REQUEST_STATUS.DRAFT;
}

function canReadRequest(request, user) {
  if (user.role === ROLES.ADMIN) {
    return true;
  }

  if (user.role === ROLES.REVIEWER && request.reviewerId === user.id) {
    return true;
  }

  return request.requesterId === user.id;
}

function canTransition(request, user, nextStatus) {
  const allowed = STATUS_TRANSITIONS[request.status] || [];
  if (!allowed.includes(nextStatus)) {
    return { ok: false, message: `Invalid transition from ${request.status} to ${nextStatus}` };
  }

  if (user.role === ROLES.ADMIN) {
    return { ok: true };
  }

  if (nextStatus === REQUEST_STATUS.SUBMITTED) {
    return request.requesterId === user.id
      ? { ok: true }
      : { ok: false, message: "Only the requester can submit" };
  }

  if (nextStatus === REQUEST_STATUS.IN_REVIEW) {
    return user.role === ROLES.REVIEWER && request.reviewerId === user.id
      ? { ok: true }
      : { ok: false, message: "Only the assigned reviewer can start review" };
  }

  if (nextStatus === REQUEST_STATUS.APPROVED || nextStatus === REQUEST_STATUS.REJECTED) {
    return user.role === ROLES.REVIEWER && request.reviewerId === user.id
      ? { ok: true }
      : { ok: false, message: "Only the assigned reviewer can approve or reject" };
  }

  if (nextStatus === REQUEST_STATUS.ARCHIVED) {
    const isOwner = request.requesterId === user.id;
    const isAssignedReviewer = request.reviewerId === user.id && user.role === ROLES.REVIEWER;
    return isOwner || isAssignedReviewer
      ? { ok: true }
      : { ok: false, message: "Only the owner or assigned reviewer can archive" };
  }

  return { ok: false, message: "Transition not permitted" };
}

async function createRequest(req, res, next) {
  try {
    const { title, description, reviewerId } = req.body;

    if (reviewerId) {
      const reviewer = await User.findByPk(reviewerId);
      if (!reviewer || (reviewer.role !== ROLES.REVIEWER && reviewer.role !== ROLES.ADMIN)) {
        return res.status(400).json({ error: "reviewerId must reference a reviewer or admin" });
      }
    }

    const request = await WorkflowRequest.create({
      title,
      description,
      requesterId: req.user.id,
      reviewerId: reviewerId || null,
    });

    return res.status(201).json(request);
  } catch (error) {
    return next(error);
  }
}

async function getRequests(req, res, next) {
  try {
    const where = {};

    if (req.user.role === ROLES.USER) {
      where.requesterId = req.user.id;
    }

    if (req.user.role === ROLES.REVIEWER) {
      where.reviewerId = req.user.id;
    }

    const requests = await WorkflowRequest.findAll({
      where,
      include: [
        { model: User, as: "requester", attributes: ["id", "username", "role"] },
        { model: User, as: "reviewer", attributes: ["id", "username", "role"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.json(requests);
  } catch (error) {
    return next(error);
  }
}

async function getRequestById(req, res, next) {
  try {
    const request = await WorkflowRequest.findByPk(req.params.id, {
      include: [
        { model: User, as: "requester", attributes: ["id", "username", "role"] },
        { model: User, as: "reviewer", attributes: ["id", "username", "role"] },
      ],
    });

    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    if (!canReadRequest(request, req.user)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    return res.json(request);
  } catch (error) {
    return next(error);
  }
}

async function updateRequest(req, res, next) {
  try {
    const request = await WorkflowRequest.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    if (!canEditRequest(request, req.user)) {
      return res.status(403).json({ error: "Only draft owner or admin can edit" });
    }

    if (req.body.reviewerId !== undefined && req.body.reviewerId !== null) {
      const reviewer = await User.findByPk(req.body.reviewerId);
      if (!reviewer || (reviewer.role !== ROLES.REVIEWER && reviewer.role !== ROLES.ADMIN)) {
        return res.status(400).json({ error: "reviewerId must reference a reviewer or admin" });
      }
    }

    await request.update(req.body);
    return res.json(request);
  } catch (error) {
    return next(error);
  }
}

async function transitionStatus(req, res, next) {
  try {
    const request = await WorkflowRequest.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    const { nextStatus } = req.body;
    const permission = canTransition(request, req.user, nextStatus);

    if (!permission.ok) {
      return res.status(400).json({ error: permission.message });
    }

    await request.update({ status: nextStatus });
    return res.json(request);
  } catch (error) {
    return next(error);
  }
}

async function deleteRequest(req, res, next) {
  try {
    const request = await WorkflowRequest.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    const isAdmin = req.user.role === ROLES.ADMIN;
    const isOwnerDraft = request.requesterId === req.user.id && request.status === REQUEST_STATUS.DRAFT;

    if (!isAdmin && !isOwnerDraft) {
      return res.status(403).json({ error: "Only admin or owner of draft can delete" });
    }

    await request.destroy();
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createRequest,
  getRequests,
  getRequestById,
  updateRequest,
  transitionStatus,
  deleteRequest,
};
