const { DataTypes } = require("sequelize");
const sequelize = require("../db/sequelize");
const { REQUEST_STATUS } = require("../config/constants");

const WorkflowRequest = sequelize.define(
  "WorkflowRequest",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [3, 140],
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        len: [10, 5000],
      },
    },
    status: {
      type: DataTypes.ENUM(
        REQUEST_STATUS.DRAFT,
        REQUEST_STATUS.SUBMITTED,
        REQUEST_STATUS.IN_REVIEW,
        REQUEST_STATUS.APPROVED,
        REQUEST_STATUS.REJECTED,
        REQUEST_STATUS.ARCHIVED
      ),
      allowNull: false,
      defaultValue: REQUEST_STATUS.DRAFT,
    },
    requesterId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    reviewerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: "workflow_requests",
  }
);

module.exports = WorkflowRequest;
