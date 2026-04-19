const sequelize = require("../db/sequelize");
const User = require("./user");
const WorkflowRequest = require("./workflowRequest");

User.hasMany(WorkflowRequest, {
  foreignKey: "requesterId",
  as: "createdRequests",
});
WorkflowRequest.belongsTo(User, {
  foreignKey: "requesterId",
  as: "requester",
});

User.hasMany(WorkflowRequest, {
  foreignKey: "reviewerId",
  as: "assignedReviews",
});
WorkflowRequest.belongsTo(User, {
  foreignKey: "reviewerId",
  as: "reviewer",
});

module.exports = {
  sequelize,
  User,
  WorkflowRequest,
};
