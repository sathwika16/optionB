const { DataTypes } = require("sequelize");
const sequelize = require("../db/sequelize");
const { ROLES } = require("../config/constants");

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        len: [3, 50],
      },
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM(ROLES.USER, ROLES.REVIEWER, ROLES.ADMIN),
      allowNull: false,
      defaultValue: ROLES.USER,
    },
  },
  {
    tableName: "users",
  }
);

module.exports = User;
